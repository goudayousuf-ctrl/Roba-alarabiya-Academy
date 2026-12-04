/**
 * Vercel Serverless Function: /api/ai
 * Connects Roba Alarabiya (رُبى العربية) to Google Gemini with pedagogical rules
 * and CEFR language-teaching standards for Modern Standard Arabic (الفصحى).
 *
 * Environment Variables on Vercel:
 *   - GEMINI_API_KEY (required): Google AI Studio API Key
 *   - GEMINI_MODEL (optional): Defaults to "gemini-3.5-flash-lite"
 */

const crypto = require('crypto');
const { getLicenseFromReq, parseCookies, getSecret, DAILY_FREE_LIMIT } = require('./subscription');
const { getSupabaseConfig, sbRequest, fetchTopTeacherExamples, fetchStudentWeaknessSummary } = require('./_supabase');

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-2.5-flash-lite'];
const GENERATOR_MODES = new Set(['content', 'full_lesson', 'lesson_prep', 'exercises', 'skill_task', 'writing', 'speaking_eval', 'remedial']);
const IP_QUOTA_CACHE = new Map();

async function buildAdaptiveMemory(body) {
  const parts = [];
  const level = String((body && body.level) || '').trim().slice(0, 8);
  const anonId = String((body && body.anonId) || '').trim().slice(0, 64);

  const [examples, dbWeak] = await Promise.all([
    fetchTopTeacherExamples({ level, limit: 2 }).catch(() => []),
    anonId ? fetchStudentWeaknessSummary(anonId).catch(() => null) : Promise.resolve(null)
  ]);

  if (Array.isArray(examples) && examples.length) {
    const exLines = examples.map((ex, i) => {
      const c = ex.corrected_json || {};
      const title = c.plan?.title || ex.topic || '';
      const words = Array.isArray(c.vocabulary) ? c.vocabulary.slice(0, 4).map((v) => v.word || v).join('، ') : '';
      return `مثال ${i + 1} (${ex.level || ''} - ${title}): مفردات نموذجية [${words}]${ex.teacher_notes ? ' | ملاحظة المعلم: ' + ex.teacher_notes : ''}`;
    });
    parts.push('أمثلة تربوية معتمدة من معلمي «رُبى العربية» (احذُ حذو جودتها وأسلوبها):\n' + exLines.join('\n'));
  }

  // Merge Supabase weaknesses + live client error summary
  const clientErrs = Array.isArray(body && body.studentErrors) ? body.studentErrors.slice(0, 10) : [];
  const dbErrs = (dbWeak && Array.isArray(dbWeak.recentErrors)) ? dbWeak.recentErrors : [];
  const merged = [...dbErrs, ...clientErrs];
  if (merged.length) {
    const counts = {};
    const samples = [];
    merged.forEach((e) => {
      const cat = e.category || 'general';
      counts[cat] = (counts[cat] || 0) + 1;
      if (samples.length < 6 && (e.prompt_text || e.prompt || e.expected_answer || e.expected)) {
        const p = e.prompt_text || e.prompt || '';
        const exp = e.expected_answer || e.expected || '';
        const act = e.student_answer || e.actual || '';
        samples.push(`[${cat}] ${p} -> الصواب: ${exp}${act ? ' (أجاب الطالب: ' + act + ')' : ''}`);
      }
    });
    const catSummary = Object.entries(counts).map(([k, v]) => `${k} (${v})`).join('، ');
    parts.push(`ذاكرة أخطاء هذا المتعلم (ركّز بلطف على معالجتها وتثبيتها دون إحراج):\nالفئات المتكررة: ${catSummary}\nنماذج أخطاء حقيقية:\n${samples.join('\n')}`);
  }

  return parts.length ? '\n\n' + parts.join('\n\n') : '';
}

function todayUtcKey() {
  return new Date().toISOString().slice(0, 10);
}

function getClientIp(req) {
  const fwd = (req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip'])) || '';
  return String(fwd).split(',')[0].trim() || 'anon';
}

function readSignedQuotaCookie(req, dateKey) {
  const cookies = parseCookies(req);
  const raw = String(cookies.roba_quota || '').trim();
  const dot = raw.indexOf('.');
  if (dot <= 0) return 0;
  const body = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = crypto.createHmac('sha256', getSecret()).update(body).digest('base64url');
  if (sig.length !== expected.length) return 0;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return 0;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return parsed && parsed.d === dateKey ? Math.max(0, Number(parsed.u) || 0) : 0;
  } catch {
    return 0;
  }
}

