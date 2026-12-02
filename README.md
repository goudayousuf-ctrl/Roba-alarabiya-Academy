# رُبى العربية — Roba Alarabiya Academy (Vercel + Gemini AI)

نسخة محدّثة ومطوّرة من منصة **رُبى العربية** مربوطة بـ **Google Gemini** عبر Vercel Serverless Function (`/api/ai`) وفق **القواعد التربوية ومعايير تعليم اللغات (CEFR / ACTFL)** وبمنهج **الفصحى المعاصرة فقط (MSA-Only)**.

## الملفات الرئيسية
- `index.html`: الواجهة الكاملة (بما في ذلك جميع التحديثات الأخيرة + قسم المهارات اللغوية الأربع المطور لغير الناطقين بالعربية عبر 3 مستويات: مبتدئ، متوسط، متقدم).
- `api/ai.js`: خادم وسيط آمن على Vercel يتصل بـ Google Gemini في:
  - `chat`: الرد الآلي التربوي (مساعد رُبى الإرشادي)
  - `content`: مختبر المحتوى الذكي للمعلم (توليد المفردات، الجمل، الفقرة، الحوار، التمارين، وفهم المقروء)
  - `lesson_prep`: تحضير حصة تواصلية متكاملة من 7 مراحل للمعلم
  - `exercises`: توليد تمارين ذكية تفاعلية
  - `skill_task`: توليد تدريبات مخصصة للمهارات الأربع (استماع، تحدث، قراءة، كتابة) حسب المستوى
  - `speaking_eval`: تقييم وتوجيه مهارة التحدث للمتعلم الأجنبي
  - `writing`: التقييم والتصحيح التربوي للكتابة وفق معايير CEFR
- `vercel.json` و `package.json`: إعدادات النشر المباشر على Vercel بدون أي مكتبات خارجية.

## خطوات تحديث الموقع المنشور على Vercel وربطه بـ Gemini
1. افتح مستودع المشروع المرتبط بموقع `roba-alarabiya-academy.vercel.app` (على GitHub أو من لوحة Vercel).
2. ارفع الملفات الموجودة في هذا المجلد (`index.html`, `api/ai.js`, `vercel.json`, `package.json`, `.gitignore`, `.env.example`, `README.md`) مكان النسخة السابقة واعمل Commit / Redeploy.
3. من لوحة **Vercel Dashboard** → اختر مشروع `roba-alarabiya-academy` → **Settings** → **Environment Variables**:
   - أضف متغيرًا جديدًا:
     - **Name:** `GEMINI_API_KEY`
     - **Value:** مفتاح Gemini API الخاص بك (من Google AI Studio)
     - حدّد البيئات: `Production`, `Preview`, `Development`
   - (اختياري) أضف `GEMINI_MODEL` بقيمة `gemini-3.5-flash-lite` (واحذف أي قيمة قديمة مثل `gemini-2.0-flash` لأنها أُوقفت).
4. اذهب إلى تبويب **Deployments** واضغط **Redeploy** على آخر نشر لتفعيل متغير البيئة الجديد.

> ملاحظة أمنية: مفتاح `GEMINI_API_KEY` يُحفظ في الخادم فقط داخل Vercel ولا يظهر إطلاقًا في كود المتصفح (`index.html`).
