/**
 * Shared Supabase REST helper (Zero-dependency, Vercel Serverless safe).
 * Requires optional env vars:
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

function cleanEnv(val) {
  return String(val || '').trim().replace(/^["']|["']$/g, '');
}

function inspectSupabaseKeyRole(key) {
  const k = cleanEnv(key);
  if (!k) return 'missing';
  if (k.startsWith('sb_publishable_')) return 'anon';
  if (k.startsWith('sb_secret_')) return 'service_role';
  const parts = k.split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
      if (payload && payload.role) return String(payload.role);
    } catch {}
  }
  return 'unknown';
}

function getSupabaseConfig() {
  const url = cleanEnv(process.env.SUPABASE_URL).replace(/\/+$/, '');
  const key = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY);
  const keyRole = inspectSupabaseKeyRole(key);
  return { url, key, keyRole, enabled: Boolean(url && key) };
}

async function sbRequest(path, { method = 'GET', body, prefer = 'return=representation' } = {}) {
  const cfg = getSupabaseConfig();
  if (!cfg.enabled) return { ok: false, disabled: true, data: null };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const headers = {
      apikey: cfg.key,
      'Content-Type': 'application/json',
      'User-Agent': 'RobaAcademy-Server/1.0'
    };
    // New sb_secret_* / sb_publishable_* keys are opaque tokens (not JWTs) and must not be sent as Bearer tokens
    if (!cfg.key.startsWith('sb_')) {
      headers.Authorization = `Bearer ${cfg.key}`;
    }
    if (prefer && method !== 'GET') headers.Prefer = prefer;

    const resp = await fetch(`${cfg.url}/rest/v1/${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });
    const text = await resp.text();
    let parsed = null;
    try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
    if (!resp.ok) {
      return { ok: false, status: resp.status, error: parsed };
    }
    return { ok: true, status: resp.status, data: parsed };
  } catch (err) {
    return { ok: false, error: err.message || 'supabase_fetch_error' };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTopTeacherExamples({ level = '', limit = 2 } = {}) {
  const cfg = getSupabaseConfig();
  if (!cfg.enabled) return [];

  const lvl = encodeURIComponent(String(level || '').trim().toUpperCase().slice(0, 2));
  const filter = lvl ? `&level=eq.${lvl}` : '';
  const res = await sbRequest(
    `teacher_corrections?approved=eq.true${filter}&select=topic,level,age_group,goal,corrected_json,teacher_notes&order=created_at.desc&limit=${limit}`
  );
  if (res.ok && Array.isArray(res.data) && res.data.length) return res.data;

  // Fallback to any approved teacher correction regardless of level
  if (lvl) {
    const anyRes = await sbRequest(
      `teacher_corrections?approved=eq.true&select=topic,level,age_group,goal,corrected_json,teacher_notes&order=created_at.desc&limit=${limit}`
    );
    if (anyRes.ok && Array.isArray(anyRes.data)) return anyRes.data;
  }
  return [];
}

async function fetchStudentWeaknessSummary(anonId) {
  const cfg = getSupabaseConfig();
  const id = String(anonId || '').trim();
  if (!cfg.enabled || !id) return null;

  const qId = encodeURIComponent(id);
  const [profRes, errRes] = await Promise.all([
    sbRequest(`learner_profiles?anon_id=eq.${qId}&select=*&limit=1`),
    sbRequest(`student_errors?anon_id=eq.${qId}&resolved=eq.false&select=category,prompt_text,expected_answer,student_answer,source_game,level&order=created_at.desc&limit=25`)
  ]);

  const profile = (profRes.ok && Array.isArray(profRes.data) && profRes.data[0]) || null;
  const errors = (errRes.ok && Array.isArray(errRes.data)) ? errRes.data : [];
  if (!profile && !errors.length) return null;

  const counts = {};
  errors.forEach((e) => {
    const c = e.category || 'general';
    counts[c] = (counts[c] || 0) + 1;
  });

  return { profile, counts, recentErrors: errors.slice(0, 12) };
}

module.exports = {
  cleanEnv,
  getSupabaseConfig,
  sbRequest,
  fetchTopTeacherExamples,
  fetchStudentWeaknessSummary
};