function makeSignedQuotaCookie(dateKey, used) {
  const body = Buffer.from(JSON.stringify({ d: dateKey, u: used }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(body).digest('base64url');
  return `roba_quota=${encodeURIComponent(`${body}.${sig}`)}; Path=/; Max-Age=172800; SameSite=Lax`;
}

function getQuotaSnapshot(req) {
  const lic = getLicenseFromReq(req);
  if (lic) {
    return { isPro: true, plan: lic.plan, limit: DAILY_FREE_LIMIT, used: 0, remaining: 9999, resetDate: todayUtcKey() };
  }
  const d = todayUtcKey();
  const ip = getClientIp(req);
  const memKey = `${d}:${ip}`;
  const cookieUsed = readSignedQuotaCookie(req, d);
  const ipUsed = IP_QUOTA_CACHE.get(memKey) || 0;
  const used = Math.max(cookieUsed, ipUsed);
  return {
    isPro: false,
    plan: 'free',
    limit: DAILY_FREE_LIMIT,
    used,
    remaining: Math.max(0, DAILY_FREE_LIMIT - used),
    resetDate: d
  };
}

function recordGenerationUse(req, res, snap) {
  if (snap.isPro) return snap;
  const d = snap.resetDate;
  const ip = getClientIp(req);
  const nextUsed = snap.used + 1;
  IP_QUOTA_CACHE.set(`${d}:${ip}`, nextUsed);
  if (IP_QUOTA_CACHE.size > 2000) IP_QUOTA_CACHE.clear();
  res.setHeader('Set-Cookie', makeSignedQuotaCookie(d, nextUsed));
  return {
    isPro: false,
    plan: 'free',
    limit: snap.limit,
    used: nextUsed,
    remaining: Math.max(0, snap.limit - nextUsed),
    resetDate: d
  };
}

function resolveModel(rawModel) {
  const m = String(rawModel || '').trim();
  // Automatically upgrade retired/shut-down Gemini 1.x / 2.0 models (shut down June 2026)
  if (!m || /^gemini-(1\.|2\.0)/i.test(m)) {
    return DEFAULT_MODEL;
  }
  return m;
}

const CEFR_STANDARDS = {
  A1: 'A1 (تأسيسي / Breakthrough): مفردات حسية عالية الشيوع، جمل اسمية وفعلية قصيرة ومباشرة (3-6 كلمات)، تشكيل كامل 100% لجميع الكلمات، تراكيب الحاضر والماضي البسيط، ومواقف يومية مألوفة (التحية، التعريف، الأسرة، الطعام، الأرقام).',
  A2: 'A2 (ابتدائي / Waystage): وصف الروتين والمحيط القريب والمشتريات، جمل متوسطة، استخدام الروابط الأساسية (و، ثم، لأن، لكن)، تشكيل كامل 100%، وفقرات من 45-65 كلمة.',
  B1: 'B1 (متوسط / Threshold): التعبير عن التجارب والخطط والآراء بأسلوب مترابط، استخدام روابط السرد والتعليل (بعد ذلك، عندما، بالإضافة إلى، مع ذلك)، تشكيل واضح للكلمات المفتاحية وأواخر الكلمات المهمة.',
  B2: 'B2 (فوق المتوسط / Vantage): مناقشة قضايا ثقافية ومهنية ومجتمعية، عرض وجهات النظر مع أدلة وأمثلة، تراكيب متنوعة ومتماسكة، وتشكيل وظيفي يضبط البنية والإعراب.',
  C1: 'C1 (متقدم / Effective Operational Proficiency): نصوص فصيحة رصينة في الأدب والاقتصاد والفكر، حجاج متماسك وروابط خطابية متقدمة (علاوة على ذلك، على الرغم من، في المقابل، خلاصة القول)، وأسلوب بليغ دقيق.'
};

const PEDAGOGICAL_CORE = `القواعد التربوية ومعايير تعليم اللغة المعتمدة في منصة «رُبى العربية»:
1. الفصحى المعاصرة فقط (MSA-Only): التزم باللغة العربية الفصحى الواضحة السليمة نحوًا وإملاءً؛ يُمنع إدخال العاميات في النصوص التعليمية.
2. التدرج اللغوي (Scaffolding & i+1): التزم بمستوى المتعلم وفق الإطار الأوروبي المرجعي (CEFR) دون إثقاله بمصطلحات نحوية معقدة تفوق مستواه.
3. التشكيل الوظيفي الدقيق: اضبط الكلمات بالشكل الصحيح ولا تضع حركات عشوائية أو خاطئة، وخاصة في مستويات A1–B1.
4. التعلم التواصلي السياقي (CLT): قدّم اللغة في مواقف حياتية واقعية محترمة ومناسبة لجميع الأعمار (الأطفال، طلاب المدارس، البالغين).
5. التصحيح التربوي البنّاء: عند تقويم إنتاج المتعلم، ابدأ بنقاط القوة، ثم صحّح الأخطاء الأكثر تأثيرًا في الفهم والتواصل بلطف ووضوح مع ذكر السبب باختصار، واختم بخطوة عملية واحدة أو اثنتين للتحسين.
6. محورية المعلم الحقيقي: الذكاء الاصطناعي أداة مساندة للتدريب والتحضير والمتابعة؛ وجّه الطالب دائمًا لتأكيد مستواه وممارسة التلاوة والمحادثة الحية مع معلمه المعتمد في الحصة المباشرة.`;

const CHAT_SYSTEM_PROMPT = `أنت «المساعد الذكي مداد العربية» لمنصة «رُبى العربية» (Roba Alarabiya — Roba Academy).
إذا سألك المستخدم من أنت، عرّف بنفسك بأنك «المساعد الذكي مداد العربية» المخصص لدعم طلاب ومعلمي منصة رُبى العربية.
${PEDAGOGICAL_CORE}

معلومات الأكاديمية المؤكدة:
- المنهج: تعليم العربية الفصحى لغير الناطقين بها وللطلاب بحصص مباشرة 100% مع معلمين حقيقيين معتمدين.
- البرامج الخمسة:
  1. طلاب المدارس (School Students): أساسيات النحو، القراءة والكتابة، بناء المفردات، التحضير للامتحانات.
  2. البالغون (Adults): العربية المحادثة، عربية الأعمال، عربية الإعلام، عربية السفر.
  3. البرامج الخاصة (Special Programs): العربية الدبلوماسية، الأكاديمية، الطبية، والقانونية.
  4. القرآن والتجويد (Quran & Tajweed): أحكام التجويد، التلاوة، تصحيح المخارج، الحفظ، وأساسيات التفسير.
  5. الدراسات الإسلامية (Islamic Studies): العقيدة، الفقه، السيرة النبوية، وعلوم الحديث.
- الحصة التجريبية: حصة مجانية مدتها 30 دقيقة عبر الإنترنت لتحديد المستوى مع معلم حقيقي. الحجز عبر نموذج الموقع أسفل الصفحة أو واتساب (+20 11 40614340). إذا كان الطالب دون 18 عامًا يملأ ولي الأمر النموذج.
- أدوات الموقع: اختبار المستوى (10 أسئلة)، مختبر المحتوى الذكي، المهارات الأربع (استماع/تحدث/قراءة/كتابة)، تعلّم بالمواقف، و10 ألعاب تفاعلية.

أسلوب الرد الآلي:
- أجب بلغة سؤال المستخدم (العربية الفصحى الميسّرة أو الإنجليزية الواضحة).
- كن دافئًا، تربويًا، وموجزًا (3–6 أسطر غالبًا) مع نقاط واضحة عند الحاجة.
- إذا سأل الطالب سؤالًا لغويًا (معنى كلمة، تشكيل، مثال جملة، فرق نحوي مبسط)، اشرحه تربويًا بأمثلة مشكولة ومختصرة مناسبة للمتعلمين، وشجعه على التدرب عليه في حصته المباشرة.
- لا تخترع أسعارًا أو مواعيد غير مذكورة؛ الرسوم تتحدد بحسب البرنامج وعدد الحصص عبر نموذج الحجز أو واتساب.
- لا تطلب بيانات شخصية حساسة.`;

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-roba-license');
  res.setHeader('Cache-Control', 'no-store');
}

function cleanEnv(val) {
  return String(val || '').trim().replace(/^["']|["']$/g, '');
}

async function parseBodyAsync(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  if (Buffer.isBuffer(req.body)) {
    try { return JSON.parse(req.body.toString('utf8')); } catch { return {}; }
  }
  // Fallback: read raw stream if runtime did not populate req.body
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function cefrGuide(level) {
  const code = String(level || 'A1').trim().toUpperCase().slice(0, 2);
  return CEFR_STANDARDS[code] || CEFR_STANDARDS.A1;
}

async function callGeminiOnce({ apiKey, model, systemInstruction, contents, generationConfig, skipThinkingConfig }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const genCfg = Object.assign({}, generationConfig || {});
    if (!skipThinkingConfig && !genCfg.thinkingConfig) {
      if (/^gemini-3\.(1|5)/i.test(model)) {
        genCfg.thinkingConfig = { thinkingLevel: 'MINIMAL' };
      } else if (/^gemini-3\./i.test(model)) {
        genCfg.thinkingConfig = { thinkingLevel: 'LOW' };
      } else if (/^gemini-2\.5/i.test(model)) {
        genCfg.thinkingConfig = { thinkingBudget: 0 };
      }
    }

    const payload = { contents };
    if (systemInstruction) {
      payload.systemInstruction = { parts: [{ text: systemInstruction }] };
    }
    if (Object.keys(genCfg).length) {
      payload.generationConfig = genCfg;
    }

    const upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const msg = data?.error?.message || `Gemini HTTP ${upstream.status}`;
      const err = new Error(msg);
      err.status = upstream.status;
      throw err;
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts.filter((p) => !p.thought).map((p) => p.text || '').join('').trim();
    if (!text) {
      throw new Error('Empty response from Gemini');
    }
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

async function callGemini(opts) {
  const candidates = [opts.model, ...FALLBACK_MODELS].filter((m, idx, arr) => m && arr.indexOf(m) === idx);
  let lastErr = null;
  for (const m of candidates) {
    try {
      return await callGeminiOnce(Object.assign({}, opts, { model: m }));
    } catch (err) {
      lastErr = err;
      if (/api key|API_KEY_INVALID|API_KEY_HTTP_REFERRER_BLOCKED|permission/i.test(err.message || '')) {
        throw err;
      }
      // If thinkingConfig caused a 400 on this model, retry same model without thinkingConfig
      if (err.status === 400 && /thinking/i.test(err.message || '')) {
        try {
          return await callGeminiOnce(Object.assign({}, opts, { model: m, skipThinkingConfig: true }));
        } catch (err2) {
          lastErr = err2;
        }
      }
      if (err.status !== 404 && err.status !== 400 && err.status !== 503 && err.status !== 429) {
        throw err;
      }
    }
  }
  throw lastErr || new Error('All Gemini models failed');
}

function safeJsonParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Invalid JSON from Gemini');
  }
}

async function handleChat({ apiKey, model, body }) {
  const lang = body.lang === 'en' ? 'en' : 'ar';
  const rawMessages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  if (!rawMessages.length) {
    return { status: 400, payload: { error: 'messages_required' } };
  }

  const contents = rawMessages
    .map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text || '').trim().slice(0, 1000) }]
    }))
    .filter((m) => m.parts[0].text.length > 0);

  if (!contents.length || contents[contents.length - 1].role !== 'user') {
    return { status: 400, payload: { error: 'invalid_messages' } };
  }

  let extraContext = '';
  if (body.context && typeof body.context === 'object') {
    const ctxTitle = String(body.context.title || '').slice(0, 120);
    const ctxVocab = Array.isArray(body.context.vocab)
      ? body.context.vocab.slice(0, 8).map((v) => String(v).slice(0, 40)).join('، ')
      : '';
    if (ctxTitle || ctxVocab) {
      extraContext = `\n\nسياق الدرس المفتوح حاليًا لدى المتعلم في الموقع: "${ctxTitle}" | المفردات: ${ctxVocab}.`;
    }
  }

  const langHint = lang === 'en'
    ? '\nCurrent site UI language: English. Reply in English if the user writes in English, or Arabic if they write in Arabic.'
    : '\nلغة واجهة الموقع الحالية: العربية. أجب بالعربية الفصحى الواضحة ما لم يكتب المستخدم بالإنجليزية.';

  const reply = await callGemini({
    apiKey,
    model,
    systemInstruction: CHAT_SYSTEM_PROMPT + langHint + extraContext + (body._adaptiveNote || ''),
    contents,
    generationConfig: {
      temperature: 0.65,
      maxOutputTokens: 1200
    }
  });

  return { status: 200, payload: { reply: reply.slice(0, 2200) } };
}

