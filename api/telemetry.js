/**
 * Vercel Serverless Function: /api/telemetry
 * Stores anonymised student errors, AI interaction logs, 👍/👎 teacher ratings,
 * teacher lesson corrections (for Dynamic RAG), and exports Gemini Fine-Tuning JSONL datasets.
 */
const { cleanEnv, getSupabaseConfig, sbRequest } = require('./_supabase');

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-roba-admin');
  res.setHeader('Cache-Control', 'no-store');
}

async function parseBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  try {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function checkAdminAuth(req) {
  const expected = cleanEnv(process.env.ADMIN_TOKEN);
  if (!expected) return true; // If no ADMIN_TOKEN is configured yet, allow supervisor dashboard read
  const supplied = cleanEnv((req.headers && req.headers['x-roba-admin']) || (req.query && req.query.token) || '');
  return supplied && supplied === expected;
}

function sanitizeJsonSize(obj, maxChars = 16000) {
  try {
    const s = JSON.stringify(obj || {});
    if (s.length <= maxChars) return obj;
    return { truncated: true, preview: s.slice(0, maxChars) };
  } catch {
    return {};
  }
}

module.exports = async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const sb = getSupabaseConfig();

  if (req.method === 'GET') {
    const url = String(req.url || '');
    const qs = new URLSearchParams(url.includes('?') ? url.split('?')[1] : '');
    const action = qs.get('action') || 'status';

    if (action === 'status') {
      return res.status(200).json({
        ok: true,
        supabaseEnabled: sb.enabled,
        keyRole: sb.keyRole || 'unknown',
        keyWarning: sb.keyRole === 'anon' ? 'anon_key_used' : null
      });
    }

    if (action === 'admin_dashboard') {
      if (!checkAdminAuth(req)) {
        return res.status(401).json({ error: 'unauthorized', message: 'رمز المشرف غير صحيح.' });
      }
      if (!sb.enabled) {
        return res.status(200).json({
          ok: true,
          supabaseEnabled: false,
          stats: { interactions: 0, positiveRatings: 0, negativeRatings: 0, teacherCorrections: 0, unresolvedErrors: 0 },
          topCategories: [],
          recentCorrections: [],
          recentInteractions: []
        });
      }

      const [logsRes, corrRes, errRes] = await Promise.all([
        sbRequest('ai_interactions?select=id,mode,topic,level,rating,teacher_edited,created_at&order=created_at.desc&limit=100'),
        sbRequest('teacher_corrections?select=id,topic,level,age_group,goal,teacher_notes,created_at&order=created_at.desc&limit=30'),
        sbRequest('student_errors?resolved=eq.false&select=category,prompt_text,expected_answer,student_answer,source_game,level,created_at&order=created_at.desc&limit=200')
      ]);

      const dbErrors = [];
      if (!logsRes.ok) dbErrors.push({ table: 'ai_interactions', status: logsRes.status || 0, error: logsRes.error });
      if (!corrRes.ok) dbErrors.push({ table: 'teacher_corrections', status: corrRes.status || 0, error: corrRes.error });
      if (!errRes.ok) dbErrors.push({ table: 'student_errors', status: errRes.status || 0, error: errRes.error });

      const logs = logsRes.ok && Array.isArray(logsRes.data) ? logsRes.data : [];
      const corrs = corrRes.ok && Array.isArray(corrRes.data) ? corrRes.data : [];
      const errs = errRes.ok && Array.isArray(errRes.data) ? errRes.data : [];

      const catCounts = {};
      errs.forEach((e) => {
        const k = e.category || 'vocab';
        catCounts[k] = (catCounts[k] || 0) + 1;
      });
      const topCategories = Object.entries(catCounts)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count);

      return res.status(200).json({
        ok: true,
        supabaseEnabled: true,
        keyRole: sb.keyRole || 'unknown',
        keyWarning: sb.keyRole === 'anon' ? 'anon_key_used' : null,
        dbErrors: dbErrors.length ? dbErrors : null,
        stats: {
          interactions: logs.length,
          positiveRatings: logs.filter((x) => x.rating === 1).length,
          negativeRatings: logs.filter((x) => x.rating === -1).length,
          teacherCorrections: corrs.length,
          unresolvedErrors: errs.length
        },
        topCategories,
        recentCorrections: corrs.slice(0, 10),
        recentInteractions: logs.slice(0, 20),
        recentErrors: errs.slice(0, 25)
      });
    }

    if (action === 'export_jsonl') {
      if (!checkAdminAuth(req)) {
        return res.status(401).json({ error: 'unauthorized' });
      }
      if (!sb.enabled) {
        return res.status(200).json({ ok: true, supabaseEnabled: false, lines: [] });
      }
      const [corrRes, goodLogsRes] = await Promise.all([
        sbRequest('teacher_corrections?approved=eq.true&select=topic,level,age_group,goal,corrected_json&order=created_at.desc&limit=500'),
        sbRequest('ai_interactions?rating=eq.1&select=mode,topic,level,request_payload,ai_response&order=created_at.desc&limit=500')
      ]);
      const lines = [];
      (corrRes.ok && Array.isArray(corrRes.data) ? corrRes.data : []).forEach((c) => {
        lines.push(JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `صمّم درسًا متكاملًا في العربية الفصحى لموضوع «${c.topic}» لمستوى ${c.level} (${c.age_group || 'متعلم'}) بهدف ${c.goal || 'التواصل'}.` }] },
            { role: 'model', parts: [{ text: JSON.stringify(c.corrected_json) }] }
          ]
        }));
      });
      (goodLogsRes.ok && Array.isArray(goodLogsRes.data) ? goodLogsRes.data : []).forEach((g) => {
        lines.push(JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: JSON.stringify({ mode: g.mode, topic: g.topic, level: g.level, input: g.request_payload }) }] },
            { role: 'model', parts: [{ text: JSON.stringify(g.ai_response) }] }
          ]
        }));
      });
      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="roba-gemini-training.jsonl"');
      return res.status(200).send(lines.join('\n'));
    }

    return res.status(400).json({ error: 'unsupported_action' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const body = await parseBody(req);
  const action = String(body.action || '').trim();
  const anonId = String(body.anonId || 'anon').slice(0, 64);

  if (!sb.enabled) {
    return res.status(200).json({ ok: true, supabaseEnabled: false, storedLocallyOnly: true });
  }

  if (action === 'sync_profile') {
    const r = await sbRequest('learner_profiles?on_conflict=anon_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: {
        anon_id: anonId,
        level: String(body.level || 'A1').slice(0, 8),
        age_group: String(body.ageGroup || 'adults').slice(0, 32),
        track: String(body.track || 'general').slice(0, 32),
        words_count: Math.max(0, Number(body.wordsCount) || 0),
        games_count: Math.max(0, Number(body.gamesCount) || 0),
        streak_days: Math.max(0, Number(body.streakDays) || 0),
        weak_categories: body.weakCategories || {},
        updated_at: new Date().toISOString()
      }
    });
    return res.status(200).json({ ok: r.ok, supabaseEnabled: true });
  }

  if (action === 'log_error') {
    const r = await sbRequest('student_errors', {
      method: 'POST',
      body: {
        anon_id: anonId,
        category: String(body.category || 'vocab').slice(0, 32),
        source_game: String(body.source || '').slice(0, 48),
        level: String(body.level || 'A1').slice(0, 8),
        prompt_text: String(body.prompt || '').slice(0, 300),
        expected_answer: String(body.expected || '').slice(0, 200),
        student_answer: String(body.actual || '').slice(0, 200),
        severity: Math.min(3, Math.max(1, Number(body.severity) || 1)),
        resolved: false
      }
    });
    return res.status(200).json({ ok: r.ok, supabaseEnabled: true });
  }

  if (action === 'resolve_errors') {
    const cat = String(body.category || '').trim();
    const filter = cat ? `&category=eq.${encodeURIComponent(cat)}` : '';
    const r = await sbRequest(`student_errors?anon_id=eq.${encodeURIComponent(anonId)}${filter}&resolved=eq.false`, {
      method: 'PATCH',
      prefer: 'return=minimal',
      body: { resolved: true }
    });
    return res.status(200).json({ ok: r.ok, supabaseEnabled: true });
  }

  if (action === 'log_interaction') {
    const r = await sbRequest('ai_interactions', {
      method: 'POST',
      body: {
        anon_id: anonId,
        mode: String(body.mode || 'chat').slice(0, 32),
        topic: String(body.topic || '').slice(0, 200),
        level: String(body.level || 'A1').slice(0, 8),
        program: String(body.program || 'general').slice(0, 32),
        request_payload: sanitizeJsonSize(body.request || {}, 4000),
        ai_response: sanitizeJsonSize(body.response || {}, 14000),
        rating: 0
      }
    });
    const insertedId = (r.ok && Array.isArray(r.data) && r.data[0] && r.data[0].id) || null;
    return res.status(200).json({ ok: r.ok, id: insertedId, supabaseEnabled: true });
  }

  if (action === 'rate_interaction') {
    const id = Number(body.interactionId);
    const rating = body.rating === -1 ? -1 : 1;
    if (!id) return res.status(400).json({ error: 'missing_interaction_id' });
    const r = await sbRequest(`ai_interactions?id=eq.${id}`, {
      method: 'PATCH',
      prefer: 'return=minimal',
      body: { rating }
    });
    return res.status(200).json({ ok: r.ok, supabaseEnabled: true });
  }

  if (action === 'save_teacher_edit') {
    const r = await sbRequest('teacher_corrections', {
      method: 'POST',
      body: {
        interaction_id: body.interactionId ? Number(body.interactionId) : null,
        topic: String(body.topic || '').slice(0, 200),
        level: String(body.level || 'A1').slice(0, 8),
        age_group: String(body.ageGroup || '').slice(0, 64),
        goal: String(body.goal || '').slice(0, 120),
        original_json: sanitizeJsonSize(body.original || {}, 12000),
        corrected_json: sanitizeJsonSize(body.corrected || {}, 16000),
        teacher_notes: String(body.notes || '').slice(0, 500),
        approved: true
      }
    });
    if (body.interactionId) {
      await sbRequest(`ai_interactions?id=eq.${Number(body.interactionId)}`, {
        method: 'PATCH',
        prefer: 'return=minimal',
        body: { teacher_edited: true, rating: 1 }
      });
    }
    return res.status(200).json({ ok: r.ok, supabaseEnabled: true });
  }

  if (action === 'save_remedial') {
    const r = await sbRequest('remedial_plans', {
      method: 'POST',
      body: {
        anon_id: anonId,
        level: String(body.level || 'A1').slice(0, 8),
        focus_categories: body.focusCategories || [],
        plan_json: sanitizeJsonSize(body.plan || {}, 14000)
      }
    });
    return res.status(200).json({ ok: r.ok, supabaseEnabled: true });
  }

  return res.status(400).json({ error: 'unsupported_action' });
};