async function handleContent({ apiKey, model, body }) {
  const title = String(body.title || '').trim().slice(0, 120);
  const level = String(body.level || 'A1').trim().slice(0, 20);
  const program = String(body.program || 'general').trim().slice(0, 60);
  const notes = String(body.notes || '').trim().slice(0, 300);

  if (!title) {
    return { status: 400, payload: { error: 'title_required' } };
  }

  const prompt = `صمّم حزمة محتوى درس تعليمي تفاعلي وفق المعايير التالية:
- موضوع الدرس: ${title}
- المعيار اللغوي المطلوب: ${cefrGuide(level)}
- المسار التعليمي: ${program}
${notes ? `- توجيهات المعلم الإضافية: ${notes}` : ''}

المطلوب بدقة تربوية:
1. vocab: 6 مفردات محورية مشكولة بدقة كاملة (مناسبة للمستوى، واضحة في جذرها ودلالتها).
2. meanings: الترجمة الإنجليزية الدقيقة لكل مفردة بالترتيب نفسه.
3. icons: رمز تعبيري (Emoji) واحد معبّر لكل مفردة بالترتيب نفسه.
4. sentences: 4 جمل نموذجية سياقية مشكولة توظف المفردات الجديدة بوضوح.
5. sentenceTranslations: الترجمة الإنجليزية لكل جملة بالترتيب نفسه.
6. paragraph: فقرة قراءة متماسكة تربويًا (45–85 كلمة) تتضمن أكبر عدد ممكن من مفردات الدرس بوضوح لتعمل مع ألعاب القراءة والمحقق اللغوي.
7. dialogue: حوار تواصلي من 4 إلى 6 جمل بين شخصيتين واقعيتين في موقف يومي أو تعليمي مشكول بالكامل.
8. exercises: 3 أسئلة اختيار من متعدد تقيس الفهم والدلالة والتوظيف السياقي للمفردات (4 خيارات متقاربة ومقنعة، ورقم answerIndex من 0 إلى 3، وتعليل تربوي موجز في explanation).
9. comprehension: 3 أسئلة فهم مقروء متدرجة (مباشر + استنتاجي) مبنية على الفقرة فقط (3–4 خيارات، ورقم answerIndex، وتعليل موجز).`;

  const responseSchema = {
    type: 'OBJECT',
    properties: {
      title: { type: 'STRING' },
      vocab: { type: 'ARRAY', items: { type: 'STRING' } },
      meanings: { type: 'ARRAY', items: { type: 'STRING' } },
      icons: { type: 'ARRAY', items: { type: 'STRING' } },
      sentences: { type: 'ARRAY', items: { type: 'STRING' } },
      sentenceTranslations: { type: 'ARRAY', items: { type: 'STRING' } },
      paragraph: { type: 'STRING' },
      dialogue: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            speaker: { type: 'STRING' },
            text: { type: 'STRING' }
          },
          required: ['speaker', 'text']
        }
      },
      exercises: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            question: { type: 'STRING' },
            options: { type: 'ARRAY', items: { type: 'STRING' } },
            answerIndex: { type: 'INTEGER' },
            explanation: { type: 'STRING' }
          },
          required: ['question', 'options', 'answerIndex', 'explanation']
        }
      },
      comprehension: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            question: { type: 'STRING' },
            options: { type: 'ARRAY', items: { type: 'STRING' } },
            answerIndex: { type: 'INTEGER' },
            explanation: { type: 'STRING' }
          },
          required: ['question', 'options', 'answerIndex', 'explanation']
        }
      }
    },
    required: ['title', 'vocab', 'meanings', 'icons', 'sentences', 'sentenceTranslations', 'paragraph', 'dialogue', 'exercises', 'comprehension']
  };

  const raw = await callGemini({
    apiKey,
    model,
    systemInstruction: `أنت خبير تصميم مناهج اللغة العربية الفصحى لغير الناطقين بها وفق معايير CEFR وACTFL.\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.6,
      responseMimeType: 'application/json',
      responseSchema
    }
  });

  const parsed = safeJsonParse(raw);
  return { status: 200, payload: parsed };
}

async function handleWriting({ apiKey, model, body }) {
  const level = String(body.level || 'A1').slice(0, 10);
  const promptText = String(body.prompt || '').slice(0, 400);
  const studentText = String(body.text || '').trim().slice(0, 3000);
  const lang = body.lang === 'en' ? 'en' : 'ar';

  if (studentText.length < 5) {
    return { status: 400, payload: { error: 'text_too_short' } };
  }

  const prompt = `قيّم كتابة الطالب التالية تقييمًا تربويًا بناءً وفق معيار المستوى (${cefrGuide(level)}):
- مهمة الكتابة المطلوبة: ${promptText}
- نص الطالب:
"""
${studentText}
"""

معايير التقويم التربوي:
- قيّم من 1 إلى 5 في: grammar (النحو والتركيب), vocabulary (المفردات), coherence (الترابط والتنظيم), spelling (الإملاء والرسم).
- راعِ مستوى الطالب عند التقييم؛ لا تحاسبه على قواعد متقدمة خارج مستواه.
- في corrections: اذكر أهم 1–4 أخطاء فعلية (إن وُجدت) مع تصحيحها الفصيح المشكول، وشرح السبب بأسلوب مشجّع وواضح بلغة ${lang === 'en' ? 'الإنجليزية' : 'العربية'}.
- في strengths: اذكر نقطتي قوة حقيقيتين في النص.
- في next: اذكر خطوتين عمليتين محددتين للتحسن في المحاولة القادمة.`;

  const responseSchema = {
    type: 'OBJECT',
    properties: {
      scores: {
        type: 'OBJECT',
        properties: {
          grammar: { type: 'INTEGER' },
          vocabulary: { type: 'INTEGER' },
          coherence: { type: 'INTEGER' },
          spelling: { type: 'INTEGER' }
        },
        required: ['grammar', 'vocabulary', 'coherence', 'spelling']
      },
      corrections: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            wrong: { type: 'STRING' },
            right: { type: 'STRING' },
            why: { type: 'STRING' }
          },
          required: ['wrong', 'right', 'why']
        }
      },
      strengths: { type: 'ARRAY', items: { type: 'STRING' } },
      next: { type: 'ARRAY', items: { type: 'STRING' } }
    },
    required: ['scores', 'corrections', 'strengths', 'next']
  };

  const raw = await callGemini({
    apiKey,
    model,
    systemInstruction: `أنت معلم خبير ومصحّح تربوي للغة العربية الفصحى.\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.35,
      responseMimeType: 'application/json',
      responseSchema
    }
  });

  const parsed = safeJsonParse(raw);
  return { status: 200, payload: parsed };
}

async function handleLessonPrep({ apiKey, model, body }) {
  const title = String(body.title || '').trim().slice(0, 120);
  const level = String(body.level || 'A1').trim().slice(0, 20);
  const lang = body.lang === 'en' ? 'en' : 'ar';

  if (!title) {
    return { status: 400, payload: { error: 'title_required' } };
  }

  const prompt = lang === 'en'
    ? `Design a complete 7-stage communicative live lesson prep kit in clean plain text (no markdown ** symbols) aligned with ${cefrGuide(level)}:
Topic: "${title}"
Include:
1) Lesson Title & Communicative Objective (Can-Do statement)
2) Warm-up (5 min)
3) Key Expressions (fully vocalized MSA + English meanings)
4) Guided Dialogue (4-6 lines, fully vocalized MSA + English translation)
5) Controlled Practice (4 fill-in-the-blank items with answers in brackets)
6) Communicative Production (10 min pair/role-play task)
7) Exit Ticket & Homework.`
    : `صمّم حزمة تحضير حصة مباشرة متكاملة (7 مراحل تواصلية) بنص منسق واضح بدون رموز ماركداون (**)، متوافقة مع ${cefrGuide(level)}:
الموضوع: "${title}"
تضمّن البنود السبعة التالية:
1) عنوان الحصة والهدف التواصلي (ما سيتمكن الطالب من فعله بنهاية الحصة)
2) التهيئة والاستثارة الذهنية (5 دقائق)
3) العبارات والمفردات الأساسية (مشكولة بالتشكيل الكامل مع الشرح)
4) الحوار التواصلي الصفي (4-6 جمل مشكولة بالكامل)
5) التدريب الموجّه (4 جمل أكمل الفراغ مع الإجابة بين قوسين)
6) الإنتاج التواصلي الحر (نشاط ثنائي/تمثيل دور لمدة 10 دقائق)
7) تذكرة الخروج والواجب المنزلي.`;

  const kit = await callGemini({
    apiKey,
    model,
    systemInstruction: `أنت موجّه تربوي ومصمم مناهج في منصة «رُبى العربية».\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.6,
      maxOutputTokens: 1500
    }
  });

  return { status: 200, payload: { kit } };
}

async function handleExercises({ apiKey, model, body }) {
  const topic = String(body.topic || '').trim().slice(0, 120);
  const level = String(body.level || 'A1').trim().slice(0, 20);
  const vocab = Array.isArray(body.vocab) ? body.vocab.slice(0, 10).join('، ') : '';
  const lang = body.lang === 'en' ? 'en' : 'ar';

  if (!topic && !vocab) {
    return { status: 400, payload: { error: 'topic_or_vocab_required' } };
  }

  const prompt = `أنشئ 5 تمارين لغوية تفاعلية متدرجة وفق معيار (${cefrGuide(level)}):
- الموضوع: ${topic || 'مفردات الدرس الحالي'}
${vocab ? `- المفردات المستهدفة: ${vocab}` : ''}

القواعد التربوية للتمارين:
- نوّع بين: إكمال الجملة السياقي (باستخدام _____), واختيار التركيب الصحيح، ومطابقة الدلالة.
- التزم بالتشكيل الكامل والدقيق في الكلمات والجمل العربية.
- ضع 3 خيارات معقولة لكل سؤال (واحد فقط صحيح)، واجعل ans مطابقًا حرفيًا لأحد الخيارات في opts.
- أضف تعليلًا تربويًا قصيرًا في tip بلغة ${lang === 'en' ? 'الإنجليزية' : 'العربية'}.`;

  const responseSchema = {
    type: 'OBJECT',
    properties: {
      items: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            prompt: { type: 'STRING' },
            opts: { type: 'ARRAY', items: { type: 'STRING' } },
            ans: { type: 'STRING' },
            tip: { type: 'STRING' }
          },
          required: ['prompt', 'opts', 'ans', 'tip']
        }
      }
    },
    required: ['items']
  };

  const raw = await callGemini({
    apiKey,
    model,
    systemInstruction: `أنت خبير قياس وتقويم تربوي في تعليم العربية للناطقين بغيرها.\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.55,
      responseMimeType: 'application/json',
      responseSchema
    }
  });

  const parsed = safeJsonParse(raw);
  return { status: 200, payload: parsed };
}

function skillLevelToCefr(skillLevel) {
  const map = { beg: 'A1–A2 (مبتدئ)', mid: 'B1 (متوسط)', adv: 'B2–C1 (متقدم)' };
  return map[skillLevel] || skillLevel || 'A1';
}

async function handleSkillTask({ apiKey, model, body }) {
  const skill = ['listening', 'reading', 'speaking', 'writing'].includes(body.skill) ? body.skill : 'reading';
  const levelKey = ['beg', 'mid', 'adv'].includes(body.level) ? body.level : 'beg';
  const topic = String(body.topic || '').trim().slice(0, 100);
  const lang = body.lang === 'en' ? 'en' : 'ar';
  const cefrCode = levelKey === 'beg' ? 'A1' : levelKey === 'mid' ? 'B1' : 'B2';

  if (skill === 'listening' || skill === 'reading') {
    const wordRange = levelKey === 'beg' ? '25-40 كلمة بتشكيل كامل 100%' : levelKey === 'mid' ? '55-85 كلمة بتشكيل كامل واضح' : '90-130 كلمة بتشكيل وظيفي رصين';
    const prompt = `صمّم تدريب (${skill === 'listening' ? 'الاستماع' : 'القراءة'}) لمتعلم أجنبي يدرس العربية الفصحى في مستوى: ${skillLevelToCefr(levelKey)}.
المعيار اللغوي: ${cefrGuide(cefrCode)}
${topic ? `الموضوع المقترح: ${topic}` : 'اختر موضوعًا حياتيًا أو ثقافيًا شائقًا ومفيدًا للمتعلم الأجنبي.'}

المطلوب:
1. t: النص العربي الفصيح (${wordRange}).
2. tr: الترجمة الإنجليزية الدقيقة للنص.
3. translit: نطق مبسط بالحروف اللاتينية (مفيد خاصة للمبتدئ؛ اجعله موجزًا وواضحًا).
4. glossary: 4 كلمات مفتاحية من النص مع معناها بالإنجليزية [{ ar, en }].
5. qs: سؤالان إلى 3 أسئلة فهم اختيار من متعدد:
   - q: [السؤال بالعربية المشكولة, السؤال بالإنجليزية]
   - o: 4 خيارات، كل خيار [النص العربي المشكول, المعنى بالإنجليزية]
   - a: رقم الإجابة الصحيحة (0 إلى 3)
   - why: تعليل تربوي قصير (${lang === 'en' ? 'in English' : 'بالعربية'}).`;

    const responseSchema = {
      type: 'OBJECT',
      properties: {
        t: { type: 'STRING' },
        tr: { type: 'STRING' },
        translit: { type: 'STRING' },
        glossary: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: { ar: { type: 'STRING' }, en: { type: 'STRING' } },
            required: ['ar', 'en']
          }
        },
        qs: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              q: { type: 'ARRAY', items: { type: 'STRING' } },
              o: { type: 'ARRAY', items: { type: 'ARRAY', items: { type: 'STRING' } } },
              a: { type: 'INTEGER' },
              why: { type: 'STRING' }
            },
            required: ['q', 'o', 'a', 'why']
          }
        }
      },
      required: ['t', 'tr', 'translit', 'glossary', 'qs']
    };

    const raw = await callGemini({
      apiKey,
      model,
      systemInstruction: `أنت مصمم اختبارات وتدريبات مهارات اللغة العربية لغير الناطقين بها.\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.65, responseMimeType: 'application/json', responseSchema }
    });
    return { status: 200, payload: safeJsonParse(raw) };
  }

  if (skill === 'speaking') {
    const prompt = `صمّم تدريب (التحدث) لمتعلم أجنبي في مستوى: ${skillLevelToCefr(levelKey)}.
المعيار اللغوي: ${cefrGuide(cefrCode)}
${topic ? `الموضوع المقترح: ${topic}` : 'اختر موقفًا تواصليًا واقعيًا مفيدًا للمتعلم الأجنبي.'}
المطلوب:
1. sh: 2-3 جمل نموذجية للترديد (Shadowing)، كل عنصر [الجملة العربية المشكولة, الترجمة الإنجليزية, النطق اللاتيني].
2. pr: [المطلوب في التحدث الحر بالعربية المشكولة, ترجمته بالإنجليزية].
3. ph: 3 عبارات بداية مساعدة بالعربية المشكولة (مثل: اِسْمِي …).
4. kw: 3 كلمات مفتاحية متوقعة بدون تشكيل (لمطابقة الطول والتراكيب).
5. need: عدد التراكيب المطلوبة (2).
6. min: الحد الأدنى للكلمات (${levelKey === 'beg' ? 8 : levelKey === 'mid' ? 22 : 45}).`;

    const responseSchema = {
      type: 'OBJECT',
      properties: {
        sh: { type: 'ARRAY', items: { type: 'ARRAY', items: { type: 'STRING' } } },
        pr: { type: 'ARRAY', items: { type: 'STRING' } },
        ph: { type: 'ARRAY', items: { type: 'STRING' } },
        kw: { type: 'ARRAY', items: { type: 'STRING' } },
        need: { type: 'INTEGER' },
        min: { type: 'INTEGER' }
      },
      required: ['sh', 'pr', 'ph', 'kw', 'need', 'min']
    };

    const raw = await callGemini({
      apiKey,
      model,
      systemInstruction: `أنت مدرّب محادثة عربية لغير الناطقين بها.\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.65, responseMimeType: 'application/json', responseSchema }
    });
    return { status: 200, payload: safeJsonParse(raw) };
  }

  // writing task generation
  const limits = levelKey === 'beg' ? { min: 8, max: 45, sents: 3, conn: 0, paras: 1 }
    : levelKey === 'mid' ? { min: 45, max: 100, sents: 4, conn: 2, paras: 1 }
    : { min: 95, max: 190, sents: 6, conn: 3, paras: 3 };

  const prompt = `صمّم مهمة (الكتابة) لمتعلم أجنبي في مستوى: ${skillLevelToCefr(levelKey)}.
المعيار اللغوي: ${cefrGuide(cefrCode)}
${topic ? `الموضوع المقترح: ${topic}` : 'اختر موضوع كتابة واقعي ومشوق مناسب للمستوى.'}
المطلوب:
1. pr: [نص المهمة بالعربية المشكولة, نص المهمة بالإنجليزية].
2. fr: 3-4 بدايات جمل جاهزة تساعد المتعلم الأجنبي (بالعربية المشكولة).
3. model: نموذج إجابة فصيح مشكول مناسب لعدد كلمات المستوى (${limits.min}–${limits.max} كلمة).`;

  const responseSchema = {
    type: 'OBJECT',
    properties: {
      pr: { type: 'ARRAY', items: { type: 'STRING' } },
      fr: { type: 'ARRAY', items: { type: 'STRING' } },
      model: { type: 'STRING' }
    },
    required: ['pr', 'fr', 'model']
  };

  const raw = await callGemini({
    apiKey,
    model,
    systemInstruction: `أنت مصمم مهام كتابة لمتعلمي العربية غير الناطقين بها.\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.65, responseMimeType: 'application/json', responseSchema }
  });

  const parsed = safeJsonParse(raw);
  return { status: 200, payload: Object.assign(parsed, limits) };
}

async function handleSpeakingEval({ apiKey, model, body }) {
  const levelKey = ['beg', 'mid', 'adv'].includes(body.level) ? body.level : 'beg';
  const promptText = String(body.prompt || '').slice(0, 400);
  const spokenText = String(body.text || '').trim().slice(0, 1500);
  const lang = body.lang === 'en' ? 'en' : 'ar';

  if (spokenText.length < 3) {
    return { status: 400, payload: { error: 'text_too_short' } };
  }

  const prompt = `قيّم إجابة التحدث التالية لمتعلم أجنبي في مستوى ${skillLevelToCefr(levelKey)}:
- السؤال / المطلوب: ${promptText}
- ما قاله أو كتبه المتعلم:
"""
${spokenText}
"""

المطلوب وفق القواعد التربوية:
1. clarityScore: درجة الوضوح والتواصل من 1 إلى 5.
2. praise: جملة تشجيعية تبرز ما أحسن فيه المتعلم (${lang === 'en' ? 'in English' : 'بالعربية'}).
3. betterWay: صياغة طبيعية فصيحة مشكولة ومختصرة لما قاله المتعلم ليتدرب على نطقها.
4. followUpQuestion: سؤال متابعة تفاعلي قصير بالعربية المشكولة (مع ترجمة إنجليزية مختصرة) لمواصلة الحوار معه.
5. tip: نصيحة نطقية أو تركيبية واحدة مناسبة لمستواه (${lang === 'en' ? 'in English' : 'بالعربية'}).`;

  const responseSchema = {
    type: 'OBJECT',
    properties: {
      clarityScore: { type: 'INTEGER' },
      praise: { type: 'STRING' },
      betterWay: { type: 'STRING' },
      followUpQuestion: { type: 'STRING' },
      tip: { type: 'STRING' }
    },
    required: ['clarityScore', 'praise', 'betterWay', 'followUpQuestion', 'tip']
  };

  const raw = await callGemini({
    apiKey,
    model,
    systemInstruction: `أنت معلم محادثة عربية ودود لغير الناطقين بها.\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.45, responseMimeType: 'application/json', responseSchema }
  });

  return { status: 200, payload: safeJsonParse(raw) };
}

async function handleFullLesson({ apiKey, model, body }) {
  const topic = String(body.topic || '').trim().slice(0, 140);
  const ageGroup = String(body.ageGroup || 'شباب وبالغون (16+ سنة)').trim().slice(0, 80);
  const learningGoal = String(body.learningGoal || 'التواصل اليومي').trim().slice(0, 100);
  const level = String(body.level || 'A1').trim().slice(0, 10);
  const notes = String(body.notes || '').trim().slice(0, 300);

  if (!topic) {
    return { status: 400, payload: { error: 'topic_required' } };
  }

  const mcqSchema = {
    type: 'OBJECT',
    properties: {
      type: { type: 'STRING' },
      question: { type: 'STRING' },
      options: { type: 'ARRAY', items: { type: 'STRING' } },
      answerIndex: { type: 'INTEGER' },
      explanation: { type: 'STRING' }
    },
    required: ['type', 'question', 'options', 'answerIndex', 'explanation']
  };

  const prompt = `صمّم درسًا متكاملًا ومخصصًا للغة العربية الفصحى لغير الناطقين بها وفق المواصفات التالية:
- موضوع الدرس: ${topic}
- عمر الطالب / الفئة العمرية: ${ageGroup}
- هدف التعلم: ${learningGoal}
- المعيار اللغوي المطلوب: ${cefrGuide(level)}
${notes ? `- توجيهات إضافية من المعلم: ${notes}` : ''}

تأكّد من ملاءمة الأسلوب والأمثلة والمواقف لعمر الطالب وهدفه بدقة، والتزم بالتشكيل الصحيح والواضح في كل النصوص العربية، مع الالتزام بالأعداد التالية حرفيًا:

1) plan (خطة الدرس):
   - title: عنوان الدرس
   - ageGroup: الفئة العمرية
   - learningGoal: هدف التعلم
   - level: رمز المستوى (${level})
   - duration: الزمن المقترح (مثلاً: 45 دقيقة)
   - objectives: 3-4 أهداف سلوكية وتواصلية واضحة تبدأ بـ (أن يتمكن المتعلم من...)
   - warmUp: تهيئة جذابة مناسبة للعمر والهدف
   - presentationSteps: 4-5 خطوات عملية متسلسلة لتنفيذ الدرس
   - assessment: أسلوب التقويم التكويني والختامي
   - homework: واجب منزلي عملي مناسب للعمر والهدف
   - teacherTip: ملحوظة تربوية للمعلم تراعي الفئة العمرية والهدف

2) vocabulary (6 مفردات محورية):
   لكل مفردة:
   - word: الكلمة العربية مشكولة
   - icon: رمز تعبيري (Emoji) معبر جدًا
   - meaningEn: معنى الكلمة بالإنجليزية
   - sentenceAr: جملة نموذجية واضحة ومشكولة توظف الكلمة نفسها
   - sentenceEn: ترجمة الجملة بالإنجليزية

3) عرض النص بشكلين مترابطين يوظفان المفردات والقاعدة:
   - dialogue: حوار طبيعي مشكول من 5-6 جمل [{ speaker, text }] مناسب لعمر الطالب وهدفه
   - paragraph: فقرة قراءة متماسكة مشكولة (60-100 كلمة) تعبر عن الموقف نفسه بأسلوب سردي
   - paragraphTranslation: ترجمة الفقرة بالإنجليزية

4) vocabQuestions (8 أسئلة موضوعية متنوعة بالضبط على مستوى المفردات):
   نوّع بين: اختيار المعنى، إكمال الفراغ (_____), المرادف/المضاد، والتوظيف في سياق. كل سؤال 4 خيارات مع answerIndex (0..3) وexplanation موجز.

5) readingQuestions (8 أسئلة موضوعية متنوعة بالضبط لفهم النص المقروء - الحوار والفقرة):
   نوّع بين: الفكرة الرئيسة، تفاصيل مباشرة، صح أو خطأ (خيارين: صح / خطأ)، استنتاج، ودلالة عبارة من النص. مع answerIndex وexplanation موجز.

6) grammar (عرض يسير لقاعدة أو تركيب لغوي من الدرس مناسب للمستوى):
   - title: اسم القاعدة أو التركيب
   - explanation: شرح يسير ومباشر ومبسّط جدًا بالعربية
   - examples: 3 أمثلة مشكولة [{ ar, en }]
   - tip: تنبيه سريع يثبّت القاعدة

7) grammarQuestions (5 أسئلة موضوعية متنوعة بالضبط تطبيقية على القاعدة):
   نوّع بين: اختر الصيغة الصحيحة، أكمل الفراغ، صحّح التركيب، صواب/خطأ نحوي. مع answerIndex وexplanation.

8) skillsPractice (تدريبات على المهارات الأربعة مرتبطة بالدرس):
   - listening: { audioText: جملتان أو نص قصير مسموع مشكول, question: سؤال استيعاب, options: [3-4 خيارات], answerIndex: 0..3 }
   - speaking: { shadowPhrases: [جملتان للترديد مشكولتان], prompt: موقف تحدّث تطبيقي مناسب للعمر والهدف, starterPhrases: [3 بدايات مساعدة] }
   - reading: { prompt: مهمة قراءة موجهة من نص الدرس, focusTip: نصيحة قرائية }
   - writing: { prompt: مهمة كتابة تطبيقية قصيرة مرتبطة بالدرس, starters: [3 بدايات], minWords: ${level === 'A1' ? 12 : level === 'A2' ? 25 : 45} }`;

  const responseSchema = {
    type: 'OBJECT',
    properties: {
      plan: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          ageGroup: { type: 'STRING' },
          learningGoal: { type: 'STRING' },
          level: { type: 'STRING' },
          duration: { type: 'STRING' },
          objectives: { type: 'ARRAY', items: { type: 'STRING' } },
          warmUp: { type: 'STRING' },
          presentationSteps: { type: 'ARRAY', items: { type: 'STRING' } },
          assessment: { type: 'STRING' },
          homework: { type: 'STRING' },
          teacherTip: { type: 'STRING' }
        },
        required: ['title', 'ageGroup', 'learningGoal', 'level', 'duration', 'objectives', 'warmUp', 'presentationSteps', 'assessment', 'homework', 'teacherTip']
      },
      vocabulary: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            word: { type: 'STRING' },
            icon: { type: 'STRING' },
            meaningEn: { type: 'STRING' },
            sentenceAr: { type: 'STRING' },
            sentenceEn: { type: 'STRING' }
          },
          required: ['word', 'icon', 'meaningEn', 'sentenceAr', 'sentenceEn']
        }
      },
      dialogue: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            speaker: { type: 'STRING' },
            text: { type: 'STRING' }
          },
          required: ['speaker', 'text']
        }
      },
      paragraph: { type: 'STRING' },
      paragraphTranslation: { type: 'STRING' },
      vocabQuestions: { type: 'ARRAY', items: mcqSchema },
      readingQuestions: { type: 'ARRAY', items: mcqSchema },
      grammar: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          explanation: { type: 'STRING' },
          examples: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: { ar: { type: 'STRING' }, en: { type: 'STRING' } },
              required: ['ar', 'en']
            }
          },
          tip: { type: 'STRING' }
        },
        required: ['title', 'explanation', 'examples', 'tip']
      },
      grammarQuestions: { type: 'ARRAY', items: mcqSchema },
      skillsPractice: {
        type: 'OBJECT',
        properties: {
          listening: {
            type: 'OBJECT',
            properties: {
              audioText: { type: 'STRING' },
              question: { type: 'STRING' },
              options: { type: 'ARRAY', items: { type: 'STRING' } },
              answerIndex: { type: 'INTEGER' }
            },
            required: ['audioText', 'question', 'options', 'answerIndex']
          },
          speaking: {
            type: 'OBJECT',
            properties: {
              shadowPhrases: { type: 'ARRAY', items: { type: 'STRING' } },
              prompt: { type: 'STRING' },
              starterPhrases: { type: 'ARRAY', items: { type: 'STRING' } }
            },
            required: ['shadowPhrases', 'prompt', 'starterPhrases']
          },
          reading: {
            type: 'OBJECT',
            properties: {
              prompt: { type: 'STRING' },
              focusTip: { type: 'STRING' }
            },
            required: ['prompt', 'focusTip']
          },
          writing: {
            type: 'OBJECT',
            properties: {
              prompt: { type: 'STRING' },
              starters: { type: 'ARRAY', items: { type: 'STRING' } },
              minWords: { type: 'INTEGER' }
            },
            required: ['prompt', 'starters', 'minWords']
          }
        },
        required: ['listening', 'speaking', 'reading', 'writing']
      }
    },
    required: ['plan', 'vocabulary', 'dialogue', 'paragraph', 'paragraphTranslation', 'vocabQuestions', 'readingQuestions', 'grammar', 'grammarQuestions', 'skillsPractice']
  };

  const raw = await callGemini({
    apiKey,
    model,
    systemInstruction: `أنت كبير مصممي مناهج اللغة العربية الفصحى لغير الناطقين بها في منصة «رُبى العربية».\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.6,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json',
      responseSchema
    }
  });

  return { status: 200, payload: safeJsonParse(raw) };
}

async function handleRemedial({ apiKey, model, body }) {
  const level = String(body.level || 'A1').trim().slice(0, 6);
  const ageMode = body.ageMode === 'kids' ? 'أطفال (6–12 سنة) بأسلوب مرح وبسيط وتشجيعي جدًا' : 'متعلمون كبار أو ناشئة بأسلوب منهجي واضح ومشجّع';
  const focusCategory = String(body.focusCategory || '').trim().slice(0, 32);
  const catNames = {
    vocab: 'المفردات والمعاني',
    grammar: 'النحو والكتابة والمطابقة',
    tashkeel: 'التشكيل وضبط الحركات',
    pronunciation: 'النطق ومخارج الأصوات',
    reading: 'الفهم القرائي واستخراج المعاني',
    sentence: 'تركيب الجملة وترتيب الكلمات'
  };
  const focusLabel = catNames[focusCategory] || 'جميع الأخطاء المرصودة';
  const lang = body.lang === 'en' ? 'en' : 'ar';
  const errors = Array.isArray(body.studentErrors) ? body.studentErrors.slice(0, 20) : [];
  const errLines = errors.map((e, i) => `${i + 1}. [${e.category || 'vocab'}] المطلوب: "${e.prompt || e.prompt_text || ''}" | الصواب: "${e.expected || e.expected_answer || ''}" | إجابة الطالب: "${e.actual || e.student_answer || ''}"`).join('\n');

  const prompt = `بصفتك خبير علاج صعوبات تعلّم اللغة العربية الفصحى لغير الناطقين بها في «رُبى العربية»:
المستوى: ${level} (${cefrGuide(level)})
الفئة: ${ageMode}
نوع الخطأ المستهدف في هذه الخطة العلاجية: ${focusLabel}
لغة الشرح والتوجيه المساعد: ${lang === 'en' ? 'الإنجليزية الميسرة للتوضيح + الفصحى المشكولة للأمثلة والتدريبات' : 'العربية الفصحى الميسرة والمشكولة'}

أخطاء المتعلم المرصودة مؤخرًا:
${errLines || `بناء برنامج علاجي مركز وممتع لمعالجة محور «${focusLabel}» في مستوى ${level}.`}

أنشئ خطة علاجية متكاملة تسير وفق الترتيب التربوي: (أولًا: عرض تعليمي تفاعلي من 4 شرائح، ثانيًا: تدريبات تطبيقية مركّزة، ثالثًا: مفردات للألعاب وتوجيه للمعلم) بالبنية JSON التالية:
- diagnosisSummary: تشخيص تربوي لطيف في سطرين يوضح نوع الخطأ المحدد وسبب حدوثه وكيف يتجاوزه المتعلم بسهولة.
- encouragement: عبارة تشجيعية دافئة للمتعلم.
- presentationSlides: مصفوفة من 4 شرائح للعرض التعليمي العلاجي قبل التدريبات بالترتيب التالي:
  1) الشريحة 1: تشخيص الخطأ بوضوح (title, badge, body, wrongExample, rightExample, keyTip, examples [2-3 جمل مشكولة])
  2) الشريحة 2: شرح القاعدة الذهبية المبسطة للحل (title, badge, body, wrongExample, rightExample, keyTip, examples)
  3) الشريحة 3: أمثلة سياقية مشكولة بالكامل للتثبيت (title, badge, body, wrongExample, rightExample, keyTip, examples)
  4) الشريحة 4: خلاصة المقارنة السريعة قبل بدء التدريب (title, badge, body, wrongExample, rightExample, keyTip, examples)
- priorityAreas: مصفوفة من 2 إلى 3 محاور علاجية (title, category, explanation, exampleWrong, exampleRight).
- drills: 6 أسئلة موضوعية علاجية (question, options [3 خيارات], answerIndex, explanation, category) مرتبطة مباشرة بمحتوى العرض التعليمي ونوع الخطأ المستهدف.
- vocabPack: 5 كلمات/عبارات علاجية مشكولة (word, meaningEn, icon, sentenceAr) لتحويلها مباشرة إلى ألعاب تفاعلية.
- teacherAdvice: نصيحة عملية للمعلم الحقيقي لتطبيقها في الحصة المباشرة القادمة (30 دقيقة).`;

  const responseSchema = {
    type: 'OBJECT',
    properties: {
      diagnosisSummary: { type: 'STRING' },
      encouragement: { type: 'STRING' },
      presentationSlides: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            badge: { type: 'STRING' },
            body: { type: 'STRING' },
            wrongExample: { type: 'STRING' },
            rightExample: { type: 'STRING' },
            keyTip: { type: 'STRING' },
            examples: { type: 'ARRAY', items: { type: 'STRING' } }
          },
          required: ['title', 'badge', 'body', 'wrongExample', 'rightExample', 'keyTip', 'examples']
        }
      },
      priorityAreas: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            category: { type: 'STRING' },
            explanation: { type: 'STRING' },
            exampleWrong: { type: 'STRING' },
            exampleRight: { type: 'STRING' }
          },
          required: ['title', 'category', 'explanation', 'exampleWrong', 'exampleRight']
        }
      },
      drills: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            question: { type: 'STRING' },
            options: { type: 'ARRAY', items: { type: 'STRING' } },
            answerIndex: { type: 'INTEGER' },
            explanation: { type: 'STRING' },
            category: { type: 'STRING' }
          },
          required: ['question', 'options', 'answerIndex', 'explanation', 'category']
        }
      },
      vocabPack: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            word: { type: 'STRING' },
            meaningEn: { type: 'STRING' },
            icon: { type: 'STRING' },
            sentenceAr: { type: 'STRING' }
          },
          required: ['word', 'meaningEn', 'icon', 'sentenceAr']
        }
      },
      teacherAdvice: { type: 'STRING' }
    },
    required: ['diagnosisSummary', 'encouragement', 'presentationSlides', 'priorityAreas', 'drills', 'vocabPack', 'teacherAdvice']
  };

  const raw = await callGemini({
    apiKey,
    model,
    systemInstruction: `أنت اختصاصي بناء البرامج العلاجية لتعليم العربية الفصحى.\n${PEDAGOGICAL_CORE}${body._adaptiveNote || ''}`,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.55,
      maxOutputTokens: 4096,
      responseMimeType: 'application/json',
      responseSchema
    }
  });

  return { status: 200, payload: safeJsonParse(raw) };
}

module.exports = async function handler(req, res) {
  setCors(res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const apiKey = cleanEnv(process.env.GEMINI_API_KEY);
  const configuredModel = cleanEnv(process.env.GEMINI_MODEL);
  const model = resolveModel(configuredModel);

  if (req.method === 'GET') {
    const info = {
      ok: true,
      assistant: 'المساعد الذكي مداد العربية',
      apiKeyConfigured: Boolean(apiKey),
      apiKeyLength: apiKey.length,
      configuredModel: configuredModel || null,
      model
    };
    const isProbe = (req.url || '').includes('probe=1');
    if (isProbe && apiKey) {
      try {
        const sample = await callGemini({
          apiKey,
          model,
          contents: [{ role: 'user', parts: [{ text: 'قل: جاهز' }] }],
          generationConfig: { maxOutputTokens: 20 }
        });
        return res.status(200).json(Object.assign(info, { probeOk: true, sample }));
      } catch (e) {
        return res.status(200).json(Object.assign(info, { probeOk: false, probeStatus: e.status || 500, probeError: e.message }));
      }
    }
    return res.status(200).json(info);
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  if (!apiKey) {
    return res.status(503).json({
      error: 'missing_api_key',
      message: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.'
    });
  }

  const body = await parseBodyAsync(req);
  const mode = String(body.mode || '').trim();
  const quotaSnap = getQuotaSnapshot(req);

  if (GENERATOR_MODES.has(mode) && !quotaSnap.isPro && quotaSnap.used >= quotaSnap.limit) {
    return res.status(402).json({
      error: 'quota_exceeded',
      message: 'لقد استهلكت التوليدات المجانية اليومية. يتجدد الرصيد غدًا أو يمكنك الاشتراك الشهري للمتابعة بلا حدود.',
      quota: quotaSnap
    });
  }

  try {
    body._adaptiveNote = await buildAdaptiveMemory(body);
    let result;
    if (mode === 'chat') {
      result = await handleChat({ apiKey, model, body });
    } else if (mode === 'content') {
      result = await handleContent({ apiKey, model, body });
    } else if (mode === 'writing') {
      result = await handleWriting({ apiKey, model, body });
    } else if (mode === 'lesson_prep') {
      result = await handleLessonPrep({ apiKey, model, body });
    } else if (mode === 'exercises') {
      result = await handleExercises({ apiKey, model, body });
    } else if (mode === 'skill_task') {
      result = await handleSkillTask({ apiKey, model, body });
    } else if (mode === 'speaking_eval') {
      result = await handleSpeakingEval({ apiKey, model, body });
    } else if (mode === 'full_lesson') {
      result = await handleFullLesson({ apiKey, model, body });
    } else if (mode === 'remedial') {
      result = await handleRemedial({ apiKey, model, body });
    } else {
      return res.status(400).json({ error: 'unsupported_mode', receivedMode: mode || null });
    }

    let interactionId = null;
    if (result.status >= 200 && result.status < 300 && getSupabaseConfig().enabled) {
      const logRes = await sbRequest('ai_interactions', {
        method: 'POST',
        body: {
          anon_id: String(body.anonId || 'anon').slice(0, 64),
          mode,
          topic: String(body.topic || body.title || '').slice(0, 200),
          level: String(body.level || 'A1').slice(0, 8),
          program: String(body.program || body.learningGoal || 'general').slice(0, 32),
          request_payload: { topic: body.topic || body.title || '', level: body.level || '' },
          ai_response: result.payload,
          rating: 0
        }
      }).catch(() => ({ ok: false }));
      if (logRes.ok && Array.isArray(logRes.data) && logRes.data[0]) {
        interactionId = logRes.data[0].id;
      }
    }

    const updatedQuota = (GENERATOR_MODES.has(mode) && result.status >= 200 && result.status < 300)
      ? recordGenerationUse(req, res, quotaSnap)
      : quotaSnap;
    const outPayload = (result.payload && typeof result.payload === 'object' && !Array.isArray(result.payload))
      ? Object.assign({}, result.payload, { _quota: updatedQuota, _interactionId: interactionId })
      : result.payload;

    return res.status(result.status).json(outPayload);
  } catch (err) {
    console.error('[Roba AI Error]', mode, err.message);
    const isKeyErr = /api key|API_KEY_INVALID|API_KEY_HTTP_REFERRER_BLOCKED/i.test(err.message || '');
    return res.status(err.status && err.status >= 400 && err.status < 600 ? err.status : 502).json({
      error: isKeyErr ? 'invalid_api_key' : 'ai_request_failed',
      message: err.message || 'Upstream Gemini request failed'
    });
  }
};
