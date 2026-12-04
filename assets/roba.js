function playSound(type){
  if (window.QUIET || (typeof QUIET !== 'undefined' && QUIET)) return;
  try{
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    const ctx = (window.__ac = window.__ac || new (window.AudioContext || window.webkitAudioContext)()); if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    const now = ctx.currentTime;
    const presets = {
      click:{f:[440,880],d:.1,g:.1},
      flip:{f:[300,600],d:.15,g:.15},
      success:{f:[523.25,659.25,783.99],d:.4,g:.15},
      error:{f:[180,120],d:.3,g:.2,t:'sawtooth'},
      ai:{f:[660,880,1100],d:.3,g:.12}
    };
    const p = presets[type] || presets.click;
    if(p.t) osc.type = p.t;
    osc.frequency.setValueAtTime(p.f[0],now);
    p.f.slice(1).forEach((f,i)=>osc.frequency.setValueAtTime(f,now+(i+1)*(p.d/2)));
    gain.gain.setValueAtTime(p.g,now);
    gain.gain.exponentialRampToValueAtTime(.01,now+p.d);
    osc.start(now); osc.stop(now+p.d);
  }catch(e){}
}
/* ============================================================
   ROBA ACADEMY v3.1 — LIVE TEACHING & AI SUPPORT INTEGRATION
   ============================================================ */

/* ---------- TOAST ---------- */
let toastTimer;
let QUIET=false;
function goBook(){ document.getElementById('book').scrollIntoView({behavior:'smooth'}); }
function showToast(msg){
  if (QUIET) return;
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), 3000);
}

/* ---------- PROGRAMS ---------- */
const PROGRAMS = [
  { id:'school', letter:'ط', name:'School Students', ar:'لطلاب المدارس',
    desc:'Specialized live programs with certified teachers strengthening Arabic fundamentals across school stages.',
    arDesc:'برامج مباشرة مع معلمين معتمدين تقوّي أساسيات العربية لطلاب المدارس في مختلف المراحل.',
    skills:[
      { t:'Grammar Foundations', ar:'أساسيات النحو', d:'إعراب وجمل مع معلم مباشر' },
      { t:'Reading & Writing', ar:'القراءة والكتابة', d:'قراءة نصوص وتصحيح تفاعلي' },
      { t:'Vocabulary Building', ar:'بناء المفردات', d:'معجم وتدريبات سياقية حية' },
      { t:'Exam Preparation', ar:'التحضير للامتحانات', d:'مراجعات واختبارات وزارية' }
    ]
  },
  { id:'adults', letter:'ب', name:'Adults', ar:'للبالغين',
    desc:'Flexible live courses focused on conversation and practical needs with expert native tutors.',
    arDesc:'دورات مباشرة مرنة تركّز على المحادثة والاحتياجات العملية مع معلمين خبراء.',
    skills:[
      { t:'Conversational Arabic', ar:'العربية المحادثة', d:'حوارات حية وممارسات يومية' },
      { t:'Business Arabic', ar:'عربية الأعمال', d:'مراسلات واجتماعات مهنية' },
      { t:'Media Arabic', ar:'عربية الإعلام', d:'قراءة وتحليل إخباري' },
      { t:'Travel Arabic', ar:'عربية السفر', d:'محادثات السفر والسياحة' }
    ]
  },
  { id:'special', letter:'خ', name:'Special Programs', ar:'برامج خاصة',
    desc:'Customized live tracks for individual goals or specialized fields, such as diplomatic Arabic.',
    arDesc:'مسارات مباشرة مخصّصة حسب أهدافك أو مجالك الخاص مثل العربية الدبلوماسية.',
    skills:[
      { t:'Diplomatic Arabic', ar:'العربية الدبلوماسية', d:'مصطلحات ومفاوضات' },
      { t:'Academic Arabic', ar:'العربية الأكاديمية', d:'كتابة وبحث علمي' },
      { t:'Medical Arabic', ar:'العربية الطبية', d:'مصطلحات وتشخيص إكلينيكي' },
      { t:'Legal Arabic', ar:'العربية القانونية', d:'صياغة عقود وقضايا' }
    ]
  },
  { id:'quran', letter:'ق', name:'Quran & Tajweed', ar:'القرآن والتجويد',
    desc:'Learn to read the Holy Quran correctly with certified Quran tutors mastering Tajweed rules.',
    arDesc:'تعلّم قراءة القرآن الكريم مع معلمين مجازين وإتقان تام لأحكام التجويد.',
    skills:[
      { t:'Tajweed Rules', ar:'أحكام التجويد', d:'تطبيق عملي مباشر للأحكام' },
      { t:'Recitation', ar:'التلاوة', d:'تحسين الصوت وتصحيح المخارج' },
      { t:'Memorization', ar:'الحفظ', d:'متابعة حفظ مرنة مع المعلم' },
      { t:'Tafsir Basics', ar:'أساسيات التفسير', d:'فهم المعاني بسلاسة' }
    ]
  },
  { id:'islamic', letter:'د', name:'Islamic Studies', ar:'الدراسات الإسلامية',
    desc:'Understand creed, Fiqh, and Seerah with specialized scholars in live interactive sessions.',
    arDesc:'فهم العقيدة والفقه والسيرة مع معلمين متخصصين في جلسات مباشرة تفاعلية.',
    skills:[
      { t:'Aqeedah (Creed)', ar:'العقيدة', d:'أركان الإيمان وفهم الأصول' },
      { t:'Fiqh (Jurisprudence)', ar:'الفقه', d:'أحكام العبادات والمعاملات' },
      { t:'Seerah (Biography)', ar:'السيرة النبوية', d:'دروس من حياة النبي ﷺ' },
      { t:'Hadith Studies', ar:'علوم الحديث', d:'فهم المتون والأسانيد' }
    ]
  }
];

function renderPrograms(){
  const grid = document.getElementById('programsGrid');
  if(!grid) return;
  grid.innerHTML = PROGRAMS.map(p => `
    <div class="program-card" onclick="playSound('click'); selectProgram('${p.id}')" data-pid="${p.id}">
      <div class="program-letter arabic">${p.letter}</div>
      <h3>${p.name}</h3>
      <div class="ar-name">${p.ar}</div>
      <p>${currentLang === 'en' ? p.desc : p.arDesc}</p>
    </div>
  `).join('');
}

function selectProgram(id, quiet){
  const p = PROGRAMS.find(x => x.id === id);
  const detail = document.getElementById('programDetail');
  if(!p || !detail) return;
  document.querySelectorAll('.program-card').forEach(c => c.classList.remove('active'));
  document.querySelector(`.program-card[data-pid="${id}"]`)?.classList.add('active');
  detail.innerHTML = `
    <h3>${p.name} — <span class="ar-title">${p.ar}</span></h3>
    <p style="color:#5b5346; margin-bottom:14px;">${currentLang === 'en' ? p.desc : p.arDesc}</p>
    <div style="display:flex; flex-wrap:wrap; gap:10px;">
      <button class="btn-primary" onclick="playSound('success'); goBook()">
        ✅ ${currentLang === 'en' ? 'Book Live Session for this Program' : 'احجز حصة مباشرة لهذا البرنامج'}
      </button>
      <button class="btn-ai" onclick="playSound('click'); generateForProgram('${p.id}')">
        ✨ ${currentLang === 'en' ? 'Generate Sample Lesson (Midad Al-Arabiya)' : 'ولّد درسًا تجريبيًا عبر المساعد الذكي مداد العربية'}
      </button>
    </div>
    <div class="game-link-bar">
      <span class="glb-txt">🎮 ${currentLang === 'en' ? 'Link this program directly to interactive games:' : 'اربط هذا المسار مباشرة بالأنشطة والألعاب التعليمية:'}</span>
      <div class="glb-btns">
        <button type="button" class="btn-kids" onclick="playSound('click'); syncProgramToGames('${p.id}','kids')">🧒 ${currentLang === 'en' ? 'Kids Games' : 'ألعاب الصغار'}</button>
        <button type="button" class="btn-adults" onclick="playSound('click'); syncProgramToGames('${p.id}','adults')">🎓 ${currentLang === 'en' ? 'Adults Games' : 'ألعاب الكبار'}</button>
      </div>
    </div>
    <div class="program-skills">
      ${p.skills.map(s => `<div class="skill-chip"><b>${currentLang === 'en' ? s.t : s.ar}</b><span>${s.d}</span></div>`).join('')}
    </div>
  `;
  detail.classList.add('active');
  if(!quiet) detail.scrollIntoView({ behavior:'smooth', block:'nearest' });
}

function generateForProgram(pid){
  const presets = {
    school: { title:'الْمَدْرَسَةُ وَالْمَوَادُّ الدِّرَاسِيَّةُ', level:'A2' },
    adults: { title:'فِي المَقْهَى وَالحِوَارُ اليَوْمِيُّ', level:'A2' },
    special: { title:'مُقَابَلَةُ العَمَلِ وَالمُرَاسَلَاتُ الرَّسْمِيَّةُ', level:'B2' },
    quran: { title:'آدَابُ التِّلَاوَةِ وَتَدَبُّرُ القُرْآنِ', level:'B1' },
    islamic: { title:'الأَمَانَةُ وَحُسْنُ الخُلُقِ فِي السِّيرَةِ', level:'B1' }
  };
  const pr = presets[pid] || presets.school;
  switchView('studio', 'lab');
  const autoTab = document.querySelector('.level-tab[onclick*="auto"]');
  if(autoTab) switchInputMode('auto', autoTab);
  const tEl = document.getElementById('autoLessonTitle');
  const lEl = document.getElementById('autoLessonLevel');
  const pEl = document.getElementById('autoLessonProgram');
  if(tEl) tEl.value = pr.title;
  if(lEl) lEl.value = pr.level;
  if(pEl) pEl.value = pid === 'islamic' ? 'quran' : pid;
  aiLesson();
}

/* ---------- TRANSLATIONS ---------- */
const TRANSLATIONS = {
  ar: {
    'nav.programs':'البرامج', 'nav.ai':'الذكاء', 'nav.lab':'مختبر المحتوى', 'nav.fullLesson':'درس متكامل', 'nav.games':'الألعاب (10)', 'nav.dash':'لوحة التقدم', 'nav.assistant':'المساعد',
    'common.copy':'نسخ المحتوى', 'common.downloadWord':'تحميل Word', 'common.downloadTxt':'تحميل نص', 'common.close':'إغلاق',
    'fl.eyebrow':'مصمّم الدرس المتكامل · المساعد الذكي مداد العربية',
    'fl.title':'توليد درس متكامل وفق عمر الطالب وهدفه',
    'fl.desc':'أنشئ خطة درس كاملة ودرسًا تفاعليًا مبنيًا عليها (بطاقات مفردات منقلبة، حوار وفقرة، 8 أسئلة مفردات، 8 أسئلة فهم مقروء، قاعدة نحوية مع 5 أسئلة، وتدريبات للمهارات الأربع) مع إمكانية التعديل والنسخ والتنزيل.',
    'fl.topicLabel':'موضوع الدرس:', 'fl.ageLabel':'عمر الطالب / الفئة العمرية:',
    'fl.goalLabel':'الهدف من تعلّم العربية:', 'fl.levelLabel':'المستوى اللغوي (CEFR):',
    'fl.notesLabel':'توجيهات إضافية للمعلم (اختياري):', 'fl.presets':'نماذج جاهزة للتوليد:',
    'fl.generate':'توليد الدرس المتكامل — المساعد الذكي مداد العربية',
    'fl.copy':'نسخ الدرس كاملًا', 'fl.dlDoc':'تحميل Word (.doc)', 'fl.dlHtml':'تحميل للطباعة (.html)', 'fl.dlTxt':'تحميل نص (.txt)', 'fl.edit':'تعديل الدرس',
    'fl.s1':'خطة الدرس التربوية', 'fl.s2':'مفردات الدرس (بطاقات متتابعة منقلبة)', 'fl.s3':'عرض النص بشكلين (حوار وفقرة)',
    'fl.s4':'أسئلة على مستوى المفردات (8 أسئلة موضوعية متنوعة)', 'fl.s5':'أسئلة فهم النص المقروء (8 أسئلة موضوعية متنوعة)',
    'fl.s6':'عرض يسير للقاعدة أو التركيب + 5 أسئلة تطبيقية', 'fl.s7':'تدريبات على المهارات الأربعة',
    'hero.eyebrow':'منصة تعليمية مباشرة بمعلمين حقيقيين · مدعومة بالذكاء الاصطناعي',
    'hero.title':'تعلّم', 'hero.title2':'مع معلمين حقيقيين وبإشراف ذكي',
    'hero.desc':'رُبى العربية منصة تعليمية مباشرة عبر الإنترنت بمعلمين معتمدين، نوظف الذكاء الاصطناعي لخدمة المعلم والطالب والمشرف — لنقدم تجربة تعليمية حية ومخصصة.',
    'hero.start':'احجز درسك المباشر الآن', 'hero.try':'استفسر من المساعد الذكي',
    'hero.games':'ألعاب وتدريبات', 'hero.programs':'برامج متخصصة', 'hero.teachers':'معلمون حقيقيون', 'hero.free':'تعليم مباشر تفاعلي',
    'hero.smart':'تعليم حي ومباشر', 'hero.wordOfDay':'كلمة اليوم الحية',
    'hero.ai':'معلمك الحقيقي والذكاء الاصطناعي:', 'hero.aiDesc':'تلقَّ توجيهاً مباشراً من معلمك، بينما يساعد الذكاء الاصطناعي في تحليل نطقك ومتابعة تقدمك.',
    'hero.listen':'اسمع', 'hero.pronounce':'نطق', 'hero.deckHint':'↻ اضغط على البطاقة لتجديد الكلمة',
    'programs.eyebrow':'المسارات التعليمية المباشرة',
    'programs.title':'برامج مصممة مع معلمين خبراء',
    'programs.desc':'مهما كان هدفك — دراسة مدرسية، محادثة للبالغين، قرآن وتجويد، أو دراسات إسلامية — سيتولى معلمون حقيقيون تدريسك بشكل مباشر ومخصص.',
    'ai.eyebrow':'تقنيات داعمة · AI Support Layer', 'ai.title':'الذكاء الاصطناعي في خدمة المعلم والطالب والمشرف',
    'ai.desc':'لا نستبدل المعلم البشري، بل نوظف الذكاء الاصطناعي لمساعدة المعلمين في إعداد الدروس، مساعدة الطلاب في المتابعة، وتزويد المشرفين بتقارير دقيقة.',
    'ai.c1t':'دعم المعلم الحقيقي', 'ai.c1d':'أدوات ذكية توفر على المعلم وقتاً في تحضير التمارين، وتمنحه رؤى فورية عن مستويات طلابه.',
    'ai.c2t':'تحليل النطق للممارسة', 'ai.c2d':'تقنية تعرّف صوتي تتيح للطالب التدرب خارج الحصة وقياس دقة نطقك مع تقارير للمعلم.',
    'ai.c3t':'متابعة إشرافية دقيقة', 'ai.c3d':'تزود المشرفين بتحليلات شاملة لأداء الفصول والتقدم العام لدعم جودة التعليم المباشر.',
    'ai.c4t':'توليد تمارين ذكية', 'ai.c4d':'مساعدة المعلم في توليد تدريبات وألعاب تفاعلية مخصصة لكل درس بنقرة زر واحدة.',
    'ai.c5t':'تقارير أداء فورية', 'ai.c5d':'لوحة بيانات تتبع تفصيلية تدعم ولي الأمر والمشرف في معرفة نقاط القوة والاحتياج.',
    'ai.c6t':'مكتبة صوتية ونصوص', 'ai.c6d':'دعم المواد التعليمية بتسجيلات ونطق أصلي واضح يخدم الحصص المباشرة والواجبات.',
    'lab.eyebrow':'مختبر المحتوى الذكي للمعلم',
    'lab.title':'ساعد معلمك في صياغة محتوى الدرس',
    'lab.desc':'يمكن للمعلمين والمشرفين إدخال المفردات أو عنوان الدرس، وسيقوم المحرك الذكي بتوليد الأنشطة والتمارين الداعمة للدروس الحية.',
    'lab.manual':'محتوى الدرس اليدوي', 'lab.auto':'التوليد الذكي للمحتوى',
    'lab.vocabLabel':'1. المفردات الجديدة (مفصولة بفواصل):', 'lab.sentLabel':'2. الجمل (مفصولة بنقاط):',
    'lab.paraLabel':'3. الفقرة أو النص:', 'lab.dialLabel':'4. الحوار (بصيغة: اسم:نصّ|اسم:نصّ):',
    'lab.autoTitle':'عنوان الدرس:', 'lab.autoLevel':'المستوى اللغوي:',
    'lab.autoProg':'المسار التعليمي:', 'lab.autoNotes':'توجيهات المعلم (اختياري):', 'lab.quickTopics':'موضوعات مقترحة:',
    'lab.apply':'تحديث وتطبيق المحتوى على التدريبات والألعاب',
    'lab.vocabTitle':'بطاقات المفردات التفاعلية للدرس', 'lab.flipHint':'(اضغط لقلب البطاقة 🔄)', 'lab.listen':'اسمع',
    'lab.prev':'السابقة', 'lab.next':'التالية',
    'lab.sentTitle':'بطاقات الجمل الحية', 'lab.dialTitle':'قسم الحوار التفاعلي للحصة',
    'lab.dialDesc':'حوار سياقي يُستخدم في الحصص الحية مع المعلم، مع إمكانية الاستماع لكل جملة:',
    'lab.skillsTitle':'المهارات اللغوية الأربع مع المعلم',
    'lab.skillsDesc':'تطوير مهارات الاستماع، التحدث المباشر، القراءة، والكتابة خلال الحصص الحية.',
    'lab.exTitle':'التدريبات التفاعلية المساندة', 'lab.readTitle':'الفقرة وفهم المقروء', 'lab.readShow':'عرض النص والأسئلة',
    'games.eyebrow':'أنشطة وألعاب مساندة · 10 ألعاب ذكية',
    'games.title':'دعم المراجعة باللعب والتفاعل',
    'games.desc':'ألعاب تتكيف مع محتوى الدروس الحية لمساعدة الطالب على ممارسة الكلمات والجمل بمتعة.',
    'dash.eyebrow':'لوحة التقدم الإشرافية', 'dash.title':'تابع تقدمك وحصصك المباشرة',
    'dash.desc':'تقارير دقيقة ومتابعة مستمرة يتابعها المشرفون والمعلمون لضمان أفضل مسار تعليمي للطالب.',
    'dash.s1':'حصة مباشرة مكتملة', 'dash.s2':'كلمة متعلَّمة', 'dash.s3':'🔥 أيام متتالية', 'dash.s4':'مستواك الحالي',
    'cta.eyebrow':'انضم إلى رُبى العربية', 'cta.title':'ابدأ حصتك الأولى المباشرة مع معلم حقيقي',
    'cta.desc':'احجز حصتك التجريبية الآن، وتعرف على معلمك المعتمد ومسارك التعليمي المخصص.',
    'cta.btn':'احجز حصتك التجريبية',
    'footer.platform':'المنصة', 'footer.programs':'البرامج', 'footer.support':'الدعم',
    'footer.p1':'لطلاب المدارس', 'footer.p2':'للكبار', 'footer.p3':'القرآن والتجويد',
    'footer.s1':'اتصل بنا', 'footer.s2':'الأسئلة الشائعة',
    'footer.copy':'© 2026 Roba Academy — جميع الحقوق محفوظة',
    'chat.title':'المساعد الذكي مداد العربية',
    'chat.clear':'جديد',
    'chat.welcome':'أهلاً بك! أنا المساعد الذكي مداد العربية لمنصة رُبى العربية. اسألني عن برامجنا، حجز المعلمين، أو أي سؤال في العربية الفصحى وسأساعدك فوراً.',
    'chat.s1':'حجز حصة مع معلم', 'chat.s2':'البرامج المتاحة', 'chat.s3':'شرح نحوي سريع', 'chat.s4':'دور الذكاء الاصطناعي'
  },
  en: {
    'nav.programs':'Programs', 'nav.ai':'AI Supporting Education', 'nav.lab':'Content Lab', 'nav.fullLesson':'Full Lesson', 'nav.games':'Games (10)', 'nav.dash':'Dashboard', 'nav.assistant':'Assistant',
    'common.copy':'Copy Content', 'common.downloadWord':'Download Word', 'common.downloadTxt':'Download Text', 'common.close':'Close',
    'fl.eyebrow':'Integrated Lesson Studio · Midad Al-Arabiya',
    'fl.title':'Generate a Complete Lesson by Student Age & Goal',
    'fl.desc':'Build a full pedagogical lesson plan and interactive lesson (sequential flip vocab cards, dialogue & paragraph, 8 vocab MCQs, 8 reading MCQs, simplified grammar with 5 MCQs, and 4-skills practice) with edit, copy & download.',
    'fl.topicLabel':'Lesson Topic:', 'fl.ageLabel':'Student Age / Group:',
    'fl.goalLabel':'Learning Goal:', 'fl.levelLabel':'Language Level (CEFR):',
    'fl.notesLabel':'Teacher Instructions (optional):', 'fl.presets':'Ready templates:',
    'fl.generate':'Generate Integrated Lesson — Midad Al-Arabiya',
    'fl.copy':'Copy Full Lesson', 'fl.dlDoc':'Download Word (.doc)', 'fl.dlHtml':'Download Printable (.html)', 'fl.dlTxt':'Download Text (.txt)', 'fl.edit':'Edit Lesson',
    'fl.s1':'Pedagogical Lesson Plan', 'fl.s2':'Lesson Vocabulary (Sequential Flip Cards)', 'fl.s3':'Dual Text View (Dialogue & Paragraph)',
    'fl.s4':'Vocabulary Assessment (8 Varied Objective Questions)', 'fl.s5':'Reading Comprehension (8 Varied Objective Questions)',
    'fl.s6':'Simplified Grammar Rule + 5 Practice Questions', 'fl.s7':'Four Language Skills Practice',
    'hero.eyebrow':'Live Online Platform with Real Teachers · AI-Powered Support',
    'hero.title':'Learn', 'hero.title2':'with Real Teachers and Smart Supervision',
    'hero.desc':'Roba Arabic is a live online educational platform with certified teachers, employing AI to serve the teacher, student, and supervisor — delivering a vibrant and personalized learning experience.',
    'hero.start':'Book Your Live Session Now', 'hero.try':'Ask Smart Assistant',
    'hero.games':'Games & Exercises', 'hero.programs':'Specialized Programs', 'hero.teachers':'Real Teachers', 'hero.free':'Interactive Live Learning',
    'hero.smart':'Live & Direct Learning', 'hero.wordOfDay':'Live Word of the Day',
    'hero.ai':'Real Teacher & AI:', 'hero.aiDesc':'Receive direct guidance from your teacher, while AI helps analyze your pronunciation and track your progress.',
    'hero.listen':'Listen', 'hero.pronounce':'Pronounce', 'hero.deckHint':'↻ Tap card for next word',
    'programs.eyebrow':'Live Educational Tracks',
    'programs.title':'Programs Designed with Expert Teachers',
    'programs.desc':'Whatever your goal — school study, adult conversation, Quran & Tajweed, or Islamic studies — real teachers will guide you directly and personally.',
    'ai.eyebrow':'AI Support Layer', 'ai.title':'AI in the Service of Teacher, Student, and Supervisor',
    'ai.desc':'We don’t replace human teachers; we empower teachers with AI tools to prep lessons, track student progress, and provide supervisors with precise analytics.',
    'ai.c1t':'Real Teacher Support', 'ai.c1d':'Smart tools save teachers time in lesson prep and provide instant insights into student levels.',
    'ai.c2t':'Pronunciation Practice', 'ai.c2d':'Speech recognition allows students to practice outside class and measure accuracy with reports for teachers.',
    'ai.c3t':'Supervisory Tracking', 'ai.c3d':'Provides supervisors with comprehensive analytics on class performance and overall progress.',
    'ai.c4t':'Smart Exercise Generation', 'ai.c4d':'Helps teachers generate custom interactive exercises and games for each lesson in one click.',
    'ai.c5t':'Instant Performance Reports', 'ai.c5d':'Detailed tracking dashboard supporting parents and supervisors in identifying strengths and needs.',
    'ai.c6t':'Audio & Text Library', 'ai.c6d':'Supports educational materials with recordings and clear native pronunciation for live sessions.',
    'lab.eyebrow':'Smart Teacher Content Lab',
    'lab.title':'Help Your Teacher Craft Lesson Content',
    'lab.desc':'Teachers and supervisors can enter vocabulary or lesson titles, and the AI engine instantly generates supportive activities for live classes.',
    'lab.manual':'Manual Lesson Content', 'lab.auto':'AI Auto-Generation',
    'lab.vocabLabel':'1. New Vocabulary (comma-separated):', 'lab.sentLabel':'2. Sentences (period-separated):',
    'lab.paraLabel':'3. Paragraph or Text:', 'lab.dialLabel':'4. Dialogue (format: name:text|name:text):',
    'lab.autoTitle':'Lesson Title:', 'lab.autoLevel':'Language Level:',
    'lab.autoProg':'Learning Track:', 'lab.autoNotes':'Teacher Instructions (optional):', 'lab.quickTopics':'Suggested topics:',
    'lab.apply':'Update & Apply Content to Exercises & Games',
    'lab.vocabTitle':'Interactive Lesson Vocabulary Cards', 'lab.flipHint':'(Click to flip 🔄)', 'lab.listen':'Listen',
    'lab.prev':'Previous', 'lab.next':'Next',
    'lab.sentTitle':'Live Sentence Cards', 'lab.dialTitle':'Interactive Class Dialogue Section',
    'lab.dialDesc':'Contextual dialogue used in live classes with the teacher, with listening for each line:',
    'lab.skillsTitle':'The Four Language Skills with Teacher',
    'lab.skillsDesc':'Develop listening, live speaking, reading, and writing skills during interactive live sessions.',
    'lab.exTitle':'Supportive Interactive Exercises', 'lab.readTitle':'Paragraph & Reading Comprehension', 'lab.readShow':'Show Text & Questions',
    'games.eyebrow':'Supportive Games Lab · 10 Smart Games',
    'games.title':'Support Review Through Play & Interaction',
    'games.desc':'Games that adapt to live lesson contents to help students practice words and sentences with fun.',
    'dash.eyebrow':'Supervisory Progress Dashboard', 'dash.title':'Track Your Progress and Live Sessions',
    'dash.desc':'Accurate reports and continuous tracking monitored by supervisors and teachers to ensure the best path.',
    'dash.s1':'Live Sessions Completed', 'dash.s2':'Words Learned', 'dash.s3':'🔥 Day Streak', 'dash.s4':'Current Level',
    'cta.eyebrow':'Join Roba Arabic', 'cta.title':'Start Your First Live Session with a Real Teacher',
    'cta.desc':'Book your trial session now and meet your certified teacher and personalized learning path.',
    'cta.btn':'Book Your Trial Session',
    'footer.platform':'Platform', 'footer.programs':'Programs', 'footer.support':'Support',
    'footer.p1':'For School Students', 'footer.p2':'For Adults', 'footer.p3':'Quran & Tajweed',
    'footer.s1':'Contact Us', 'footer.s2':'FAQ',
    'footer.copy':'© 2026 Roba Academy — All rights reserved',
    'chat.title':'Midad Al-Arabiya Smart Assistant',
    'chat.clear':'New',
    'chat.welcome':'Welcome! I am Midad Al-Arabiya Smart Assistant for Roba Alarabiya. Ask me about our programs, booking teachers, or any Modern Standard Arabic question.',
    'chat.s1':'Book a session with a teacher', 'chat.s2':'Available programs', 'chat.s3':'Quick grammar tip', 'chat.s4':'AI role'
  }
};

let currentLang = 'ar';
try{ if(localStorage.getItem('roba_lang_v1')==='en') currentLang='en'; }catch(e){}

function applyLanguageToDom(){
  const isEn = currentLang === 'en';
  const htmlEl = document.getElementById('htmlRoot');
  const bodyEl = document.getElementById('bodyDir');
  if(htmlEl){ htmlEl.setAttribute('dir', isEn ? 'ltr' : 'rtl'); htmlEl.setAttribute('lang', isEn ? 'en' : 'ar'); }
  if(bodyEl) bodyEl.setAttribute('dir', isEn ? 'ltr' : 'rtl');
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (TRANSLATIONS[currentLang] && TRANSLATIONS[currentLang][key]) el.textContent = TRANSLATIONS[currentLang][key];
  });
  const ll = document.getElementById('langLabel');
  if(ll) ll.textContent = isEn ? 'العربية / English' : 'English / العربية';
}

function toggleLanguage(){
  currentLang = currentLang === 'ar' ? 'en' : 'ar';
  const isEn = currentLang === 'en';
  try{ localStorage.setItem('roba_lang_v1', currentLang); }catch(e){}
  applyLanguageToDom();
  renderPrograms();
  if(typeof setGameAgeMode==='function') setGameAgeMode(gameAgeMode);
  else buildGamesHub();
  buildSkills();
  initBook(); ptRender(); renderDash(); renderSit(); mpS.go=0; mpGame(); renderSkills();
  if(typeof updateQuotaUI==='function') updateQuotaUI();
  if(typeof renderPricingView==='function') renderPricingView();
  if(typeof renderRemedialHub==='function') renderRemedialHub();
  if(typeof initAdminPage==='function') initAdminPage(false);
  const active = document.querySelector('.program-card.active')?.dataset.pid;
  if (active) selectProgram(active, true);
  showToast(isEn ? '🇬🇧 Language: English' : '🇸🇦 اللغة: العربية');
}

function toggleMobileNav(){
  const d = document.getElementById('mobileDrawer');
  const b = document.getElementById('mobileNavBtn');
  if(!d) return;
  const open = d.classList.toggle('open');
  if(b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
}
function closeMobileNav(){
  const d = document.getElementById('mobileDrawer');
  const b = document.getElementById('mobileNavBtn');
  if(d) d.classList.remove('open');
  if(b) b.setAttribute('aria-expanded', 'false');
}
function pickSampleTopic(title, level){
  const tEl = document.getElementById('autoLessonTitle');
  const lEl = document.getElementById('autoLessonLevel');
  if(tEl) tEl.value = title;
  if(lEl && level) lEl.value = level;
  playSound('click');
}

/* ---------- INPUT MODE ---------- */
function switchInputMode(mode, el){
  if (mode === 'auto' && !ROBA_CONFIG.aiApi){ showToast(currentLang==='en'?'Smart generation needs the AI server connection; use manual input for now.':'التوليد الذكي يتطلب ربط خادم الذكاء الاصطناعي؛ استخدم الإدخال اليدوي حاليًا.'); return; }
  document.querySelectorAll('.level-tab').forEach(t => t.classList.remove('active'));
  if(el) el.classList.add('active');
  document.getElementById('activeInputMode').value = mode;
  document.getElementById('manualInputContainer').style.display = mode === 'manual' ? 'block' : 'none';
  document.getElementById('autoInputContainer').style.display = mode === 'auto' ? 'block' : 'none';
  const btnSpan = document.querySelector('#labApplyBtn span');
  if(btnSpan){
    btnSpan.textContent = mode === 'auto'
      ? (currentLang === 'en' ? 'Generate Lesson with Midad Al-Arabiya Smart Assistant' : 'توليد محتوى الدرس بالمساعد الذكي مداد العربية')
      : TRANSLATIONS[currentLang]['lab.apply'];
  }
}

/* ---------- ACTIVE DATA ---------- */
let activeData = {
  vocab: ["التُّفَّاح","المَوْز","السُّوق","البَائِع","السَّلَّة"],
  sentences: ["ذَهَبَ أَحْمَدُ إِلَى السُّوقِ.","اشْتَرَى البَائِعُ الفَاكِهَةَ.","عَادَ الطِّفْلُ مَسْرُوراً."],
  sentenceTranslations: ["Ahmad went to the market.","The seller bought the fruit.","The child returned happily."],
  paragraph: "ذَهَبَ أَحْمَدُ وَسَارَةُ إِلَى السُّوقِ الكَبِيرِ صَبَاحَ اليَوْمِ. رَأَى الأَصْدِقَاءُ البَائِعَ الطَّيِّبَ يَبِيعُ الخُضْرَوَاتِ الطَّازَجَةَ والفَاكِهَةَ اللَّذِيذَةَ.",
  dialogue: [
    { speaker:'أحمد', text:'السَّلَامُ عَلَيْكُم يَا بَائِعَ الفَاكِهَةِ' },
    { speaker:'البائع', text:'وَعَلَيْكُمُ السَّلَام، أَهْلاً بِكَ' },
    { speaker:'أحمد', text:'بِكَمْ التُّفَّاحُ اليَوْمَ؟' },
    { speaker:'البائع', text:'بِدِينَارٍ وَاحِدٍ لِلكِيلُو' }
  ],
  title: "رحلة التسوق والفاكهة",
  translations: { 'التُّفَّاح':'Apple', 'المَوْز':'Banana', 'السُّوق':'Market', 'البَائِع':'Seller', 'السَّلَّة':'Basket' },
  icons: { 'التُّفَّاح':'🍎', 'المَوْز':'🍌', 'السُّوق':'🏪', 'البَائِع':'👨‍💼', 'السَّلَّة':'🧺' },
  exercises: null,
  comprehension: null,
  isAiGenerated: false
};
const DEFAULT_ACTIVE = JSON.parse(JSON.stringify(activeData));
let pendingAiExtras = null;
let currentVocabIndex = 0;
let currentSentenceIndex = 0;

/* ---------- APPLY & SYNC ---------- */
function applyAndSyncDynamicContent(){
  const modeEl = document.getElementById('activeInputMode');
  const mode = modeEl ? modeEl.value : 'none';
  if (mode === 'auto'){ aiLesson(); return; }
  if (mode === 'manual'){
    const rawVocab = document.getElementById('inputVocab')?.value || '';
    const rawSentences = document.getElementById('inputSentences')?.value || '';
    const rawParagraph = document.getElementById('inputParagraph')?.value || '';
    const rawDialogue = document.getElementById('inputDialogue')?.value || '';
    activeData.translations = {}; activeData.icons = {};
    activeData.vocab = rawVocab.split(/[,،\n]/).map(x=>x.trim()).filter(Boolean).map(x=>{ const k=x.indexOf('='); const w=(k>0?x.slice(0,k):x).trim(), m=k>0?x.slice(k+1).trim():''; const dm=DEFAULT_ACTIVE.translations[w]; if(m) activeData.translations[w]=m; else if(dm) activeData.translations[w]=dm; if(DEFAULT_ACTIVE.icons[w]) activeData.icons[w]=DEFAULT_ACTIVE.icons[w]; return w; });
    activeData.sentences = rawSentences.split(/[.\n]/).map(s=>s.trim()).filter(Boolean);
    activeData.paragraph = rawParagraph.trim();
    activeData.dialogue = rawDialogue.split('|').map(line => {
      const k = line.indexOf(':');
      if(k < 0) return null;
      const speaker = line.slice(0, k).trim(), text = line.slice(k + 1).trim();
      return speaker && text ? { speaker, text } : null;
    }).filter(Boolean);
    if(pendingAiExtras){
      activeData.title = pendingAiExtras.title || activeData.title;
      Object.assign(activeData.icons, pendingAiExtras.icons || {});
      activeData.sentenceTranslations = pendingAiExtras.sentenceTranslations || [];
      activeData.exercises = pendingAiExtras.exercises || null;
      activeData.comprehension = pendingAiExtras.comprehension || null;
      activeData.isAiGenerated = true;
      pendingAiExtras = null;
    } else {
      activeData.sentenceTranslations = [];
      activeData.exercises = null;
      activeData.comprehension = null;
      activeData.isAiGenerated = false;
      activeData.title = currentLang === 'en' ? "Custom Lesson Content" : "محتوى الدرس المخصص";
    }
  }
  const badge = document.getElementById('labAiBadge');
  if(badge) badge.style.display = activeData.isAiGenerated ? 'inline-flex' : 'none';
  if (!activeData.vocab.length){ activeData.vocab = DEFAULT_ACTIVE.vocab.slice(); activeData.translations = Object.assign({}, DEFAULT_ACTIVE.translations); activeData.icons = Object.assign({}, DEFAULT_ACTIVE.icons); }
  if (!activeData.sentences.length){ activeData.sentences = DEFAULT_ACTIVE.sentences.slice(); activeData.sentenceTranslations = DEFAULT_ACTIVE.sentenceTranslations.slice(); }
  if (!activeData.dialogue.length) activeData.dialogue = DEFAULT_ACTIVE.dialogue.slice();
  if (!activeData.paragraph) activeData.paragraph = DEFAULT_ACTIVE.paragraph;
  currentVocabIndex = 0;
  currentSentenceIndex = 0;
  updateVocabCard();
  updateSentenceCard();
  buildDialogue();
  buildSkills();
  buildDynamicExercises();
  buildDynamicComprehension();
  { const pt=document.getElementById('displayPassageTitle'), ptx=document.getElementById('displayPassageText'); if(pt) pt.innerText=activeData.title; if(ptx) ptx.innerText=activeData.paragraph; }
  if(typeof saveSharedLessonState==='function') saveSharedLessonState();
  if(typeof renderActiveLessonStrip === 'function') renderActiveLessonStrip();
  playSound('ai');
  showToast(currentLang === 'en' ? '✨ Content applied to exercises & games!' : '✨ تم تطبيق المحتوى على التدريبات والألعاب!');
}

function generateAIContent(title, level){
  return {
    title,
    vocab: [`${title} Base`, `${title} Concept`, `${title} Advanced`, `${title} Practice`],
    sentences: [`This is a lesson about ${title}.`, `We learn new vocabulary today.`, `Level: ${level}.`],
    paragraph: `The topic (${title}) is one of the most interesting and useful subjects, where the learner acquires a wide linguistic repertoire and engaging supportive exercises.`,
    dialogue: [
      { speaker:'Teacher', text:`Welcome, today we discuss ${title}.` },
      { speaker:'Student', text:`Great! What are the new words?` },
      { speaker:'Teacher', text:`We will learn ${title} and its applications.` },
      { speaker:'Student', text:`Thank you, teacher.` }
    ],
    translations: {}
  };
}

/* ---------- VOCAB CARD ---------- */
function updateVocabCard(){
  if(!document.getElementById('cardWordFront')) return;
  try{ pgWord(activeData.vocab[currentVocabIndex]); }catch(e){}
  const word = activeData.vocab[currentVocabIndex];
  document.getElementById('cardWordFront').innerText = word;
  document.getElementById('cardWordBack').innerText = word;
  document.getElementById('cardTranslation').innerText = (activeData.translations||{})[word] || (currentLang === 'en' ? '(add a meaning as word=meaning)' : '(أضف المعنى بصيغة كلمة=معنى)');
  document.getElementById('cardIcon').innerText = (activeData.icons||{})[word] || '';
  document.getElementById('vocabCounter').innerText = currentLang === 'en' ? `Word ${currentVocabIndex + 1} of ${activeData.vocab.length}` : `المفردة ${currentVocabIndex + 1} من ${activeData.vocab.length}`;
  document.getElementById('activeFlipCard').classList.remove('flipped');
}
function nextVocabCard(){ currentVocabIndex = (currentVocabIndex + 1) % activeData.vocab.length; updateVocabCard(); }
function prevVocabCard(){ currentVocabIndex = (currentVocabIndex - 1 + activeData.vocab.length) % activeData.vocab.length; updateVocabCard(); }
function toggleCardFlip(card){ card.classList.toggle('flipped'); }

/* ---------- SENTENCE CARD ---------- */
function updateSentenceCard(){
  if(!document.getElementById('sentWordFront')) return;
  const s = activeData.sentences[currentSentenceIndex];
  const tr = (activeData.sentenceTranslations || [])[currentSentenceIndex] || (DEFAULT_ACTIVE.sentenceTranslations || [])[currentSentenceIndex] || (currentLang === 'en' ? 'Listen and repeat with your teacher' : 'استمع وردّد الجملة مع معلمك');
  document.getElementById('sentWordFront').innerText = s;
  document.getElementById('sentWordBack').innerText = s;
  const st = document.getElementById('sentTranslation');
  if(st) st.innerText = tr;
  document.getElementById('sentenceCounter').innerText = currentLang === 'en' ? `Sentence ${currentSentenceIndex + 1} of ${activeData.sentences.length}` : `الجملة ${currentSentenceIndex + 1} من ${activeData.sentences.length}`;
  document.getElementById('activeSentenceCard').classList.remove('flipped');
}
function nextSentenceCard(){ currentSentenceIndex = (currentSentenceIndex + 1) % activeData.sentences.length; updateSentenceCard(); }
function prevSentenceCard(){ currentSentenceIndex = (currentSentenceIndex - 1 + activeData.sentences.length) % activeData.sentences.length; updateSentenceCard(); }

/* ---------- DIALOGUE ---------- */
function buildDialogue(){
  const d = document.getElementById('dialogueDisplay');
  if (!d) return;
  if (!activeData.dialogue.length){ d.innerHTML = `<p style="color:#8a8070;">${currentLang === 'en' ? 'No dialogue entered.' : 'لا يوجد حوار مدخل.'}</p>`; return; }
  d.innerHTML = activeData.dialogue.map(line => `
    <div class="dialogue-line">
      <div class="dialogue-speaker">${line.speaker}</div>
      <div style="display:flex; align-items:center; gap:10px; flex:1;">
        <div class="dialogue-text">${line.text}</div>
        <button class="btn-ghost" style="padding:8px 14px; font-size:12px; flex-shrink:0;" onclick="playSound('click'); speakArabic(this.previousElementSibling.innerText)">🔊</button>
      </div>
    </div>
  `).join('');
}

/* ---------- LANGUAGE SKILLS ---------- */
const SKILLS_DATA = [
  { key:'listening', icon:'👂', ar:'الاستماع', en:'Listening', ar_d:'استمع للنصوص والحوارات مع المعلم ثم أجب عن أسئلة الفهم.', en_d:'Listen to texts and dialogues with the teacher then answer comprehension questions.' },
  { key:'speaking', icon:'🗣️', ar:'التحدث', en:'Speaking', ar_d:'المحادثة المباشرة مع المعلم والتدريب الصوتي الداعم.', en_d:'Direct conversation with teacher and supportive speech practice.' },
  { key:'reading', icon:'📖', ar:'القراءة', en:'Reading', ar_d:'قراءة نصوص متدرجة ومناقشتها مع المعلم.', en_d:'Read graded texts and discuss them with the teacher.' },
  { key:'writing', icon:'✍️', ar:'الكتابة', en:'Writing', ar_d:'تدريبات كتابية يصححها المعلم مباشرة.', en_d:'Writing exercises corrected directly by the teacher.' }
];

function buildSkills(){
  const g = document.getElementById('skillsGrid');
  if (!g) return;
  g.innerHTML = SKILLS_DATA.map(s => `
    <div class="skill-chip" style="cursor:pointer" onclick="playSound('click'); openSkillFromLab('${s.key}')">
      <div style="font-size:24px; margin-bottom:8px;">${s.icon}</div>
      <b>${currentLang === 'en' ? s.en : s.ar}</b>
      <span style="color:#5b5346; font-size:12.5px; display:block; margin-bottom:6px;">${currentLang === 'en' ? s.en_d : s.ar_d}</span>
      <span style="color:var(--rust); font-size:12px; font-weight:700;">${currentLang === 'en' ? 'Practise now →' : 'تدرّب الآن ←'}</span>
    </div>
  `).join('');
}

function openSkillFromLab(skillKey){
  if(typeof skSk !== 'undefined'){
    skSk = skillKey;
    skI = 0;
    renderSkills();
  }
  switchView('practice', 'skills');
}

/* ---------- EXERCISES & COMPREHENSION (REAL INTERACTIVE) ---------- */
function renderInteractiveQuizList(container, items, emptyMsg, onComplete){
  if(!container) return;
  container.replaceChildren();
  if(!items || !items.length){
    container.append(mk('p', emptyMsg, 'g-hint'));
    return;
  }
  let answered = 0, correct = 0;
  const scoreBar = mk('div', '', 'g-res');
  items.forEach((q, qi) => {
    const card = mk('div', null, 'ex-q-card');
    const title = mk('div', `${qi + 1}. ${q.question}`);
    title.style.cssText = 'font-weight:700;color:var(--ink);margin-bottom:8px';
    card.append(title);
    const expl = mk('div', '', 'ex-expl');
    expl.style.display = 'none';
    const btns = [];
    (q.options || []).forEach((optText, oi) => {
      const btn = mk('button', optText, 'ex-opt');
      btn.type = 'button';
      btn.dir = 'auto';
      btn.onclick = () => {
        if(card.dataset.done) return;
        card.dataset.done = '1';
        answered++;
        const isRight = oi === Number(q.answerIndex);
        if(isRight){ correct++; btn.classList.add('correct'); playSound('success'); }
        else { btn.classList.add('wrong'); if(btns[q.answerIndex]) btns[q.answerIndex].classList.add('correct'); playSound('error'); }
        btns.forEach(b => b.disabled = true);
        if(q.explanation){ expl.textContent = (isRight ? '✓ ' : 'ℹ️ ') + q.explanation; expl.style.display = 'block'; }
        scoreBar.textContent = currentLang === 'en'
          ? `Score: ${correct} / ${items.length} (${answered} answered)`
          : `النتيجة: ${correct} من ${items.length} (أُجيب عن ${answered})`;
        if(answered === items.length){
          showToast(currentLang === 'en' ? `✅ Completed: ${correct}/${items.length}` : `✅ أحسنت! النتيجة: ${correct} من ${items.length}`);
          if(onComplete) onComplete(correct, items.length);
        }
      };
      btns.push(btn);
      card.append(btn);
    });
    card.append(expl);
    container.append(card);
  });
  container.append(scoreBar);
}

function buildFallbackExercises(){
  const items = [];
  const V = activeData.vocab || [];
  const withMeanings = V.filter(w => gtrans(w));
  withMeanings.slice(0, 2).forEach(w => {
    const wrongPool = gshuf(withMeanings.filter(x => x !== w).map(gtrans).concat(['Garden','Mountain','Library','Journey'])).filter(x => x !== gtrans(w));
    const opts = gshuf([gtrans(w), ...wrongPool.slice(0, 3)]);
    items.push({
      question: currentLang === 'en' ? `What is the meaning of «${w}»?` : `ما معنى المفردة «${w}»؟`,
      options: opts,
      answerIndex: opts.indexOf(gtrans(w)),
      explanation: currentLang === 'en' ? `«${w}» means "${gtrans(w)}".` : `معنى «${w}» هو: ${gtrans(w)}.`
    });
  });
  (activeData.sentences || []).some(sn => {
    const toks = sn.split(/\s+/);
    const hit = V.find(v => gcore(v).length >= 3 && toks.some(t => gcore(t).includes(gcore(v))));
    if(!hit) return false;
    const idx = toks.findIndex(t => gcore(t).includes(gcore(hit)));
    const blanked = toks.map((t, i) => i === idx ? '_____' : t).join(' ');
    const distractors = gshuf(V.filter(x => x !== hit).concat(ALT)).slice(0, 3);
    const opts = gshuf([hit, ...distractors]);
    items.push({
      question: (currentLang === 'en' ? 'Complete the sentence: ' : 'أكمل الجملة بالكلمة المناسبة: ') + blanked,
      options: opts,
      answerIndex: opts.indexOf(hit),
      explanation: sn
    });
    return items.length >= 3;
  });
  return items;
}

function buildDynamicExercises(){
  const area = document.getElementById('dynamicExerciseArea');
  const items = (Array.isArray(activeData.exercises) && activeData.exercises.length)
    ? activeData.exercises
    : buildFallbackExercises();
  renderInteractiveQuizList(
    area,
    items,
    currentLang === 'en' ? 'Add vocabulary with meanings (word=meaning) or generate a lesson with Midad Al-Arabiya Smart Assistant to build exercises.' : 'أضف مفردات بمعانيها (كلمة=معنى) أو ولّد درسًا بالمساعد الذكي مداد العربية لبناء التمارين.',
    () => { try{ pgGame(); }catch(e){} }
  );
}

/* ---------- READING COMPREHENSION ---------- */
function buildDynamicComprehension(){
  const a = document.getElementById('dynamicComprehensionArea');
  if(!a) return;
  a.replaceChildren();
  const h = mk('h4', '📝 ' + (currentLang === 'en' ? 'Reading Comprehension Questions:' : 'أسئلة فهم المقروء:'));
  h.style.cssText = 'color:var(--ink); margin:20px 0 14px;';
  a.append(h);

  let items = activeData.comprehension;
  if(!Array.isArray(items) || !items.length){
    const w = activeData.vocab[0] || 'الكلمة';
    const inText = gcore(activeData.paragraph).includes(gcore(w));
    const opts1 = gshuf([activeData.title, currentLang==='en'?'Space Exploration':'استكشاف الفضاء', currentLang==='en'?'Ancient History':'التاريخ القديم']);
    const opts2 = [currentLang==='en'?'True':'صح', currentLang==='en'?'False':'خطأ'];
    items = [
      {
        question: currentLang==='en'?'What is the main topic of the passage?':'ما المحور الرئيس للنص؟',
        options: opts1,
        answerIndex: opts1.indexOf(activeData.title),
        explanation: currentLang==='en'?`The passage is centered on: ${activeData.title}.`:`يتحدث النص حول: ${activeData.title}.`
      },
      {
        question: currentLang==='en'?`Does the passage include the vocabulary word «${w}» (or its root)?`:`هل وردت مفردة «${w}» (أو مشتقّها) في النص؟`,
        options: opts2,
        answerIndex: inText ? 0 : 1,
        explanation: inText ? (currentLang==='en'?'Yes, it appears in the passage.':'نعم، وردت في النص.') : (currentLang==='en'?'No, it was not used directly in the passage.':'لا، لم ترد مباشرة في النص.')
      }
    ];
  }
  const holder = mk('div');
  a.append(holder);
  renderInteractiveQuizList(holder, items, '', () => { try{ pgGame(); }catch(e){} });
}

function toggleReadingPassage(){
  document.getElementById('readingPassageBox').classList.toggle('show');
}

/* ---------- GAMES & AGE-ADAPTED ARCADE ---------- */
let gameAgeMode = localStorage.getItem('roba_age_mode') || 'adults';
let currentGameMeta = { id:'memory', ar:'الذاكرة المطابقة', en:'Memory Match' };

const GAMES = [
  { id:'memory', icon:'🧠', ar:'الذاكرة المطابقة', en:'Memory Match', ar_d:'طابق الكلمة العربية بمعناها مع بطاقات ثلاثية الأبعاد', en_d:'Match Arabic words with meanings in 3D flip cards', catAr:'مفردات', catEn:'Vocab', accent:'linear-gradient(90deg,#FF7B54,#FFB26B)' },
  { id:'sentence', icon:'🧩', ar:'ترتيب الجمل', en:'Sentence Order', ar_d:'ركّب الجملة الصحيحة مع إمكانية الاستماع للمساعدة', en_d:'Build proper sentences with audio hints', catAr:'تراكيب', catEn:'Syntax', accent:'linear-gradient(90deg,#0F8A74,#34D399)' },
  { id:'balloon', icon:'🎈', ar:'بالونات الحروف', en:'Letter Balloons', ar_d:'فرقع البالونات الطائرة بالترتيب الصحيح لتهجئة الكلمة', en_d:'Pop floating balloons in order to spell words', catAr:'تهجئة', catEn:'Spelling', accent:'linear-gradient(90deg,#EC4899,#F59E0B)' },
  { id:'wheel', icon:'🎡', ar:'عجلة الحظ', en:'Wheel of Fortune', ar_d:'أدر العجلة الملوّنة وأجب عن سؤال المفردات المفاجئ', en_d:'Spin the colorful wheel for surprise challenges', catAr:'مراجعة', catEn:'Review', accent:'linear-gradient(90deg,#8B5CF6,#EC4899)' },
  { id:'detective', icon:'🕵️', ar:'المحقق اللغوي', en:'Word Detective', ar_d:'اكشف مفردات الدرس المختبئة داخل الفقرة الحية', en_d:'Spot hidden lesson words inside the passage', catAr:'قراءة', catEn:'Reading', accent:'linear-gradient(90deg,#1B3A5C,#3B82F6)' },
  { id:'blitz', icon:'⚡', ar:'تحدي الوقت', en:'Time Blitz', ar_d:'سرعة البديهة: ميّز كلمات الدرس قبل انتهاء العداد', en_d:'Beat the clock: identify real lesson words fast', catAr:'سرعة', catEn:'Speed', accent:'linear-gradient(90deg,#EF4444,#F59E0B)' },
  { id:'garden', icon:'🍎', ar:'بستان الكلمات', en:'Word Garden', ar_d:'اقطف مفردات الدرس فقط وضعها في سلة الحصاد', en_d:'Harvest only authentic lesson words into your basket', catAr:'مفردات', catEn:'Vocab', accent:'linear-gradient(90deg,#10B981,#6E7A3F)' },
  { id:'quiz', icon:'🌟', ar:'من سيربح النجوم', en:'Star Quiz', ar_d:'تدرّج في الأسئلة واجمع النجوم الخمس الذهبية', en_d:'Climb through graded questions to earn 5 gold stars', catAr:'تحدي', catEn:'Quiz', accent:'linear-gradient(90deg,#C6A050,#F59E0B)' },
  { id:'tashkeel', icon:'✍️', ar:'صائد التشكيل', en:'Tashkeel Hunter', ar_d:'التقط الضبط الصحيح للفتحة والضمة والكسرة والسكون', en_d:'Catch accurate Fathah, Dammah & Kasrah vowels', catAr:'تشكيل', catEn:'Vowels', accent:'linear-gradient(90deg,#1B3A5C,#C6A050)' },
  { id:'crossword', icon:'🔠', ar:'الكلمات المتشابكة', en:'Word Search', ar_d:'تتبّع الحروف أفقيًا ورأسيًا داخل شبكة الحروف', en_d:'Trace Arabic words across the interactive grid', catAr:'تركيز', catEn:'Focus', accent:'linear-gradient(90deg,#0EA5E9,#6366F1)' }
];

function setGameAgeMode(mode){
  gameAgeMode = mode === 'kids' ? 'kids' : 'adults';
  try{ localStorage.setItem('roba_age_mode', gameAgeMode); }catch(e){}
  const hero = document.getElementById('arcadeHero');
  const bk = document.getElementById('ageBtnKids');
  const ba = document.getElementById('ageBtnAdults');
  const t = document.getElementById('arcadeModeTitle');
  const d = document.getElementById('arcadeModeDesc');
  const card = document.getElementById('gameModalCard');
  const badge = document.getElementById('modalAgeBadge');
  const isKids = gameAgeMode === 'kids';

  if(hero) hero.classList.toggle('kids-theme', isKids);
  if(bk) bk.classList.toggle('on', isKids);
  if(ba) ba.classList.toggle('on', !isKids);
  if(card){ card.classList.toggle('age-kids', isKids); card.classList.toggle('age-adults', !isKids); }
  if(badge) badge.textContent = isKids ? gT('🧒 وضع الصغار','🧒 Kids Mode') : gT('🎓 وضع الكبار','🎓 Adults Mode');
  if(t) t.textContent = isKids
    ? gT('🧒 وضع المتعلمين الصغار (ممتع ومرح)','🧒 Young Learners Mode (Playful & Guided)')
    : gT('🎓 وضع المتعلمين الكبار والبالغين','🎓 Adults & Teens Challenge Mode');
  if(d) d.textContent = isKids
    ? gT('أحرف أوضح وأكبر، نطق بطيء مساعد، عدد بطاقات أنسب، ومؤثرات تشجيعية بالنجوم.','Larger friendly cards, helpful slow voice hints, gentler pacing & star celebrations.')
    : gT('تحديات كاملة السرعة، شبكات حروف 9×9، وأسئلة معانٍ وتراكيب مركّزة.','Full-density rounds, 9×9 word grids, timed blitz & concentrated meaning mastery.');

  buildGamesHub();
  renderActiveLessonStrip();
}

function renderActiveLessonStrip(){
  const titleEl = document.getElementById('gamesActiveTitle');
  const strip = document.getElementById('gamesVocabStrip');
  if(titleEl) titleEl.textContent = activeData.title || gT('محتوى الدرس الحالي','Current Lesson Content');
  if(!strip) return;
  strip.replaceChildren();
  (activeData.vocab || []).slice(0, 8).forEach(w => {
    const tag = mk('button', '🔊 ' + w, 'lesson-word-tag');
    tag.type = 'button';
    tag.title = gtrans(w) ? `${w} — ${gtrans(w)}` : w;
    tag.onclick = () => speakArabic(w);
    strip.append(tag);
  });
}

function buildGamesHub(){
  const hub = document.getElementById('gamesHub');
  if(!hub) return;
  const isKids = gameAgeMode === 'kids';
  const prog = (() => { try{ return pg(); }catch(e){ return {games:0}; } })();
  hub.innerHTML = GAMES.map((g,i) => `
    <div class="game-card ${isKids ? 'kids-card' : ''}" style="--gc-accent:${g.accent}" onclick="playSound('click'); openGame('${g.id}', '${g.ar}', '${g.en}')" role="button" tabindex="0">
      <div class="game-icon-wrap">${g.icon}</div>
      <h4>${i+1}. ${currentLang === 'en' ? g.en : g.ar}</h4>
      <p>${currentLang === 'en' ? g.en_d : g.ar_d}</p>
      <div class="game-meta-row">
        <span class="game-cat-pill">${currentLang === 'en' ? g.catEn : g.catAr} · ${isKids ? gT('صغار','Kids') : gT('كبار','Adults')}</span>
        <span class="game-play-cta">${isKids ? '🎮 ' + gT('العب الآن','Play!') : gT('ابدأ التحدي ←','Start →')}</span>
      </div>
    </div>
  `).join('');
  renderActiveLessonStrip();
}

function launchConfetti(){
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  const colors = ['#C6A050','#FF7B54','#10B981','#1B3A5C','#F59E0B','#EC4899'];
  for(let i=0;i<28;i++){
    const p = document.createElement('i');
    p.className = 'roba-confetti-piece';
    p.style.left = (Math.random()*100) + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = (Math.random()*0.45) + 's';
    p.style.animationDuration = (1.3 + Math.random()*0.9) + 's';
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 2400);
}

function renderGameHud(body, opts){
  const o = opts || {};
  const hud = mk('div', null, 'game-hud');
  const badges = mk('div', null, 'hud-badges');
  if(o.label) badges.append(mk('span', o.label, 'hud-pill'));
  if(typeof o.stars !== 'undefined') badges.append(mk('span', '⭐ ' + o.stars, 'hud-pill'));
  badges.append(mk('span', gameAgeMode === 'kids' ? gT('🧒 وضع الصغار','🧒 Kids') : gT('🎓 وضع الكبار','🎓 Adults'), 'hud-pill'));
  hud.append(badges);
  if(typeof o.pct === 'number'){
    const bar = mk('div', null, 'hud-progress'), fill = mk('i');
    fill.style.width = Math.max(4, Math.min(100, Math.round(o.pct))) + '%';
    bar.append(fill);
    hud.append(bar);
  }
  if(o.audioText){
    const ab = mk('button', '🔊 ' + gT('استمع','Listen'), 'btn-ghost');
    ab.type = 'button';
    ab.style.cssText = 'padding:5px 12px;font-size:12px';
    ab.onclick = () => speakArabic(o.audioText);
    hud.append(ab);
  }
  body.append(hud);
}

let gameState = { memory:{}, iv:null };
const gstrip=t=>String(t||'').replace(/[\u064B-\u0652\u0670\u0640]/g,'');
const gcore=w=>gstrip(w).replace(/[.،!؟:؛"«»()]/g,'').trim().replace(/^(وال|بال|فال|كال|لل|ال)/,'');
const gshuf=a=>[...a].sort(()=>Math.random()-.5);
const gT=(ar,en)=>currentLang==='en'?en:ar;
const gtrans=w=>(activeData.translations||{})[w];
const ALT=['كِتَابٌ','قَلَمٌ','بَيْتٌ','سَيَّارَةٌ','مَاءٌ','شَمْسٌ','نَافِذَةٌ','طَرِيقٌ','حَدِيقَةٌ','مَطَرٌ','جَبَلٌ','قِطَارٌ'];
function altWords(n){const cs=activeData.vocab.map(gcore);return gshuf(ALT.filter(x=>!cs.includes(gcore(x)))).slice(0,n)}
function gWin(msg){playSound('success');launchConfetti();showToast(msg||gT('🎉 أحسنت!','🎉 Well done!'));try{pgGame()}catch(e){}}
function clearGameTimers(){if(gameState.iv){clearInterval(gameState.iv);gameState.iv=null}}
function noData(body,ar,en){body.innerHTML='';body.append(mk('p','ℹ️ '+gT(ar,en),'g-hint'))}
function askQ(q,cb){
  const w=mk('div');if(q.head)w.append(mk('p',q.head,'g-hint'));
  const p=mk('p',q.prompt);p.style.cssText='text-align:center;font-size:'+(gameAgeMode==='kids'?'32px':'26px')+';margin:10px 0;color:var(--ink)';if(q.promptAr){p.style.fontFamily="'Amiri',serif";p.dir='rtl'}else p.dir='ltr';w.append(p);
  const g=mk('div');g.style.cssText='display:grid;gap:10px;max-width:420px;margin:0 auto';
  q.opts.forEach(o=>{const b=mk('button',o,'btn-ghost g-opt');if(q.optsAr){b.style.fontFamily="'Amiri',serif";b.style.fontSize=(gameAgeMode==='kids'?'24px':'22px');b.dir='rtl'}else b.dir='ltr';
    b.onclick=()=>{[...g.children].forEach(x=>x.disabled=true);const ok=o===q.ans;b.classList.add(ok?'ok':'no');if(!ok){const c=[...g.children].find(x=>x.textContent===q.ans);if(c)c.classList.add('ok');try{const gm=(typeof currentGameMeta!=='undefined'&&currentGameMeta)?currentGameMeta.id:'quiz';const cat=q.skillCategory||(gm==='tashkeel'?'tashkeel':(gm==='sentence'?'sentence':'vocab'));logStudentError({category:cat,source:q.errSource||('game:'+gm),level:(fullLessonData?.plan?.level||'A1'),prompt:String(q.prompt||q.head||''),expected:String(q.ans||''),actual:String(o||'')});}catch(e){}}playSound(ok?'success':'error');cb(ok)};g.append(b)});
  w.append(g);return w;
}
function makeQs(n){
  const V=activeData.vocab,tv=V.filter(gtrans),qs=[];
  tv.forEach(w=>{const wrong=gshuf(tv.filter(x=>x!==w)).slice(0,2);if(wrong.length<2)return;
    qs.push({head:gT('ما معنى هذه الكلمة؟','What does this word mean?'),prompt:w,promptAr:true,opts:gshuf([gtrans(w),...wrong.map(gtrans)]),ans:gtrans(w),optsAr:false});
    qs.push({head:gT('اختر الكلمة العربية المناسبة للمعنى:','Pick the Arabic word for this meaning:'),prompt:gtrans(w),promptAr:false,opts:gshuf([w,...wrong]),ans:w,optsAr:true})});
  if(V.length>=3)activeData.sentences.forEach(sn=>{const toks=sn.split(/\s+/);let w=null,idx=-1;for(const v of V){const c=gcore(v);if(c.length<3)continue;const i=toks.findIndex(t=>gcore(t).includes(c));if(i>=0){w=v;idx=i;break}}if(!w)return;
    const t2=toks.slice();t2[idx]=t2[idx].replace(/^[^.،!؟]*/,'_____');
    qs.push({head:gT('أكمل الجملة بالكلمة المناسبة:','Complete the sentence with the right word:'),prompt:t2.join(' '),promptAr:true,opts:gshuf([w,...gshuf(V.filter(x=>x!==w)).slice(0,2)]),ans:w,optsAr:true})});
  return gshuf(qs).slice(0,n);
}
const NODATA_Q=['أضف مفردات بمعانيها (كلمة=معنى) أو جملًا تحتوي المفردات في «مختبر المحتوى».','Add vocabulary with meanings (word=meaning) or sentences containing the words in the Content Lab.'];
function openGame(id, arName, enName){
  clearGameTimers();
  currentGameMeta = { id, ar:arName, en:enName };
  const isKids = gameAgeMode === 'kids';
  const card = document.getElementById('gameModalCard');
  const badge = document.getElementById('modalAgeBadge');
  if(card){ card.classList.toggle('age-kids', isKids); card.classList.toggle('age-adults', !isKids); }
  if(badge) badge.textContent = isKids ? gT('🧒 وضع الصغار','🧒 Kids Mode') : gT('🎓 وضع الكبار','🎓 Adults Mode');
  document.getElementById('modalGameTitle').innerText = currentLang === 'en' ? enName : arName;
  const body = document.getElementById('modalGameBody'); body.innerHTML = '';
  const R = { memory: renderMemory, sentence: renderSentence, balloon: renderBalloon, wheel: renderWheel, detective: renderDetective, blitz: renderBlitz, garden: renderGarden, quiz: renderQuiz, tashkeel: renderTashkeel, crossword: renderCrossword };
  (R[id] || renderQuiz)(body);
  document.getElementById('gameModalOverlay').classList.add('open');
}
function renderMemory(body){
  const maxPairs = gameAgeMode === 'kids' ? 4 : 6;
  const vs=activeData.vocab.slice(0,maxPairs),withT=vs.filter(gtrans),pair=withT.length>=3,base=(pair?withT:vs).slice(0,maxPairs);
  const cards=gshuf(base.flatMap((w,i)=>[{p:i,t:w,ar:1,w},{p:i,t:pair?gtrans(w):w,ar:pair?0:1,w}]));
  gameState.memory={first:null,lock:false,matched:0,total:base.length};
  body.innerHTML='';
  renderGameHud(body, { label: gT('الأزواج: 0 / '+base.length,'Pairs: 0 / '+base.length), pct: 0, stars: 0 });
  body.append(mk('p',pair?gT('طابق الكلمة العربية بمعناها:','Match each Arabic word with its meaning:'):gT('اضغط البطاقات لمطابقة الكلمات المتشابهة:','Click cards to match identical words:'),'g-hint'));
  const grid=mk('div',null,'memory-grid');
  if(gameAgeMode==='kids') grid.style.gridTemplateColumns='repeat(4,1fr)';
  cards.forEach((c,i)=>{const el=mk('div',c.t,'mem-card');el.dataset.p=c.p;el.dataset.i=i;el.dataset.ar=c.ar;el.dataset.w=c.w;el.tabIndex=0;if(!c.ar){el.dir='ltr';el.style.fontFamily='inherit';el.style.fontSize='15px'}el.onclick=()=>memoryClick(el);el.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')memoryClick(el)};grid.append(el)});
  const st=mk('p',null,'g-res');st.id='memoryStatus';body.append(grid,st);
}
function memoryClick(el){
  const m=gameState.memory;if(m.lock||el.classList.contains('flipped')||el.classList.contains('matched'))return;
  playSound('flip');el.classList.add('flipped');
  if(gameAgeMode==='kids' && el.dataset.ar==='1') try{ speakArabic(el.dataset.w); }catch(e){}
  if(!m.first){m.first=el;return}
  const f=m.first;
  if(f.dataset.p===el.dataset.p&&f.dataset.i!==el.dataset.i){
    f.classList.add('matched');el.classList.add('matched');m.matched++;playSound('success');m.first=null;
    const fill = document.querySelector('#modalGameBody .hud-progress i');
    if(fill) fill.style.width = Math.round((m.matched / m.total) * 100) + '%';
    if(m.matched===m.total){document.getElementById('memoryStatus').textContent=gT('🎉 أحسنت! فزت!','🎉 You won!');gWin()}
  }
  else{m.lock=true;playSound('error');setTimeout(()=>{f.classList.remove('flipped');el.classList.remove('flipped');m.first=null;m.lock=false}, gameAgeMode==='kids'?1000:750)}
}
function renderSentence(body,idx){
  const ss=activeData.sentences;gameState.si=((typeof idx==='number'?idx:(gameState.si||0))%ss.length+ss.length)%ss.length;
  const sent=ss[gameState.si],words=sent.replace(/[.،!؟]/g,'').split(/\s+/).filter(Boolean);
  let sh=gshuf(words);if(words.length>1&&sh.join(' ')===words.join(' '))sh=sh.reverse();
  body.innerHTML='';
  renderGameHud(body, { label: gT('الجملة '+(gameState.si+1)+' / '+ss.length,'Sentence '+(gameState.si+1)+' / '+ss.length), pct: ((gameState.si+1)/ss.length)*100, audioText: gameAgeMode==='kids'?sent:'' });
  body.append(mk('p',gT('اضغط الكلمات لترتيب الجملة (اضغط كلمة في الإجابة لإعادتها):','Click words to build the sentence (click a word in the answer to return it):'),'g-hint'));
  const bank=mk('div',null,'g-bank'),ans=mk('div',null,'g-ans'),res=mk('p',null,'g-res');bank.dir=ans.dir='rtl';
  sh.forEach(w=>{const t=mk('span',w,'word-tile');t.dataset.word=w;t.tabIndex=0;t.onclick=()=>{(t.parentElement===bank?ans:bank).appendChild(t);playSound('click')};bank.append(t)});
  const bar=mk('div',null,'sit-bar'),ck=mk('button',gT('تحقق','Check'),'btn-primary'),rs=mk('button',gT('إعادة','Reset'),'btn-ghost'),nx=mk('button',gT('الجملة التالية ←','Next sentence →'),'btn-ghost');
  ck.onclick=()=>{const a=[...ans.querySelectorAll('.word-tile')].map(x=>x.dataset.word);if(a.join(' ')===words.join(' ')){res.style.color='var(--success)';res.textContent=gT('✅ إجابة صحيحة!','✅ Correct!');gWin()}else{playSound('error');res.style.color='var(--error)';res.textContent=gT('❌ حاول مرة أخرى','❌ Try again');try{logStudentError({category:'sentence',source:'game:sentence',level:(fullLessonData?.plan?.level||'A1'),prompt:gT('ترتيب الجملة','Sentence ordering'),expected:words.join(' '),actual:a.join(' ')})}catch(e){}}};
  rs.onclick=()=>renderSentence(body,gameState.si);nx.onclick=()=>renderSentence(body,gameState.si+1);
  bar.append(ck,rs,nx);body.append(bank,ans,bar,res);
}
function renderBalloon(body,keep){
  const maxLen = gameAgeMode === 'kids' ? 6 : 8;
  const cand=activeData.vocab.filter(w=>{const n=gstrip(w).replace(/\s/g,'').length;return n>=3&&n<=maxLen});
  const useCand = cand.length ? cand : activeData.vocab.filter(w=>{const n=gstrip(w).replace(/\s/g,'').length;return n>=3&&n<=8});
  if(!useCand.length)return noData(body,'أضف مفردات من 3 إلى 8 حروف.','Add vocabulary words of 3–8 letters.');
  const word=(keep&&gameState.bw)||useCand[Math.floor(Math.random()*useCand.length)];gameState.bw=word;
  const letters=gstrip(word).replace(/[\s.،]/g,'').split('');
  const extra = gameAgeMode === 'kids' ? 2 : 5;
  const pool='ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('').filter(x=>!letters.includes(x)),all=gshuf([...letters,...gshuf(pool).slice(0,extra)]);
  const S=gameState.bp={t:letters,pos:0};
  body.innerHTML='';
  renderGameHud(body, { label: gT('الحروف: '+letters.length,'Letters: '+letters.length), pct: 0, audioText: word });
  body.append(mk('p',gT('اضغط البالونات الطائرة بترتيب حروف الكلمة:','Pop the floating balloons in order of the word\'s letters:'),'g-hint'));
  const wd=mk('p',word);wd.style.cssText="font-family:'Amiri',serif;font-size:"+(gameAgeMode==='kids'?'40px':'34px')+";color:var(--ink);text-align:center";wd.dir='rtl';body.append(wd);
  if(gtrans(word))body.append(Object.assign(mk('p',gtrans(word),'g-hint'),{dir:'ltr',style:'text-align:center'}));
  const wrap=mk('div');wrap.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px';const spelled=mk('div');spelled.style.cssText="font-family:'Amiri',serif;font-size:34px;text-align:center;margin-top:20px;min-height:50px;color:var(--rust)";spelled.dir='rtl';
  const cols=['#FF7B54','#6E7A3F','#1B3A5C','#C6A050','#EC4899','#10B981'];
  all.forEach((l,i)=>{const b=mk('div',l,'balloon');b.style.background=cols[i%6];b.onclick=()=>{if(b.classList.contains('popped'))return;if(l===S.t[S.pos]){b.classList.add('popped');S.pos++;spelled.textContent=S.t.slice(0,S.pos).join(' ');const fl=body.querySelector('.hud-progress i');if(fl)fl.style.width=Math.round((S.pos/S.t.length)*100)+'%';playSound('click');if(S.pos===S.t.length){gWin(gT('🎈 أحسنت! هجّأت الكلمة!','🎈 Great! You spelled it!'));const nx=mk('button',gT('كلمة أخرى ←','Another word →'),'btn-primary');nx.style.display='block';nx.style.margin='12px auto 0';nx.onclick=()=>renderBalloon(body);body.append(nx)}}else{playSound('error');b.style.outline='3px solid var(--error)';setTimeout(()=>{b.style.outline=''},500);try{logStudentError({category:'vocab',source:'game:balloon',level:(fullLessonData?.plan?.level||'A1'),prompt:word,expected:S.t[S.pos],actual:l})}catch(e){}}};wrap.append(b)});
  body.append(wrap,spelled);
}
function renderWheel(body){
  const qs=makeQs(1);if(!qs.length)return noData(body,NODATA_Q[0],NODATA_Q[1]);
  body.innerHTML='';
  renderGameHud(body, { label: gT('عجلة المفاجآت','Surprise Wheel') });
  const wrap=mk('div',null,'wheel-wrap');
  const ptr=mk('div','🔻','wheel-pointer');
  const disc=mk('div',null,'wheel-disc');
  const center=mk('div','✨','wheel-center');
  disc.append(center);
  wrap.append(ptr,disc);
  body.append(wrap);
  const qHolder=mk('div');
  body.append(qHolder);
  setTimeout(()=>{ disc.style.transform='rotate('+(1080+Math.floor(Math.random()*360))+'deg)'; }, 40);
  setTimeout(()=>{
    qHolder.append(askQ(qs[0],ok=>{
      if(ok)gWin();
      const nx=mk('button',gT('🎡 دوّر مرة أخرى','🎡 Spin again'),'btn-primary');
      nx.style.cssText='display:block;margin:14px auto 0';
      nx.onclick=()=>renderWheel(body);
      qHolder.append(nx);
    }));
  }, 1200);
}
function renderQuiz(body){
  const qCount = gameAgeMode === 'kids' ? 4 : 5;
  const qs=makeQs(qCount);if(!qs.length)return noData(body,NODATA_Q[0],NODATA_Q[1]);
  let i=0,score=0;
  const step=()=>{
    body.innerHTML='';
    if(i>=qs.length){const d=mk('div');d.style.cssText='text-align:center;padding:30px';d.append(mk('div','🌟'),mk('h3',gT('حصلت على '+score+' من '+qs.length+' نجوم!','You earned '+score+' of '+qs.length+' stars!')));d.firstChild.style.fontSize='64px';const again=mk('button',gT('العب مرة أخرى','Play again'),'btn-primary');again.style.marginTop='14px';again.onclick=()=>renderQuiz(body);d.append(again);body.append(d);if(score>=qs.length-1)gWin();return}
    renderGameHud(body, { label: gT('السؤال '+(i+1)+' / '+qs.length,'Question '+(i+1)+' / '+qs.length), pct: (i/qs.length)*100, stars: score });
    body.append(askQ(qs[i],ok=>{if(ok)score++;i++;setTimeout(step,900)}));
  };step();
}
function renderDetective(body){
  const par=(activeData.paragraph||'').trim();
  if(!par)return noData(body,'أضف فقرة في «مختبر المحتوى».','Add a paragraph in the Content Lab.');
  const V=activeData.vocab.map(gcore).filter(c=>c.length>=3);
  const isLw=t=>{const c=gcore(t);return c.length>=3&&V.some(v=>c===v||(c.includes(v)&&c.length-v.length<=3)||(v.includes(c)&&v.length-c.length<=2))};
  const box=mk('div',null,'g-par');box.dir='rtl';let total=0,found=0,miss=0;const st=mk('p',null,'g-res');
  const upd=()=>{
    st.textContent='🔍 '+gT('وجدتَ '+found+' من '+total+' · أخطاء: '+miss,'Found '+found+' of '+total+' · Mistakes: '+miss);
    const fl=body.querySelector('.hud-progress i');if(fl&&total)fl.style.width=Math.round((found/total)*100)+'%';
  };
  par.split(/(\s+)/).forEach(t=>{if(!t.trim()){box.append(document.createTextNode(t));return}const sp=mk('span',t,'det-tok'),real=isLw(t);if(real)total++;
    sp.onclick=()=>{if(sp.classList.contains('found'))return;if(real){sp.classList.add('found');found++;playSound('success');upd();if(found===total)gWin()}else{sp.classList.add('wrong');miss++;playSound('error');upd();setTimeout(()=>sp.classList.remove('wrong'),600);try{logStudentError({category:'reading',source:'game:detective',level:(fullLessonData?.plan?.level||'A1'),prompt:gT('استخراج مفردات الدرس','Word detective'),expected:gT('كلمة من الدرس','Lesson word'),actual:t})}catch(e){}}};box.append(sp)});
  if(!total)return noData(body,'لا تحتوي الفقرة على مفردات الدرس.','The paragraph contains none of the lesson words.');
  body.innerHTML='';
  renderGameHud(body, { label: gT('ابحث عن '+total+' كلمات','Find '+total+' words'), pct: 0, audioText: par });
  body.append(mk('p',gT('اضغط على كل كلمة من مفردات الدرس داخل النص:','Click every lesson word inside the text:'),'g-hint'),box,st);upd();
}
function renderBlitz(body){
  clearGameTimers();
  const startSec = gameAgeMode === 'kids' ? 75 : 60;
  const st=gameState.bz={score:0,left:startSec,real:false};
  body.innerHTML='';const timer=mk('div','⏱ '+startSec+'s','blitz-timer'),wd=mk('p');wd.style.cssText="text-align:center;font-family:'Amiri',serif;font-size:"+(gameAgeMode==='kids'?'40px':'32px')+";color:var(--ink);margin:16px 0";wd.dir='rtl';
  const bar=mk('div',null,'sit-bar');bar.style.justifyContent='center';const y=mk('button','✔ '+gT('نعم','Yes'),'btn-primary'),n=mk('button','✘ '+gT('لا','No'),'btn-ghost'),sc=mk('p',gT('النتيجة: 0','Score: 0'),'g-res');
  const next=()=>{const alt=altWords(1);st.real=Math.random()>.5||!alt.length;wd.textContent=st.real?activeData.vocab[Math.floor(Math.random()*activeData.vocab.length)]:alt[0]};
  const ans=v=>{if(st.left<=0)return;if(v===st.real){st.score+=10;playSound('success')}else{playSound('error');try{logStudentError({category:'vocab',source:'game:blitz',level:(fullLessonData?.plan?.level||'A1'),prompt:wd.textContent,expected:st.real?gT('من مفردات الدرس','In lesson'):gT('كلمة دخيلة','Not in lesson'),actual:v?gT('نعم','Yes'):gT('لا','No')})}catch(e){}}sc.textContent=gT('النتيجة: ','Score: ')+st.score;next()};
  y.onclick=()=>ans(true);n.onclick=()=>ans(false);bar.append(y,n);
  renderGameHud(body, { label: gT('سرعة البديهة','Quick Match') });
  body.append(timer,mk('p',gT('هل هذه الكلمة من مفردات الدرس؟','Is this a lesson word?'),'g-hint'),wd,bar,sc);next();
  gameState.iv=setInterval(()=>{st.left--;timer.textContent='⏱ '+st.left+'s';if(st.left<=0){clearGameTimers();body.innerHTML='';const d=mk('div');d.style.cssText='text-align:center;padding:30px';d.append(mk('div','🏆'),mk('p',gT('النتيجة النهائية: ','Final score: ')+st.score,'g-res'));d.firstChild.style.fontSize='60px';const again=mk('button',gT('العب مرة أخرى','Play again'),'btn-primary');again.style.marginTop='12px';again.onclick=()=>renderBlitz(body);d.append(again);body.append(d);if(st.score>0)gWin()}},1000);
}
function renderGarden(body){
  const maxWords = gameAgeMode === 'kids' ? 5 : 8;
  const real=activeData.vocab.slice(0,maxWords),items=gshuf([...real,...altWords(gameAgeMode==='kids'?3:4)]);let got=0,miss=0;
  body.innerHTML='';
  renderGameHud(body, { label: gT('المجموع: 0 / '+real.length,'Collected: 0 / '+real.length), pct: 0 });
  body.append(mk('p',gT('اجمع فقط مفردات الدرس في السلة:','Pick only the lesson words (into the basket):'),'g-hint'));
  const grid=mk('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:20px';
  const bk=mk('div');bk.style.marginTop='10px';const st=mk('p',null,'g-res');
  items.forEach(w=>{const it=mk('div',w,'garden-item');it.dir='rtl';it.onclick=()=>{if(it.classList.contains('collected'))return;if(real.includes(w)){it.classList.add('collected');got++;const fl=body.querySelector('.hud-progress i');if(fl)fl.style.width=Math.round((got/real.length)*100)+'%';const c=mk('span',w);c.style.cssText='display:inline-block;margin:4px;padding:6px 12px;background:var(--success);color:#fff;border-radius:6px';bk.append(c);playSound('success');if(got===real.length){st.textContent=gT('🎉 جمعتَ كل المفردات!','🎉 You collected them all!');gWin()}}else{it.style.background='rgba(168,50,50,0.15)';miss++;playSound('error');try{logStudentError({category:'vocab',source:'game:garden',level:(fullLessonData?.plan?.level||'A1'),prompt:gT('اختيار مفردات الدرس','Garden word pick'),expected:gT('من مفردات الدرس','Lesson word'),actual:w})}catch(e){}}};grid.append(it)});
  const box=mk('div');box.style.cssText='background:var(--parchment);padding:20px;border-radius:12px;min-height:80px';box.append(mk('b','🧺 '+gT('سلتك','Your basket')),bk);
  body.append(grid,box,st);
}
function mutate(w){
  const ch=[...w],idx=[];ch.forEach((c,i)=>{if('\u064E\u064F\u0650\u0652'.includes(c))idx.push(i)});
  if(!idx.length)return null;
  const i=idx[Math.floor(Math.random()*idx.length)],opts=['\u064E','\u064F','\u0650','\u0652'].filter(x=>x!==ch[i]);
  ch[i]=opts[Math.floor(Math.random()*opts.length)];return ch.join('');
}
function renderTashkeel(body){
  const ws=gshuf(activeData.vocab.filter(w=>(w.match(/[\u064E\u064F\u0650\u0652]/g)||[]).length>=2)).slice(0,5);
  if(!ws.length)return noData(body,'أدخل مفردات مشكولة (بالحركات) في «مختبر المحتوى».','Enter vocabulary with diacritics (tashkeel) in the Content Lab.');
  let i=0,score=0;
  const step=()=>{
    body.innerHTML='';
    if(i>=ws.length){const d=mk('div');d.style.cssText='text-align:center;padding:30px';d.append(mk('div','✍️'),mk('h3',gT('أصبتَ '+score+' من '+ws.length,'You got '+score+' of '+ws.length)));d.firstChild.style.fontSize='60px';const again=mk('button',gT('العب مرة أخرى','Play again'),'btn-primary');again.style.marginTop='12px';again.onclick=()=>renderTashkeel(body);d.append(again);body.append(d);if(score===ws.length)gWin();return}
    const w=ws[i],alts=new Set();let g=0;while(alts.size<2&&g++<40){const m=mutate(w);if(m&&m!==w)alts.add(m)}
    if(alts.size<2){i++;return step()}
    renderGameHud(body, { label: gT('الكلمة '+(i+1)+' / '+ws.length,'Word '+(i+1)+' / '+ws.length), pct: (i/ws.length)*100, stars: score, audioText: w });
    body.append(mk('p',gT('اختر التشكيل الصحيح للكلمة كما في الدرس:','Choose the correct tashkeel as in the lesson:'),'g-hint'));
    body.append(askQ({prompt:gstrip(w),promptAr:true,opts:gshuf([w,...alts]),ans:w,optsAr:true},ok=>{if(ok)score++;i++;setTimeout(step,900)}));
    if(gtrans(w)){const h=mk('p','('+gtrans(w)+')','g-hint');h.style.textAlign='center';h.dir='ltr';body.append(h)}
  };step();
}
function renderCrossword(body){
  const N = gameAgeMode === 'kids' ? 7 : 9;
  const words=[...new Set(activeData.vocab.map(w=>gstrip(w).replace(/\s/g,'').replace(/^ال/,'')).filter(w=>w.length>=3&&w.length<=N))].slice(0, gameAgeMode==='kids'?4:5);
  if(!words.length)return noData(body,'أضف مفردات من 3 إلى 7 حروف.','Add vocabulary words of 3–7 letters.');
  const g=Array.from({length:N},()=>Array(N).fill('')),placed=[];
  words.forEach(w=>{for(let a=0;a<80;a++){const hz=Math.random()>.5,r=Math.floor(Math.random()*N),c=Math.floor(Math.random()*N),cells=[];let ok=true;for(let k=0;k<w.length;k++){const rr=hz?r:r+k,cc=hz?c-k:c;if(rr>=N||cc<0||cc>=N||(g[rr][cc]&&g[rr][cc]!==w[k])){ok=false;break}cells.push(rr*N+cc)}if(!ok)continue;cells.forEach((x,k)=>{g[Math.floor(x/N)][x%N]=w[k]});placed.push({w,cells});break}});
  const fill='ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!g[r][c])g[r][c]=fill[Math.floor(Math.random()*fill.length)];
  body.innerHTML='';
  renderGameHud(body, { label: gT('الكلمات: 0 / '+placed.length,'Words: 0 / '+placed.length), pct: 0 });
  body.append(mk('p',gT('اضغط أول حرف ثم آخر حرف في الكلمة (أفقيًا من اليمين أو رأسيًا):','Click the first then the last letter of a word (horizontal from the right, or vertical):'),'g-hint'));
  const chips=mk('div');chips.style.textAlign='center';const chipOf={};placed.forEach(p=>{const c=mk('span',p.w,'word-chip');chipOf[p.w]=c;chips.append(c)});
  const grid=mk('div',null,'crossword-grid');grid.style.cssText='grid-template-columns:repeat('+N+',1fr);max-width:420px;direction:ltr';
  const cellEls=[];let start=null;const found=new Set();
  g.flat().forEach((ch,idx)=>{const el=mk('div',ch,'crossword-cell');el.onclick=()=>{
    if(start===null){start=idx;el.classList.add('start');playSound('click');return}
    const r1=Math.floor(start/N),c1=start%N,r2=Math.floor(idx/N),c2=idx%N,list=[];
    if(r1===r2){const st=c2>=c1?1:-1;for(let c=c1;c!==c2+st;c+=st)list.push(r1*N+c)}else if(c1===c2){const st=r2>=r1?1:-1;for(let r=r1;r!==r2+st;r+=st)list.push(r*N+c1)}
    cellEls[start].classList.remove('start');start=null;
    const hit=placed.find(p=>!found.has(p.w)&&p.cells.length===list.length&&p.cells.every(x=>list.includes(x)));
    if(hit){found.add(hit.w);hit.cells.forEach(x=>cellEls[x].classList.add('found'));chipOf[hit.w].classList.add('found');const fl=body.querySelector('.hud-progress i');if(fl&&placed.length)fl.style.width=Math.round((found.size/placed.length)*100)+'%';playSound('success');if(found.size===placed.length)gWin()}else playSound('error');
  };cellEls.push(el);grid.append(el)});
  body.append(chips,grid);
}
function closeGameModalDirect(){
  clearGameTimers();
  document.getElementById('gameModalOverlay').classList.remove('open');
}
function closeGameModal(e){ if (e.target.id === 'gameModalOverlay') closeGameModalDirect(); }

/* ---------- TTS ---------- */
function speakArabic(text){
  if (!('speechSynthesis' in window)){ showToast(currentLang==='en'?'⚠️ Speech not supported':'⚠️ النطق غير مدعوم'); return; }
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'ar-SA'; utt.rate = 0.85;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utt);
  playSound('click');
}

function startPronunciation(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR){ showToast(currentLang==='en'?'🎙️ Speech recognition not supported — try Chrome':'🎙️ التعرّف الصوتي غير مدعوم — جرّب Chrome'); return; }
  const rec = new SR();
  rec.lang = 'ar-SA';
  rec.onstart = () => showToast(currentLang==='en'?'🎙️ Speak now...':'🎙️ تحدّث الآن...');
  rec.onresult = (e) => {
    const said = e.results[0][0].transcript;
    const target = document.getElementById('wordOfDay').innerText;
    const match = pronOK(target, said);
    playSound(match ? 'success' : 'error');
    if(!match){ try{ logStudentError({ category:'pronunciation', source:'word_of_day', level:'A1', prompt:target, expected:target, actual:said }); }catch(err){} }
    showToast(match ? (currentLang==='en'?`✅ Excellent! You said: "${said}"`:`✅ ممتاز! قلت: "${said}"`) : (currentLang==='en'?`🔁 Try again: "${said}"`:`🔁 حاول مجدداً: "${said}"`));
  };
  rec.onerror = () => playSound('error');
  rec.start();
}

/* ---------- WORD OF THE DAY DECK ---------- */
const dailyWords = [
  { ar:'مَرْحَبًا', tr:'marḥaban', en:'Welcome / Hello' },
  { ar:'شُكْرًا', tr:'shukran', en:'Thank you' },
  { ar:'السَّلَامُ عَلَيْكُم', tr:'as-salāmu ʿalaykum', en:'Peace be upon you' },
  { ar:'مِنْ فَضْلِكَ', tr:'min faḍlika', en:'Please' },
  { ar:'عَفْوًا', tr:'ʿafwan', en:'You\'re welcome / Excuse me' },
  { ar:'صَبَاحُ الخَيْرِ', tr:'ṣabāḥu l-khayr', en:'Good morning' },
  { ar:'كَيْفَ حَالُكَ؟', tr:'kayfa ḥāluka?', en:'How are you?' },
  { ar:'بِخَيْرٍ، وَالحَمْدُ لِلَّهِ', tr:'bi-khayr, wa-l-ḥamdu lillāh', en:'Fine, praise be to God' },
  { ar:'كِتَابٌ', tr:'kitāb', en:'Book' },
  { ar:'مَدْرَسَةٌ', tr:'madrasa', en:'School' },
  { ar:'قَلَمٌ', tr:'qalam', en:'Pen' },
  { ar:'عِلْمٌ', tr:'ʿilm', en:'Knowledge' },
  { ar:'صَدِيقٌ', tr:'ṣadīq', en:'Friend' },
  { ar:'مُعَلِّمٌ', tr:'muʿallim', en:'Teacher' },
  { ar:'إِلَى اللِّقَاءِ', tr:'ilā l-liqāʾ', en:'See you later' }
];
let currentDailyIndex = Math.floor(Math.random() * dailyWords.length);
function renderWordOfDay(){
  if(!document.getElementById('wordOfDay')) return;
  const w = dailyWords[currentDailyIndex];
  document.getElementById('wordOfDay').innerText = w.ar;
  document.getElementById('wordTranslit').innerText = w.tr;
  document.getElementById('wordMeaning').innerText = `"${w.en}"`;
  const cnt = document.getElementById('wordDeckCount');
  if(cnt) cnt.innerText = `${currentDailyIndex + 1} / ${dailyWords.length}`;
}
function updateWordOfDay(){
  renderWordOfDay();
}
function nextWordOfDay(){
  const card = document.getElementById('wordDeckCard');
  playSound('flip');
  if(card){
    card.classList.add('refreshing');
    setTimeout(()=>{
      currentDailyIndex = (currentDailyIndex + 1) % dailyWords.length;
      renderWordOfDay();
      card.classList.remove('refreshing');
    }, 140);
  } else {
    currentDailyIndex = (currentDailyIndex + 1) % dailyWords.length;
    renderWordOfDay();
  }
}

/* ---------- AI CHATBOT ---------- */
const aiResponses = {
  ar: {
    'حجز':'لحجز حصة مع معلم حقيقي، يمكنك اختيار البرنامج المناسب من قسم البرامج أعلاه واختيار وقت الحصة المباشرة مع معلمك المعتمد.',
    'برامج':'لدينا 5 برامج رئيسية: لطلاب المدارس، للبالغين، برامج خاصة، القرآن والتجويد، والدراسات الإسلامية؛ وجميعها تُدرس بمعلمين حقيقيين.',
    'الذكاء':'نوظف الذكاء الاصطناعي كأداة مساعدة للمعلم في إعداد المحتوى، ومساعدة الطالب في التدريب والنطق، وتزويد المشرفين بتقارير الأداء.',
    default:'سؤال رائع! منصة رُبى العربية توفر تعليماً مباشراً بمعلمين حقيقيين، ونستخدم الذكاء الاصطناعي لخدمة المعلم والطالب والمشرف. هل ترغب في معرفة المزيد عن حجز الحصص أو البرامج?'
  },
  en: {
    'book':'To book a session with a real teacher, choose your desired program above and schedule your live session with a certified tutor.',
    'programs':'We offer 5 main programs: School Students, Adults, Special Programs, Quran & Tajweed, and Islamic Studies; all taught by real teachers.',
    'ai':'We employ AI as a supportive tool to help teachers prepare content, assist students with pronunciation, and provide supervisors with performance reports.',
    default:'Great question! Roba Arabic provides direct education with real teachers, utilizing AI to serve the teacher, student, and supervisor. Would you like to know more about booking or programs?'
  }
};

function toggleAIChat(){ document.getElementById('aiChatWindow').classList.toggle('open'); }
function openAIChat(){ document.getElementById('aiChatWindow').classList.add('open'); document.getElementById('aiChatInput').focus(); }
function sendSuggestion(text){ document.getElementById('aiChatInput').value = text; sendAIMessage(); }
const chatHist=[];
let chatBusy=false;
function formatAiReply(t){
  return esc(String(t||''))
    .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
    .replace(/\n/g,'<br>');
}
function appendChatMsg(role, html){
  const body=document.getElementById('aiChatBody');
  const msg=document.createElement('div');
  msg.className='ai-msg'+(role==='user'?' user':'');
  const av=document.createElement('div');
  av.className='avatar'+(role==='user'?'':' arabic');
  av.textContent=role==='user'?(currentLang==='en'?'U':'أ'):'ر';
  const bbl=document.createElement('div');
  bbl.className='bubble';
  bbl.innerHTML=html;
  msg.append(av,bbl);
  body.append(msg);
  body.scrollTop=body.scrollHeight;
  return bbl;
}
function clearAIChat(){
  chatHist.length=0;
  const body=document.getElementById('aiChatBody');
  if(!body) return;
  body.innerHTML=`
    <div class="ai-msg">
      <div class="avatar arabic">ر</div>
      <div class="bubble">${esc(TRANSLATIONS[currentLang]['chat.welcome'])}</div>
    </div>
    <div class="ai-suggestions">
      <span class="ai-suggestion" onclick="sendSuggestion('كيف أحجز حصة تجريبية مع معلم؟')">${esc(TRANSLATIONS[currentLang]['chat.s1'])}</span>
      <span class="ai-suggestion" onclick="sendSuggestion('ما هي البرامج المتاحة؟')">${esc(TRANSLATIONS[currentLang]['chat.s2'])}</span>
      <span class="ai-suggestion" onclick="sendSuggestion('اشرح لي الفرق بين الجملة الاسمية والفعلية باختصار مع أمثلة مشكولة')">${esc(TRANSLATIONS[currentLang]['chat.s3'])}</span>
      <span class="ai-suggestion" onclick="sendSuggestion('كيف يساعد الذكاء الاصطناعي في رُبى العربية؟')">${esc(TRANSLATIONS[currentLang]['chat.s4'])}</span>
    </div>`;
}
function cannedReply(text){let r=aiResponses[currentLang].default;for(const k in aiResponses[currentLang]){if(text.includes(k)){r=aiResponses[currentLang][k];break}}return r}
const GENERATOR_MODES_UI = new Set(['content', 'full_lesson', 'lesson_prep', 'exercises', 'skill_task', 'writing', 'speaking_eval']);
async function aiCall(payload){
  const mode = String((payload && payload.mode) || '').trim();
  const isGen = GENERATOR_MODES_UI.has(mode);
  if(isGen && typeof canUseFreeGeneration === 'function' && !canUseFreeGeneration()){
    openUpgradeModal();
    const err = new Error(T('انتهى رصيد التوليدات المجانية لهذا اليوم.','Daily free generation limit reached.'));
    err.code = 'quota_exceeded';
    throw err;
  }
  const enrichedPayload = Object.assign({}, payload || {});
  try{
    if(typeof getAnonId === 'function' && !enrichedPayload.anonId) enrichedPayload.anonId = getAnonId();
    if(typeof getStudentErrors === 'function' && !enrichedPayload.studentErrors){
      const unresolved = getStudentErrors().filter(e => !e.resolved).slice(0, 12);
      if(unresolved.length) enrichedPayload.studentErrors = unresolved;
    }
  }catch(e){}
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),30000);
  const headers={'Content-Type':'application/json'};
  try{
    const lic = typeof getActiveLicense === 'function' ? getActiveLicense() : null;
    if(lic && lic.token) headers['x-roba-license'] = lic.token;
  }catch(e){}
  try{
    const r=await fetch(ROBA_CONFIG.aiApi,{method:'POST',headers,body:JSON.stringify(enrichedPayload),signal:ctl.signal});
    const data=await r.json().catch(()=>({}));
    if(r.status===402 || data.error==='quota_exceeded'){
      if(data.quota && typeof syncServerQuota === 'function') syncServerQuota(data.quota);
      else if(typeof markQuotaExhausted === 'function') markQuotaExhausted();
      if(typeof openUpgradeModal === 'function') openUpgradeModal();
      const err=new Error(data.message||T('انتهى الرصيد المجاني اليومي.','Daily free limit reached.'));
      err.code='quota_exceeded';
      throw err;
    }
    if(!r.ok){
      const err=new Error(data.message||('HTTP '+r.status));
      err.code=data.error||('http_'+r.status);
      console.warn('[Midad AI]', r.status, err.code, err.message);
      throw err;
    }
    if(data._quota && typeof syncServerQuota === 'function'){
      syncServerQuota(data._quota);
    } else if(isGen && typeof incrementLocalQuota === 'function'){
      incrementLocalQuota();
    }
    try{
      if(typeof recordAiInteractionLocal === 'function'){
        recordAiInteractionLocal(mode, enrichedPayload, data);
      }
    }catch(e){}
    return data;
  }finally{clearTimeout(t)}
}
async function sendAIMessage(){
  if(chatBusy) return;
  const input=document.getElementById('aiChatInput'),sendBtn=document.getElementById('aiChatSendBtn'),text=input.value.trim().slice(0,500);
  if(!text)return;
  appendChatMsg('user', esc(text));
  input.value='';playSound('click');
  if(!ROBA_CONFIG.aiApi){
    setTimeout(()=>{appendChatMsg('model', esc(cannedReply(text)));playSound('ai')},500);
    return;
  }
  chatBusy=true;
  if(sendBtn) sendBtn.disabled=true;
  const bubble=appendChatMsg('model','<span class="typing-dots" aria-label="typing"><i></i><i></i><i></i></span>');
  chatHist.push({role:'user',text});
  try{
    const r=await aiCall({
      mode:'chat',
      lang:currentLang,
      messages:chatHist.slice(-10),
      context:{ title: activeData.title, vocab: (activeData.vocab||[]).slice(0,6) }
    });
    const reply=String(r.reply||'').slice(0,2200);
    if(!reply)throw new Error('empty');
    chatHist.push({role:'model',text:reply});
    const iid = r._interactionId ? String(r._interactionId) : '';
    bubble.innerHTML=formatAiReply(reply) + `<div class="fb-rate-bar" style="margin-top:8px;padding:6px 10px;font-size:11.5px"><span>${esc(T('قيّم الرد:','Rate:'))}</span><button type="button" class="fb-rate-btn" onclick="rateAiInteraction('chat',1,this,'${esc(iid)}')">👍</button><button type="button" class="fb-rate-btn" onclick="rateAiInteraction('chat',-1,this,'${esc(iid)}')">👎</button></div>`;
  }catch(e){
    chatHist.pop();
    const fallback=esc(cannedReply(text));
    let note='';
    if(e.code==='missing_api_key'||e.code==='invalid_api_key'){
      note='<div style="margin-top:8px;font-size:11.5px;color:var(--rust);">⚠️ ' + esc(T('ملاحظة للمشرف: مفتاح GEMINI_API_KEY مفقود أو غير صالح في Vercel (تأكد من نسخه دون مسافات وإلغاء تقييد HTTP Referrer).','Admin note: GEMINI_API_KEY is missing or invalid in Vercel.')) + '</div>';
    } else if(e.message){
      note='<div style="margin-top:8px;font-size:11.5px;color:var(--rust);">⚠️ ' + esc(e.message) + '</div>';
    }
    bubble.innerHTML=fallback+note;
  }finally{
    chatBusy=false;
    if(sendBtn) sendBtn.disabled=false;
    const body=document.getElementById('aiChatBody');
    if(body) body.scrollTop=body.scrollHeight;
  }
  playSound('ai');
}
async function aiLesson(){
  const title=document.getElementById('autoLessonTitle').value.trim(),
        level=(document.getElementById('autoLessonLevel').value||'A1').split(' ')[0],
        program=(document.getElementById('autoLessonProgram')?.value||'general'),
        notes=(document.getElementById('autoLessonNotes')?.value||'').trim(),
        btn=document.getElementById('labApplyBtn');
  if(!title){showToast(T('اكتب عنوان الدرس أولًا','Enter a lesson title first'));return}
  if(btn){ btn.disabled=true; const sp=btn.querySelector('span'); if(sp) sp.textContent=T('جارٍ التوليد التربوي عبر المساعد الذكي مداد العربية…','Generating lesson with Midad Al-Arabiya Smart Assistant…'); }
  showToast(T('جارٍ توليد الدرس وفق معايير CEFR…','Generating CEFR-aligned lesson…'));
  try{
    const r=await aiCall({mode:'content',title,level,program,notes,lang:currentLang});
    document.getElementById('inputVocab').value=(r.vocab||[]).map((w,i)=>(r.meanings&&r.meanings[i])?w+'='+r.meanings[i]:w).join('، ');
    document.getElementById('inputSentences').value=(r.sentences||[]).join('\n');
    document.getElementById('inputParagraph').value=r.paragraph||'';
    document.getElementById('inputDialogue').value=(r.dialogue||[]).map(d=>d.speaker+':'+d.text).join('|');
    const iconMap={};
    (r.vocab||[]).forEach((w,i)=>{ if(r.icons&&r.icons[i]) iconMap[w]=r.icons[i]; });
    pendingAiExtras={
      title:r.title||title,
      icons:iconMap,
      sentenceTranslations:r.sentenceTranslations||[],
      exercises:r.exercises||null,
      comprehension:r.comprehension||null
    };
    document.getElementById('activeInputMode').value='manual';
    document.getElementById('manualInputContainer').style.display='block';document.getElementById('autoInputContainer').style.display='none';
    document.querySelectorAll('.level-tab').forEach(t=>t.classList.remove('active'));const mt=document.querySelector('.level-tab[onclick*="manual"]');if(mt)mt.classList.add('active');
    applyAndSyncDynamicContent();
    showToast(T('✨ تم التوليد عبر المساعد الذكي مداد العربية! راجع المحتوى وعدّله عند الحاجة','✨ Generated by Midad Al-Arabiya Smart Assistant! Review and edit if needed'));
  }catch(e){
    if(e.code==='missing_api_key'||e.code==='invalid_api_key'){
      showToast(T('⚠️ مفتاح GEMINI_API_KEY مفقود أو غير صالح في Vercel','⚠️ GEMINI_API_KEY is missing or invalid in Vercel'));
    } else {
      showToast(T('تعذر التوليد الآن: ','Generation failed: ') + (e.message||''));
    }
  }finally{
    if(btn){
      btn.disabled=false;
      const modeNow=document.getElementById('activeInputMode').value;
      const sp=btn.querySelector('span');
      if(sp) sp.textContent=modeNow==='auto'?T('توليد محتوى الدرس بالمساعد الذكي مداد العربية','Generate Lesson with Midad Al-Arabiya Smart Assistant'):TRANSLATIONS[currentLang]['lab.apply'];
    }
  }
}

/* ---------- MISC ---------- */
function startLearning(){
  switchView('home', 'book');
}
function goBook(){ switchView('home', 'book'); }

function initReveal(){
  const revealVisible = () => {
    document.querySelectorAll('.reveal:not(.in)').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight + 120 && r.bottom > -40) el.classList.add('in');
    });
  };
  revealVisible();
  if ('IntersectionObserver' in window){
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
  }
  setTimeout(revealVisible, 60);
}

/* ---------- EXTRA ---------- */
/* ===== إعدادات النشر ===== */
const ROBA_CONFIG={
  bookingUrl:'https://forms.gle/oYewMDpYvPg2hRNW9',
  embedUrl:'https://docs.google.com/forms/d/e/1FAIpQLSe1SBY0pehFhSewZAy0VVAh9ftoLzGVVq1pbRv2o178VnNW9Q/viewform?embedded=true',
  whatsapp:'201140614340', whatsappLabel:'+20 11 40614340',
  aiApi: location.protocol === 'file:' ? 'https://roba-alarabiya-academy.vercel.app/api/ai' : '/api/ai', /* نقطة اتصال Vercel Serverless مع Google Gemini */
  subApi: location.protocol === 'file:' ? 'https://roba-alarabiya-academy.vercel.app/api/subscription' : '/api/subscription',
  telemetryApi: location.protocol === 'file:' ? 'https://roba-alarabiya-academy.vercel.app/api/telemetry' : '/api/telemetry'
};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=(a,e)=>currentLang==='en'?e:a;
Object.assign(TRANSLATIONS.ar,{
  'nav.home':'الرئيسية','nav.studio':'استوديو الذكاء','nav.practice':'التعلّم والممارسة','nav.games':'صالة الألعاب (10)','nav.pricing':'الاشتراك',
  'hub.studioT':'استوديو المعلم والذكاء الاصطناعي','hub.studioD':'ولّد درسًا متكاملًا من 21 سؤالًا وخطة تربوية عبر مداد العربية، وحوّله لألعاب بضغطة.','hub.studioCta':'افتح استوديو الذكاء ←',
  'hub.gamesT':'صالة الألعاب التعليمية (10 ألعاب)','hub.gamesD':'ألعاب تفاعلية ممتعة تتكيف تلقائيًا بين وضع الصغار 🧒 ووضع الكبار 🎓.','hub.gamesCta':'العب وتدرّب الآن ←',
  'hub.pracT':'واحة الممارسة وتحديد المستوى','hub.pracD':'اختبار المستوى، المهارات الأربع، وحوارات المواقف اليومية مع تقييم النطق.','hub.pracCta':'ابدأ التعلّم والممارسة ←',
  'hub.proT':'الباقات والاشتراك الشهري','hub.proD':'3 توليدات مجانية يوميًا للجميع، أو اشترك في باقة مداد برو لتوليدات غير محدودة.','hub.proCta':'اكتشف الباقات والرصيد ←',
  'glb.lab':'اربط هذا المحتوى مباشرة بالأنشطة والألعاب التعليمية:','glb.fl':'حوّل مفردات وحوار هذا الدرس المتكامل إلى ألعاب تفاعلية:',
  'glb.kids':'ألعاب الصغار','glb.adults':'ألعاب الكبار','glb.kidsShort':'وضع الصغار','glb.adultsShort':'وضع الكبار',
  'games.modeHint':'اختر تجربة اللعب المناسبة لعمر المتعلم:','games.loadedLabel':'📚 المحتوى التعليمي المحمّل في الألعاب الآن:','games.changeContent':'توليد أو تغيير الدرس',
  'pr.eyebrow':'الرصيد اليومي والاشتراك الشهري','pr.title':'ابدأ مجانًا كل يوم أو اشترك لتوليدات غير محدودة',
  'pr.desc':'نوفر لك 3 توليدات ذكية مجانية يوميًا عبر «مداد العربية»، ومع الاشتراك الشهري تدعم رسالتنا وتنفتح لك كل المولدات بلا قيود.',
  'pr.haveCode':'تفعيل كود اشتراك','pr.monthly':'اشتراك شهري','pr.yearly':'سنوي (وفّر 25%)',
  'footer.admin':'مركز تدريب الذكاء',
  'fb.rateHint':'قيّم جودة التوليد لتدريب مداد العربية:','fb.good':'👍 ممتاز','fb.bad':'👎 يحتاج تحسيناً',
  'rem.eyebrow':'الرادار التشخيصي والبرامج العلاجية',
  'rem.title':'رصد أخطاء الطالب وبناء برنامج علاجي مخصص',
  'rem.desc':'يرصد النظام أخطاءك تلقائيًا في الاختبار والألعاب والنطق والكتابة، ثم يصمّم لك خطة علاجية ذكية وتدريبات موجهة.',
  'adm.eyebrow':'مركز تطوير ذكاء مداد العربية',
  'adm.title':'تحليل تفاعلات المستخدمين وتدريب الذكاء الاصطناعي',
  'adm.desc':'راقب تقييمات المعلمين والطلاب، تصحيحات الدروس المعتمدة في الذاكرة التكيفية (RAG)، وأكثر أخطاء الطلاب شيوعًا مع تصدير ملفات التدريب JSONL.',
  'adm.privacyNote':'يتم إخفاء أي بيانات شخصية تمامًا واستخدام معرّف تعليمي مجهول الهوية (anon_id) لأغراض التخصيص والتدريب.',
  'adm.refresh':'🔄 تحديث البيانات','adm.csvExport':'تنزيل تقرير النتائج CSV','adm.export':'⬇️ تصدير بيانات التدريب JSONL'
});
Object.assign(TRANSLATIONS.en,{
  'nav.home':'Home','nav.studio':'AI Studio','nav.practice':'Learn & Practice','nav.games':'Games Arcade (10)','nav.pricing':'Plans & Pro',
  'hub.studioT':'Teacher & AI Lesson Studio','hub.studioD':'Generate a full 21-question lesson & CEFR plan via Midad AI, then sync to games in one click.','hub.studioCta':'Open AI Studio →',
  'hub.gamesT':'Educational Games Arcade (10)','hub.gamesD':'Playful interactive review that adapts seamlessly between Kids Mode 🧒 and Adults Mode 🎓.','hub.gamesCta':'Play & Review Now →',
  'hub.pracT':'Practice Hub & Placement Test','hub.pracD':'Free placement test, 4 skills drills, real-life dialogues & pronunciation scoring.','hub.pracCta':'Start Practising →',
  'hub.proT':'Daily Quota & Monthly Pro Plans','hub.proD':'3 free AI generations daily for everyone, or unlock unlimited Midad Pro generation anytime.','hub.proCta':'View Plans & Quota →',
  'glb.lab':'Link this generated content directly to interactive games:','glb.fl':'Turn this integrated lesson\'s words and dialogue into games:',
  'glb.kids':'Kids Games','glb.adults':'Adults Games','glb.kidsShort':'Kids Mode','glb.adultsShort':'Adults Mode',
  'games.modeHint':'Choose the game experience tailored to the learner\'s age:','games.loadedLabel':'📚 Active lesson content loaded in games:','games.changeContent':'Generate or Switch Lesson',
  'pr.eyebrow':'Daily Quota & Monthly Subscription','pr.title':'Start Free Every Day or Unlock Unlimited AI Lessons',
  'pr.desc':'Enjoy 3 free AI generations every day via Midad Al-Arabiya, or subscribe monthly for unlimited access while supporting our Arabic mission.',
  'pr.haveCode':'Redeem Activation Code','pr.monthly':'Monthly Plan','pr.yearly':'Yearly (Save 25%)',
  'footer.admin':'AI Training Center',
  'fb.rateHint':'Rate this generation to train Midad AI:','fb.good':'👍 Helpful','fb.bad':'👎 Needs work',
  'rem.eyebrow':'Diagnostic Radar & Remedial Plans',
  'rem.title':'Student Error Tracking & Custom Remedial Programs',
  'rem.desc':'Automatically tracks mistakes across placement tests, games, pronunciation & writing to build a custom remedial plan.',
  'adm.eyebrow':'Midad AI Training Center',
  'adm.title':'User Interaction Analytics & AI Fine-Tuning',
  'adm.desc':'Monitor teacher ratings, approved RAG corrections, and top student mistake patterns, and export Gemini JSONL training files.',
  'adm.privacyNote':'All personal details are stripped; an anonymous learner ID (anon_id) is used for adaptation and training.',
  'adm.refresh':'🔄 Refresh Data','adm.csvExport':'Download Results CSV','adm.export':'⬇️ Export JSONL Dataset'
});
/* ===== ترجمات الأقسام الجديدة ===== */
Object.assign(TRANSLATIONS.ar,{'nav.skills':'المهارات','sk.eyebrow':'المهارات الأربع','sk.title':'استماع وتحدّث وقراءة وكتابة في ثلاثة مستويات','sk.desc':'اختر مستواك ثم تدرّب على كل مهارة بتمارين تفاعلية. لا تعرف مستواك؟ ابدأ باختبار المستوى.','nav.sit':'تحدّث بالعربية','sit.eyebrow':'تعلّم بالمواقف','sit.title':'تحدّث بالعربية من أول يوم','sit.desc':'مواضيع تواصلية مرتبة من «أنا» إلى العالم الأوسع: استمع للحوار، وردّده، وتدرّب على النطق.','nav.place':'اختبار المستوى','nav.faq':'الأسئلة الشائعة','dash.s1':'تمرين أو لعبة أنجزتها','dash.local':'يُحفظ تقدمك على جهازك فقط.','dash.reset':'مسح تقدمي','note.text':'نحفظ تقدمك على جهازك فقط دون ملفات تعريف ارتباط.','legal.privacy':'الخصوصية','legal.terms':'الشروط','book.open':'احجز حصتك التجريبية المجانية','book.embed':'أو املأ النموذج هنا','book.note':'إن كان الطالب دون 18 عامًا فيملأ النموذج ولي الأمر.','cta.desc':'حصة تجريبية مجانية مدتها 30 دقيقة، ويؤكد الفريق موعدها معك.',
'why.eyebrow':'منهجنا','why.title':'لماذا نعلّم العربية الفصحى فقط؟','why.desc':'كثير من التطبيقات تخلط اللهجات بالفصحى، وهذا يربك المبتدئ. نركّز على الفصحى لأنها العربية التي يفهمها العرب في كل بلد.','why.t1':'لغة واحدة تُفهم في كل مكان','why.d1':'من المغرب إلى العراق، لا تحتاج أن تختار «أي عربية» تتعلم.','why.t2':'مفتاح قراءة العربية الحقيقية','why.d2':'القرآن والأدب والأخبار والوثائق الرسمية مكتوبة بالفصحى.','why.t3':'أساس متين لأي لهجة','why.d3':'بعد الفصحى يصير تعلّم أي لهجة منطوقة أسرع بكثير.',
'pt.eyebrow':'اختبار المستوى المجاني','pt.title':'اعرف مستواك في دقيقتين','pt.desc':'عشرة أسئلة قصيرة تقترح عليك نقطة البداية. يؤكد معلمك مستواك في الحصة التجريبية.',
'faq.eyebrow':'أسئلة شائعة','faq.title':'كل ما تحتاج معرفته قبل أن تبدأ','faq.q1':'هل أحتاج معرفة سابقة بالعربية؟','faq.a1':'لا. المسار التأسيسي يبدأ من الحروف وأصواتها ومفردات الحياة اليومية، ومخصص لمن لا يعرف العربية إطلاقًا.','faq.q2':'كيف تتم الحصة التجريبية؟','faq.a2':'حصة مجانية مدتها 30 دقيقة عبر الإنترنت. تحجزها من النموذج أدناه، ويؤكد الفريق موعدها ويحدد معلمك مستواك.','faq.q3':'هل توجد برامج لطلاب المدارس والأطفال؟','faq.a3':'نعم، لدينا برنامج لطلاب المدارس. إن كان الطالب دون 18 عامًا فيملأ ولي الأمر نموذج الحجز.','faq.q4':'ما دور الذكاء الاصطناعي؟','faq.a4':'أداة مساعدة للتدريب والنطق والمتابعة. الذي يعلّمك هو معلم حقيقي في حصص مباشرة.','faq.q5':'أين يُحفظ تقدمي وبياناتي؟','faq.a5':'تقدمك في الألعاب والاختبار يُحفظ على جهازك فقط. وبيانات الحجز التي ترسلها عبر النموذج تتعامل معها الأكاديمية وفق سياسة الخصوصية.','faq.q6':'كم تبلغ الرسوم؟','faq.a6':'تختلف بحسب البرنامج وعدد الحصص. تواصل معنا عبر نموذج الحجز لتحصل على عرض واضح.'});
Object.assign(TRANSLATIONS.en,{'nav.skills':'Skills','sk.eyebrow':'The four skills','sk.title':'Listening, speaking, reading and writing at three levels','sk.desc':'Pick your level, then practise each skill with interactive tasks. Not sure of your level? Start with the placement test.','nav.sit':'Speak Arabic','sit.eyebrow':'Learn by situations','sit.title':'Speak Arabic from day one','sit.desc':'Communication topics arranged from "me" to the wider world: listen to the dialogue, repeat it, and practise pronunciation.','nav.place':'Placement test','nav.faq':'FAQ','dash.s1':'Exercises & games done','dash.local':'Your progress is saved on your device only.','dash.reset':'Erase my progress','note.text':'Your progress is saved on your device only, with no cookies.','legal.privacy':'Privacy','legal.terms':'Terms','book.open':'Book your free trial lesson','book.embed':'Or fill in the form here','book.note':'If the student is under 18, a parent or guardian should fill in the form.','cta.desc':'A free 30-minute trial lesson; our team will confirm the time with you.',
'why.eyebrow':'Our approach','why.title':'Why we teach Modern Standard Arabic only','why.desc':'Many apps mix dialects with Fusha, which confuses beginners. We focus on Fusha, the Arabic understood in every Arab country.','why.t1':'One language, understood everywhere','why.d1':'From Morocco to Iraq, you never have to choose "which Arabic" to learn.','why.t2':'The key to reading real Arabic','why.d2':'The Quran, literature, news and official documents are all written in Fusha.','why.t3':'A strong base for any dialect','why.d3':'After Fusha, picking up any spoken dialect is much faster.',
'pt.eyebrow':'Free placement test','pt.title':'Find your level in two minutes','pt.desc':'Ten short questions suggest where to start. Your teacher confirms your level in the trial lesson.',
'faq.eyebrow':'FAQ','faq.title':'Everything to know before you start','faq.q1':'Do I need any prior Arabic?','faq.a1':'No. The Foundations track starts from letters, sounds and everyday vocabulary, for people who know no Arabic at all.','faq.q2':'How does the trial lesson work?','faq.a2':'A free 30-minute online lesson. Book it with the form below; our team confirms the time and your teacher assesses your level.','faq.q3':'Are there programs for school students and children?','faq.a3':'Yes, there is a School Students program. If the student is under 18, a parent or guardian fills in the booking form.','faq.q4':'What does AI do?','faq.a4':'It is a support tool for practice, pronunciation and tracking. A real teacher teaches you in live lessons.','faq.q5':'Where is my progress and data kept?','faq.a5':'Your game and test progress stays on your device only. Booking data you send through the form is handled by the Academy under the privacy policy.','faq.q6':'How much does it cost?','faq.a6':'It depends on the program and number of lessons. Contact us through the booking form for a clear offer.'});
Object.assign(aiResponses.ar,{'مستوى':'ابدأ بـ«اختبار المستوى» في الموقع، ثم يؤكد معلمك مستواك في الحصة التجريبية.','تجريب':'الحصة التجريبية مجانية ومدتها 30 دقيقة، ويمكنك حجزها من قسم الحجز في أسفل الصفحة.','رسوم':'تختلف الرسوم بحسب البرنامج وعدد الحصص، تواصل معنا عبر نموذج الحجز.','قرآن':'لدينا برنامج «القرآن والتجويد» لتعلّم القراءة الصحيحة وأحكام التجويد مع معلم.'});
Object.assign(aiResponses.en,{'level':'Take the placement test on this page; your teacher confirms your level in the trial lesson.','trial':'The trial lesson is free and lasts 30 minutes. Book it from the booking section at the bottom of the page.','price':'Fees depend on the program and number of lessons. Contact us through the booking form.','quran':'We have a Quran & Tajweed program to learn correct reading and the rules of Tajweed with a teacher.'});
/* ===== تقدّم حقيقي على جهاز المتعلم ===== */
const PG_KEY='roba_progress_v1';
function pg(){try{return Object.assign({words:[],games:0,days:[],level:'—',skillsDone:{}},JSON.parse(localStorage.getItem(PG_KEY)||'{}'))}catch(e){return{words:[],games:0,days:[],level:'—',skillsDone:{}}}}
function pgSave(p){try{localStorage.setItem(PG_KEY,JSON.stringify(p))}catch(e){}}
function pgDay(p){const d=new Date().toISOString().slice(0,10);if(!p.days.includes(d))p.days.push(d);p.days=p.days.slice(-400)}
function pgWord(w){if(!w)return;const p=pg();if(!p.words.includes(w))p.words.push(w);pgDay(p);pgSave(p);renderDash()}
function pgGame(){const p=pg();p.games++;pgDay(p);pgSave(p);renderDash()}
function pgSkillDone(lv,sk){const p=pg();p.skillsDone=p.skillsDone||{};const k=lv+'.'+sk;p.skillsDone[k]=(p.skillsDone[k]||0)+1;p.games++;pgDay(p);pgSave(p);renderDash()}
function streak(days){let n=0,d=new Date();const has=x=>days.includes(x.toISOString().slice(0,10));if(!has(d))d.setDate(d.getDate()-1);while(has(d)){n++;d.setDate(d.getDate()-1)}return n}
function renderDash(){const p=pg(),set=(i,v)=>{const e=document.getElementById(i);if(e)e.textContent=v};set('dsGames',p.games);set('dsWords',p.words.length);set('dsStreak',streak(p.days));set('dsLevel',p.level)}
/* ===== اختبار المستوى ===== */
const PT=[{l:'A1',q:'اختر الحرف الذي اسمه «باء»',o:['ب','ت','ث','ن']},{l:'A1',q:'ما معنى «كِتَاب»؟',o:['Book','Pen','House','Car']},{l:'A1',q:'كَيْفَ حَالُكَ؟ — اختر الرد المناسب',o:['بِخَيْرٍ، شُكْرًا','اِسْمِي أَحْمَدُ','مِنْ مِصْرَ','فِي البَيْتِ']},{l:'A1',q:'ما معنى «مَرْحَبًا»؟',o:['Hello','Goodbye','Thanks','Sorry']},{l:'A2',q:'اختر الجملة الصحيحة',o:['هٰذِهِ سَيَّارَةٌ جَدِيدَةٌ','هٰذِهِ سَيَّارَةٌ جَدِيدٌ','هٰذَا سَيَّارَةٌ جَدِيدَةٌ','هٰذِهِ سَيَّارَةٌ جَدِيدُونَ']},{l:'A2',q:'مُفْرَدُ «كُتُب» هو:',o:['كِتَاب','كَاتِب','مَكْتَب','مَكْتُوب']},{l:'A2',q:'سَارَةُ ... طَالِبَةٌ',o:['هِيَ','هُوَ','أَنَا','نَحْنُ']},{l:'B1',q:'أَمْسِ ... الطَّالِبُ الدَّرْسَ',o:['كَتَبَ','يَكْتُبُ','اُكْتُبْ','سَيَكْتُبُ']},{l:'B1',q:'أيُّ الجمل تَنْفِي حدوثَ الفعل في الماضي؟',o:['لَمْ يَذْهَبْ','لَنْ يَذْهَبَ','لا يَذْهَبُ','سَوْفَ يَذْهَبُ']},{l:'B1',q:'ما معنى «الاِسْتِقْرَار»؟',o:['Stability','Travel','Question','Weather']}];
let ptI=0,ptS={A1:0,A2:0,B1:0};
function ptStart(){ptI=0;ptS={A1:0,A2:0,B1:0};ptRender()}
function ptRender(){
  const b=document.getElementById('ptBox');if(!b)return;
  if(ptI===0&&!b.dataset.go){b.dataset.go=1;b.innerHTML='<p style="margin-bottom:14px">'+esc(T('لا يحتاج الاختبار إلى أي تحضير. أجب بما تعرف، وإن لم تعرف فاختر أي إجابة.','No preparation needed. Answer what you know; guess if you don\'t.'))+'</p><button class="btn-primary" onclick="ptStart()">'+esc(T('ابدأ الاختبار','Start the test'))+'</button>';return}
  if(ptI>=PT.length)return ptDone();
  const q=PT[ptI],opts=q.o.map((t,i)=>({t,ok:i===0})).sort(()=>Math.random()-.5);
  b.innerHTML='<div class="pt-bar"><i style="width:'+(ptI/PT.length*100)+'%"></i></div><div class="pt-q arabic" dir="rtl">'+esc(q.q)+'</div>'+opts.map((o,i)=>'<button class="pt-opt" data-ok="'+(o.ok?1:0)+'" dir="auto">'+esc(o.t)+'</button>').join('');
  b.querySelectorAll('.pt-opt').forEach(x=>x.onclick=()=>{if(x.dataset.ok==='1')ptS[q.l]++;else{try{const cat=/جملة|مفرد|أمس|ينفي|نفي|تَنْفِي/.test(q.q)?'grammar':'vocab';logStudentError({category:cat,source:'placement_test',level:q.l,prompt:q.q,expected:q.o[0],actual:x.textContent})}catch(e){}}playSound(x.dataset.ok==='1'?'success':'click');ptI++;ptRender()});
}
function ptDone(){
  const b=document.getElementById('ptBox'),lv=ptS.A1<3?'A1':ptS.A2<2?'A2':ptS.B1<2?'A2':'B1',st={A1:['التأسيسي','Foundations'],A2:['المتوسط','Intermediate'],B1:['المتقدم','Advanced']}[lv],p=pg();p.level=lv;pgSave(p);renderDash();
  b.innerHTML='<h3 style="color:var(--ink);margin-bottom:8px">'+esc(T('مستواك المقترح: ','Suggested level: '))+lv+'</h3><p>'+esc(T('المرحلة المناسبة: '+st[0]+'. نتيجتك: ','Suitable stage: '+st[1]+'. Your score: '))+(ptS.A1+ptS.A2+ptS.B1)+' / '+PT.length+'</p><p style="margin:10px 0;opacity:.8">'+esc(T('هذا اختبار أولي؛ يؤكد معلمك مستواك في الحصة التجريبية.','This is a quick estimate; your teacher confirms your level in the trial lesson.'))+'</p><a class="btn-primary" href="#book">'+esc(T('احجز حصتك التجريبية','Book your trial lesson'))+'</a> <button class="btn-ghost" onclick="ptI=0;document.getElementById(\'ptBox\').dataset.go=\'\';ptRender()">'+esc(T('أعد الاختبار','Retake'))+'</button>';
}
/* ===== تقييم النطق ===== */
const nrm=t=>String(t||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0621-\u064A\s]/g,' ').replace(/\s+/g,' ').trim();
function lev(a,b){const m=a.length,n=b.length,d=Array.from({length:m+1},(_,i)=>{const r=Array(n+1).fill(0);r[0]=i;return r});for(let j=0;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function pronOK(target,said){const t=nrm(target).replace(/^ال/,''),s2=nrm(said).split(' ').map(w=>w.replace(/^ال/,''));return s2.some(w=>1-lev(t,w)/Math.max(t.length,w.length,1)>=0.7)}
/* ===== الحجز والصفحات القانونية ===== */
function initBook(){const bb=document.getElementById('bookBtn'),f=document.getElementById('bookFrame'),wa=document.getElementById('waBtn');if(bb)bb.href=ROBA_CONFIG.bookingUrl;if(f)f.src=ROBA_CONFIG.embedUrl;if(wa&&ROBA_CONFIG.whatsapp){const u='https://wa.me/'+ROBA_CONFIG.whatsapp+'?text='+encodeURIComponent(T('أرغب في حجز حصة تجريبية في رُبى العربية','I would like to book a trial lesson at Roba Alarabiya'));wa.href=u;wa.textContent='WhatsApp · '+ROBA_CONFIG.whatsappLabel;wa.hidden=false;const fl=document.getElementById('waFloat');if(fl){fl.href=u;fl.hidden=false}const cl=document.getElementById('contactLink');if(cl){cl.href=u;cl.target='_blank';cl.rel='noopener'}}}
const LEGAL={privacy:{ar:['سياسة الخصوصية',['لا يضع هذا الموقع ملفات تعريف ارتباط (Cookies).','يُحفظ تقدمك ونتيجة اختبار المستوى في ذاكرة متصفحك على جهازك فقط، ويمكنك مسحها في أي وقت من لوحة التقدم.','بيانات الحجز التي ترسلها عبر نموذج الحجز تعالجها الأكاديمية، وتعالجها Google بصفتها مزوّد النموذج.','للطلاب دون 18 عامًا يملأ ولي الأمر النموذج.','لطلب حذف بياناتك أو الاستفسار عنها تواصل معنا عبر نموذج الحجز.']],en:['Privacy policy',['This site does not set cookies.','Your progress and placement result are saved in your browser on your device only; you can erase them any time from the progress dashboard.','Booking data you send through the booking form is handled by the Academy, and by Google as the form provider.','For students under 18, a parent or guardian fills in the form.','To ask about or delete your data, contact us through the booking form.']]},terms:{ar:['الشروط',['اختبار المستوى والألعاب أدوات تقديرية للمساعدة على التعلم، ولا تُعدّ تقييمًا رسميًا.','الحصص المباشرة يقدمها معلمون، ويؤكد الفريق موعد كل حصة قبل انعقادها.','الرسوم والسياسات التفصيلية للحصص المدفوعة تُبلَّغ عند الحجز.']],en:['Terms',['The placement test and games are indicative learning aids, not an official assessment.','Live lessons are given by teachers, and our team confirms each lesson time before it takes place.','Fees and detailed policies for paid lessons are communicated at booking.']]}};
function showLegal(k){const L=LEGAL[k][currentLang].slice();if(k==='privacy'&&ROBA_CONFIG.aiApi)L[1]=L[1].concat([T('المساعد الذكي يرسل نص رسالتك إلى مزوّد الذكاء الاصطناعي (Google Gemini) ليجيب عنها؛ لا تكتب بيانات شخصية. إجاباته آلية وقد تخطئ.','The AI assistant sends your message text to the AI provider (Google Gemini) to answer it; do not type personal data. Its answers are automated and may be wrong.')]);document.getElementById('legalTitle').textContent=L[0];document.getElementById('legalBody').innerHTML='<ul style="padding-inline-start:20px;margin-top:10px">'+L[1].map(x=>'<li style="margin:8px 0">'+esc(x)+'</li>').join('')+'</ul>';const d=document.getElementById('legalDlg');d.showModal?d.showModal():d.setAttribute('open','')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){try{closeGameModalDirect()}catch(x){}}});

/* ---------- SITUATIONS ---------- */
const CIRC=[
{n:'أنا',i:'🧍',lv:['A1','A1'],c:'#0f8a74',t:[
["التعريف بالنفس","أن يذكر اسمه وجنسيته وبلده ولغاته",["اسمي … وأنا من …","أتكلم الإنجليزية وأتعلم العربية"]],
["التحية والمجاملات","أن يحيّي ويودّع ويشكر ويعتذر بعبارات مناسبة",["السلام عليكم، كيف حالك؟","شكرًا جزيلًا، عفوًا"]],
["الأعداد والعمر والهاتف","أن يذكر عمره ورقم هاتفه ويعدّ حتى مئة",["عمري ثلاثون سنة","رقم هاتفي …"]],
["الأشياء والألوان والجسم","أن يسمّي أشياءه وألوانها وأعضاء جسمه",["هذا كتاب أحمر","يدي تؤلمني"]],
["الهوايات والمفضّلات","أن يتحدث عمّا يحب وما لا يحب",["أحب القراءة","لا أحب الطقس البارد"]]]},
{n:'الأسرة والبيت',i:'🏠',lv:['A1','A1'],c:'#2d8a5e',t:[
["أسرتي","أن يعرّف بأفراد أسرته ومهنهم",["عندي أخ وأختان","أبي طبيب"]],
["بيتي","أن يصف بيته وغرفه وأثاثه",["بيتي في الطابق الثاني","في غرفتي سرير ومكتب"]],
["يومي","أن يحكي روتينه اليومي ويذكر الساعة",["أستيقظ في السادسة","أذهب إلى العمل بالحافلة"]],
["الطعام والشراب","أن يعبّر عن جوعه وتفضيلاته ويعرض الطعام",["أنا جائع","هل تريد شايًا؟"]]]},
{n:'الأصدقاء والمدرسة',i:'🎒',lv:['A1','A2'],c:'#5a9a3c',t:[
["الصداقة والدعوات","أن يدعو صديقًا ويقبل الدعوة أو يعتذر عنها",["هل تأتي معنا يوم السبت؟","للأسف عندي موعد"],'A1'],
["في الفصل والمدرسة","أن يفهم تعليمات الفصل ويطلب المساعدة",["هل يمكن أن تعيد؟","لم أفهم السؤال"],'A1'],
["الوقت والمواعيد","أن يحدد موعدًا ويؤجله",["نلتقي غدًا في العاشرة","هل يناسبك يوم الأحد؟"],'A2'],
["الملابس والطقس","أن يصف ملابسه والطقس ويختار ما يناسب",["الجو بارد اليوم","أريد معطفًا أسود"],'A2']]},
{n:'الحي والمجتمع المحلي',i:'🏘️',lv:['A2','A2'],c:'#8f9a2c',t:[
["في الحي","أن يسأل عن الأماكن ويصف موقعها",["أين أقرب صيدلية؟","المسجد بجانب المدرسة"]],
["الاتجاهات والمواصلات","أن يسأل عن الطريق ويستخدم وسائل النقل",["اتجه يمينًا ثم استمر","كم أجرة التاكسي؟"]],
["التسوق والأسعار","أن يسأل عن السعر ويتفاوض بأدب",["بكم هذا؟","هل يوجد خصم؟"]],
["المطعم والمقهى","أن يطلب ويدفع ويعبّر عن رضاه",["أريد طبق اليوم","الحساب من فضلك"]]]},
{n:'المدينة والخدمات',i:'🏙️',lv:['A2','A2'],c:'#b98a2e',t:[
["عند الطبيب والصيدلية","أن يصف أعراضه ويفهم التعليمات",["عندي صداع منذ يومين","تناول الدواء بعد الأكل"]],
["البنك والبريد","أن يفتح حسابًا أو يرسل طردًا",["أريد إرسال هذا الطرد","كم رسوم التحويل؟"]],
["السكن والإيجار","أن يسأل عن شقة ويفهم شروط العقد",["كم إيجار الشقة؟","هل الماء والكهرباء مشمولان؟"]],
["الدوائر الرسمية والهاتف","أن يطلب خدمة رسمية ويجري مكالمة",["أريد تجديد الإقامة","هل يمكنني التحدث مع المسؤول؟"]]]},
{n:'العمل والدراسة',i:'💼',lv:['B1','B1'],c:'#c2762b',t:[
["المهن وبيئة العمل","أن يصف عمله ومهامه وزملاءه",["أعمل مهندسًا في شركة …","أتولى مراجعة التقارير"]],
["مقابلة العمل","أن يتحدث عن خبراته وطموحاته",["لدي خبرة خمس سنوات","أطمح إلى تطوير مهاراتي"]],
["الاجتماعات والمراسلات","أن يشارك في اجتماع ويكتب رسالة رسمية",["أود أن أضيف نقطة","تفضلوا بقبول فائق الاحترام"]],
["الدراسة والتخصص","أن يتحدث عن دراسته وخططه الأكاديمية",["أدرس الاقتصاد في السنة الثالثة","أنوي إكمال الماجستير"]]]},
{n:'السفر والبلدان',i:'✈️',lv:['B1','B1'],c:'#c2415f',t:[
["الحجز والفنادق","أن يحجز ويسأل ويشتكي بأدب",["أريد حجز غرفة لثلاث ليالٍ","المكيف لا يعمل"]],
["المطار والرحلات","أن يتصرف في المطار ويفهم الإعلانات",["أين بوابة الصعود؟","تأخرت رحلتي ساعتين"]],
["المناسبات والتقاليد","أن يصف مناسبة ويقارن بين العادات",["في بلدي نحتفل بـ …","الفرق بين العادتين أن …"]],
["التعريف بالبلد","أن يقدّم بلده وثقافته لزائر",["تشتهر بلادي بـ …","أنصحك بزيارة …"]]]},
{n:'المجتمع والثقافة',i:'🕌',lv:['B2','B2'],c:'#8a5bbd',t:[
["الأعياد والعادات","أن يشرح مناسبات المجتمع ودلالاتها",["يجتمع الأهل في العيد","من العادات الشائعة …"]],
["الإعلام والأخبار","أن يلخّص خبرًا ويعبّر عن رأيه فيه",["أفادت التقارير بأن …","في رأيي أن الخبر …"]],
["البيئة والصحة العامة","أن يناقش مشكلة عامة ويقترح حلولًا",["ينبغي أن نقلل من …","من الأسباب الرئيسة …"]],
["التقنية ووسائل التواصل","أن يوازن بين فوائد التقنية ومخاطرها",["أتاحت التقنية …","لا يخلو الأمر من مخاطر"]]]},
{n:'العالم والفكر',i:'🌍',lv:['C1','C1'],c:'#2d7cba',t:[
["الاقتصاد والمجتمع","أن يحلل ظاهرة اقتصادية ويعرض أسبابها",["يعود ذلك إلى عوامل منها …","أسهم في ارتفاع …"]],
["القضايا العالمية","أن يعرض قضية عالمية بأطرافها المختلفة",["تتباين وجهات النظر حول …","يرى فريق أن …"]],
["الحوار والإقناع","أن يدافع عن رأيه ويفنّد رأيًا مخالفًا بأدب",["أتفق معك جزئيًا لكن …","الدليل على ذلك …"]],
["الأدب والفنون","أن يقرأ نصًا أدبيًا ويعلّق على أسلوبه",["تبرز في النص صورة …","يعكس الكاتب …"]]]}
];
const MOD={
'0.0':'أحمد: السلام عليكم. اسمي أحمد.|ليلى: وعليكم السلام. اسمي ليلى.|أحمد: من أين أنت يا ليلى؟|ليلى: أنا من تركيا. وأنت؟|أحمد: أنا من مصر. أتكلم العربية والإنجليزية.',
'0.1':'سالم: صباح الخير يا خالد.|خالد: صباح النور. كيف حالك؟|سالم: بخير، والحمد لله. وأنت؟|خالد: بخير، شكرًا.|سالم: إلى اللقاء.|خالد: مع السلامة.',
'0.2':'المعلم: كم عمرك يا سارة؟|سارة: عمري خمس وعشرون سنة.|المعلم: ما رقم هاتفك؟|سارة: رقمي صفر خمسة ثلاثة واحد اثنان.|المعلم: شكرًا.',
'0.3':'المعلمة: ما هذا؟|يوسف: هذا كتاب أحمر.|المعلمة: وما هذا؟|يوسف: هذا قلم أزرق.|المعلمة: أين يدك؟|يوسف: هذه يدي.',
'0.4':'ليلى: ماذا تحب يا أحمد؟|أحمد: أحب القراءة. وأنت؟|ليلى: أحب السباحة.|أحمد: هل تحبين الطبخ؟|ليلى: لا، لا أحب الطبخ.',
'1.0':'سارة: هل عندك إخوة؟|عمر: عندي أخ وأختان.|سارة: ماذا يعمل أبوك؟|عمر: أبي طبيب وأمي معلمة.|سارة: ما شاء الله.',
'1.1':'ليلى: أين بيتك؟|يوسف: بيتي في الطابق الثاني.|ليلى: كم غرفة فيه؟|يوسف: فيه ثلاث غرف ومطبخ.|ليلى: هل فيه حديقة؟|يوسف: لا، فيه شرفة صغيرة.',
'1.2':'ليلى: متى تستيقظ؟|عمر: أستيقظ في السادسة.|ليلى: وكيف تذهب إلى العمل؟|عمر: أذهب بالحافلة.|ليلى: ومتى ترجع؟|عمر: أرجع في الخامسة.',
'1.3':'الأم: هل أنت جائع يا أحمد؟|أحمد: نعم، أنا جائع.|الأم: هل تريد أرزًا؟|أحمد: نعم، من فضلك. وأريد ماءً.|الأم: تفضل.',
'2.0':'خالد: هل تأتي معنا يوم السبت؟|سالم: إلى أين؟|خالد: إلى الشاطئ.|سالم: للأسف عندي موعد.|خالد: لا بأس، في المرة القادمة.',
'2.1':'المعلم: افتحوا الكتاب صفحة عشرة.|ليلى: عفوًا، هل يمكن أن تعيد؟|المعلم: صفحة عشرة.|ليلى: شكرًا. لم أفهم السؤال.|المعلم: سأشرحه لك.',
'2.2':'منى: متى نلتقي غدًا؟|هدى: هل يناسبك الساعة العاشرة؟|منى: عندي اجتماع في العاشرة.|هدى: إذن نلتقي في الحادية عشرة.|منى: اتفقنا. أراك غدًا.',
'2.3':'أحمد: كيف الجو اليوم؟|ليلى: الجو بارد وفيه مطر.|أحمد: ماذا ألبس إذن؟|ليلى: ألبس معطفًا وحذاءً مغلقًا.|أحمد: وأين مظلتي؟|ليلى: هي عند الباب.'
};

const ENC=['Me','Family & Home','Friends & School','Neighborhood','City & Services','Work & Study','Travel','Society & Culture','World & Ideas'];
const ENT={
'0.0':['Introducing yourself','Say your name, nationality, country and languages',['My name is … and I am from …','I speak English and I am learning Arabic'],['Peace be upon you. My name is Ahmad.','And upon you peace. My name is Layla.','Where are you from, Layla?','I am from Turkey. And you?','I am from Egypt. I speak Arabic and English.']],
'0.1':['Greetings & courtesies','Greet, say goodbye, thank and apologize politely',['Peace be upon you, how are you?','Thank you very much, you are welcome'],['Good morning, Khalid.','Good morning to you. How are you?','Fine, praise God. And you?','Fine, thank you.','See you later.','Goodbye.']],
'0.2':['Numbers, age & phone','Say your age and phone number; count to 100',['I am thirty years old','My phone number is …'],['How old are you, Sara?','I am twenty-five years old.','What is your phone number?','My number is zero five three one two.','Thank you.']],
'0.3':['Objects, colors & body','Name your things, their colors and body parts',['This is a red book','My hand hurts'],['What is this?','This is a red book.','And what is this?','This is a blue pen.','Where is your hand?','This is my hand.']],
'0.4':['Hobbies & likes','Talk about what you like and dislike',['I like reading','I do not like cold weather'],['What do you like, Ahmad?','I like reading. And you?','I like swimming.','Do you like cooking?','No, I do not like cooking.']],
'1.0':['My family','Introduce family members and their jobs',['I have a brother and two sisters','My father is a doctor'],['Do you have siblings?','I have a brother and two sisters.','What does your father do?','My father is a doctor and my mother is a teacher.','God bless them.']],
'1.1':['My home','Describe your home, rooms and furniture',['My house is on the second floor','In my room there is a bed and a desk'],['Where is your house?','My house is on the second floor.','How many rooms does it have?','It has three rooms and a kitchen.','Does it have a garden?','No, it has a small balcony.']],
'1.2':['My day','Tell your daily routine and the time',['I wake up at six','I go to work by bus'],['When do you wake up?','I wake up at six.','And how do you go to work?','I go by bus.','And when do you come back?','I come back at five.']],
'1.3':['Food & drink','Express hunger and preferences; offer food',['I am hungry','Would you like some tea?'],['Are you hungry, Ahmad?','Yes, I am hungry.','Do you want some rice?','Yes, please. And I want some water.','Here you go.']],
'2.0':['Friends & invitations','Invite a friend; accept or politely decline',['Are you coming with us on Saturday?','Unfortunately I have an appointment'],['Will you come with us on Saturday?','Where to?','To the beach.','Unfortunately I have an appointment.','No problem, next time.']],
'2.1':['In class & school','Understand class instructions and ask for help',['Could you repeat?','I did not understand the question'],['Open the book, page ten.','Excuse me, could you repeat?','Page ten.','Thank you. I did not understand the question.','I will explain it to you.']],
'2.2':['Time & appointments','Set and postpone an appointment',['We meet tomorrow at ten','Does Sunday suit you?'],['When shall we meet tomorrow?','Does ten o\'clock suit you?','I have a meeting at ten.','Then we meet at eleven.','Agreed. See you tomorrow.']],
'2.3':['Clothes & weather','Describe clothes and weather and choose what fits',['The weather is cold today','I want a black coat'],['How is the weather today?','It is cold and rainy.','What should I wear then?','I wear a coat and closed shoes.','And where is my umbrella?','It is by the door.']]
};
const MP=[['عَمَل','أَمَل','ع / ء'],['عَيْن','أَيْن','ع / ء'],['حَرَم','هَرَم','ح / هـ'],['حَوْل','هَوْل','ح / هـ'],['خَال','حَال','خ / ح'],['قَلْب','كَلْب','ق / ك'],['صَيْف','سَيْف','ص / س'],['طِين','تِين','ط / ت'],['ضَرْب','دَرْب','ض / د'],['ظِلّ','ذِلّ','ظ / ذ'],['ثَمَر','تَمَر','ث / ت'],['ثَار','سَار','ث / س'],['غَرْب','عَرْب','غ / ع']];
const mk=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const hasTTS=()=>'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
const hasSR=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition);
let AUDR=0.8,sitC=0,mpS={ok:0,n:0};
function arV(){try{return speechSynthesis.getVoices().filter(v=>/^ar/i.test(v.lang))}catch(e){return[]}}
function speak(t,o){o=o||{};return new Promise(res=>{if(!hasTTS()){res(false);return}try{const u=new SpeechSynthesisUtterance(String(t).replace(/\s+/g,' ').trim()),v=arV()[0];u.lang=v?v.lang:'ar-SA';if(v)u.voice=v;u.rate=o.rate||AUDR;u.pitch=o.pitch||1;u.onend=()=>res(true);u.onerror=()=>res(false);if(!o.queue)speechSynthesis.cancel();setTimeout(()=>{try{speechSynthesis.speak(u)}catch(e){res(false)}},o.queue?0:60)}catch(e){res(false)}})}
async function speakDlg(lines){try{speechSynthesis.cancel()}catch(e){}await new Promise(r=>setTimeout(r,150));const sp=[...new Set(lines.map(x=>x.sp))];for(const x of lines){const ok=await speak(x.t,{queue:true,pitch:sp.indexOf(x.sp)%2?1.3:0.95});if(!ok)break;await new Promise(r=>setTimeout(r,250))}}
function pLines(txt){return String(txt).split('|').map(l=>{const k=l.indexOf(':');return{sp:l.slice(0,k).trim(),t:l.slice(k+1).trim()}})}
function wsim(a,b){a=a.replace(/^ال/,'');b=b.replace(/^ال/,'');const L=Math.max(a.length,b.length);return L?1-lev(a,b)/L:1}
function pScore(target,heard){const tw=nrm(target).split(' ').filter(Boolean);let best={sc:0,miss:tw};heard.forEach(x=>{const hw=nrm(x).split(' ').filter(Boolean),miss=[];let ok=0;tw.forEach(w=>{if(hw.some(y=>wsim(w,y)>=0.75))ok++;else miss.push(w)});const sc=tw.length?ok/tw.length:0;if(sc>=best.sc)best={sc,miss}});return best}
function recOnce(){return new Promise((res,rej)=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return rej({code:'unsupported'});let done=false;const r=new SR();r.lang='ar-SA';r.maxAlternatives=3;r.onresult=e=>{done=true;res([...e.results[0]].map(a=>a.transcript))};r.onerror=e=>{if(!done){done=true;rej({code:e.error})}};r.onend=()=>{if(!done){done=true;rej({code:'no-speech'})}};try{r.start()}catch(e){rej({code:'start'})}})}
function pgTopic(id){const p=pg();p.topics=p.topics||[];if(!p.topics.includes(id))p.topics.push(id);else p.topics=p.topics.filter(x=>x!==id);pgDay(p);pgSave(p)}
function renderSit(){
  const box=document.getElementById('sitBox');if(!box)return;box.replaceChildren();
  const en=currentLang==='en',done=(pg().topics||[]);
  const ch=mk('div',null,'sit-circ');
  CIRC.forEach((c,i)=>{const b=mk('button',(i+1)+'. '+(en?ENC[i]:c.n)+(i>2?' 🔒':''));b.disabled=i>2;if(i===sitC)b.className='on';b.onclick=()=>{sitC=i;renderSit()};ch.append(b)});
  box.append(ch);
  const bar=mk('div',null,'sit-bar'),sp=document.createElement('select');[['0.55',T('بطيء','Slow')],['0.8',T('هادئ','Calm')],['1',T('عادي','Normal')]].forEach(([v,t])=>{const o=mk('option',t);o.value=v;if(+v===AUDR)o.selected=true;sp.append(o)});sp.onchange=()=>{AUDR=+sp.value};
  bar.append(mk('span','🔊 '+T('سرعة الصوت','Audio speed')),sp);
  if(!hasTTS())bar.append(mk('span',T('متصفحك لا يدعم الصوت.','Your browser has no speech audio.'),'tr'));
  else if(!arV().length)bar.append(mk('span',T('قد تحتاج لتثبيت صوت عربي على جهازك.','You may need to install an Arabic voice on your device.'),'tr'));
  box.append(bar);
  if(sitC>2){box.append(mk('p',T('الدوائر القادمة قيد الإعداد.','The next circles are coming soon.')));return}
  CIRC[sitC].t.forEach((tp,j)=>{
    const id=sitC+'.'+j,e=ENT[id],card=mk('div',null,'sit-card');
    card.append(mk('h3',en?e[0]:tp[0]),mk('p',(en?e[1]:tp[1])+' · '+(tp[3]||CIRC[sitC].lv[0]),'goal'));
    const ex=mk('div');tp[2].forEach((x,k)=>{const c=mk('span',null,'exp-chip');c.append(document.createTextNode('🔊 '+x));if(en)c.append(mk('small','— '+e[2][k]));c.onclick=()=>speak(x);ex.append(c)});card.append(ex);
    const lines=pLines(MOD[id]);
    lines.forEach((l,k)=>{
      const row=mk('div',null,'dl-row'),left=mk('div');left.append(mk('div',l.sp+': '+l.t,'ar'));if(en)left.append(mk('div',e[3][k],'tr'));
      const act=mk('div'),res=mk('div');const pl=mk('button','🔊');pl.setAttribute('aria-label','Listen');pl.onclick=()=>speak(l.t);act.append(pl);
      if(hasSR()){const mic=mk('button','🎤');mic.setAttribute('aria-label','Repeat');mic.onclick=async()=>{mic.disabled=true;res.textContent='…';res.className='tr';try{const r=pScore(l.t,await recOnce()),pc=Math.round(r.sc*100);res.className=pc>=80?'fb-ok':'fb-no';res.textContent=(pc>=80?'✓ ':'⚠ ')+pc+'%'+(r.miss.length&&pc<100?' · '+r.miss.join('، '):'');if(pc<80){try{logStudentError({category:'pronunciation',source:'situations',level:(CIRC[sitC]?.lv?.[0]||'A1'),prompt:l.t,expected:(r.miss&&r.miss.length?r.miss.join('، '):l.t),actual:pc+'%'})}catch(e){}}}catch(x){res.className='fb-no';res.textContent=x&&(x.code==='not-allowed'||x.code==='service-not-allowed')?T('اسمح بالميكروفون','Allow the microphone'):T('لم أسمعك، حاول ثانية','Did not hear you, try again')}finally{mic.disabled=false}};act.append(' ',mic)}
      row.append(left,act);card.append(row);if(res)card.append(res);
    });
    const b2=mk('div',null,'sit-bar'),p1=mk('button','🔊 '+T('استمع للحوار','Listen to the dialogue')),p2=mk('button','🐢 '+T('ببطء','Slowly')),lb=mk('label'),ck=document.createElement('input');ck.type='checkbox';ck.checked=done.includes(id);ck.onchange=()=>{pgTopic(id);renderSit()};lb.append(ck,' '+T('أتممته','Done'));
    p1.onclick=()=>speakDlg(lines);p2.onclick=()=>{const old=AUDR;AUDR=0.5;speakDlg(lines).then(()=>{AUDR=old})};
    b2.append(p1,p2,lb);card.append(b2);box.append(card);
  });
  if(!hasSR())box.append(mk('p',T('تدريب النطق بالميكروفون يعمل في Chrome وEdge وSafari على جهازك.','Microphone speaking practice works in Chrome, Edge and Safari on your device.'),'tr'));
}
function mpGame(){
  const b=document.getElementById('sndBox');if(!b)return;b.replaceChildren();
  b.append(mk('h3',T('مختبر الأصوات: اسمع وميّز','Sound lab: listen and tell apart')));
  if(!mpS.go){mpS.go=1;b.append(mk('p',T('أصوات عربية يخلط بينها المتعلمون كثيرًا. استمع واختر الكلمة التي سمعتها.','Arabic sounds learners often mix up. Listen and pick the word you heard.')));const s0=mk('button',T('ابدأ','Start'),'btn-primary');s0.onclick=mpGame;b.append(s0);return}
  const pr=MP[Math.floor(Math.random()*MP.length)],i=Math.random()<.5?0:1,w=pr[i];
  b.append(mk('p',T('الفرق بين الصوتين: ','Sounds: ')+pr[2],'tr'));
  const pl=mk('button','🔊 '+T('اسمع الكلمة','Hear the word'),'btn-primary');pl.onclick=()=>speak(w,{rate:0.6});
  const row=mk('div',null,'sit-bar'),sc=mk('p',T('النتيجة: ','Score: ')+mpS.ok+' / '+mpS.n,'tr');
  [0,1].forEach(k=>{const x=mk('button',pr[k]);x.className='exp-chip';x.style.fontSize='26px';x.onclick=()=>{mpS.n++;const ok=k===i;if(ok)mpS.ok++;else{try{logStudentError({category:'pronunciation',source:'sound_lab',level:'A1',prompt:pr[2],expected:w,actual:pr[k]})}catch(e){}}x.textContent=pr[k]+(ok?' ✓':' ✗');if(!ok)row.append(mk('span',T('الصحيح: ','Correct: ')+w,'tr'));sc.textContent=T('النتيجة: ','Score: ')+mpS.ok+' / '+mpS.n};row.append(x)});
  const nx=mk('button',T('التالية ←','Next →'));nx.onclick=mpGame;
  b.append(pl,row,sc,nx);
}

/* ---------- AI TOOLS ---------- */
/* ===== أدوات قسم الذكاء الاصطناعي ===== */
let noteHideTimer=null;
function closeNote(persist){
  clearTimeout(noteHideTimer);
  const n=document.getElementById('storeNote');
  if(n){ n.hidden=true; n.style.display='none'; }
  if(persist){
    try{ sessionStorage.setItem('roba_note_closed','1'); localStorage.setItem('roba_note','1'); }catch(e){}
  }
}
function showPrivacyBannerAuto(){
  const n=document.getElementById('storeNote');
  if(!n) return;
  try{ if(sessionStorage.getItem('roba_note_closed')) return; }catch(e){}
  n.hidden=false;
  n.style.display='flex';
  clearTimeout(noteHideTimer);
  noteHideTimer=setTimeout(()=>closeNote(false), 10000);
}
async function copyTextValue(text, btn){
  try{
    await navigator.clipboard.writeText(text);
    if(btn){ const old=btn.textContent; btn.textContent='✓ '+gT('تم النسخ','Copied'); setTimeout(()=>{btn.textContent=old},1800); }
    showToast(gT('✓ تم النسخ إلى الحافظة','✓ Copied to clipboard'));
  }catch(e){
    showToast(gT('تعذر النسخ التلقائي','Copy failed'));
  }
}
function downloadFile(filename, content, mimeType){
  const blob=new Blob(['\uFEFF'+content],{type:mimeType||'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download=filename;
  document.body.appendChild(a); a.click();
  setTimeout(()=>{URL.revokeObjectURL(url); a.remove();}, 300);
  showToast(gT('⬇️ جارٍ التحميل: ','⬇️ Downloading: ')+filename);
}
function buildWordHtmlDoc(title, bodyHtml){
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>${esc(title)}</title><style>body{font-family:'Amiri','Segoe UI',Tahoma,sans-serif;direction:rtl;color:#24211B;line-height:1.85;max-width:860px;margin:24px auto;padding:20px}h1,h2,h3{color:#1B3A5C;border-bottom:1px solid #C6A050;padding-bottom:6px}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #C6A050;padding:8px;text-align:right}th{background:#F6F2E6}.card{background:#FCFAF4;border:1px solid #DEC07C;border-radius:8px;padding:12px;margin:10px 0}</style></head><body>${bodyHtml}</body></html>`;
}
function formatStructuredKitEl(text, dir){
  const wrap=mk('div',null,'gen-formatted');
  wrap.dir=dir||'rtl';
  const lines=String(text||'').split(/\r?\n/);
  let curSec=null, curList=null;
  const ensureSec=title=>{
    curList=null;
    curSec=mk('div',null,'gen-sec');
    if(title) curSec.append(mk('h4',title));
    wrap.append(curSec);
  };
  lines.forEach(raw=>{
    const line=raw.trim();
    if(!line) return;
    if(/^(\d+\)|#{1,3}\s|حصة:|Lesson:|الهدف:|Objective:)/.test(line) || (line.endsWith(':') && line.length<70)){
      ensureSec(line.replace(/^#+\s*/,''));
    } else if(/^[-•*]\s+/.test(line)){
      if(!curSec) ensureSec('');
      if(!curList){ curList=document.createElement('ul'); curSec.append(curList); }
      curList.append(mk('li',line.replace(/^[-•*]\s+/,'')));
    } else {
      if(!curSec) ensureSec('');
      curList=null;
      curSec.append(mk('p',line));
    }
  });
  return wrap;
}
function activeLabTextSummary(){
  const lines=[
    `${activeData.title || 'درس تفاعلي'}`,
    '========================',
    '',
    '1) المفردات:',
    ...(activeData.vocab||[]).map(w=>`- ${w}${(activeData.translations||{})[w] ? ' : '+activeData.translations[w] : ''}`),
    '',
    '2) الجمل:',
    ...(activeData.sentences||[]).map((s,i)=>`- ${s}${(activeData.sentenceTranslations||[])[i] ? ' ('+activeData.sentenceTranslations[i]+')' : ''}`),
    '',
    '3) الفقرة:',
    activeData.paragraph || '',
    '',
    '4) الحوار:',
    ...(activeData.dialogue||[]).map(d=>`${d.speaker}: ${d.text}`)
  ];
  return lines.join('\n');
}
function copyActiveLabContent(btn){ copyTextValue(activeLabTextSummary(), btn); }
function downloadActiveLabContent(fmt){
  const safe=(activeData.title||'roba-lesson').replace(/[\\/:*?"<>|]/g,'-');
  if(fmt==='doc'){
    const html=`<h1>${esc(activeData.title||'درس رُبى العربية')}</h1>
      <h2>المفردات</h2><ul>${(activeData.vocab||[]).map(w=>`<li><b>${esc(w)}</b> ${(activeData.translations||{})[w]?'— '+esc(activeData.translations[w]):''}</li>`).join('')}</ul>
      <h2>الجمل</h2><ul>${(activeData.sentences||[]).map((s,i)=>`<li>${esc(s)} ${(activeData.sentenceTranslations||[])[i]?'<br><small>'+esc(activeData.sentenceTranslations[i])+'</small>':''}</li>`).join('')}</ul>
      <h2>الفقرة</h2><p>${esc(activeData.paragraph||'')}</p>
      <h2>الحوار</h2>${(activeData.dialogue||[]).map(d=>`<p><b>${esc(d.speaker)}:</b> ${esc(d.text)}</p>`).join('')}`;
    downloadFile(safe+'.doc', buildWordHtmlDoc(activeData.title||'Roba Lesson', html), 'application/msword;charset=utf-8');
  } else {
    downloadFile(safe+'.txt', activeLabTextSummary(), 'text/plain;charset=utf-8');
  }
}
Object.assign(TRANSLATIONS.ar,{'ai.open':'جرّب الأداة ←','ai.c1d':'حزمة تحضير حصة جاهزة من أي موضوع: الهدف، والعبارات، والحوار، والتمارين، والواجب.','ai.c2d':'تدرّب على نطق مفردات الدرس بصوتك، ويقيس الموقع وضوح النطق على جهازك (Chrome وEdge وSafari).','ai.c3d':'تقرير تقدم مفصّل للمتعلم بضغطة، يُرسل للمشرف أو المعلم. تحليلات الفصول المؤسسية بالتنسيق مع الأكاديمية.','ai.c4d':'تمارين تفاعلية تُبنى تلقائيًا من حوارات الدروس: أكمل الجملة واختر الكلمة المناسبة.','ai.c5d':'لوحة تقدم واضحة لولي الأمر: الكلمات والتمارين والأيام المتتالية والموضوعات المنجزة، مع مشاركة عبر واتساب.','ai.c6d':'استمع إلى حوارات الدروس بصوت عربي وببطء، مع النص وعباراته.'});
Object.assign(TRANSLATIONS.en,{'ai.open':'Try the tool →','ai.c1d':'A ready lesson-prep kit from any topic: objective, expressions, dialogue, exercises and homework.','ai.c2d':'Practise the lesson words with your voice; the site measures clarity on your device (Chrome, Edge, Safari).','ai.c3d':'A detailed learner progress report in one click, to send to a supervisor or teacher. Institutional class analytics by arrangement with the Academy.','ai.c4d':'Interactive exercises built automatically from lesson dialogues: complete the sentence, pick the right word.','ai.c5d':'A clear progress board for parents: words, exercises, streak and completed topics, shareable by WhatsApp.','ai.c6d':'Listen to lesson dialogues in Arabic, also slowly, with the text and its expressions.'});
function topicList(){return CIRC.slice(0,3).flatMap((c,i)=>c.t.map((t,j)=>({id:i+'.'+j,ar:t[0],en:ENT[i+'.'+j][0],goal:t[1],goalEn:ENT[i+'.'+j][1],exp:t[2],expEn:ENT[i+'.'+j][2],lv:t[3]||c.lv[0],lines:pLines(MOD[i+'.'+j]),linesEn:ENT[i+'.'+j][3]})))}
function tSel(){const x=document.createElement('select');topicList().forEach(t=>{const o=mk('option',gT(t.ar,t.en)+' · '+t.lv);o.value=t.id;x.append(o)});return x}
function bigWord(l){const ws=gstrip(l).replace(/[.،!؟]/g,'').split(/\s+/).filter(Boolean).sort((a,b)=>b.length-a.length);return ws[0]&&ws[0].length>=4?ws[0]:null}
function clozeItems(lines,n){const out=[];lines.forEach(l=>{const ws=l.t.replace(/[.،!؟]/g,'').split(/\s+/).filter(Boolean);let best=null;ws.forEach(w=>{if(gstrip(w).length>=4&&(!best||gstrip(w).length>gstrip(best).length))best=w});if(best)out.push({q:l.t.replace(best,'_____'),a:best})});return gshuf(out).slice(0,n)}
const AIT={
1:function(b){
  b.append(mk('p',gT('اختر موضوعًا جاهزًا أو اطلب من المساعد الذكي مداد العربية إعداد حزمة حصة مخصصة وفق معايير CEFR.','Pick a built-in topic or ask Midad Al-Arabiya Smart Assistant to prepare a custom CEFR-aligned lesson kit.'),'g-hint'));
  const sl=tSel(),go=mk('button',gT('حضّر من المواضيع الجاهزة','Prepare built-in lesson'),'btn-primary'),out=mk('div');
  go.style.marginTop='10px';
  const box=mk('div',null,'sk-ai-card');
  box.append(mk('b','✨ '+gT('تحضير حصة مخصصة عبر المساعد الذكي مداد العربية','Custom Lesson Kit via Midad Al-Arabiya Smart Assistant')));
  const row=mk('div',null,'sit-bar');
  const inp=document.createElement('input');inp.type='text';inp.placeholder=gT('اكتب أي موضوع: الحج والعمرة، التجارة، الطبيب...','Enter any topic: Travel, Business, Doctor...');inp.style.flex='1';inp.style.minWidth='190px';
  const lv=document.createElement('select');['A1','A2','B1','B2','C1'].forEach(c=>{const o=mk('option',c);o.value=c;lv.append(o)});
  const gbtn=mk('button','✨ '+gT('توليد بمداد العربية','Generate with Midad AI'),'btn-ai');
  row.append(inp,lv,gbtn);box.append(row);
  b.append(sl,go,box,out);
  const showKit=kit=>{
    out.replaceChildren();
    const formatted=formatStructuredKitEl(kit, currentLang==='en'?'ltr':'rtl');
    const bar=mk('div',null,'gen-toolbar'),
          cp=mk('button','📋 '+gT('نسخ','Copy')),
          dlT=mk('button','📝 '+gT('تحميل نص (.txt)','Download .txt')),
          dlW=mk('button','⬇️ '+gT('تحميل Word (.doc)','Download .doc'));
    cp.onclick=()=>copyTextValue(kit, cp);
    dlT.onclick=()=>downloadFile('roba-lesson-kit.txt', kit, 'text/plain;charset=utf-8');
    dlW.onclick=()=>downloadFile('roba-lesson-kit.doc', buildWordHtmlDoc('حزمة تحضير الحصة — رُبى العربية', formatted.innerHTML), 'application/msword;charset=utf-8');
    bar.append(cp,dlW,dlT);
    const glb = createGameLinkBar(
      () => { const d=document.getElementById('aiDlg'); if(d&&d.close)d.close(); syncTextKitToGames(inp.value.trim()||sl.options[sl.selectedIndex]?.textContent||'', kit, 'kids'); },
      () => { const d=document.getElementById('aiDlg'); if(d&&d.close)d.close(); syncTextKitToGames(inp.value.trim()||sl.options[sl.selectedIndex]?.textContent||'', kit, 'adults'); },
      'اربط هذه الحزمة بالألعاب والأنشطة:',
      'Link this kit to interactive games:'
    );
    out.append(bar, glb, formatted);
  };
  go.onclick=()=>{const t=topicList().find(x=>x.id===sl.value),en=currentLang==='en';
    const ex=clozeItems(t.lines,4).map((c,i)=>(i+1)+') '+c.q+'   ['+c.a+']').join('\n');
    const kit=[gT('حصة: ','Lesson: ')+(en?t.en:t.ar)+' ('+t.lv+')',gT('الهدف: ','Objective: ')+(en?t.goalEn:t.goal),'',
      gT('1) التهيئة (5 د): اسأل الطلاب عمّا يعرفونه عن الموضوع، ثم اعرض موقفًا أو صورة.','1) Warm-up (5 min): ask what students know about the topic, then show a situation or picture.'),
      gT('2) العبارات الأساسية:','2) Key expressions:'),...t.exp.map((x,i)=>'   - '+x+(en?'  = '+t.expEn[i]:'')),
      gT('3) الحوار (مثّله مع طالب ثم بدّل الأدوار):','3) Dialogue (act it with a student, then swap roles):'),...t.lines.map((l,i)=>'   '+l.sp+': '+l.t+(en?'  ('+t.linesEn[i]+')':'')),
      gT('4) تدريب: أكمل بالكلمة الناقصة (الإجابة بين القوسين):','4) Practice: fill the missing word (answer in brackets):'),ex,
      gT('5) الإنتاج (10 د): يمثّل الطلاب ثنائيات حوارًا مشابهًا بمعلوماتهم الحقيقية.','5) Production (10 min): pairs act a similar dialogue with their own real information.'),
      gT('6) تذكرة الخروج: كل طالب يقول عبارتين من الدرس بصوته.','6) Exit ticket: each student says two expressions from the lesson aloud.'),
      gT('7) الواجب: سجّل صوتك تقرأ الحوار، أو اكتب ثلاث جمل عن نفسك بالتراكيب نفسها.','7) Homework: record yourself reading the dialogue, or write three sentences about yourself with the same patterns.')].join('\n');
    showKit(kit);
  };
  gbtn.onclick=async()=>{
    const title=inp.value.trim();if(!title){showToast(gT('اكتب موضوع الحصة أولًا','Enter a lesson topic first'));return}
    gbtn.disabled=true;const old=gbtn.textContent;gbtn.textContent='⏳ '+gT('جارٍ التحضير…','Preparing…');
    try{const r=await aiCall({mode:'lesson_prep',title,level:lv.value,lang:currentLang});showKit(r.kit||'');playSound('ai')}
    catch(e){showToast(e.code==='missing_api_key'?gT('أضف GEMINI_API_KEY في Vercel أولًا','Add GEMINI_API_KEY in Vercel first'):gT('تعذر التوليد الآن','Generation failed'))}
    finally{gbtn.disabled=false;gbtn.textContent=old}
  };
},
2:function(b){
  b.append(mk('p',gT('اسمع الكلمة ثم انطقها. يقيس الموقع وضوح النطق على جهازك.','Listen to the word, then say it. The site measures clarity on your device.'),'g-hint'));
  if(!hasSR())b.append(mk('p',gT('تدريب الميكروفون يعمل في Chrome وEdge وSafari. يمكنك الاستماع فقط الآن.','Microphone practice works in Chrome, Edge and Safari. You can listen only for now.'),'fb-no'));
  activeData.vocab.slice(0,8).forEach(w=>{const row=mk('div',null,'dl-row'),l=mk('div'),res=mk('div');l.append(mk('div',w,'ar'));if(gtrans(w))l.append(mk('div',gtrans(w),'tr'));
    const act=mk('div'),p=mk('button','🔊');p.onclick=()=>speak(w);act.append(p);
    if(hasSR()){const m=mk('button','🎤');m.onclick=async()=>{m.disabled=true;res.textContent='…';try{const r=pScore(w,await recOnce()),pc=Math.round(r.sc*100);res.className=pc>=80?'fb-ok':'fb-no';res.textContent=(pc>=80?'✓ ':'⚠ ')+pc+'%'}catch(x){res.className='fb-no';res.textContent=gT('لم أسمعك، حاول ثانية','Did not hear you, try again')}finally{m.disabled=false}};act.append(' ',m)}
    row.append(l,act);b.append(row,res)});
},
3:function(b){
  const p=pg(),T13=topicList(),done=p.topics||[],en=currentLang==='en';
  const names=T13.filter(t=>done.includes(t.id)).map(t=>en?t.en:t.ar),next=T13.find(t=>!done.includes(t.id));
  const rec=!p.words.length&&!done.length?gT('لم يبدأ التدريب بعد: اقترح الدائرة 1 «أنا».','Has not started yet: suggest Circle 1 "Me".'):(next?gT('الموضوع التالي المقترح: ','Suggested next topic: ')+(en?next.en:next.ar):gT('أتمّ الدوائر الثلاث المتاحة.','Completed the three available circles.'));
  const txt=[gT('تقرير تقدم المتعلم — رُبى العربية','Learner progress report — Roba Alarabiya'),new Date().toLocaleDateString(en?'en':'ar'),'',
    gT('المستوى المقترح (اختبار أولي): ','Suggested level (quick test): ')+p.level,gT('كلمات تعلّمها: ','Words learned: ')+p.words.length,gT('تمارين وألعاب أنجزها: ','Exercises/games done: ')+p.games,gT('أيام متتالية: ','Streak days: ')+streak(p.days),
    gT('مواضيع التحدث المنجزة ('+done.length+' من '+T13.length+'): ','Speaking topics done ('+done.length+' of '+T13.length+'): ')+(names.join('، ')||'—'),'',gT('توصية: ','Recommendation: ')+rec,'',gT('ملاحظة: هذا تقدير ذاتي من نشاط المتعلم على جهازه، ويؤكده المعلم في الحصص.','Note: self-reported activity on the learner\'s device; the teacher confirms it in lessons.')].join('\n');
  const pre=formatStructuredKitEl(txt, en?'ltr':'rtl');const bar=mk('div',null,'gen-toolbar'),cp=mk('button','📋 '+gT('نسخ التقرير','Copy report')),dl=mk('button','📝 '+gT('تحميل نص','Download .txt')),wa=mk('a',gT('إرسال عبر واتساب','Send via WhatsApp'),'btn-primary');
  cp.onclick=()=>copyTextValue(txt, cp);
  dl.onclick=()=>downloadFile('roba-progress-report.txt', txt, 'text/plain;charset=utf-8');
  wa.href='https://wa.me/'+(ROBA_CONFIG.whatsapp||'')+'?text='+encodeURIComponent(txt);wa.target='_blank';wa.rel='noopener';
  bar.append(cp,dl,wa);b.append(pre,bar,mk('p',gT('تحليلات الفصول والمعلمين على مستوى المؤسسة تُنسّق مع الأكاديمية عبر واتساب.','Institution-wide class and teacher analytics are arranged with the Academy via WhatsApp.'),'g-hint'));
},
4:function(b){
  b.append(mk('p',gT('تمارين تُبنى تلقائيًا من حوار الموضوع، أو عبر المساعد الذكي مداد العربية من مفردات الدرس الحالي أو أي موضوع.','Exercises built automatically from topic dialogues, or via Midad Al-Arabiya Smart Assistant from the active lesson or any topic.'),'g-hint'));
  const sl=tSel(),go=mk('button',gT('ابدأ التمارين الجاهزة','Start built-in exercises'),'btn-primary'),area=mk('div');
  go.style.marginTop='10px';
  const aiBox=mk('div',null,'sk-ai-card'),row=mk('div',null,'sit-bar');
  const inp=document.createElement('input');inp.type='text';inp.placeholder=gT('موضوع مخصص (أو اتركه فارغًا لتمارين مختبر المحتوى)','Custom topic (or leave blank for Content Lab words)');inp.style.flex='1';inp.style.minWidth='190px';
  const lv=document.createElement('select');['A1','A2','B1','B2','C1'].forEach(c=>{const o=mk('option',c);o.value=c;lv.append(o)});
  const gbtn=mk('button','✨ '+gT('ولّد تمارين بمداد العربية','Generate with Midad AI'),'btn-ai');
  row.append(inp,lv,gbtn);aiBox.append(mk('b','🧠 '+gT('توليد تمارين ذكية — المساعد الذكي مداد العربية','Smart Exercise Generator — Midad Al-Arabiya')),row);
  b.append(sl,go,aiBox,area);
  const runSeq=items=>{
    let i=0,sc=0;
    const step=()=>{area.replaceChildren();
      if(i>=items.length){area.append(mk('h3',gT('أصبتَ '+sc+' من '+items.length,'You got '+sc+' of '+items.length)));if(sc===items.length)gWin();return}
      const it=items[i];
      area.append(mk('p',gT('تمرين '+(i+1)+' من '+items.length,'Exercise '+(i+1)+' of '+items.length),'g-hint'),
        askQ({prompt:it.q||it.prompt,promptAr:true,opts:gshuf(it.opts||[]),ans:it.a||it.ans,optsAr:true},ok=>{
          if(ok)sc++;
          if(it.tip) area.append(mk('div','💡 '+it.tip,'ex-expl'));
          i++;setTimeout(step,1100);
        }));
    };step();
  };
  go.onclick=()=>{const t=topicList().find(x=>x.id===sl.value),all=t.lines.map(l=>bigWord(l.t)).filter(Boolean),raw=clozeItems(t.lines,5);
    const items=raw.map(it=>{const pool=gshuf([...new Set(all)].filter(x=>x!==gstrip(it.a)&&x!==it.a)).slice(0,2);return{q:it.q,a:it.a,opts:[it.a,...pool]}});
    runSeq(items);
  };
    gbtn.onclick=async()=>{
      gbtn.disabled=true;const old=gbtn.textContent;gbtn.textContent='⏳ '+gT('جارٍ التوليد…','Generating…');
      try{
        const topic=inp.value.trim()||activeData.title;
        const r=await aiCall({mode:'exercises',topic,level:lv.value,vocab:inp.value.trim()?[]:activeData.vocab,lang:currentLang});
        if(r.items&&r.items.length){
          runSeq(r.items);
          const glb=createGameLinkBar(
            ()=>{const d=document.getElementById('aiDlg');if(d&&d.close)d.close();syncExercisesToGames(topic,r.items,'kids');},
            ()=>{const d=document.getElementById('aiDlg');if(d&&d.close)d.close();syncExercisesToGames(topic,r.items,'adults');},
            'تدرّب على هذه التمارين عبر الألعاب:',
            'Practise these exercises as games:'
          );
          area.append(glb);
          playSound('ai');
        }
      }catch(e){showToast(e.code==='missing_api_key'?gT('أضف GEMINI_API_KEY في Vercel أولًا','Add GEMINI_API_KEY in Vercel first'):gT('تعذر التوليد الآن','Generation failed'))}
      finally{gbtn.disabled=false;gbtn.textContent=old}
    };
},
5:function(b){
  const p=pg(),T13=topicList(),done=(p.topics||[]).length,en=currentLang==='en';
  const grid=mk('div',null,'kpis');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px';
  [[p.words.length,gT('كلمة','words')],[p.games,gT('تمرين','exercises')],[streak(p.days),gT('يوم متتالٍ','day streak')],[p.level,gT('المستوى','level')]].forEach(([n,l])=>{const c=mk('div');c.style.cssText='background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px;text-align:center';c.append(mk('div',String(n)),mk('div',l,'g-hint'));c.firstChild.style.cssText='font-size:30px;color:var(--ink);font-weight:700';grid.append(c)});
  const bar=mk('div',null,'pbar'),fl=mk('i');fl.style.width=Math.round(done/T13.length*100)+'%';bar.append(fl);
  const wa=mk('a',gT('شارك التقدم عبر واتساب','Share progress via WhatsApp'),'btn-primary'),msg=gT('تقدمي في رُبى العربية: '+p.words.length+' كلمة، '+p.games+' تمرين، '+streak(p.days)+' أيام متتالية، '+done+' من '+T13.length+' مواضيع.','My progress at Roba Alarabiya: '+p.words.length+' words, '+p.games+' exercises, '+streak(p.days)+'-day streak, '+done+' of '+T13.length+' topics.');
  wa.href='https://wa.me/?text='+encodeURIComponent(msg);wa.target='_blank';wa.rel='noopener';wa.style.marginTop='12px';wa.style.display='inline-block';
  b.append(grid,mk('p',gT('مواضيع التحدث: '+done+' من '+T13.length,'Speaking topics: '+done+' of '+T13.length),'g-hint'),bar,wa,mk('p',gT('تُحسب هذه الأرقام من نشاط المتعلم على هذا الجهاز فقط.','These numbers come from the learner\'s activity on this device only.'),'g-hint'));
},
6:function(b){
  b.append(mk('p',gT('حوارات الدروس بصوت عربي. اضغط للاستماع، أو استمع ببطء.','Lesson dialogues in Arabic audio. Tap to listen, or listen slowly.'),'g-hint'));
  topicList().forEach(t=>{const d=document.createElement('details'),sm=mk('summary',gT(t.ar,t.en)+' · '+t.lv);d.append(sm);
    t.lines.forEach((l,i)=>{const r=mk('div',null,'dl-row'),left=mk('div');left.append(mk('div',l.sp+': '+l.t,'ar'));if(currentLang==='en')left.append(mk('div',t.linesEn[i],'tr'));const pb=mk('button','🔊');pb.onclick=()=>speak(l.t);r.append(left,pb);d.append(r)});
    const bar=mk('div',null,'sit-bar'),a=mk('button','🔊 '+gT('الحوار كاملًا','Whole dialogue')),sl=mk('button','🐢 '+gT('ببطء','Slowly'));a.onclick=()=>speakDlg(t.lines);sl.onclick=()=>{const o=AUDR;AUDR=0.5;speakDlg(t.lines).then(()=>{AUDR=o})};bar.append(a,sl);d.append(bar);b.append(d)});
}};
function openTool(k){const card=document.querySelector('.ai-card[data-tool="'+k+'"] h3'),d=document.getElementById('aiDlg'),b=document.getElementById('aiDlgBody');b.replaceChildren();document.getElementById('aiDlgTitle').textContent=card?card.textContent:'';AIT[k](b);d.showModal?d.showModal():d.setAttribute('open','')}
document.querySelectorAll('.ai-card[data-tool]').forEach(c=>{c.onclick=()=>openTool(+c.dataset.tool);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openTool(+c.dataset.tool)}}});

/* ---------- SKILLS ---------- */
/* ===== المهارات اللغوية الأربع × ثلاثة مستويات ===== */
const SKLV=[['beg','مبتدئ','Beginner','A1–A2','A1'],['mid','متوسط','Intermediate','B1','B1'],['adv','متقدم','Advanced','B2–C1','B2']];
const SKI={listening:['🎧','الاستماع','Listening'],speaking:['🗣️','التحدث','Speaking'],reading:['📖','القراءة','Reading'],writing:['✍️','الكتابة','Writing']};
const SKD={
listening:{beg:{can:[['أفهم تحيات وأسئلة وعبارات يومية قصيرة إذا نُطقت ببطء.','I understand greetings, simple questions and short everyday phrases when spoken slowly.'],['أميّز الأرقام والأسماء والأماكن في حوار قصير.','I pick out numbers, names and places in a short dialogue.'],['أتعرّف على الأصوات المتقاربة (ع/ء، ح/هـ، س/ص).','I recognise similar sounds (ع/ء, ح/ه, س/ص).']],tip:['استمع ثلاث مرات: للفكرة العامة، ثم للتفاصيل، ثم مع النص.','Listen three times: for the gist, then details, then with the script.']},
 mid:{can:[['أفهم إعلانات وحوارات واضحة عن العمل والسفر والدراسة.','I follow clear announcements and dialogues about work, travel and study.'],['أستخرج السبب والمدة والمكان من حديث منطوق.','I extract reason, duration and place from spoken text.'],['أتابع حديثًا بسرعة طبيعية إذا كان الموضوع مألوفًا.','I follow natural-speed speech on familiar topics.']],tip:['دوّن الكلمات المفتاحية أثناء الاستماع لا الجمل كاملة.','Note keywords while listening, not whole sentences.']},
 adv:{can:[['أفهم نشرات الأخبار والمحاضرات والنقاشات في الموضوعات العامة.','I understand news bulletins, lectures and discussions on general topics.'],['أميّز الرأي من الحقيقة وأتتبع الحجج.','I tell opinion from fact and follow arguments.'],['أفهم الاستدلال والتلميح والفروق الأسلوبية.','I grasp implication and stylistic differences.']],tip:['استمع لنشرة قصيرة يوميًا ولخّصها بجملتين.','Listen to a short bulletin daily and summarise it in two sentences.']}},
speaking:{beg:{can:[['أعرّف بنفسي وأسرتي بجمل قصيرة.','I introduce myself and my family in short sentences.'],['أسأل وأجيب في موضوعات مألوفة (الاسم، المكان، الوقت).','I ask and answer on familiar topics (name, place, time).'],['أنطق الحروف الحلقية بوضوح مقبول.','I pronounce the throat letters acceptably.']],tip:['ردّد بعد النموذج ثم سجّل نفسك وقارن.','Shadow the model, then record yourself and compare.']},
 mid:{can:[['أصف يومي وخبراتي وخططي بجمل مترابطة.','I describe my day, experiences and plans in connected sentences.'],['أتعامل مع مواقف السفر والعمل والخدمات.','I handle travel, work and service situations.'],['أعبّر عن رأيي وأعلّله بسبب واحد.','I give an opinion and justify it with one reason.']],tip:['استخدم الروابط: ثم، بعد ذلك، لأن، لكن.','Use connectors: ثم، بعد ذلك، لأن، لكن.']},
 adv:{can:[['أناقش موضوعات عامة بطلاقة وأدافع عن رأيي بحجج.','I discuss general topics fluently and defend my view with arguments.'],['أنظّم الكلام بمقدمة وحجج وخاتمة.','I structure speech with an introduction, arguments and a conclusion.'],['أنوّع بين الفصحى الرسمية والأسلوب المبسّط بحسب المقام.','I shift between formal Fusha and a simpler style by context.']],tip:['سجّل دقيقتين عن موضوع عام ثم راجع الروابط والتنوع.','Record two minutes on a general topic, then review connectors and variety.']}},
reading:{beg:{can:[['أقرأ كلمات وجمل قصيرة مشكولة وأفهم معناها.','I read short voweled words and sentences and understand them.'],['أفهم بطاقات التعريف واللافتات والرسائل القصيرة.','I understand ID cards, signs and short messages.'],['أقرأ نصًا من 40 كلمة تقريبًا.','I read a text of about 40 words.']],tip:['اقرأ بصوت مسموع مع الإشارة بإصبعك لتربط الصوت بالحرف.','Read aloud while pointing, to link sound and letter.']},
 mid:{can:[['أقرأ نصوصًا من 80 إلى 150 كلمة عن موضوعات مألوفة.','I read 80–150 word texts on familiar topics.'],['أستنتج معاني الكلمات الجديدة من السياق.','I infer new word meanings from context.'],['أميّز الفكرة الرئيسة من التفاصيل.','I distinguish the main idea from details.']],tip:['اقرأ النص مرتين: للفكرة العامة ثم للأسئلة.','Read twice: for the gist, then for the questions.']},
 adv:{can:[['أقرأ مقالات وأخبارًا وتقارير بغير تشكيل.','I read articles, news and reports without diacritics.'],['أحلّل الحجة والأسلوب وموقف الكاتب.','I analyse argument, style and the author\'s stance.'],['أفهم التراكيب المركبة والمفردات المجردة.','I understand complex structures and abstract vocabulary.']],tip:['اقرأ مقالًا قصيرًا يوميًا وسجّل خمس كلمات جديدة بسياقها.','Read a short article daily and log five new words in context.']}},
writing:{beg:{can:[['أكتب بطاقة تعريف ورسالة قصيرة من ثلاث جمل.','I write an ID card and a short three-sentence message.'],['أكتب الحروف متصلة وأملي كلمات مألوفة.','I write connected letters and spell familiar words.'],['أستخدم الجملة الاسمية والفعلية البسيطة.','I use simple nominal and verbal sentences.']],tip:['انسخ ثم اكتب من الذاكرة ثم قارن.','Copy, then write from memory, then compare.']},
 mid:{can:[['أكتب فقرة من 50 إلى 90 كلمة عن حدث أو تجربة.','I write a 50–90 word paragraph about an event or experience.'],['أربط الجمل بالروابط وأستخدم الماضي والمضارع.','I link sentences with connectors and use past and present.'],['أكتب رسالة رسمية قصيرة.','I write a short formal message.']],tip:['ابدأ بخطة من ثلاث نقاط ثم اكتب.','Start with a three-point plan, then write.']},
 adv:{can:[['أكتب مقالًا من 100 إلى 200 كلمة بمقدمة وحجج وخاتمة.','I write a 100–200 word essay with an introduction, arguments and a conclusion.'],['أنوّع التراكيب وأستخدم الروابط الخطابية.','I vary structures and use discourse connectors.'],['أراجع نصي لتصحيح الإملاء والنحو والأسلوب.','I revise my text for spelling, grammar and style.']],tip:['اكتب ثم اترك النص ساعة ثم راجعه بعين القارئ.','Write, leave it for an hour, then revise as a reader.']}}};
const O=(a,e)=>[a,e];
const SKP={
listening:{
  beg:[
    {t:'أَنَا أَحْمَدُ. أَنَا مِنْ مِصْرَ. أَنَا طَالِبٌ.',tr:'I am Ahmad. I am from Egypt. I am a student.',translit:'Anā Aḥmad. Anā min Miṣr. Anā ṭālib.',glossary:[{ar:'أَنَا',en:'I'},{ar:'مِنْ',en:'from'},{ar:'طَالِبٌ',en:'student'}],qs:[{q:['مِنْ أَيْنَ أَحْمَدُ؟','Where is Ahmad from?'],o:[O('مِصْرَ','Egypt'),O('تُرْكِيَا','Turkey'),O('الأُرْدُنِّ','Jordan'),O('العِرَاقِ','Iraq')],a:0}]},
    {t:'فِي بَيْتِي ثَلَاثُ غُرَفٍ. غُرْفَةُ النَّوْمِ كَبِيرَةٌ.',tr:'My house has three rooms. The bedroom is big.',translit:'Fī baytī thalāthu ghuraf. Ghurfatu n-nawm kabīrah.',glossary:[{ar:'بَيْتِي',en:'my house'},{ar:'غُرَفٍ',en:'rooms'},{ar:'كَبِيرَةٌ',en:'big'}],qs:[{q:['كَمْ غُرْفَةً فِي البَيْتِ؟','How many rooms are in the house?'],o:[O('ثَلَاثُ غُرَفٍ','three'),O('غُرْفَتَانِ','two'),O('خَمْسُ غُرَفٍ','five'),O('غُرْفَةٌ وَاحِدَةٌ','one')],a:0}]},
    {t:'أَسْتَيْقِظُ فِي السَّادِسَةِ، وَأَذْهَبُ إِلَى المَدْرَسَةِ بِالحَافِلَةِ.',tr:'I wake up at six and go to school by bus.',translit:'Astayqiẓu fī s-sādisah, wa adhhabu ilā l-madrasah bi-l-ḥāfilah.',glossary:[{ar:'أَسْتَيْقِظُ',en:'I wake up'},{ar:'السَّادِسَةِ',en:'six o\'clock'},{ar:'الحَافِلَةِ',en:'the bus'}],qs:[{q:['كَيْفَ يَذْهَبُ إِلَى المَدْرَسَةِ؟','How does he go to school?'],o:[O('بِالحَافِلَةِ','by bus'),O('بِالسَّيَّارَةِ','by car'),O('مَشْيًا','on foot'),O('بِالقِطَارِ','by train')],a:0}]}
  ],
  mid:[
    {t:'تُعْلِنُ شَرِكَةُ الطَّيَرَانِ عَنْ تَأْخِيرِ الرِّحْلَةِ رَقْمِ ثَلَاثِمِئَةٍ وَاثْنَيْنِ إِلَى مَدِينَةِ الرِّيَاضِ مُدَّةَ سَاعَتَيْنِ بِسَبَبِ الأَحْوَالِ الجَوِّيَّةِ. نَرْجُو مِنَ المُسَافِرِينَ الِانْتِظَارَ فِي صَالَةِ المُغَادَرَةِ.',tr:'The airline announces a two-hour delay of flight 302 to Riyadh because of the weather. Passengers are kindly asked to wait in the departure lounge.',glossary:[{ar:'تَأْخِير',en:'delay'},{ar:'الأَحْوَال الجَوِّيَّة',en:'weather conditions'},{ar:'صَالَة المُغَادَرَة',en:'departure lounge'}],qs:[{q:['مَا سَبَبُ التَّأْخِيرِ؟','What is the reason for the delay?'],o:[O('الأَحْوَالُ الجَوِّيَّةُ','the weather'),O('عُطْلٌ فَنِّيٌّ','a technical fault'),O('إِضْرَابٌ','a strike'),O('نَقْصُ الوَقُودِ','fuel shortage')],a:0},{q:['مَا مُدَّةُ التَّأْخِيرِ؟','How long is the delay?'],o:[O('سَاعَتَانِ','two hours'),O('سَاعَةٌ','one hour'),O('ثَلَاثُ سَاعَاتٍ','three hours'),O('نِصْفُ سَاعَةٍ','half an hour')],a:0}]},
    {t:'أُرِيدُ حَجْزَ مَوْعِدٍ عِنْدَ الطَّبِيبِ يَوْمَ الثُّلَاثَاءِ صَبَاحًا. آسِفَةٌ، لَا يُوجَدُ مَوْعِدٌ صَبَاحًا، لَكِنْ عِنْدَنَا مَوْعِدٌ بَعْدَ الظُّهْرِ فِي الثَّالِثَةِ. حَسَنًا، أُوَافِقُ.',tr:'I want to book a doctor\'s appointment on Tuesday morning. Sorry, nothing in the morning, but we have one in the afternoon at three. Fine, I agree.',glossary:[{ar:'حَجْز مَوْعِد',en:'booking an appointment'},{ar:'بَعْدَ الظُّهْر',en:'in the afternoon'},{ar:'أُوَافِقُ',en:'I agree'}],qs:[{q:['مَتَى المَوْعِدُ الجَدِيدُ؟','When is the new appointment?'],o:[O('الثَّالِثَةَ بَعْدَ الظُّهْرِ','3 pm'),O('الثَّالِثَةَ صَبَاحًا','3 am'),O('العَاشِرَةَ صَبَاحًا','10 am'),O('يَوْمَ الأَحَدِ','on Sunday')],a:0}]}
  ],
  adv:[
    {t:'أَعْلَنَتْ وِزَارَةُ البِيئَةِ عَنْ إِطْلَاقِ حَمْلَةٍ وَطَنِيَّةٍ لِزِرَاعَةِ مِلْيُونِ شَجَرَةٍ خِلَالَ العَامِ القَادِمِ، بِهَدَفِ الحَدِّ مِنَ التَّصَحُّرِ وَتَحْسِينِ جَوْدَةِ الهَوَاءِ. وَأَكَّدَ المُتَحَدِّثُ أَنَّ الحَمْلَةَ سَتَشْمَلُ المَدَارِسَ وَالجَامِعَاتِ، وَأَنَّ المُتَطَوِّعِينَ سَيَتَلَقَّوْنَ تَدْرِيبًا مُسْبَقًا.',tr:'The Ministry of Environment announced a national campaign to plant a million trees next year, to curb desertification and improve air quality. The spokesman confirmed it will include schools and universities and that volunteers will receive prior training.',glossary:[{ar:'التَّصَحُّر',en:'desertification'},{ar:'جَوْدَة الهَوَاء',en:'air quality'},{ar:'المُتَطَوِّعُون',en:'volunteers'}],qs:[{q:['مَا هَدَفُ الحَمْلَةِ؟','What is the campaign\'s aim?'],o:[O('الحَدُّ مِنَ التَّصَحُّرِ وَتَحْسِينُ جَوْدَةِ الهَوَاءِ','curbing desertification and improving air quality'),O('زِيَادَةُ عَدَدِ المَدَارِسِ','increasing the number of schools'),O('تَشْجِيعُ السِّيَاحَةِ','encouraging tourism'),O('تَوْفِيرُ فُرَصِ العَمَلِ','creating jobs')],a:0},{q:['مَنِ الَّذِي سَيُشَارِكُ فِي الحَمْلَةِ؟','Who will take part?'],o:[O('المَدَارِسُ وَالجَامِعَاتُ وَالمُتَطَوِّعُونَ','schools, universities and volunteers'),O('الشَّرِكَاتُ فَقَطْ','companies only'),O('الوِزَارَاتُ فَقَطْ','ministries only'),O('السُّيَّاحُ','tourists')],a:0}]},
    {t:'أَظْهَرَتْ دِرَاسَةٌ حَدِيثَةٌ أَنَّ تَعَلُّمَ لُغَةٍ ثَانِيَةٍ بِطَرِيقَةٍ مُنْتَظِمَةٍ يُعَزِّزُ مَرُونَةَ الدِّمَاغِ وَيُحَسِّنُ مَهَارَاتِ التَّرْكِيزِ وَحَلِّ المُشْكِلَاتِ. وَيَنْصَحُ الخُبَرَاءُ بِالدَّمْجِ بَيْنَ الِاسْتِمَاعِ اليَوْمِيِّ وَالمُحَادَثَةِ المُبَاشِرَةِ مَعَ مُتَحَدِّثٍ مُتَمَكِّنٍ لِتَحْقِيقِ أَفْضَلِ النَّتَائِجِ.',tr:'A recent study showed that learning a second language regularly enhances brain flexibility and improves concentration and problem-solving skills. Experts advise combining daily listening with live conversation with a proficient speaker for best results.',glossary:[{ar:'مَرُونَة الدِّمَاغ',en:'brain flexibility'},{ar:'الدَّمْج بَيْنَ',en:'combining'},{ar:'مُتَمَكِّن',en:'proficient'}],qs:[{q:['مَاذَا يُعَزِّزُ تَعَلُّمُ لُغَةٍ ثَانِيَةٍ؟','What does learning a second language enhance?'],o:[O('مَرُونَةَ الدِّمَاغِ وَالتَّرْكِيزَ','brain flexibility and concentration'),O('سُرْعَةَ الكِتَابَةِ فَقَطْ','typing speed only'),O('قِرَاءَةَ الرِّوَايَاتِ فَقَطْ','reading novels only'),O('الِاعْتِمَادَ عَلَى التَّرْجَمَةِ','reliance on translation')],a:0}]}
  ]
},
reading:{
  beg:[
    {t:'اِسْمِي سَارَةُ. أَنَا مِنْ تُرْكِيَا، وَأَسْكُنُ فِي القَاهِرَةِ. أَعْمَلُ مُعَلِّمَةً فِي مَدْرَسَةٍ كَبِيرَةٍ. أُحِبُّ القِرَاءَةَ وَالسِّبَاحَةَ.',tr:'My name is Sara. I am from Turkey and I live in Cairo. I work as a teacher in a big school. I like reading and swimming.',translit:'Ismī Sārah. Anā min Turkiyā, wa askunu fī l-Qāhirah. Aʿmalu muʿallimatan fī madrasatin kabīrah. Uḥibbu l-qirāʾah wa s-sibāḥah.',glossary:[{ar:'أَسْكُنُ',en:'I live'},{ar:'مُعَلِّمَةً',en:'a teacher'},{ar:'القِرَاءَةَ',en:'reading'},{ar:'السِّبَاحَةَ',en:'swimming'}],qs:[{q:['أَيْنَ تَسْكُنُ سَارَةُ؟','Where does Sara live?'],o:[O('القَاهِرَةِ','Cairo'),O('إِسْطَنْبُولَ','Istanbul'),O('دُبَيِّ','Dubai'),O('عَمَّانَ','Amman')],a:0},{q:['مَاذَا تَعْمَلُ؟','What does she do?'],o:[O('مُعَلِّمَةٌ','a teacher'),O('طَبِيبَةٌ','a doctor'),O('مُهَنْدِسَةٌ','an engineer'),O('طَالِبَةٌ','a student')],a:0},{q:['مَاذَا تُحِبُّ؟','What does she like?'],o:[O('القِرَاءَةَ وَالسِّبَاحَةَ','reading and swimming'),O('الطَّبْخَ وَالسَّفَرَ','cooking and travel'),O('الرَّسْمَ وَالمُوسِيقَى','drawing and music'),O('كُرَةَ القَدَمِ','football')],a:0}]},
    {t:'هٰذِهِ مَكْتَبَتِي الصَّغِيرَةُ. عَلَى الطَّاوِلَةِ كِتَابٌ عَرَبِيٌّ وَقَلَمٌ أَزْرَقُ وَدَفْتَرٌ جَدِيدٌ. أَقْرَأُ فِي المَكْتَبَةِ كُلَّ مَسَاءٍ.',tr:'This is my small library. On the table there is an Arabic book, a blue pen, and a new notebook. I read in the library every evening.',translit:'Hādhihi maktabatī ṣ-ṣaghīrah. ʿAlā ṭ-ṭāwilah kitābun ʿarabiyyun wa qalamun azraqu wa daftarun jadīd. Aqraʾu fī l-maktabah kulla masāʾ.',glossary:[{ar:'مَكْتَبَة',en:'library / study'},{ar:'طَاوِلَة',en:'table'},{ar:'دَفْتَر',en:'notebook'},{ar:'كُلَّ مَسَاءٍ',en:'every evening'}],qs:[{q:['أَيْنَ الكِتَابُ وَالقَلَمُ؟','Where are the book and pen?'],o:[O('عَلَى الطَّاوِلَةِ','on the table'),O('فِي الحَقِيبَةِ','in the bag'),O('فِي الحَدِيقَةِ','in the garden'),O('تَحْتَ السَّرِيرِ','under the bed')],a:0},{q:['مَتَى يَقْرَأُ فِي المَكْتَبَةِ؟','When does he read in the library?'],o:[O('كُلَّ مَسَاءٍ','every evening'),O('فِي الصَّبَاحِ فَقَطْ','only in the morning'),O('يَوْمَ الجُمُعَةِ فَقَطْ','only on Friday'),O('عِنْدَ الظُّهْرِ','at noon')],a:0}]}
  ],
  mid:[
    {t:'يَبْدَأُ يَوْمُ خَالِدٍ مُبَكِّرًا؛ فَهُوَ يَسْتَيْقِظُ قَبْلَ السَّادِسَةِ وَيُصَلِّي ثُمَّ يَتَنَاوَلُ الإِفْطَارَ مَعَ أُسْرَتِهِ. بَعْدَ ذَلِكَ يَذْهَبُ إِلَى الجَامِعَةِ بِالقِطَارِ لِأَنَّهُ يَرَى أَنَّهُ أَسْرَعُ مِنَ السَّيَّارَةِ فِي الزِّحَامِ. وَفِي المَسَاءِ يَتَطَوَّعُ فِي مَكْتَبَةِ الحَيِّ لِيُسَاعِدَ الأَطْفَالَ عَلَى القِرَاءَةِ.',tr:'Khalid\'s day starts early: he wakes before six, prays, then has breakfast with his family. Then he goes to university by train, as he thinks it is faster than the car in traffic. In the evening he volunteers at the neighbourhood library to help children read.',glossary:[{ar:'مُبَكِّرًا',en:'early'},{ar:'الزِّحَام',en:'traffic / crowd'},{ar:'يَتَطَوَّعُ',en:'volunteers'}],qs:[{q:['لِمَاذَا يُفَضِّلُ خَالِدٌ القِطَارَ؟','Why does Khalid prefer the train?'],o:[O('لِأَنَّهُ أَسْرَعُ فِي الزِّحَامِ','because it is faster in traffic'),O('لِأَنَّهُ أَرْخَصُ','because it is cheaper'),O('لِأَنَّهُ لَا يَمْلِكُ سَيَّارَةً','because he has no car'),O('لِأَنَّ بَيْتَهُ قَرِيبٌ مِنَ المَحَطَّةِ','because his home is near the station')],a:0},{q:['أَيْنَ يَتَطَوَّعُ خَالِدٌ؟','Where does Khalid volunteer?'],o:[O('فِي مَكْتَبَةِ الحَيِّ','at the neighbourhood library'),O('فِي مَدْرَسَةٍ','at a school'),O('فِي مُسْتَشْفًى','at a hospital'),O('فِي مَسْجِدٍ','at a mosque')],a:0}]}
  ],
  adv:[
    {t:'تُعَدُّ القِرَاءَةُ مِنْ أَهَمِّ الوَسَائِلِ الَّتِي تُنَمِّي التَّفْكِيرَ النَّاقِدَ؛ إِذْ تُتِيحُ لِلْقَارِئِ مُقَارَنَةَ الآرَاءِ وَتَمْحِيصَ الأَدِلَّةِ بَدَلًا مِنْ قَبُولِ المَعْلُومَةِ دُونَ تَدْقِيقٍ. وَيَرَى بَعْضُ البَاحِثِينَ أَنَّ كَثْرَةَ التَّصَفُّحِ السَّرِيعِ عَلَى الشَّاشَاتِ أَضْعَفَتْ قُدْرَةَ كَثِيرٍ مِنَ النَّاسِ عَلَى التَّرْكِيزِ فِي النُّصُوصِ الطَّوِيلَةِ.',tr:'Reading is among the most important means of developing critical thinking, as it lets the reader compare opinions and scrutinise evidence instead of accepting information unchecked. Some researchers believe that heavy fast browsing on screens has weakened many people\'s ability to concentrate on long texts.',glossary:[{ar:'التَّفْكِير النَّاقِد',en:'critical thinking'},{ar:'تَمْحِيص',en:'scrutinising'},{ar:'التَّدْقِيق',en:'verification'}],qs:[{q:['مَاذَا تُتِيحُ القِرَاءَةُ لِلْقَارِئِ؟','What does reading allow the reader to do?'],o:[O('مُقَارَنَةَ الآرَاءِ وَتَمْحِيصَ الأَدِلَّةِ','compare opinions and scrutinise evidence'),O('حِفْظَ المَعْلُومَاتِ فَقَطْ','only memorise information'),O('تَوْفِيرَ الوَقْتِ','save time'),O('تَجَنُّبَ النِّقَاشِ','avoid debate')],a:0},{q:['مَا رَأْيُ بَعْضِ البَاحِثِينَ؟','What do some researchers think?'],o:[O('التَّصَفُّحُ السَّرِيعُ أَضْعَفَ التَّرْكِيزَ فِي النُّصُوصِ الطَّوِيلَةِ','fast browsing weakened concentration on long texts'),O('الشَّاشَاتُ تُحَسِّنُ الذَّاكِرَةَ','screens improve memory'),O('النُّصُوصُ الطَّوِيلَةُ مُمِلَّةٌ','long texts are boring'),O('القِرَاءَةُ لَا فَائِدَةَ مِنْهَا','reading is useless')],a:0},{q:['مَا مَعْنَى «تَمْحِيص» فِي النَّصِّ؟','What does «تَمْحِيص» mean in the text?'],o:[O('فَحْصٌ دَقِيقٌ','careful examination'),O('حِفْظٌ','memorising'),O('تَجَاهُلٌ','ignoring'),O('تَرْجَمَةٌ','translation')],a:0}]}
  ]
},
speaking:{
  beg:{sh:[['أَنَا أَتَعَلَّمُ العَرَبِيَّةَ','I am learning Arabic','Anā ataʿallamu l-ʿarabiyyah'],['كَيْفَ حَالُكَ اليَوْمَ؟','How are you today?','Kayfa ḥāluka l-yawm?'],['مِنْ أَيْنَ أَنْتَ؟','Where are you from?','Min ayna anta?']],pr:['عَرِّفْ بِنَفْسِكَ: اسْمُكَ، وَبَلَدُكَ، وَمَاذَا تُحِبُّ.','Introduce yourself: your name, country and what you like.'],ph:['اِسْمِي …','أَنَا مِنْ …','أُحِبُّ …'],kw:['اسمي','انا من','احب'],need:2,min:8},
  mid:{sh:[['أُفَضِّلُ السَّفَرَ بِالقِطَارِ لِأَنَّهُ أَسْرَعُ','I prefer travelling by train because it is faster'],['ذَهَبْتُ أَمْسِ إِلَى السُّوقِ ثُمَّ عُدْتُ إِلَى البَيْتِ','Yesterday I went to the market, then returned home']],pr:['صِفْ مَاذَا فَعَلْتَ أَمْسِ، وَاسْتَخْدِمْ: ثُمَّ، بَعْدَ ذَلِكَ، لِأَنَّ.','Describe what you did yesterday, using: ثُمَّ، بَعْدَ ذَلِكَ، لِأَنَّ.'],ph:['ثُمَّ …','بَعْدَ ذَلِكَ …','لِأَنَّ …'],kw:['ثم','بعد ذلك','لان'],need:2,min:25},
  adv:{sh:[['عَلَى الرَّغْمِ مِنْ فَوَائِدِ التِّقْنِيَةِ فَإِنَّ لَهَا مَخَاطِرَ لَا يُمْكِنُ تَجَاهُلُهَا','Despite the benefits of technology, it has risks that cannot be ignored']],pr:['مَا رَأْيُكَ فِي اسْتِخْدَامِ التِّقْنِيَةِ فِي التَّعْلِيمِ؟ اذْكُرْ حُجَّتَيْنِ عَلَى الأَقَلِّ.','What do you think of using technology in education? Give at least two arguments.'],ph:['مِنْ جِهَةٍ …','مِنْ جِهَةٍ أُخْرَى …','عَلَى الرَّغْمِ مِنْ ذَلِكَ …','وَخُلَاصَةُ القَوْلِ …'],kw:['من جهة','على الرغم','لذلك','خلاصة'],need:2,min:50}
},
writing:{
  beg:{pr:['اُكْتُبْ ثَلَاثَ جُمَلٍ تُعَرِّفُ فِيهَا بِنَفْسِكَ.','Write three sentences introducing yourself.'],fr:['اِسْمِي …','أَنَا مِنْ …','أُحِبُّ …'],model:'اِسْمِي سَارَةُ. أَنَا مِنْ تُرْكِيَا. أُحِبُّ القِرَاءَةَ.',min:6,max:45,sents:3,conn:0,paras:1},
  mid:{pr:['اُكْتُبْ فِقْرَةً (50–90 كَلِمَةً) عَنْ نِهَايَةِ الأُسْبُوعِ المَاضِي. اسْتَخْدِمْ: ثُمَّ، بَعْدَ ذَلِكَ، لِأَنَّ، لَكِنْ.','Write a paragraph (50–90 words) about last weekend. Use: ثُمَّ، بَعْدَ ذَلِكَ، لِأَنَّ، لَكِنْ.'],fr:['فِي نِهَايَةِ الأُسْبُوعِ المَاضِي …','ثُمَّ …','بَعْدَ ذَلِكَ …','لِأَنَّ …'],model:'فِي نِهَايَةِ الأُسْبُوعِ المَاضِي ذَهَبْتُ مَعَ أُسْرَتِي إِلَى الحَدِيقَةِ الكَبِيرَةِ فِي المَدِينَةِ. وَصَلْنَا فِي الصَّبَاحِ لِأَنَّ الجَوَّ كَانَ لَطِيفًا. لَعِبَ الأَطْفَالُ كُرَةَ القَدَمِ، ثُمَّ تَنَاوَلْنَا الغَدَاءَ تَحْتَ شَجَرَةٍ كَبِيرَةٍ. بَعْدَ ذَلِكَ تَجَوَّلْنَا قُرْبَ البُحَيْرَةِ وَالْتَقَطْنَا صُوَرًا جَمِيلَةً. لَكِنَّ المَطَرَ بَدَأَ فِي المَسَاءِ، فَعُدْنَا إِلَى البَيْتِ وَشَرِبْنَا الشَّايَ الدَّافِئَ مَعًا. كَانَ يَوْمًا جَمِيلًا وَمُمْتِعًا، وَأَتَمَنَّى أَنْ نُكَرِّرَهُ قَرِيبًا.',min:50,max:100,sents:4,conn:2,paras:1},
  adv:{pr:['اُكْتُبْ مَقَالًا (100–180 كَلِمَةً) تُنَاقِشُ فِيهِ: هَلْ تُفِيدُ وَسَائِلُ التَّوَاصُلِ الِاجْتِمَاعِيِّ الشَّبَابَ؟','Write an essay (100–180 words): do social media benefit young people?'],fr:['أَوَّلًا …','عَلَاوَةً عَلَى ذَلِكَ …','وَمِنْ جِهَةٍ أُخْرَى …','وَفِي الخِتَامِ …'],model:'تُعَدُّ وَسَائِلُ التَّوَاصُلِ الِاجْتِمَاعِيِّ جُزْءًا أَسَاسِيًّا مِنْ حَيَاةِ الشَّبَابِ اليَوْمَ، وَقَدِ انْقَسَمَتِ الآرَاءُ حَوْلَ أَثَرِهَا بَيْنَ مُؤَيِّدٍ وَمُعَارِضٍ.\n\nأَوَّلًا، تُتِيحُ هَذِهِ الوَسَائِلُ لِلشَّبَابِ التَّوَاصُلَ مَعَ أَصْدِقَائِهِمْ وَتَبَادُلَ الخِبْرَاتِ وَالمَعْلُومَاتِ بِسُرْعَةٍ، كَمَا تَفْتَحُ لَهُمْ فُرَصًا لِلتَّعَلُّمِ وَالعَمَلِ. وَعَلَاوَةً عَلَى ذَلِكَ، يَسْتَطِيعُ الشَّابُّ أَنْ يُعَبِّرَ عَنْ رَأْيِهِ وَيَبْنِيَ شَبَكَةً مِنَ العَلَاقَاتِ المُفِيدَةِ، وَأَنْ يَتَعَرَّفَ إِلَى ثَقَافَاتٍ مُخْتَلِفَةٍ.\n\nوَمِنْ جِهَةٍ أُخْرَى، لَا يَخْلُو الأَمْرُ مِنْ مَخَاطِرَ، مِثْلِ الإِفْرَاطِ فِي الِاسْتِخْدَامِ وَانْتِشَارِ الأَخْبَارِ الكَاذِبَةِ، وَقَدْ يُؤَثِّرُ ذَلِكَ فِي التَّحْصِيلِ الدِّرَاسِيِّ وَالصِّحَّةِ النَّفْسِيَّةِ. كَمَا أَنَّ المُقَارَنَةَ الدَّائِمَةَ بِحَيَاةِ الآخَرِينَ قَدْ تُضْعِفُ ثِقَةَ الشَّابِّ بِنَفْسِهِ.\n\nوَفِي الخِتَامِ، تَبْقَى هَذِهِ الوَسَائِلُ نَافِعَةً إِذَا اسْتُخْدِمَتْ بِوَعْيٍ وَاعْتِدَالٍ، وَلِذَلِكَ يَنْبَغِي أَنْ يَتَعَلَّمَ الشَّبَابُ كَيْفَ يَسْتَفِيدُونَ مِنْهَا دُونَ أَنْ يَفْقِدُوا وَقْتَهُمْ وَتَرْكِيزَهُمْ.',min:100,max:200,sents:6,conn:3,paras:3}
}
};
const CONN={mid:['ثم','بعد ذلك','لان','لكن','عندما','في النهاية'],adv:['اولا','ثانيا','علاوه على ذلك','على الرغم','من جهه اخري','في المقابل','في الختام','خلاصه القول','لذلك','مع ذلك']};
let skLv='beg',skSk='listening',skI=0,skCustom={};
function skShowEn(){return currentLang==='en'||skLv!=='adv'}
function skGetItem(key){
  const ck=skLv+'.'+key;
  if(skCustom[ck]) return skCustom[ck];
  if(key==='listening'||key==='reading'){
    const arr=SKP[key][skLv];
    return arr[skI%arr.length];
  }
  return SKP[key][skLv];
}
function skAiGenBar(skillKey, onGenerated){
  if(!ROBA_CONFIG.aiApi) return null;
  const wrap=mk('div',null,'sit-bar');
  const inp=document.createElement('input');
  inp.type='text';
  inp.placeholder=gT('موضوع اختياري للتوليد (أو اتركه فارغًا)…','Optional topic to generate (or leave blank)…');
  inp.style.cssText='flex:1;min-width:190px;padding:7px 12px';
  const btn=mk('button','✨ '+gT('ولّد تدريبًا جديدًا عبر المساعد الذكي مداد العربية','Generate fresh task (Midad Al-Arabiya)'),'btn-ai');
  btn.onclick=async()=>{
    btn.disabled=true;const old=btn.textContent;btn.textContent='⏳ '+gT('جارٍ التوليد…','Generating…');
    try{
      const r=await aiCall({mode:'skill_task',skill:skillKey,level:skLv,topic:inp.value.trim(),lang:currentLang});
      skCustom[skLv+'.'+skillKey]=r;
      playSound('ai');
      showToast(gT('✨ تم توليد تدريب مخصص لمستواك!','✨ Generated a new task for your level!'));
      onGenerated();
    }catch(e){
      showToast(e.code==='missing_api_key'?gT('أضف GEMINI_API_KEY في Vercel لتوليد تدريبات جديدة','Add GEMINI_API_KEY in Vercel to generate tasks'):gT('تعذر التوليد الآن','Generation failed'));
    }finally{btn.disabled=false;btn.textContent=old}
  };
  wrap.append(inp,btn);
  return wrap;
}
function renderGlossary(gloss){
  if(!Array.isArray(gloss)||!gloss.length) return null;
  const wrap=mk('div');
  wrap.append(mk('div','🔑 '+gT('مفردات مساعدة (اضغط للاستماع):','Key vocabulary (tap to hear):'),'g-hint'));
  const row=mk('div',null,'sk-gloss');
  gloss.forEach(g=>{
    const c=mk('span',null,'exp-chip');
    c.append(document.createTextNode('🔊 '+g.ar));
    if(skShowEn()&&g.en) c.append(mk('small',' — '+g.en));
    c.onclick=()=>speak(g.ar);
    row.append(c);
  });
  wrap.append(row);
  return wrap;
}
function mcqSeq(box,qs,skillKey){
  let i=0,sc=0;const en=skShowEn();
  const step=()=>{box.replaceChildren();
    if(i>=qs.length){
      box.append(mk('p',gT('النتيجة: ','Score: ')+sc+' / '+qs.length,'g-res'));
      try{pgSkillDone(skLv,skillKey||skSk)}catch(e){}
      return;
    }
    const q=qs[i],ot=o=>en?o[0]+' · '+o[1]:o[0];
    const expl=mk('div','','ex-expl');expl.style.display='none';
    box.append(mk('p',gT('سؤال '+(i+1)+' من '+qs.length,'Question '+(i+1)+' of '+qs.length),'g-hint'),
      askQ({head:en?(q.q[1]||''):'',prompt:q.q[0],promptAr:true,opts:gshuf(q.o.map(ot)),ans:ot(q.o[q.a]),optsAr:true,skillCategory:(skillKey==='listening'?'pronunciation':'reading'),errSource:'skills:'+(skillKey||skSk)},ok=>{
        if(ok)sc++;
        if(q.why){expl.textContent='💡 '+q.why;expl.style.display='block'}
        i++;setTimeout(step,q.why?1500:950);
      }),expl);
  };step();
}
function passageTask(box,key){
  const items=SKP[key][skLv],it=skGetItem(key);box.replaceChildren();
  const bar=mk('div',null,'sit-bar'),sp=mk('div',it.t,'sk-passage');sp.dir='rtl';
  const spd=document.createElement('select');
  [['0.6',gT('بطيء 0.6x','Slow 0.6x')],['0.85',gT('هادئ 0.85x','Calm 0.85x')],['1',gT('طبيعي 1x','Normal 1x')]].forEach(([v,lbl])=>{const o=mk('option',lbl);o.value=v;if(+v===AUDR||(AUDR===0.8&&v==='0.85'))o.selected=true;spd.append(o)});
  spd.onchange=()=>{AUDR=+spd.value};
  if(key==='listening'){
    sp.style.display='none';
    const p1=mk('button','🔊 '+gT('استمع','Listen'),'btn-primary'),p2=mk('button','🐢 '+gT('ببطء','Slowly')),sc=mk('button',gT('إظهار النص','Show script'));
    p1.onclick=()=>speak(it.t,{rate:+spd.value});p2.onclick=()=>speak(it.t,{rate:0.55});sc.onclick=()=>{sp.style.display=sp.style.display==='none'?'block':'none'};
    bar.append(p1,p2,spd,sc);
    if(!hasTTS())box.append(mk('p',gT('متصفحك لا يدعم الصوت؛ اقرأ النص بدلًا من ذلك.','Your browser has no speech audio; read the script instead.'),'fb-no'));
    box.append(bar,sp);
  } else {
    const p1=mk('button','🔊 '+gT('اقرأ لي بصوت عربي','Read aloud'),'btn-primary');
    p1.onclick=()=>speak(it.t,{rate:+spd.value});
    bar.append(p1,spd);
    box.append(bar,sp);
  }
  const tr=mk('div',it.tr,'g-hint');tr.dir='ltr';tr.style.display='none';
  const tl=it.translit?mk('div','🔤 '+it.translit,'sk-translit'):null;
  if(tl) tl.style.display='none';
  const tb=mk('button',gT('الترجمة','Translation'));tb.onclick=()=>{tr.style.display=tr.style.display==='none'?'block':'none'};
  const nx=mk('button',gT('نص آخر ←','Another text →'));nx.onclick=()=>{delete skCustom[skLv+'.'+key];skI++;passageTask(box,key)};
  const b2=mk('div',null,'sit-bar');b2.append(tb);
  if(tl){const tlb=mk('button','🔤 '+gT('النطق اللاتيني','Transliteration'));tlb.onclick=()=>{tl.style.display=tl.style.display==='none'?'block':'none'};b2.append(tlb)}
  b2.append(nx);
  box.append(b2,tr);if(tl)box.append(tl);
  const gl=renderGlossary(it.glossary);if(gl)box.append(gl);
  const aiBar=skAiGenBar(key,()=>passageTask(box,key));if(aiBar)box.append(aiBar);
  if(typeof createGameLinkBar==='function'){
    box.append(createGameLinkBar(
      ()=>syncSkillTaskToGames(it, 'kids'),
      ()=>syncSkillTaskToGames(it, 'adults'),
      'حوّل مفردات ونص هذا التدريب إلى ألعاب:',
      'Turn this skill task into interactive games:'
    ));
  }
  const qb=mk('div');box.append(qb);mcqSeq(qb,it.qs,key);
}
function speechEval(text,d){
  const n=nrm(text),words=n.split(' ').filter(Boolean),hit=d.kw.filter(k=>n.includes(nrm(k)));
  return [[words.length>=d.min,gT('الطول: '+words.length+' كلمة (المطلوب '+d.min+' فأكثر)','Length: '+words.length+' words (target '+d.min+'+)')],[hit.length>=d.need,gT('الروابط/التراكيب المطلوبة: '+hit.length+' من '+d.kw.length+' (المطلوب '+d.need+')','Required connectors/patterns: '+hit.length+' of '+d.kw.length+' (target '+d.need+')')]];
}
function showChecks(box,list){box.replaceChildren();const w=mk('div',null,'sk-chk');list.forEach(([ok,t])=>w.append(mk('div',(ok?'✓ ':'⚠ ')+t,ok?'fb-ok':'fb-no')));box.append(w)}
function speakingTask(box){
  const d=skGetItem('speaking');box.replaceChildren();
  const aiBar=skAiGenBar('speaking',()=>speakingTask(box));if(aiBar)box.append(aiBar);
  box.append(mk('h3',gT('1) ردّد بعد النموذج','1) Shadow the model')));
  d.sh.forEach(([ar,en,trlit])=>{const row=mk('div',null,'dl-row'),l=mk('div'),res=mk('div');l.append(mk('div',ar,'ar'));if(skShowEn()&&en)l.append(mk('div',en,'tr'));if(trlit&&skLv==='beg')l.append(mk('div','🔤 '+trlit,'tr'));const act=mk('div'),p=mk('button','🔊'),sl=mk('button','🐢');p.onclick=()=>speak(ar);sl.onclick=()=>speak(ar,{rate:0.55});act.append(p,' ',sl);
    if(hasSR()){const m=mk('button','🎤');m.onclick=async()=>{m.disabled=true;res.textContent='…';try{const r=pScore(ar,await recOnce()),pc=Math.round(r.sc*100);res.className=pc>=80?'fb-ok':'fb-no';res.textContent=(pc>=80?'✓ ':'⚠ ')+pc+'%'+(r.miss.length&&pc<100?' · '+r.miss.join('، '):'');if(pc<80){try{logStudentError({category:'pronunciation',source:'skills_speaking',level:skLv,prompt:ar,expected:(r.miss&&r.miss.length?r.miss.join('، '):ar),actual:pc+'%'})}catch(e){}}}catch(x){res.className='fb-no';res.textContent=gT('لم أسمعك، حاول ثانية','Did not hear you, try again')}finally{m.disabled=false}};act.append(' ',m)}
    row.append(l,act);box.append(row,res)});
  box.append(mk('h3',gT('2) تحدّث بحرية','2) Speak freely')));
  const pr=mk('p',d.pr[0],'sk-passage');pr.dir='rtl';box.append(pr);if(skShowEn())box.append(Object.assign(mk('p',d.pr[1],'g-hint'),{dir:'ltr'}));
  const chips=mk('div');d.ph.forEach(x=>{const c=mk('span',x,'exp-chip');c.onclick=()=>speak(x.replace('…',''));chips.append(c)});box.append(mk('p',gT('عبارات تساعدك (اضغط للاستماع):','Helpful phrases (tap to hear):'),'g-hint'),chips);
  const out=mk('div'),aiOut=mk('div'),ta=document.createElement('textarea');ta.className='sk-ta';ta.rows=3;ta.placeholder=gT('تحدّث بالميكروفون أو اكتب إجابتك هنا للتقييم…','Speak with the mic or type your answer here for feedback…');
  const bar=mk('div',null,'sit-bar');
  if(hasSR()){const mic=mk('button','🎤 '+gT('تحدّث الآن (دفعة واحدة)','Speak now (in one go)'),'btn-primary');mic.onclick=async()=>{mic.disabled=true;out.textContent='…';try{const h=await recOnce();ta.value=h[0];showChecks(out,speechEval(h[0],d));try{pgSkillDone(skLv,'speaking')}catch(e){}}catch(x){out.replaceChildren(mk('p',gT('لم أسمعك أو لم يُسمح بالميكروفون.','Did not hear you, or the microphone was not allowed.'),'fb-no'))}finally{mic.disabled=false}};bar.append(mic)}
  const ck=mk('button',gT('قيّم نصي','Check my text'));ck.onclick=()=>{if(ta.value.trim().length<3)return;showChecks(out,speechEval(ta.value,d));try{pgSkillDone(skLv,'speaking')}catch(e){}};bar.append(ck);
  if(ROBA_CONFIG.aiApi){
    const sAi=mk('button','✨ '+gT('تقييم المحادثة — المساعد الذكي مداد العربية','Midad Speaking Coach'),'btn-ai');
    sAi.onclick=async()=>{
      if(ta.value.trim().length<3){showToast(gT('تحدث أو اكتب جملة أولًا','Speak or type a sentence first'));return}
      sAi.disabled=true;const old=sAi.textContent;sAi.textContent='⏳ '+gT('جارٍ التقييم…','Evaluating…');
      try{
        const r=await aiCall({mode:'speaking_eval',level:skLv,prompt:d.pr[0],text:ta.value,lang:currentLang});
        aiOut.replaceChildren();
        const w=mk('div',null,'sk-ai-card');
        w.append(mk('b',gT('درجة الوضوح والتواصل: ','Clarity & Communication: ')+(r.clarityScore||4)+' / 5'));
        if(r.praise) w.append(mk('p','🌟 '+r.praise));
        if(r.betterWay){
          const bw=mk('div',null,'sit-bar');
          const txt=mk('span','🗣️ '+gT('صياغة طبيعية مقترحة: ','Natural phrasing: ')+r.betterWay);txt.dir='rtl';
          const pb=mk('button','🔊');pb.onclick=()=>speak(r.betterWay);
          bw.append(txt,pb);w.append(bw);
        }
        if(r.followUpQuestion) w.append(mk('p','💬 '+gT('سؤال متابعة: ','Follow-up: ')+r.followUpQuestion));
        if(r.tip) w.append(mk('p','💡 '+r.tip,'g-hint'));
        aiOut.append(w);
        try{pgSkillDone(skLv,'speaking')}catch(e){}
        playSound('ai');
      }catch(e){showToast(e.code==='missing_api_key'?gT('أضف GEMINI_API_KEY في Vercel','Add GEMINI_API_KEY in Vercel'):gT('تعذر التقييم الآن','Evaluation failed'))}
      finally{sAi.disabled=false;sAi.textContent=old}
    };
    bar.append(sAi);
  }
  box.append(bar,ta,out,aiOut,mk('p',gT('التقييم البنيوي للطول والروابط، بينما يقيّم المساعد الذكي مداد العربية الأسلوب والصياغة التربوية؛ ويعتمده معلمك في الحصة الحية.','Structural check covers length and connectors; Midad Al-Arabiya Smart Assistant coaches phrasing, and your live teacher confirms mastery.'),'g-hint'));
}
function writeCheck(text,d){
  const n=nrm(text),words=n.split(' ').filter(Boolean),sents=text.split(/[.؟!\n]+/).filter(x=>x.trim()),paras=text.split(/\n\s*\n/).filter(x=>x.trim()),list=[];
  list.push([words.length>=d.min&&words.length<=d.max,gT('الطول: '+words.length+' كلمة (المطلوب '+d.min+'–'+d.max+')','Length: '+words.length+' words (target '+d.min+'–'+d.max+')')]);
  list.push([sents.length>=d.sents,gT('عدد الجمل: '+sents.length+' (المطلوب '+d.sents+' فأكثر)','Sentences: '+sents.length+' (target '+d.sents+'+)')]);
  if(d.conn){const set=skLv==='adv'?CONN.adv:CONN.mid,hit=set.filter(c=>n.includes(c));list.push([hit.length>=d.conn,gT('الروابط: '+hit.length+' (المطلوب '+d.conn+' فأكثر)','Connectors used: '+hit.length+' (target '+d.conn+'+)')])}
  if(d.paras>1)list.push([paras.length>=d.paras,gT('الفقرات: '+paras.length+' (مقدمة وحجج وخاتمة، افصل بينها بسطر فارغ)','Paragraphs: '+paras.length+' (intro, arguments, conclusion; separate with a blank line)')]);
  if(skLv==='adv'){const u=new Set(words).size/Math.max(1,words.length);list.push([u>=0.6,gT('تنوع المفردات: '+Math.round(u*100)+'%','Vocabulary variety: '+Math.round(u*100)+'%')])}
  list.push([!/[A-Za-z]{2,}/.test(text),gT('نص عربي بلا كلمات لاتينية','Arabic text with no Latin words')]);
  return list;
}
function writingTask(box){
  const d=skGetItem('writing'),lv=SKLV.find(x=>x[0]===skLv);box.replaceChildren();
  const aiGen=skAiGenBar('writing',()=>writingTask(box));if(aiGen)box.append(aiGen);
  const pr=mk('p',d.pr[0],'sk-passage');pr.dir='rtl';box.append(pr);if(skShowEn())box.append(Object.assign(mk('p',d.pr[1],'g-hint'),{dir:'ltr'}));
  const chips=mk('div');d.fr.forEach(x=>{const c=mk('span',x,'exp-chip');c.onclick=()=>{ta.value+=(ta.value&&!/\s$/.test(ta.value)?' ':'')+x.replace('…','')};chips.append(c)});box.append(mk('p',gT('بدايات جاهزة (اضغط لإضافتها):','Starter frames (tap to insert):'),'g-hint'),chips);
  const ta=document.createElement('textarea');ta.className='sk-ta';ta.placeholder=gT('اكتب هنا…','Write here…');
  const out=mk('div'),bar=mk('div',null,'sit-bar'),ck=mk('button',gT('افحص بنية نصي','Check structure'),'btn-primary'),md=mk('button',gT('نموذج للمقارنة','Model answer')),mo=mk('div');
  ck.onclick=()=>{if(ta.value.trim().length<3)return;showChecks(out,writeCheck(ta.value,d));try{pgSkillDone(skLv,'writing')}catch(e){}};
  md.onclick=()=>{mo.replaceChildren();const m=mk('div',d.model,'sk-passage');m.dir='rtl';m.style.whiteSpace='pre-wrap';const spk=mk('button','🔊 '+gT('استمع للنموذج','Listen to model'));spk.onclick=()=>speak(d.model);mo.append(m,spk)};
  bar.append(ck,md);
  if(ROBA_CONFIG.aiApi){const ai=mk('button','✨ '+gT('تصحيح تربوي — مداد العربية','Midad Writing Review'),'btn-ai');ai.onclick=async()=>{if(ta.value.trim().length<10){showToast(gT('اكتب 10 أحرف على الأقل','Write at least 10 characters'));return}ai.disabled=true;const st=mk('p','⏳ '+gT('جارٍ التقييم التربوي…','Reviewing…'),'g-hint');mo.prepend(st);try{const r=await aiCall({mode:'writing',level:lv[4],prompt:d.pr[0],text:ta.value,lang:currentLang});st.remove();const w=mk('div',null,'sk-ai-card');
      w.append(mk('b',gT('الدرجات (من 5): ','Scores (of 5): ')+Object.entries(r.scores||{}).map(([k,v])=>k+' '+v).join(' · ')));(r.corrections||[]).slice(0,3).forEach(c=>{try{logStudentError({category:'grammar',source:'writing_ai',level:lv[4],prompt:d.pr[0],expected:c.right||'',actual:c.wrong||''})}catch(e){}});(r.corrections||[]).forEach(c=>{const p=mk('p',null);p.dir='rtl';p.append(mk('span',c.wrong),document.createTextNode(' ← '),mk('b',c.right),document.createTextNode('  '+(c.why||'')));w.append(p)});
      [['strengths',gT('نقاط القوة','Strengths')],['next',gT('الخطوات التالية','Next steps')]].forEach(([k,t])=>{if((r[k]||[]).length){w.append(mk('div',t,'g-hint'));r[k].forEach(x=>w.append(mk('div','• '+x)))}});
      const fbTxt=[gT('الدرجات: ','Scores: ')+Object.entries(r.scores||{}).map(([k,v])=>k+' '+v).join(' · '),...(r.corrections||[]).map(c=>`${c.wrong} -> ${c.right} (${c.why||''})`),...(r.strengths||[]),...(r.next||[])].join('\n');
      const cpFb=mk('button','📋 '+gT('نسخ الملاحظات','Copy feedback'));cpFb.style.marginTop='8px';cpFb.onclick=()=>copyTextValue(fbTxt,cpFb);w.append(cpFb);
      w.append(mk('p',gT('ملاحظات تربوية آلية؛ راجعها مع معلمك في الحصة الحية.','Automated pedagogical feedback; review it with your live teacher.'),'g-hint'));mo.prepend(w);try{pgSkillDone(skLv,'writing')}catch(e){};playSound('ai')}catch(e){st.textContent=e.code==='missing_api_key'?gT('أضف GEMINI_API_KEY في Vercel لتفعيل التصحيح الذكي','Add GEMINI_API_KEY in Vercel to enable AI review'):gT('تعذر الحصول على الملاحظات الآن.','Could not get feedback now.')}finally{ai.disabled=false}};bar.append(ai)}
  box.append(ta,bar,out,mo,mk('p',gT('الفحص البنيوي يقيس الطول والجمل والروابط، وتصحيح المساعد الذكي مداد العربية يقيّم النحو والأسلوب وفق مستواك.','Structural check measures length, sentences, and connectors; Midad Al-Arabiya Smart Assistant evaluates grammar and style for your level.'),'g-hint'));
}
function renderSkills(){
  const box=document.getElementById('skillsBox');if(!box)return;box.replaceChildren();const en=currentLang==='en';
  const sd=pg().skillsDone||{};
  const lvb=mk('div',null,'sk-lv');SKLV.forEach(l=>{const b=mk('button',(en?l[2]:l[1])+' · '+l[3]);if(l[0]===skLv)b.className='on';b.onclick=()=>{skLv=l[0];skI=0;renderSkills()};lvb.append(b)});
  const pl=mk('a',gT('لا تعرف مستواك؟ اختبار المستوى','Not sure? Take the placement test'));pl.href='#placement';pl.style.cssText='align-self:center;text-decoration:underline;color:var(--ink)';lvb.append(pl);box.append(lvb);
  const doneCount=Object.keys(SKI).filter(k=>(sd[skLv+'.'+k]||0)>0).length;
  const lvInfo=SKLV.find(x=>x[0]===skLv);
  const meta=mk('div',null,'sk-meta-bar'),pw=mk('div',null,'sk-prog-wrap'),pb=mk('div',null,'pbar'),pf=mk('i');
  pf.style.width=Math.round((doneCount/4)*100)+'%';pb.append(pf);
  pw.append(mk('b',gT('تقدمك في المستوى '+(lvInfo[1])+' ('+lvInfo[3]+'): '+doneCount+' من 4 مهارات','Your '+lvInfo[2]+' ('+lvInfo[3]+') progress: '+doneCount+' of 4 skills')),pb);
  meta.append(pw,mk('span',gT('مناسب للمتعلم الأجنبي: تشكيل + ترجمة + نطق + المساعد الذكي مداد العربية','Built for learners of Arabic: Tashkeel + Translation + Audio + Midad Al-Arabiya'),'g-hint'));
  box.append(meta);
  const grid=mk('div',null,'sk-grid');
  Object.keys(SKI).forEach(k=>{const c=mk('div',null,'sk-card'+(k===skSk?' on':''));c.tabIndex=0;c.setAttribute('role','button');c.append(mk('div',SKI[k][0]),mk('h3',en?SKI[k][2]:SKI[k][1]));const ul=mk('ul');SKD[k][skLv].can.forEach(x=>ul.append(mk('li',en?x[1]:x[0])));c.append(ul);if((sd[skLv+'.'+k]||0)>0)c.append(mk('span','✓ '+gT('تم التدرب ('+sd[skLv+'.'+k]+')','Practised ('+sd[skLv+'.'+k]+')'),'sk-badge'));const go=()=>{skSk=k;skI=0;renderSkills();document.getElementById('skillPanel').scrollIntoView({behavior:'smooth',block:'nearest'})};c.onclick=go;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};grid.append(c)});
  box.append(grid);
  const pn=mk('div',null,'sk-panel');pn.id='skillPanel';const tp=SKD[skSk][skLv].tip;
  pn.append(mk('h3',SKI[skSk][0]+' '+(en?SKI[skSk][2]:SKI[skSk][1])+' — '+(en?lvInfo[2]:lvInfo[1])+' ('+lvInfo[3]+')'),mk('p','💡 '+(en?tp[1]:tp[0]),'g-hint'));
  const body=mk('div');pn.append(body);box.append(pn);
  if(skSk==='listening'||skSk==='reading')passageTask(body,skSk);else if(skSk==='speaking')speakingTask(body);else writingTask(body);
}

/* ---------- FULL INTEGRATED LESSON MODULE ---------- */
const DEFAULT_FULL_LESSON = {
  plan: {
    title: 'التَّعَارُفُ وَآدَابُ التَّحِيَّةِ',
    ageGroup: 'شباب وبالغون (16+ سنة)',
    learningGoal: 'التواصل اليومي والحياتي',
    level: 'A2',
    duration: '45 دقيقة',
    objectives: [
      'أَنْ يُلْقِيَ المُتَعَلِّمُ التَّحِيَّةَ وَيَرُدَّ عَلَيْهَا بِطَلَاقَةٍ وَلَبَاقَةٍ.',
      'أَنْ يُعَرِّفَ بِنَفْسِهِ وَبَلَدِهِ وَمِهْنَتِهِ فِي حِوَارٍ قَصِيرٍ.',
      'أَنْ يُوَظِّفَ الضَّمَائِرَ المُنْفَصِلَةَ (أَنَا، أَنْتَ، أَنْتِ، هُوَ، هِيَ) تَوْظِيفًا سَلِيمًا.'
    ],
    warmUp: 'يعرض المعلم تحية الصباح باللغة العربية ويسأل كل طالب عن اسمه وبلده في جملة واحدة.',
    presentationSteps: [
      'عرض بطاقات المفردات الست بالصوت والصورة الأيقونية وقراءتها قراءة نموذجية.',
      'تمثيل الحوار التواصلي بين المعلم والطالب ثم تبادل الأدوار.',
      'قراءة الفقرة السردية واستخراج المعلومات الأساسية عبر الأسئلة.',
      'شرح مبسط للضمائر المنفصلة وتطبيق الأسئلة الخمسة.',
      'تنفيذ تدريبات المهارات الأربع (استماع، تحدث، قراءة، كتابة).'
    ],
    assessment: 'تقويم مستمر عبر بطاقات المفردات و8 أسئلة مفردات + 8 أسئلة فهم + 5 أسئلة قواعد + مهمة محادثة وكتابة.',
    homework: 'تسجيل مقطع صوتي من 4 جمل تعرّف فيه بنفسك وصديقك باستخدام الضمائر المنفصلة.',
    teacherTip: 'للمتعلمين البالغين في مسار التواصل، ركّز على سرعة البديهة في الرد والنبرة المهذبة دون إطالة في المصطلحات النحوية.'
  },
  vocabulary: [
    { word:'التَّحِيَّةُ', icon:'👋', meaningEn:'Greeting', sentenceAr:'التَّحِيَّةُ الجَمِيلَةُ تَفْتَحُ القُلُوبَ بَيْنَ النَّاسِ.', sentenceEn:'A warm greeting opens hearts among people.' },
    { word:'اسْمِي', icon:'🪪', meaningEn:'My name is', sentenceAr:'اسْمِي طَارِقٌ وَأَنَا أَتَعَلَّمُ العَرَبِيَّةَ الفُصْحَى.', sentenceEn:'My name is Tariq and I am learning Modern Standard Arabic.' },
    { word:'بَلَدِي', icon:'🌍', meaningEn:'My country', sentenceAr:'بَلَدِي جَمِيلٌ وَيَزُورُهُ السُّيَّاحُ فِي كُلِّ فَصْلٍ.', sentenceEn:'My country is beautiful and tourists visit it in every season.' },
    { word:'صَدِيقٌ', icon:'🤝', meaningEn:'Friend', sentenceAr:'عِنْدِي صَدِيقٌ مُخْلِصٌ فِي صَفِّ اللُّغَةِ العَرَبِيَّةِ.', sentenceEn:'I have a loyal friend in the Arabic language class.' },
    { word:'تَشَرَّفْنَا', icon:'✨', meaningEn:'Nice to meet you', sentenceAr:'تَشَرَّفْنَا بِمَعْرِفَتِكَ اليَوْمَ يَا أُسْتَاذُ خَالِدُ.', sentenceEn:'Nice to meet you today, Professor Khalid.' },
    { word:'اللُّغَةُ', icon:'📚', meaningEn:'Language', sentenceAr:'اللُّغَةُ العَرَبِيَّةُ جِسْرٌ لِلتَّوَاصُلِ وَالثَّقَافَةِ.', sentenceEn:'The Arabic language is a bridge for communication and culture.' }
  ],
  dialogue: [
    { speaker:'سَامِي', text:'السَّلَامُ عَلَيْكُمْ، أَهْلًا بِكَ فِي المَرْكَزِ.' },
    { speaker:'عُمَرُ', text:'وَعَلَيْكُمُ السَّلَامُ، أَهْلًا بِكَ يَا أَخِي.' },
    { speaker:'سَامِي', text:'أَنَا سَامِي، مُهَنْدِسٌ مِنْ مِصْرَ، مَا اسْمُكَ؟' },
    { speaker:'عُمَرُ', text:'اسْمِي عُمَرُ، أَنَا مِنْ تُرْكِيَا وَأَدْرُسُ اللُّغَةَ العَرَبِيَّةَ.' },
    { speaker:'سَامِي', text:'تَشَرَّفْنَا يَا عُمَرُ! هَلْ تُحِبُّ دِرَاسَةَ العَرَبِيَّةِ؟' },
    { speaker:'عُمَرُ', text:'نَعَمْ كَثِيرًا، وَهٰذَا صَدِيقِي يُوسُفُ، هُوَ أَيْضًا يَتَعَلَّمُ مَعِي.' }
  ],
  paragraph: 'الْتَقَى سَامِي وَعُمَرُ صَبَاحَ اليَوْمِ فِي مَرْكَزِ تَعْلِيمِ اللُّغَاتِ. بَدَأَ سَامِي بِالتَّحِيَّةِ اللَّطِيفَةِ، ثُمَّ عَرَّفَ بِنَفْسِهِ وَقَالَ إِنَّهُ مُهَنْدِسٌ مِنْ مِصْرَ. رَدَّ عُمَرُ بِابْتِسَامَةٍ وَأَخْبَرَهُ أَنَّ بَلَدَهُ تُرْكِيَا وَأَنَّهُ يَدْرُسُ اللُّغَةَ العَرَبِيَّةَ لِلتَّوَاصُلِ. بَعْدَ ذَلِكَ قَدَّمَ عُمَرُ صَدِيقَهُ يُوسُفَ، فَقَالَ سَامِي: تَشَرَّفْنَا بِمَعْرِفَتِكُمْ جَمِيعًا.',
  paragraphTranslation: 'Sami and Omar met this morning at the language center. Sami began with a kind greeting, then introduced himself and said he is an engineer from Egypt. Omar replied with a smile and told him that his country is Turkey and that he studies Arabic for communication. After that, Omar introduced his friend Yusuf, and Sami said: Nice to meet you all.',
  vocabQuestions: [
    { type:'معنى الكلمة', question:'مَا مَعْنَى كَلِمَةِ «صَدِيقٌ»؟', options:['Friend','Teacher','Country','Greeting'], answerIndex:0, explanation:'«صَدِيقٌ» تعني Friend.' },
    { type:'معنى الكلمة', question:'أَيُّ عِبَارَةٍ تُقَالُ عِنْدَ التَّعَرُّفِ بِشَخْصٍ لِأَوَّلِ مَرَّةٍ؟', options:['تَشَرَّفْنَا','مَعَ السَّلَامَةِ','لَا بَأْسَ','عَفْوًا'], answerIndex:0, explanation:'«تَشَرَّفْنَا» تقال عند التعارف ترحيبًا وودًا.' },
    { type:'إكمال الفراغ', question:'أَكْمِلْ: _____ سَارَةُ، وَأَنَا طَالِبَةٌ جَدِيدَةٌ.', options:['اسْمِي','بَلَدِي','صَدِيقٌ','تَشَرَّفْنَا'], answerIndex:0, explanation:'نستخدم «اسْمِي» للتعريف بالاسم.' },
    { type:'إكمال الفراغ', question:'أَكْمِلْ: أُحِبُّ _____ كَثِيرًا وَأَعْتَزُّ بِتَارِيخِهِ.', options:['بَلَدِي','التَّحِيَّةُ','اسْمِي','تَشَرَّفْنَا'], answerIndex:0, explanation:'السياق يتحدث عن الوطن والتاريخ، والمناسب «بَلَدِي».' },
    { type:'سياق لغوي', question:'بِمَاذَا يَبْدَأُ اللِّقَاءُ المُهَذَّبُ عَادَةً؟', options:['بِالتَّحِيَّةِ','بِالوَدَاعِ','بِالِاعْتِذَارِ','بِالصَّمْتِ'], answerIndex:0, explanation:'يبدأ اللقاء بالتحية مثل السلام عليكم أو أهلاً.' },
    { type:'مضاد', question:'مَا مُضَادُّ كَلِمَةِ «صَدِيقٌ»؟', options:['عَدُوٌّ','زَمِيلٌ','جَارٌ','رَفِيقٌ'], answerIndex:0, explanation:'مضاد «صَدِيقٌ» هو «عَدُوٌّ»، والباقي كلمات متقاربة في المعنى.' },
    { type:'معنى الكلمة', question:'مَا مَعْنَى «اللُّغَةُ»؟', options:['Language','City','Name','Work'], answerIndex:0, explanation:'«اللُّغَةُ» تعني Language.' },
    { type:'تركيب', question:'أَيُّ جُمْلَةٍ تُوَظِّفُ «تَشَرَّفْنَا» تَوْظِيفًا صَحِيحًا؟', options:['تَشَرَّفْنَا بِزِيَارَتِكُمْ فِي المَرْكَزِ.','تَشَرَّفْنَا إِلَى المَدْرَسَةِ صَبَاحًا.','تَشَرَّفْنَا كِتَابًا جَدِيدًا.','تَشَرَّفْنَا تَحْتَ الطَّاوِلَةِ.'], answerIndex:0, explanation:'نقول تشرفنا بزيارتكم أو بمعرفتكم.' }
  ],
  readingQuestions: [
    { type:'فكرة رئيسة', question:'مَا المَوْضُوعُ الرَّئِيسُ لِلنَّصِّ؟', options:['التَّعَارُفُ بَيْنَ سَامِي وَعُمَرَ','السَّفَرُ بِالقِطَارِ','الطَّعَامُ فِي المَطْعَمِ','شِرَاءُ المَلَابِسِ'], answerIndex:0, explanation:'يدور الحوار والفقرة حول التعارف والتحية.' },
    { type:'تفصيل مباشر', question:'أَيْنَ الْتَقَى سَامِي وَعُمَرُ؟', options:['فِي مَرْكَزِ تَعْلِيمِ اللُّغَاتِ','فِي المَطَارِ','فِي السُّوقِ','فِي المُسْتَشْفَى'], answerIndex:0, explanation:'ورد في الفقرة: التقى سامي وعمر في مركز تعليم اللغات.' },
    { type:'تفصيل مباشر', question:'مَا مِهْنَةُ سَامِي؟', options:['مُهَنْدِسٌ','طَبِيبٌ','مُعَلِّمٌ','صَحَفِيٌّ'], answerIndex:0, explanation:'قال سامي: أنا سامي، مهندس من مصر.' },
    { type:'تفصيل مباشر', question:'مِنْ أَيِّ بَلَدٍ عُمَرُ؟', options:['مِنْ تُرْكِيَا','مِنْ مِصْرَ','مِنَ المَغْرِبِ','مِنَ الأُرْدُنِّ'], answerIndex:0, explanation:'قال عمر: أنا من تركيا.' },
    { type:'صح أو خطأ', question:'بَدَأَ عُمَرُ التَّحِيَّةَ قَبْلَ سَامِي.', options:['صَحّ','خَطَأ'], answerIndex:1, explanation:'خطأ؛ سامي هو الذي بدأ بالتحية اللطيفة.' },
    { type:'صح أو خطأ', question:'يَدْرُسُ عُمَرُ العَرَبِيَّةَ لِلتَّوَاصُلِ.', options:['صَحّ','خَطَأ'], answerIndex:0, explanation:'صحيح؛ ذُكر في الفقرة أنه يدرس العربية للتواصل.' },
    { type:'استنتاج', question:'مَنِ الشَّخْصُ الثَّالِثُ الَّذِي قَدَّمَهُ عُمَرُ؟', options:['صَدِيقُهُ يُوسُفُ','أَخُوهُ خَالِدٌ','أَبُوهُ طَارِقٌ','مُعَلِّمُهُ أَحْمَدُ'], answerIndex:0, explanation:'قدّم عمر صديقه يوسف في نهاية الحوار والفقرة.' },
    { type:'دلالة عبارة', question:'عَلَى مَاذَا يَدُلُّ رَدُّ عُمَرَ «بِابْتِسَامَةٍ»؟', options:['عَلَى اللُّطْفِ وَالتَّرْحِيبِ','عَلَى التَّعَبِ','عَلَى الغَضَبِ','عَلَى العَجَلَةِ'], answerIndex:0, explanation:'الابتسامة أثناء التحية تدل على اللطف وحسن الاستقبال.' }
  ],
  grammar: {
    title: 'الضَّمَائِرُ المُنْفَصِلَةُ لِلتَّعْرِيفِ (أَنَا، أَنْتَ، أَنْتِ، هُوَ، هِيَ)',
    explanation: 'نَسْتَخْدِمُ الضَّمَائِرَ المُنْفَصِلَةَ لِنَتَحَدَّثَ عَنْ أَنْفُسِنَا أَوْ نُخَاطِبَ الآخَرِينَ أَوْ نَتَحَدَّثَ عَنْ غَائِبٍ:\n• «أَنَا» لِلمُتَكَلِّمِ (المُذَكَّرِ وَالمُؤَنَّثِ)\n• «أَنْتَ» لِلمُخَاطَبِ المُذَكَّرِ، وَ«أَنْتِ» لِلمُخَاطَبَةِ المُؤَنَّثَةِ\n• «هُوَ» لِلغَائِبِ المُذَكَّرِ، وَ«هِيَ» لِلغَائِبَةِ المُؤَنَّثَةِ',
    examples: [
      { ar:'أَنَا طَالِبٌ فِي الأَكَادِيمِيَّةِ.', en:'I am a student at the Academy.' },
      { ar:'أَنْتِ مُعَلِّمَةٌ مُتَمَيِّزَةٌ.', en:'You (fem.) are a distinguished teacher.' },
      { ar:'هُوَ صَدِيقِي مِنْ تُرْكِيَا.', en:'He is my friend from Turkey.' }
    ],
    tip: 'انتبه لحركة التاء في «أَنْتَ» (فتحة للمذكر) و«أَنْتِ» (كسرة للمؤنث) دون إضافة ياء في آخرها!'
  },
  grammarQuestions: [
    { type:'اختر الضمير', question:'_____ مُهَنْدِسٌ مِنْ مِصْرَ. (تَتَحَدَّثُ عَنْ نَفْسِكَ)', options:['أَنَا','هُوَ','أَنْتِ','هِيَ'], answerIndex:0, explanation:'المتكلم يستخدم «أَنَا».' },
    { type:'اختر الضمير', question:'يَا سَارَةُ، هَلْ _____ مِنْ تُرْكِيَا؟', options:['أَنْتِ','أَنْتَ','هُوَ','أَنَا'], answerIndex:0, explanation:'لمخاطبة المؤنث (سارة) نستخدم «أَنْتِ» بكسر التاء.' },
    { type:'اختر الضمير', question:'يُوسُفُ صَدِيقِي، _____ يَدْرُسُ العَرَبِيَّةَ مَعِي.', options:['هُوَ','هِيَ','أَنْتِ','أَنَا'], answerIndex:0, explanation:'يوسف غائب مذكر، فنستخدم «هُوَ».' },
    { type:'صواب أم خطأ', question:'نَكْتُبُ ضَمِيرَ المُخَاطَبَةِ المُؤَنَّثَةِ هٰكَذَا: «أَنْتِي» بِاليَاءِ.', options:['صَحّ','خَطَأ'], answerIndex:1, explanation:'خطأ إملائي شائع؛ الصواب «أَنْتِ» بالكسرة تحت التاء فقط.' },
    { type:'أكمل الجملة', question:'فَاطِمَةُ طَبِيبَةٌ، وَ_____ تَعْمَلُ فِي مُسْتَشْفًى كَبِيرٍ.', options:['هِيَ','هُوَ','أَنْتَ','أَنَا'], answerIndex:0, explanation:'فاطمة غائبة مؤنثة، فنستخدم «هِيَ».' }
  ],
  skillsPractice: {
    listening: {
      audioText: 'السَّلَامُ عَلَيْكُمْ، أَنَا مَرْيَمُ مِنْ مَالِيزِيَا، أَتَعَلَّمُ العَرَبِيَّةَ لِأَقْرَأَ الكُتُبَ وَأَتَوَاصَلَ مَعَ أَصْدِقَائِي.',
      question: 'لِمَاذَا تَتَعَلَّمُ مَرْيَمُ العَرَبِيَّةَ؟',
      options: ['لِقِرَاءَةِ الكُتُبِ وَالتَّوَاصُلِ مَعَ الأَصْدِقَاءِ','لِلعَمَلِ فِي مَطْعَمٍ','لِلسَّفَرِ إِلَى القَمَرِ','لِدِرَاسَةِ الرِّيَاضِيَّاتِ فَقَطْ'],
      answerIndex: 0
    },
    speaking: {
      shadowPhrases: ['أَهْلًا بِكَ، تَشَرَّفْنَا بِمَعْرِفَتِكَ.', 'اسْمِي عُمَرُ، وَأَنَا أَتَعَلَّمُ العَرَبِيَّةَ الفُصْحَى.'],
      prompt: 'تَخَيَّلْ أَنَّكَ الْتَقَيْتَ زَمِيلًا جَدِيدًا فِي الصَّفِّ: أَلْقِ التَّحِيَّةَ، وَاذْكُرِ اسْمَكَ وَبَلَدَكَ وَهَدَفَكَ مِنْ تَعَلُّمِ العَرَبِيَّةِ.',
      starterPhrases: ['السَّلَامُ عَلَيْكُمْ، أَنَا …', 'أَنَا مِنْ بَلَدِ …', 'أَتَعَلَّمُ العَرَبِيَّةَ لِأَنَّ …']
    },
    reading: {
      prompt: 'اقْرَأِ الفِقْرَةَ بِصَوْتٍ مَسْمُوعٍ مَعَ إِبْرَازِ حَرَكَاتِ التَّشْكِيلِ فِي نِهَايَةِ الكَلِمَاتِ ثُمَّ لَخِّصْهَا فِي جُمْلَةٍ وَاحِدَةٍ.',
      focusTip: 'ركز على التمييز بين نطق «أَنْتَ» و«أَنْتِ» ومراعاة الوقف الهادئ عند النقطة والفاصلة.'
    },
    writing: {
      prompt: 'اُكْتُبْ حِوَارًا قَصِيرًا أَوْ فِقْرَةً مِنْ 3–5 جُمَلٍ تُعَرِّفُ فِيهَا بِنَفْسِكَ وَبِصَدِيقٍ لَكَ مُسْتَخْدِمًا الضَّمَائِرَ المُنْفَصِلَةَ.',
      starters: ['السَّلَامُ عَلَيْكُمْ، اسْمِي …', 'أَنَا مِنْ …', 'وَهٰذَا صَدِيقِي … هُوَ …'],
      minWords: 15
    }
  }
};

let fullLessonData = JSON.parse(JSON.stringify(DEFAULT_FULL_LESSON));
let flVocabIdx = 0;
let flTextView = 'both';
let flEditOpen = false;

function setFlPreset(topic, age, goal, level){
  const t=document.getElementById('flTopic'), a=document.getElementById('flAge'), g=document.getElementById('flGoal'), l=document.getElementById('flLevel');
  if(t) t.value=topic;
  if(a){ a.value=age; document.getElementById('flCustomAgeWrap').style.display='none'; }
  if(g) g.value=goal;
  if(l) l.value=level;
  playSound('click');
}

async function generateFullLesson(){
  const topic=(document.getElementById('flTopic')?.value||'').trim();
  const ageSel=document.getElementById('flAge')?.value||'شباب وبالغون (16+ سنة)';
  const ageGroup=ageSel==='custom' ? ((document.getElementById('flCustomAge')?.value||'').trim()||'طالب') : ageSel;
  const learningGoal=document.getElementById('flGoal')?.value||'التواصل اليومي والحياتي';
  const level=document.getElementById('flLevel')?.value||'A2';
  const notes=(document.getElementById('flNotes')?.value||'').trim();
  const btn=document.getElementById('flGenBtn');

  if(!topic){ showToast(gT('اكتب موضوع الدرس أولًا','Enter a lesson topic first')); return; }
  if(!ROBA_CONFIG.aiApi){ showToast(gT('يلزم تفعيل خادم الذكاء الاصطناعي','AI endpoint is required')); return; }

  if(btn){ btn.disabled=true; const sp=btn.querySelector('span'); if(sp) sp.textContent=gT('جارٍ تصميم الخطة والدرس المتكامل عبر المساعد الذكي مداد العربية…','Generating complete lesson via Midad Al-Arabiya…'); }
  showToast(gT('⏳ جارٍ بناء خطة الدرس والأنشطة والأسئلة (21 سؤالًا) والمهارات الأربع…','⏳ Building plan, cards, 21 questions & 4 skills…'));

  try{
    const res=await aiCall({ mode:'full_lesson', topic, ageGroup, learningGoal, level, notes, lang:currentLang });
    fullLessonData=normalizeFullLesson(res);
    try{ window._lastFlSnapshot = JSON.parse(JSON.stringify(fullLessonData)); }catch(e){}
    flVocabIdx=0;
    flEditOpen=false;
    document.getElementById('flEditor').style.display='none';
    const bdg=document.getElementById('flSourceBadge');
    if(bdg) bdg.textContent=gT('✨ تم التوليد عبر المساعد الذكي مداد العربية','✨ Generated by Midad Al-Arabiya Smart Assistant');
    renderFullLesson();
    playSound('ai');
    showToast(gT('✨ تم توليد الدرس المتكامل بنجاح!','✨ Complete lesson generated!'));
    document.getElementById('flActionBar')?.scrollIntoView({behavior:'smooth', block:'nearest'});
  }catch(e){
    showToast((e.code==='missing_api_key'||e.code==='invalid_api_key')
      ? gT('⚠️ تحقق من GEMINI_API_KEY في Vercel','⚠️ Check GEMINI_API_KEY in Vercel')
      : gT('تعذر توليد الدرس المتكامل الآن: ','Full lesson generation failed: ')+(e.message||''));
  }finally{
    if(btn){ btn.disabled=false; const sp=btn.querySelector('span'); if(sp) sp.textContent=TRANSLATIONS[currentLang]['fl.generate']; }
  }
}

function normalizeFullLesson(d){
  const def=JSON.parse(JSON.stringify(DEFAULT_FULL_LESSON));
  if(!d || typeof d!=='object') return def;
  return {
    plan: Object.assign({}, def.plan, d.plan||{}),
    vocabulary: Array.isArray(d.vocabulary)&&d.vocabulary.length ? d.vocabulary : def.vocabulary,
    dialogue: Array.isArray(d.dialogue)&&d.dialogue.length ? d.dialogue : def.dialogue,
    paragraph: d.paragraph || def.paragraph,
    paragraphTranslation: d.paragraphTranslation || '',
    vocabQuestions: Array.isArray(d.vocabQuestions)&&d.vocabQuestions.length ? d.vocabQuestions.slice(0,8) : def.vocabQuestions,
    readingQuestions: Array.isArray(d.readingQuestions)&&d.readingQuestions.length ? d.readingQuestions.slice(0,8) : def.readingQuestions,
    grammar: Object.assign({}, def.grammar, d.grammar||{}),
    grammarQuestions: Array.isArray(d.grammarQuestions)&&d.grammarQuestions.length ? d.grammarQuestions.slice(0,5) : def.grammarQuestions,
    skillsPractice: Object.assign({}, def.skillsPractice, d.skillsPractice||{})
  };
}

function renderFullLesson(){
  if(!document.getElementById('flPlanBox')) return;
  try{ localStorage.setItem('roba_full_lesson_v1', JSON.stringify(fullLessonData)); }catch(e){}
  renderFlPlan();
  renderFlVocab();
  renderFlText();
  renderFlQuizSet('flVocabQuizBox', fullLessonData.vocabQuestions);
  renderFlQuizSet('flReadingQuizBox', fullLessonData.readingQuestions);
  renderFlGrammar();
  renderFlSkills();
}

function renderFlPlan(){
  const box=document.getElementById('flPlanBox'); if(!box) return;
  const p=fullLessonData.plan||{};
  box.innerHTML=`
    <div class="fl-plan-meta">
      <span class="fl-meta-pill">📚 ${esc(p.title||'')}</span>
      <span class="fl-meta-pill">👤 ${esc(p.ageGroup||'')}</span>
      <span class="fl-meta-pill">🎯 ${esc(p.learningGoal||'')}</span>
      <span class="fl-meta-pill">📊 ${esc(p.level||'')}</span>
      <span class="fl-meta-pill">⏱️ ${esc(p.duration||'45 دقيقة')}</span>
    </div>
    <div class="fl-plan-grid">
      <div class="fl-plan-item"><h4>${gT('الأهداف التعليمية','Learning Objectives')}</h4><ul>${(p.objectives||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="fl-plan-item"><h4>${gT('التهيئة والانطلاق','Warm-up')}</h4><p>${esc(p.warmUp||'')}</p><h4 style="margin-top:10px">${gT('التوجيه التربوي','Pedagogical Tip')}</h4><p>${esc(p.teacherTip||'')}</p></div>
      <div class="fl-plan-item"><h4>${gT('خطوات تنفيذ الدرس','Lesson Steps')}</h4><ul>${(p.presentationSteps||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="fl-plan-item"><h4>${gT('التقويم والواجب','Assessment & Homework')}</h4><p><b>${gT('التقويم: ','Assessment: ')}</b>${esc(p.assessment||'')}</p><p style="margin-top:6px"><b>${gT('الواجب: ','Homework: ')}</b>${esc(p.homework||'')}</p></div>
    </div>`;
}

function highlightWordInSentence(sentence, word){
  const s=String(sentence||'');
  const w=String(word||'').trim();
  if(!w) return esc(s);
  const core=gcore(w);
  const escaped=esc(s);
  if(s.includes(w)) return escaped.replace(esc(w), `<span class="fl-hl">${esc(w)}</span>`);
  if(core.length>=2){
    const toks=s.split(/(\s+)/);
    return toks.map(t=>gcore(t).includes(core)?`<span class="fl-hl">${esc(t)}</span>`:esc(t)).join('');
  }
  return escaped;
}

function renderFlVocab(){
  const box=document.getElementById('flVocabBox'); if(!box) return;
  const list=fullLessonData.vocabulary||[];
  if(!list.length){ box.innerHTML='<p class="g-hint">لا توجد مفردات.</p>'; return; }
  flVocabIdx=((flVocabIdx%list.length)+list.length)%list.length;
  const item=list[flVocabIdx];

  box.replaceChildren();
  const pills=mk('div',null,'fl-word-pills');
  list.forEach((v,i)=>{
    const b=mk('button',`${v.icon||'📘'} ${v.word}`,'fl-word-pill'+(i===flVocabIdx?' on':''));
    b.type='button';
    b.onclick=()=>{ flVocabIdx=i; playSound('click'); renderFlVocab(); };
    pills.append(b);
  });

  const card=mk('div',null,'fl-flip');
  card.onclick=()=>{ playSound('flip'); card.classList.toggle('flipped'); };
  const inner=mk('div',null,'fl-flip-inner');
  const front=mk('div',null,'fl-flip-front');
  front.innerHTML=`
    <div class="fl-icon-frame">${esc(item.icon||'📖')}</div>
    <div class="arabic" style="font-size:38px;color:var(--ink);font-weight:700;line-height:1.25">${esc(item.word)}</div>
    <div style="font-size:13px;color:var(--rust);margin-top:6px;font-weight:600">${esc(item.meaningEn||'')}</div>
    <div style="font-size:11.5px;color:#8a8070;margin-top:10px">${gT('اضغط لقلب البطاقة ومشاهدة الجملة ↻','Tap to flip and see the word in a sentence ↻')}</div>`;

  const back=mk('div',null,'fl-flip-back');
  back.innerHTML=`
    <div style="font-size:11px;color:var(--gold-bright);letter-spacing:0.08em;margin-bottom:8px">${gT('الكلمة في جملة','WORD IN SENTENCE')} · ${esc(item.word)}</div>
    <div class="arabic" dir="rtl" style="font-size:23px;line-height:1.75;color:#fff;margin-bottom:8px">${highlightWordInSentence(item.sentenceAr, item.word)}</div>
    <div dir="ltr" style="font-size:13px;color:rgba(246,242,230,0.82);font-style:italic;line-height:1.5;margin-bottom:14px">${esc(item.sentenceEn||'')}</div>`;
  const spkBtn=mk('button','🔊 '+gT('اسمع الجملة','Listen to sentence'),'btn-primary');
  spkBtn.type='button'; spkBtn.style.cssText='padding:8px 18px;font-size:12.5px';
  spkBtn.onclick=e=>{ e.stopPropagation(); speak(item.sentenceAr||item.word); };
  back.append(spkBtn);
  inner.append(front,back); card.append(inner);

  const nav=mk('div',null,'seq-controls');
  const prev=mk('button','⬅️ '+gT('السابقة','Previous'),'btn-primary');
  prev.type='button'; prev.style.cssText='background:var(--ink);padding:9px 16px;font-size:13px';
  prev.onclick=()=>{ flVocabIdx=(flVocabIdx-1+list.length)%list.length; playSound('click'); renderFlVocab(); };
  const cnt=mk('span',`${flVocabIdx+1} / ${list.length}`);
  cnt.style.cssText='font-weight:700;color:var(--ink)';
  const next=mk('button',gT('التالية','Next')+' ➡️','btn-primary');
  next.type='button'; next.style.cssText='padding:9px 16px;font-size:13px';
  next.onclick=()=>{ flVocabIdx=(flVocabIdx+1)%list.length; playSound('click'); renderFlVocab(); };
  nav.append(prev,cnt,next);

  box.append(pills,card,nav);
}

function renderFlText(){
  const box=document.getElementById('flTextBox'); if(!box) return;
  box.replaceChildren();
  const tabs=mk('div',null,'fl-text-tabs');
  [['both',gT('عرض الشكلين معًا','Show Both')],['dialogue',gT('الحوار فقط','Dialogue Only')],['paragraph',gT('الفقرة فقط','Paragraph Only')]].forEach(([k,lbl])=>{
    const b=mk('button',lbl); b.type='button';
    if(flTextView===k) b.className='on';
    b.onclick=()=>{ flTextView=k; playSound('click'); renderFlText(); };
    tabs.append(b);
  });
  box.append(tabs);

  if(flTextView==='both' || flTextView==='dialogue'){
    const dWrap=mk('div'); dWrap.style.marginBottom='18px';
    const dHead=mk('div',null,'sit-bar');
    dHead.append(mk('b','🗣️ '+gT('الشكل الأول: الحوار التواصلي','Form 1: Communicative Dialogue')));
    const playAll=mk('button','🔊 '+gT('استمع للحوار كاملًا','Listen to dialogue'),'btn-ghost');
    playAll.onclick=()=>speakDlg((fullLessonData.dialogue||[]).map(x=>({sp:x.speaker,t:x.text})));
    dHead.append(playAll); dWrap.append(dHead);
    (fullLessonData.dialogue||[]).forEach(l=>{
      const row=mk('div',null,'dialogue-line');
      const sp=mk('div',l.speaker,'dialogue-speaker');
      const right=mk('div'); right.style.cssText='display:flex;align-items:center;gap:10px;flex:1';
      const txt=mk('div',l.text,'dialogue-text');
      const pb=mk('button','🔊','btn-ghost'); pb.style.cssText='padding:7px 12px;font-size:12px;flex-shrink:0';
      pb.onclick=()=>speak(l.text);
      right.append(txt,pb); row.append(sp,right); dWrap.append(row);
    });
    box.append(dWrap);
  }

  if(flTextView==='both' || flTextView==='paragraph'){
    const pWrap=mk('div');
    const pHead=mk('div',null,'sit-bar');
    pHead.append(mk('b','📖 '+gT('الشكل الثاني: الفقرة السردية','Form 2: Reading Paragraph')));
    const pBtn=mk('button','🔊 '+gT('استمع للفقرة','Listen to paragraph'),'btn-ghost');
    pBtn.onclick=()=>speak(fullLessonData.paragraph||'');
    pHead.append(pBtn);
    const pBox=mk('div',fullLessonData.paragraph||'','sk-passage'); pBox.dir='rtl';
    pWrap.append(pHead,pBox);
    if(fullLessonData.paragraphTranslation){
      const tr=mk('div',fullLessonData.paragraphTranslation,'g-hint'); tr.dir='ltr'; tr.style.display='none';
      const tb=mk('button',gT('إظهار الترجمة','Show Translation')); tb.onclick=()=>{tr.style.display=tr.style.display==='none'?'block':'none'};
      pHead.append(tb); pWrap.append(tr);
    }
    box.append(pWrap);
  }
}

function renderFlQuizSet(containerId, items){
  const box=document.getElementById(containerId); if(!box) return;
  const formatted=(items||[]).map(q=>({
    question: (q.type ? `[${q.type}] ` : '') + q.question,
    options: q.options || [],
    answerIndex: Number(q.answerIndex)||0,
    explanation: q.explanation || ''
  }));
  renderInteractiveQuizList(box, formatted, gT('لا توجد أسئلة متاحة.','No questions available.'), ()=>{ try{pgGame()}catch(e){} });
}

function renderFlGrammar(){
  const box=document.getElementById('flGrammarBox'); if(!box) return;
  const g=fullLessonData.grammar||{};
  box.replaceChildren();
  const card=mk('div',null,'fl-grammar-box');
  card.append(mk('h4','📐 '+(g.title||'')));
  const exp=mk('div',g.explanation||''); exp.style.cssText='white-space:pre-line;font-family:"Amiri",serif;font-size:19px;line-height:1.95;margin:8px 0';
  card.append(exp);
  (g.examples||[]).forEach(ex=>{
    const row=mk('div',null,'fl-ex-row');
    const left=mk('div');
    const ar=mk('div',ex.ar,'arabic'); ar.style.cssText='font-size:19px;color:var(--ink);font-weight:700';
    const en=mk('div',ex.en||''); en.style.cssText='font-size:12.5px;color:#5b5346;direction:ltr';
    left.append(ar,en);
    const pb=mk('button','🔊'); pb.onclick=()=>speak(ex.ar);
    row.append(left,pb); card.append(row);
  });
  if(g.tip){
    const tip=mk('p','💡 '+g.tip,'g-hint'); tip.style.marginTop='10px'; tip.style.marginBottom='0';
    card.append(tip);
  }
  box.append(card);
  renderFlQuizSet('flGrammarQuizBox', fullLessonData.grammarQuestions);
}

function renderFlSkills(){
  const box=document.getElementById('flSkillsBox'); if(!box) return;
  box.replaceChildren();
  const sk=fullLessonData.skillsPractice||{};
  const grid=mk('div',null,'fl-skills-grid');

  // 1. Listening
  const lBox=mk('div',null,'fl-skill-box');
  lBox.append(mk('h4','🎧 1. '+gT('الاستماع','Listening')));
  const ls=sk.listening||{};
  const lBar=mk('div',null,'sit-bar');
  const lp1=mk('button','🔊 '+gT('استمع','Listen'),'btn-primary'); lp1.onclick=()=>speak(ls.audioText||'');
  const lp2=mk('button','🐢 '+gT('ببطء','Slowly')); lp2.onclick=()=>speak(ls.audioText||'',{rate:0.55});
  const lTxt=mk('div',ls.audioText||'','g-hint'); lTxt.style.display='none'; lTxt.dir='rtl';
  const lShow=mk('button',gT('النص','Script')); lShow.onclick=()=>{lTxt.style.display=lTxt.style.display==='none'?'block':'none'};
  lBar.append(lp1,lp2,lShow); lBox.append(lBar,lTxt);
  const lQ=mk('div');
  if(ls.question) renderInteractiveQuizList(lQ,[{question:ls.question,options:ls.options||[],answerIndex:ls.answerIndex||0,explanation:''}],'');
  lBox.append(lQ);

  // 2. Speaking
  const sBox=mk('div',null,'fl-skill-box');
  sBox.append(mk('h4','🗣️ 2. '+gT('التحدث','Speaking')));
  const sp=sk.speaking||{};
  (sp.shadowPhrases||[]).forEach(ph=>{
    const r=mk('div',null,'dl-row');
    r.append(mk('span',ph,'arabic'));
    const b=mk('button','🔊'); b.onclick=()=>speak(ph);
    r.append(b); sBox.append(r);
  });
  sBox.append(mk('p',sp.prompt||'','g-hint'));
  const stRow=mk('div');
  (sp.starterPhrases||[]).forEach(x=>{ const c=mk('span',x,'exp-chip'); c.onclick=()=>speak(x.replace('…','')); stRow.append(c); });
  const spTa=document.createElement('textarea'); spTa.rows=2; spTa.dir='rtl'; spTa.placeholder=gT('تحدّث أو اكتب ردّك هنا…','Speak or type your response…');
  const spOut=mk('div'), spBar=mk('div',null,'sit-bar');
  if(hasSR()){
    const mic=mk('button','🎤 '+gT('تحدّث','Speak'));
    mic.onclick=async()=>{ mic.disabled=true; try{ const h=await recOnce(); spTa.value=h[0]; }catch(e){ showToast(gT('لم أسمعك، حاول ثانية','Did not hear you')); }finally{ mic.disabled=false; } };
    spBar.append(mic);
  }
  if(ROBA_CONFIG.aiApi){
    const coach=mk('button','✨ '+gT('تقييم بمداد العربية','Midad Coach'),'btn-ai');
    coach.onclick=async()=>{
      if(spTa.value.trim().length<3) return;
      coach.disabled=true;
      try{
        const r=await aiCall({mode:'speaking_eval',level:(fullLessonData.plan?.level||'A2'),prompt:sp.prompt,text:spTa.value,lang:currentLang});
        spOut.innerHTML=`<div class="sk-ai-card"><b>${gT('الوضوح: ','Clarity: ')}${r.clarityScore||4}/5</b><p>${esc(r.praise||'')}</p><p>🗣️ ${esc(r.betterWay||'')}</p><p class="g-hint">💡 ${esc(r.tip||'')}</p></div>`;
      }catch(e){ showToast(gT('تعذر التقييم الآن','Evaluation failed')); }
      finally{ coach.disabled=false; }
    };
    spBar.append(coach);
  }
  sBox.append(stRow,spTa,spBar,spOut);

  // 3. Reading
  const rBox=mk('div',null,'fl-skill-box');
  rBox.append(mk('h4','📖 3. '+gT('القراءة','Reading')));
  const rd=sk.reading||{};
  rBox.append(mk('p',rd.prompt||''), mk('p','💡 '+(rd.focusTip||''),'g-hint'));
  const rBtn=mk('button','🔊 '+gT('استمع لقراءة الفقرة','Listen to passage'),'btn-primary');
  rBtn.onclick=()=>speak(fullLessonData.paragraph||'');
  rBox.append(rBtn);

  // 4. Writing
  const wBox=mk('div',null,'fl-skill-box');
  wBox.append(mk('h4','✍️ 4. '+gT('الكتابة','Writing')));
  const wr=sk.writing||{};
  wBox.append(mk('p',wr.prompt||''));
  const wChips=mk('div');
  (wr.starters||[]).forEach(x=>{ const c=mk('span',x,'exp-chip'); c.onclick=()=>{ wTa.value+=(wTa.value&&!/\s$/.test(wTa.value)?' ':'')+x.replace('…',''); }; wChips.append(c); });
  const wTa=document.createElement('textarea'); wTa.rows=3; wTa.dir='rtl'; wTa.placeholder=gT('اكتب هنا…','Write here…');
  const wOut=mk('div'), wBar=mk('div',null,'sit-bar');
  if(ROBA_CONFIG.aiApi){
    const wAi=mk('button','✨ '+gT('تصحيح تربوي — مداد العربية','Midad Review'),'btn-ai');
    wAi.onclick=async()=>{
      if(wTa.value.trim().length<8){ showToast(gT('اكتب جملتين على الأقل','Write at least two sentences')); return; }
      wAi.disabled=true;
      try{
        const r=await aiCall({mode:'writing',level:(fullLessonData.plan?.level||'A2'),prompt:wr.prompt,text:wTa.value,lang:currentLang});
        (r.corrections||[]).slice(0,3).forEach(c=>{try{logStudentError({category:'grammar',source:'lesson_writing_ai',level:(fullLessonData.plan?.level||'A2'),prompt:wr.prompt,expected:c.right||'',actual:c.wrong||''})}catch(e){}});
        wOut.innerHTML=`<div class="sk-ai-card"><b>${gT('الدرجات (من 5): ','Scores: ')}${Object.entries(r.scores||{}).map(([k,v])=>esc(k)+' '+v).join(' · ')}</b>${(r.corrections||[]).map(c=>`<p dir="rtl">${esc(c.wrong)} ← <b>${esc(c.right)}</b> (${esc(c.why||'')})</p>`).join('')}${(r.strengths||[]).map(x=>`<div>✓ ${esc(x)}</div>`).join('')}${(r.next||[]).map(x=>`<div>• ${esc(x)}</div>`).join('')}</div>`;
      }catch(e){ showToast(gT('تعذر التصحيح الآن','Review failed')); }
      finally{ wAi.disabled=false; }
    };
    wBar.append(wAi);
  }
  wBox.append(wChips,wTa,wBar,wOut);

  grid.append(lBox,sBox,rBox,wBox);
  box.append(grid);
}

function toggleFlEdit(){
  flEditOpen=!flEditOpen;
  const ed=document.getElementById('flEditor'), btn=document.getElementById('flEditToggleBtn');
  if(!ed) return;
  if(btn) btn.classList.toggle('active-edit', flEditOpen);
  if(!flEditOpen){ ed.style.display='none'; return; }
  if(!window._lastFlSnapshot){ try{ window._lastFlSnapshot = JSON.parse(JSON.stringify(fullLessonData)); }catch(e){} }
  const d=fullLessonData, p=d.plan||{};
  ed.innerHTML=`
    <h4 style="color:var(--ink);margin-bottom:8px">✏️ ${gT('تعديل محتوى الدرس المتكامل','Edit Integrated Lesson Content')}</h4>
    <label>${gT('عنوان الدرس','Lesson Title')}</label><input type="text" id="edFlTitle" value="${esc(p.title||'')}">
    <label>${gT('الأهداف التعليمية (سطر لكل هدف)','Objectives (one per line)')}</label><textarea id="edFlObj" rows="3">${esc((p.objectives||[]).join('\n'))}</textarea>
    <label>${gT('التهيئة','Warm-up')}</label><textarea id="edFlWarm" rows="2">${esc(p.warmUp||'')}</textarea>
    <label>${gT('المفردات (بصيغة: كلمة | أيقونة | معنى | جملة | ترجمة الجملة)','Vocabulary (word | icon | meaning | sentenceAr | sentenceEn)')}</label>
    <textarea id="edFlVocab" rows="6">${esc((d.vocabulary||[]).map(v=>`${v.word} | ${v.icon||'📘'} | ${v.meaningEn||''} | ${v.sentenceAr||''} | ${v.sentenceEn||''}`).join('\n'))}</textarea>
    <label>${gT('الحوار (بصيغة: اسم:نص|اسم:نص)','Dialogue (name:text|name:text)')}</label>
    <textarea id="edFlDial" rows="3">${esc((d.dialogue||[]).map(x=>`${x.speaker}:${x.text}`).join('|'))}</textarea>
    <label>${gT('الفقرة السردية','Paragraph')}</label><textarea id="edFlPara" rows="3">${esc(d.paragraph||'')}</textarea>
    <label>${gT('عنوان القاعدة وشرحها','Grammar Title & Explanation')}</label>
    <input type="text" id="edFlGramTitle" value="${esc(d.grammar?.title||'')}">
    <textarea id="edFlGramExp" rows="3" style="margin-top:6px">${esc(d.grammar?.explanation||'')}</textarea>
    <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
      <button type="button" class="btn-primary" onclick="saveFlEdit()">💾 ${gT('حفظ وتطبيق التعديلات','Save & Apply Changes')}</button>
      <button type="button" class="btn-ghost" onclick="toggleFlEdit()">${gT('إلغاء','Cancel')}</button>
    </div>`;
  ed.style.display='block';
  ed.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function saveFlEdit(){
  const d=fullLessonData;
  d.plan.title=document.getElementById('edFlTitle').value.trim()||d.plan.title;
  d.plan.objectives=document.getElementById('edFlObj').value.split('\n').map(x=>x.trim()).filter(Boolean);
  d.plan.warmUp=document.getElementById('edFlWarm').value.trim();
  const vLines=document.getElementById('edFlVocab').value.split('\n').map(x=>x.trim()).filter(Boolean);
  if(vLines.length){
    d.vocabulary=vLines.map(line=>{
      const parts=line.split('|').map(x=>x.trim());
      return { word:parts[0]||'', icon:parts[1]||'📘', meaningEn:parts[2]||'', sentenceAr:parts[3]||parts[0]||'', sentenceEn:parts[4]||'' };
    }).filter(v=>v.word);
  }
  const dial=document.getElementById('edFlDial').value.split('|').map(l=>{const k=l.indexOf(':');return k>0?{speaker:l.slice(0,k).trim(),text:l.slice(k+1).trim()}:null}).filter(Boolean);
  if(dial.length) d.dialogue=dial;
  d.paragraph=document.getElementById('edFlPara').value.trim()||d.paragraph;
  d.grammar.title=document.getElementById('edFlGramTitle').value.trim()||d.grammar.title;
  d.grammar.explanation=document.getElementById('edFlGramExp').value.trim()||d.grammar.explanation;
  flVocabIdx=0;
  toggleFlEdit();
  renderFullLesson();
  try{
    if(typeof saveTeacherEditRecord === 'function'){
      saveTeacherEditRecord(window._lastFlSnapshot || d, JSON.parse(JSON.stringify(d)));
      window._lastFlSnapshot = JSON.parse(JSON.stringify(d));
    }
  }catch(e){}
  playSound('success');
  showToast(gT('✅ تم حفظ التعديلات وتحديث الدرس وتدريب مداد العربية!','✅ Changes saved and added to Midad AI training memory!'));
}

function fullLessonToPlainText(){
  const d=fullLessonData, p=d.plan||{}, g=d.grammar||{}, sk=d.skillsPractice||{};
  const fmtQs=(title,arr)=>[title,...(arr||[]).map((q,i)=>`${i+1}) ${q.question}\n   ${(q.options||[]).map((o,j)=>`[${j===q.answerIndex?'✓':' '}] ${o}`).join(' | ')}\n   التعليل: ${q.explanation||''}`)];
  return [
    `=== ${p.title||'درس متكامل'} ===`,
    `العمر: ${p.ageGroup||''} | الهدف: ${p.learningGoal||''} | المستوى: ${p.level||''} | الزمن: ${p.duration||''}`,
    '',
    '1) خطة الدرس:',
    '- الأهداف:', ...(p.objectives||[]).map(x=>'  * '+x),
    `- التهيئة: ${p.warmUp||''}`,
    '- خطوات التنفيذ:', ...(p.presentationSteps||[]).map(x=>'  * '+x),
    `- التقويم: ${p.assessment||''}`,
    `- الواجب: ${p.homework||''}`,
    '',
    '2) المفردات:',
    ...(d.vocabulary||[]).map(v=>`- ${v.word} (${v.meaningEn}) ${v.icon||''}\n  الجملة: ${v.sentenceAr}\n  الترجمة: ${v.sentenceEn}`),
    '',
    '3) الحوار:',
    ...(d.dialogue||[]).map(l=>`${l.speaker}: ${l.text}`),
    '',
    '4) الفقرة:',
    d.paragraph||'',
    d.paragraphTranslation ? `(${d.paragraphTranslation})` : '',
    '',
    ...fmtQs('5) أسئلة المفردات (8):', d.vocabQuestions),
    '',
    ...fmtQs('6) أسئلة فهم المقروء (8):', d.readingQuestions),
    '',
    `7) القاعدة: ${g.title||''}`,
    g.explanation||'',
    ...(g.examples||[]).map(e=>`- ${e.ar} (${e.en})`),
    ...fmtQs('أسئلة القاعدة (5):', d.grammarQuestions),
    '',
    '8) تدريبات المهارات الأربع:',
    `- الاستماع: ${sk.listening?.audioText||''} | السؤال: ${sk.listening?.question||''}`,
    `- التحدث: ${sk.speaking?.prompt||''}`,
    `- القراءة: ${sk.reading?.prompt||''}`,
    `- الكتابة: ${sk.writing?.prompt||''}`
  ].join('\n');
}

function fullLessonToHtmlBody(){
  const d=fullLessonData, p=d.plan||{}, g=d.grammar||{}, sk=d.skillsPractice||{};
  const qList=(arr)=>`<ol>${(arr||[]).map(q=>`<li><b>${esc(q.question)}</b><br>${(q.options||[]).map((o,j)=>`${j===q.answerIndex?'✅':'○'} ${esc(o)}`).join(' &nbsp;|&nbsp; ')}<br><small>${esc(q.explanation||'')}</small></li>`).join('')}</ol>`;
  return `
    <h1>${esc(p.title||'درس رُبى العربية المتكامل')}</h1>
    <p><b>الفئة العمرية:</b> ${esc(p.ageGroup||'')} | <b>الهدف:</b> ${esc(p.learningGoal||'')} | <b>المستوى:</b> ${esc(p.level||'')} | <b>الزمن:</b> ${esc(p.duration||'')}</p>
    <h2>1. خطة الدرس</h2>
    <ul>${(p.objectives||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
    <p><b>التهيئة:</b> ${esc(p.warmUp||'')}</p>
    <ol>${(p.presentationSteps||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
    <p><b>التقويم:</b> ${esc(p.assessment||'')} | <b>الواجب:</b> ${esc(p.homework||'')}</p>
    <h2>2. مفردات الدرس</h2>
    <table><tr><th>الأيقونة</th><th>الكلمة</th><th>المعنى</th><th>الجملة والترجمة</th></tr>
    ${(d.vocabulary||[]).map(v=>`<tr><td>${esc(v.icon||'')}</td><td><b>${esc(v.word)}</b></td><td>${esc(v.meaningEn||'')}</td><td>${esc(v.sentenceAr||'')}<br><small>${esc(v.sentenceEn||'')}</small></td></tr>`).join('')}
    </table>
    <h2>3. النص بشكلين (الحوار والفقرة)</h2>
    <div class="card">${(d.dialogue||[]).map(l=>`<p><b>${esc(l.speaker)}:</b> ${esc(l.text)}</p>`).join('')}</div>
    <div class="card"><p>${esc(d.paragraph||'')}</p><p><small>${esc(d.paragraphTranslation||'')}</small></p></div>
    <h2>4. أسئلة المفردات (8)</h2>${qList(d.vocabQuestions)}
    <h2>5. أسئلة فهم النص المقروء (8)</h2>${qList(d.readingQuestions)}
    <h2>6. القاعدة: ${esc(g.title||'')}</h2>
    <p>${esc(g.explanation||'')}</p>
    <ul>${(g.examples||[]).map(e=>`<li><b>${esc(e.ar)}</b> — ${esc(e.en||'')}</li>`).join('')}</ul>
    <h3>أسئلة القاعدة (5)</h3>${qList(d.grammarQuestions)}
    <h2>7. تدريبات المهارات الأربع</h2>
    <ul>
      <li><b>الاستماع:</b> ${esc(sk.listening?.audioText||'')} — <i>${esc(sk.listening?.question||'')}</i></li>
      <li><b>التحدث:</b> ${esc(sk.speaking?.prompt||'')}</li>
      <li><b>القراءة:</b> ${esc(sk.reading?.prompt||'')}</li>
      <li><b>الكتابة:</b> ${esc(sk.writing?.prompt||'')}</li>
    </ul>`;
}

function copyFullLesson(btn){ copyTextValue(fullLessonToPlainText(), btn); }
function downloadFullLesson(fmt){
  const safe=(fullLessonData.plan?.title||'roba-full-lesson').replace(/[\\/:*?"<>|]/g,'-');
  if(fmt==='txt'){
    downloadFile(safe+'.txt', fullLessonToPlainText(), 'text/plain;charset=utf-8');
  } else if(fmt==='doc'){
    downloadFile(safe+'.doc', buildWordHtmlDoc(fullLessonData.plan?.title||'Roba Full Lesson', fullLessonToHtmlBody()), 'application/msword;charset=utf-8');
  } else {
    downloadFile(safe+'.html', buildWordHtmlDoc(fullLessonData.plan?.title||'Roba Full Lesson', fullLessonToHtmlBody()), 'text/html;charset=utf-8');
  }
}

/* ---------- TRUE MULTI-PAGE NAVIGATION & CROSS-PAGE STATE ---------- */
const PAGE_URLS = {
  home: 'index.html',
  studio: 'studio.html',
  practice: 'practice.html',
  games: 'games.html',
  pricing: 'pricing.html',
  admin: 'admin.html'
};
const SECTION_TO_VIEW = {
  homeTop:'home', homeLaunchers:'home', programsSection:'home', whyFusha:'home', faq:'home', book:'home',
  aiFeatures:'studio', lab:'studio', fullLessonSection:'studio', vocabSection:'studio', sentencesSection:'studio', dialogueSection:'studio', skillsSection:'studio', exerciseSection:'studio', readingSection:'studio',
  placement:'practice', skills:'practice', situations:'practice', dashboard:'practice', remedialHub:'practice',
  games:'games',
  pricingSection:'pricing',
  adminSection:'admin'
};
const SHARED_LESSON_KEY = 'roba_shared_lesson_v1';
const SHARED_FL_KEY = 'roba_full_lesson_v1';

function saveSharedLessonState(){
  try{ localStorage.setItem(SHARED_LESSON_KEY, JSON.stringify(activeData)); }catch(e){}
}

function hydrateSharedLessonState(){
  try{
    const raw = localStorage.getItem(SHARED_LESSON_KEY);
    if(raw){
      const parsed = JSON.parse(raw);
      if(parsed && Array.isArray(parsed.vocab) && parsed.vocab.length){
        Object.assign(activeData, parsed);
      }
    }
    const rawFl = localStorage.getItem(SHARED_FL_KEY);
    if(rawFl && typeof fullLessonData !== 'undefined'){
      const pfl = JSON.parse(rawFl);
      if(pfl && pfl.plan) fullLessonData = normalizeFullLesson(pfl);
    }
  }catch(e){}
  try{
    const iv = document.getElementById('inputVocab');
    if(iv && activeData.vocab && activeData.vocab.length){
      iv.value = activeData.vocab.map(w => (activeData.translations && activeData.translations[w]) ? `${w}=${activeData.translations[w]}` : w).join('، ');
      const isEl = document.getElementById('inputSentences'); if(isEl) isEl.value = (activeData.sentences||[]).join('\n');
      const ipEl = document.getElementById('inputParagraph'); if(ipEl) ipEl.value = activeData.paragraph || '';
      const idEl = document.getElementById('inputDialogue'); if(idEl) idEl.value = (activeData.dialogue||[]).map(d=>d.speaker+':'+d.text).join('|');
    }
  }catch(e){}
}

function currentPageId(){
  return (document.body && document.body.dataset && document.body.dataset.page) || 'home';
}

function switchView(viewId, scrollId){
  const valid = ['home','studio','practice','games','pricing','admin'];
  const v = valid.includes(viewId) ? viewId : 'home';
  const cur = currentPageId();
  if(cur !== v){
    const targetUrl = PAGE_URLS[v] + (scrollId ? ('#' + scrollId) : '');
    window.location.href = targetUrl;
    return;
  }
  document.querySelectorAll('[data-view-btn]').forEach(btn => {
    btn.classList.toggle('nav-on', btn.dataset.viewBtn === v);
  });
  const el = scrollId ? document.getElementById(scrollId) : null;
  if(el) el.scrollIntoView({ behavior:'smooth', block:'start' });
  else window.scrollTo({ top:0, behavior:'smooth' });
}

function generateForProgram(pid){
  const presets = {
    school: { title:'الْمَدْرَسَةُ وَالْمَوَادُّ الدِّرَاسِيَّةُ', level:'A2' },
    adults: { title:'فِي المَقْهَى وَالحِوَارُ اليَوْمِيُّ', level:'A2' },
    special: { title:'مُقَابَلَةُ العَمَلِ وَالمُرَاسَلَاتُ الرَّسْمِيَّةُ', level:'B2' },
    quran: { title:'آدَابُ التِّلَاوَةِ وَتَدَبُّرُ القُرْآنِ', level:'B1' },
    islamic: { title:'الأَمَانَةُ وَحُسْنُ الخُلُقِ فِي السِّيرَةِ', level:'B1' }
  };
  const pr = presets[pid] || presets.school;
  if(currentPageId() !== 'studio'){
    try{ sessionStorage.setItem('roba_pending_gen', JSON.stringify({ title:pr.title, level:pr.level, program: pid==='islamic'?'quran':pid })); }catch(e){}
    window.location.href = PAGE_URLS.studio + '#lab';
    return;
  }
  const autoTab = document.querySelector('.level-tab[onclick*="auto"]');
  if(autoTab) switchInputMode('auto', autoTab);
  const tEl = document.getElementById('autoLessonTitle');
  const lEl = document.getElementById('autoLessonLevel');
  const pEl = document.getElementById('autoLessonProgram');
  if(tEl) tEl.value = pr.title;
  if(lEl) lEl.value = pr.level;
  if(pEl) pEl.value = pid === 'islamic' ? 'quran' : pid;
  document.getElementById('lab')?.scrollIntoView({ behavior:'smooth' });
  aiLesson();
}

function openSkillFromLab(skillKey){
  if(currentPageId() !== 'practice'){
    try{ sessionStorage.setItem('roba_pending_skill', skillKey); }catch(e){}
    window.location.href = PAGE_URLS.practice + '#skills';
    return;
  }
  if(typeof skSk !== 'undefined'){ skSk = skillKey; skI = 0; renderSkills(); }
  document.getElementById('skills')?.scrollIntoView({ behavior:'smooth' });
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if(!a) return;
  const href = a.getAttribute('href') || '';
  if(href === '#' || href.length < 2) return;
  const id = href.slice(1);
  if(id.startsWith('view-')){
    e.preventDefault();
    switchView(id.slice(5));
  } else if(SECTION_TO_VIEW[id] && SECTION_TO_VIEW[id] !== currentPageId()){
    e.preventDefault();
    switchView(SECTION_TO_VIEW[id], id);
  }
});

/* ---------- GENERATOR -> GAMES SYNC ENGINE ---------- */
function createGameLinkBar(onKids, onAdults, labelAr, labelEn){
  const bar = mk('div', null, 'game-link-bar');
  const txt = mk('span', null, 'glb-txt');
  txt.textContent = '🎮 ' + gT(labelAr || 'اربط هذا المحتوى بالألعاب:', labelEn || 'Link this content to games:');
  const btns = mk('div', null, 'glb-btns');
  const bk = mk('button', '🧒 ' + gT('ألعاب الصغار','Kids Games'), 'btn-kids');
  bk.type = 'button'; bk.onclick = () => { playSound('click'); onKids(); };
  const ba = mk('button', '🎓 ' + gT('ألعاب الكبار','Adults Games'), 'btn-adults');
  ba.type = 'button'; ba.onclick = () => { playSound('click'); onAdults(); };
  btns.append(bk, ba);
  bar.append(txt, btns);
  return bar;
}

function applyDatasetToGames(ds, ageMode){
  if(ds){
    activeData.title = ds.title || activeData.title;
    if(Array.isArray(ds.vocab) && ds.vocab.length) activeData.vocab = ds.vocab.slice();
    if(ds.translations) activeData.translations = Object.assign({}, ds.translations);
    if(ds.icons) activeData.icons = Object.assign({}, ds.icons);
    if(Array.isArray(ds.sentences) && ds.sentences.length) activeData.sentences = ds.sentences.slice();
    if(Array.isArray(ds.sentenceTranslations)) activeData.sentenceTranslations = ds.sentenceTranslations.slice();
    if(ds.paragraph) activeData.paragraph = ds.paragraph;
    if(Array.isArray(ds.dialogue) && ds.dialogue.length) activeData.dialogue = ds.dialogue.slice();
  }
  saveSharedLessonState();
  const mode = ageMode === 'kids' ? 'kids' : 'adults';
  try{ localStorage.setItem('roba_age_mode', mode); }catch(e){}

  if(currentPageId() !== 'games'){
    window.location.href = PAGE_URLS.games;
    return;
  }
  setGameAgeMode(mode);
  showToast(mode === 'kids'
    ? gT('🧒 تم ربط المحتوى بصالة ألعاب الصغار!','🧒 Content loaded into Kids Games Mode!')
    : gT('🎓 تم ربط المحتوى بصالة ألعاب الكبار!','🎓 Content loaded into Adults Games Mode!'));
}

function syncLabToGames(ageMode){
  const modeEl = document.getElementById('activeInputMode');
  if(modeEl && modeEl.value === 'manual'){
    QUIET = true; applyAndSyncDynamicContent(); QUIET = false;
  }
  applyDatasetToGames(null, ageMode);
}

function syncFullLessonToGames(ageMode){
  const d = typeof fullLessonData !== 'undefined' ? fullLessonData : null;
  if(!d){ syncLabToGames(ageMode); return; }
  const vocab = [], translations = {}, icons = {}, sentences = [], sentenceTranslations = [];
  (d.vocabulary || []).forEach(v => {
    const w = String(v.word || '').trim();
    if(!w) return;
    vocab.push(w);
    if(v.meaningEn) translations[w] = v.meaningEn;
    if(v.icon) icons[w] = v.icon;
    if(v.sentenceAr) sentences.push(v.sentenceAr);
    if(v.sentenceEn) sentenceTranslations.push(v.sentenceEn);
  });
  applyDatasetToGames({
    title: (d.plan && d.plan.title) || gT('الدرس المتكامل','Integrated Lesson'),
    vocab, translations, icons, sentences, sentenceTranslations,
    paragraph: d.paragraph || '',
    dialogue: d.dialogue || []
  }, ageMode);
}

const PROGRAM_GAME_PACKS = {
  school: {
    title:'الْمَدْرَسَةُ وَالْمَوَادُّ الدِّرَاسِيَّةُ',
    vocab:['كِتَابٌ','مَدْرَسَةٌ','مُعَلِّمٌ','قَلَمٌ','صَفٌّ'],
    translations:{'كِتَابٌ':'Book','مَدْرَسَةٌ':'School','مُعَلِّمٌ':'Teacher','قَلَمٌ':'Pen','صَفٌّ':'Classroom'},
    icons:{'كِتَابٌ':'📖','مَدْرَسَةٌ':'🏫','مُعَلِّمٌ':'👨‍🏫','قَلَمٌ':'✏️','صَفٌّ':'🪑'},
    sentences:['يَذْهَبُ الطَّالِبُ إِلَى الْمَدْرَسَةِ صَبَاحًا.','يَفْتَحُ الطِّفْلُ كِتَابَ الْعَرَبِيَّةِ.','يَشْرَحُ الْمُعَلِّمُ الدَّرْسَ فِي الصَّفِّ.'],
    paragraph:'يَذْهَبُ الطَّالِبُ إِلَى الْمَدْرَسَةِ كُلَّ صَبَاحٍ، وَيَحْمِلُ كِتَابًا وَقَلَمًا. يَدْخُلُ الصَّفَّ بِنَشَاطٍ لِيَسْتَمِعَ إِلَى الْمُعَلِّمِ.'
  },
  adults: {
    title:'فِي المَقْهَى وَالحِوَارُ اليَوْمِيُّ',
    vocab:['قَهْوَةٌ','حِوَارٌ','صَدِيقٌ','طَاوِلَةٌ','فِنْجَانٌ'],
    translations:{'قَهْوَةٌ':'Coffee','حِوَارٌ':'Dialogue','صَدِيقٌ':'Friend','طَاوِلَةٌ':'Table','فِنْجَانٌ':'Cup'},
    icons:{'قَهْوَةٌ':'☕','حِوَارٌ':'💬','صَدِيقٌ':'🤝','طَاوِلَةٌ':'🪵','فِنْجَانٌ':'🍵'},
    sentences:['التَقَيْتُ بِصَدِيقٍ فِي المَقْهَى.','طَلَبْنَا فِنْجَانَ قَهْوَةٍ عَرَبِيَّةٍ.','دَارَ بَيْنَنَا حِوَارٌ مُمْتِعٌ حَوْلَ طَاوِلَةٍ هَادِئَةٍ.'],
    paragraph:'التَقَى الصَّدِيقَانِ مَسَاءً فِي المَقْهَى وَجَلَسَا حَوْلَ طَاوِلَةٍ قُرْبَ النَّافِذَةِ، ثُمَّ تَنَاوَلَا فِنْجَانَ قَهْوَةٍ فِي حِوَارٍ وَدِّيٍّ.'
  },
  special: {
    title:'مُقَابَلَةُ العَمَلِ وَالمُرَاسَلَاتُ',
    vocab:['شَرِكَةٌ','مُقَابَلَةٌ','خِبْرَةٌ','تَقْرِيرٌ','اجْتِمَاعٌ'],
    translations:{'شَرِكَةٌ':'Company','مُقَابَلَةٌ':'Interview','خِبْرَةٌ':'Experience','تَقْرِيرٌ':'Report','اجْتِمَاعٌ':'Meeting'},
    icons:{'شَرِكَةٌ':'🏢','مُقَابَلَةٌ':'💼','خِبْرَةٌ':'⭐','تَقْرِيرٌ':'📊','اجْتِمَاعٌ':'🤝'},
    sentences:['تَقَدَّمَ المُرَشَّحُ لِمُقَابَلَةِ عَمَلٍ فِي الشَّرِكَةِ.','قَدَّمَ خِبْرَتَهُ وَنَاقَشَ التَّقْرِيرَ فِي الِاجْتِمَاعِ.'],
    paragraph:'اسْتَعَدَّ المُرَشَّحُ جَيِّدًا لِمُقَابَلَةِ العَمَلِ فِي الشَّرِكَةِ، وَعَرَضَ خِبْرَتَهُ فِي كِتَابَةِ التَّقْرِيرِ وَإِدَارَةِ الِاجْتِمَاعِ.'
  },
  quran: {
    title:'آدَابُ التِّلَاوَةِ وَتَدَبُّرُ القُرْآنِ',
    vocab:['قُرْآنٌ','تِلَاوَةٌ','تَجْوِيدٌ','آيَةٌ','تَدَبُّرٌ'],
    translations:{'قُرْآنٌ':'Quran','تِلَاوَةٌ':'Recitation','تَجْوِيدٌ':'Tajweed','آيَةٌ':'Verse','تَدَبُّرٌ':'Reflection'},
    icons:{'قُرْآنٌ':'📖','تِلَاوَةٌ':'🎙️','تَجْوِيدٌ':'✨','آيَةٌ':'🌙','تَدَبُّرٌ':'🤍'},
    sentences:['يُحْسِنُ الْمُسْلِمُ تِلَاوَةَ الْقُرْآنِ بِالتَّجْوِيدِ.','يَتَدَبَّرُ القَارِئُ مَعَانِيَ كُلِّ آيَةٍ.'],
    paragraph:'تِلَاوَةُ القُرْآنِ الكَرِيمِ بِتَجْوِيدٍ صَحِيحٍ وَتَدَبُّرِ كُلِّ آيَةٍ تُنِيرُ القَلْبَ وَتُقَرِّبُ العَبْدَ مِنْ رَبِّهِ.'
  },
  islamic: {
    title:'الأَمَانَةُ وَحُسْنُ الخُلُقِ فِي السِّيرَةِ',
    vocab:['أَمَانَةٌ','صِدْقٌ','رَحْمَةٌ','سِيرَةٌ','خُلُقٌ'],
    translations:{'أَمَانَةٌ':'Trustworthiness','صِدْقٌ':'Honesty','رَحْمَةٌ':'Mercy','سِيرَةٌ':'Biography','خُلُقٌ':'Character'},
    icons:{'أَمَانَةٌ':'🛡️','صِدْقٌ':'💎','رَحْمَةٌ':'🕊️','سِيرَةٌ':'📜','خُلُقٌ':'🌟'},
    sentences:['عُرِفَ النَّبِيُّ ﷺ بِالصِّدْقِ وَالأَمَانَةِ.','تَدْعُونَا السِّيرَةُ إِلَى الرَّحْمَةِ وَحُسْنِ الخُلُقِ.'],
    paragraph:'نَتَعَلَّمُ مِنَ السِّيرَةِ النَّبَوِيَّةِ أَسْمَى القِيَمِ: الصِّدْقَ وَالأَمَانَةَ وَالرَّحْمَةَ وَحُسْنَ الخُلُقِ مَعَ جَمِيعِ النَّاسِ.'
  }
};

function syncProgramToGames(pid, ageMode){
  applyDatasetToGames(PROGRAM_GAME_PACKS[pid] || PROGRAM_GAME_PACKS.school, ageMode);
}

function syncSkillTaskToGames(it, ageMode){
  if(!it) return syncLabToGames(ageMode);
  const vocab = [], translations = {};
  (it.glossary || []).forEach(g => {
    if(g && g.ar){ vocab.push(g.ar); if(g.en) translations[g.ar] = g.en; }
  });
  const sents = String(it.t || '').split(/[.!؟\n]/).map(s => s.trim()).filter(s => s.length > 6);
  applyDatasetToGames({
    title: gT('تدريب المهارات اللغوية','Language Skills Task'),
    vocab: vocab.length ? vocab : activeData.vocab,
    translations: Object.keys(translations).length ? translations : activeData.translations,
    sentences: sents.length ? sents : activeData.sentences,
    paragraph: it.t || activeData.paragraph
  }, ageMode);
}

function syncTextKitToGames(title, kitText, ageMode){
  const arabicLines = String(kitText || '').split(/\r?\n/).map(x => x.trim()).filter(x => /[\u0621-\u064A]/.test(x));
  const tokens = [...new Set(arabicLines.join(' ').replace(/[^\u0621-\u0652\s]/g,' ').split(/\s+/).filter(w => gstrip(w).length >= 3 && gstrip(w).length <= 9))].slice(0, 8);
  const sents = arabicLines.filter(l => l.split(/\s+/).length >= 3 && l.length < 110).slice(0, 5);
  applyDatasetToGames({
    title: title || gT('حزمة الدرس المحضّرة','Prepared Lesson Kit'),
    vocab: tokens.length >= 3 ? tokens : activeData.vocab,
    sentences: sents.length ? sents : activeData.sentences,
    paragraph: sents.join('. ') || activeData.paragraph
  }, ageMode);
}

function syncExercisesToGames(topic, items, ageMode){
  const vocab = [], sentences = [], translations = {};
  (items || []).forEach(it => {
    const ans = String(it.a || it.ans || '').trim();
    const q = String(it.q || it.prompt || '').trim();
    if(ans && /[\u0621-\u064A]/.test(ans) && ans.split(/\s+/).length <= 2) vocab.push(ans);
    if(q && ans && q.includes('_____')) sentences.push(q.replace('_____', ans));
  });
  applyDatasetToGames({
    title: topic || gT('تمارين ذكية','Smart Exercises'),
    vocab: vocab.length >= 3 ? [...new Set(vocab)] : activeData.vocab,
    sentences: sentences.length ? sentences : activeData.sentences,
    translations
  }, ageMode);
}

/* ---------- DAILY QUOTA, POLITE PROMPT & SUBSCRIPTION CHECKOUT ---------- */
let DAILY_FREE_LIMIT_UI = 3;
const QUOTA_STORAGE_KEY = 'roba_quota_v1';
const LIC_STORAGE_KEY = 'roba_license_v1';
let currentBillingInterval = 'monthly';
let checkoutChannels = { stripe:false, whatsapp:'201140614340', instapay:'+20 11 40614340', paymentLinkLearner:'', paymentLinkTeacher:'' };
let currentCheckoutPlan = 'learner';
let currentPayTab = 'card';

function todayKeyLocal(){ return new Date().toISOString().slice(0, 10); }

function getActiveLicense(){
  try{
    const raw = JSON.parse(localStorage.getItem(LIC_STORAGE_KEY) || 'null');
    if(raw && raw.token && raw.exp && Date.now() < Number(raw.exp)) return raw;
    if(raw && raw.exp && Date.now() >= Number(raw.exp)) localStorage.removeItem(LIC_STORAGE_KEY);
  }catch(e){}
  return null;
}
function setActiveLicense(licObj){
  try{ localStorage.setItem(LIC_STORAGE_KEY, JSON.stringify(licObj)); }catch(e){}
  updateQuotaUI();
  renderPricingView();
}

function getQuotaState(){
  const lic = getActiveLicense();
  if(lic) return { isPro:true, plan:lic.plan || 'learner', used:0, limit:DAILY_FREE_LIMIT_UI, remaining:9999, exp:lic.exp };
  const d = todayKeyLocal();
  let st = { date:d, used:0 };
  try{
    const parsed = JSON.parse(localStorage.getItem(QUOTA_STORAGE_KEY) || '{}');
    if(parsed.date === d) st = { date:d, used: Math.max(0, Number(parsed.used)||0) };
  }catch(e){}
  return { isPro:false, plan:'free', used:st.used, limit:DAILY_FREE_LIMIT_UI, remaining:Math.max(0, DAILY_FREE_LIMIT_UI - st.used) };
}
function saveQuotaUsed(used){
  try{ localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify({ date: todayKeyLocal(), used: Math.max(0, Number(used)||0) })); }catch(e){}
  updateQuotaUI();
}
function incrementLocalQuota(){
  const q = getQuotaState();
  if(!q.isPro) saveQuotaUsed(q.used + 1);
}
function markQuotaExhausted(){
  const q = getQuotaState();
  if(!q.isPro) saveQuotaUsed(q.limit);
}
function syncServerQuota(q){
  if(!q) return;
  if(q.limit) DAILY_FREE_LIMIT_UI = Number(q.limit) || DAILY_FREE_LIMIT_UI;
  if(q.isPro){ updateQuotaUI(); return; }
  saveQuotaUsed(q.used);
}
function canUseFreeGeneration(){
  const q = getQuotaState();
  return q.isPro || q.used < q.limit;
}

function updateQuotaUI(){
  const q = getQuotaState();
  const hBtn = document.getElementById('headerQuotaBtn');
  const hTxt = document.getElementById('headerQuotaText');
  if(hBtn && hTxt){
    hBtn.classList.toggle('pro', q.isPro);
    hBtn.classList.toggle('low', !q.isPro && q.remaining === 0);
    hTxt.textContent = q.isPro
      ? (q.plan === 'teacher' ? gT('معلم برو 💎','Teacher Pro 💎') : gT('عضوية بلس 💎','Plus Member 💎'))
      : gT(`${q.remaining}/${q.limit} مجاني`,`${q.remaining}/${q.limit} Free`);
  }
  const badge = document.getElementById('quotaStatusBadge');
  const headline = document.getElementById('quotaStatusHeadline');
  const fill = document.getElementById('quotaBarFill');
  const note = document.getElementById('quotaStatusNote');
  if(badge){
    badge.textContent = q.isPro
      ? (q.plan === 'teacher' ? gT('✨ اشتراك المعلم برو مفعّل','✨ Teacher Pro Subscription Active') : gT('✨ اشتراك المتعلّم بلس مفعّل','✨ Learner Plus Subscription Active'))
      : gT('الباقة المجانية اليومية','Daily Free Allowance');
  }
  if(headline){
    headline.textContent = q.isPro
      ? gT('لديك وصول غير محدود لجميع مولدات مداد العربية 💎','Unlimited access to all Midad AI generators 💎')
      : (q.remaining > 0
          ? gT(`متبقي لديك ${q.remaining} من أصل ${q.limit} توليدات ذكية اليوم`,`${q.remaining} of ${q.limit} free AI generations left today`)
          : gT(`انتهت التوليدات المجانية (${q.limit}/${q.limit}) لهذا اليوم 🌟`,`Today's ${q.limit} free AI generations are complete 🌟`));
  }
  if(fill){
    fill.style.width = q.isPro ? '100%' : Math.round((q.remaining / Math.max(1, q.limit)) * 100) + '%';
  }
  if(note){
    note.textContent = q.isPro && q.exp
      ? gT('صالح حتى: ','Valid until: ') + new Date(q.exp).toLocaleDateString(currentLang==='en'?'en':'ar')
      : gT('يتجدد الرصيد المجاني تلقائيًا كل 24 ساعة — ويمكنك الاستمتاع بالألعاب والتمارين مجانًا طوال الوقت.','Resets automatically every 24 hours — and games & manual tools stay free anytime.');
  }
}

function openUpgradeModal(){
  const q = getQuotaState();
  const hl = document.getElementById('upgHeadline');
  if(hl) hl.textContent = gT(`استمتعت اليوم بـ ${q.limit} توليدات ذكية مجانية عبر مداد العربية!`, `You've used today's ${q.limit} free Midad AI generations!`);
  const m = document.getElementById('upgradeModal');
  if(m) m.classList.add('open');
}
function closeUpgradeModal(){
  const m = document.getElementById('upgradeModal');
  if(m) m.classList.remove('open');
}
function openQuotaOrPricing(){
  const q = getQuotaState();
  if(!q.isPro && q.remaining === 0) openUpgradeModal();
  else switchView('pricing');
}

function setBillingInterval(iv){
  currentBillingInterval = iv === 'yearly' ? 'yearly' : 'monthly';
  document.getElementById('billMonthlyBtn')?.classList.toggle('on', currentBillingInterval === 'monthly');
  document.getElementById('billYearlyBtn')?.classList.toggle('on', currentBillingInterval === 'yearly');
  renderPricingView();
}

function renderPricingView(){
  const grid = document.getElementById('pricingGrid');
  if(!grid) return;
  const q = getQuotaState();
  const isYr = currentBillingInterval === 'yearly';
  const cards = [
    {
      id:'free', featured:false, ribbon:'',
      title: gT('الباقة المجانية','Free Daily Plan'),
      sub: gT('مثالية للتجربة والتدريب اليومي الخفيف','Great for daily light learning & games'),
      price: '$0', unit: gT('/ للأبد','/ forever'),
      features: [
        gT(`${DAILY_FREE_LIMIT_UI} توليدات ذكية مجانية يوميًا (دروس وتمارين)`,`${DAILY_FREE_LIMIT_UI} free AI generations every day`),
        gT('دخول مجاني لكل الألعاب التعليمية الـ 10 (صغار وكبار)','Free access to all 10 games (Kids & Adults)'),
        gT('اختبار المستوى والمواقف اليومية وتحليل النطق','Placement test, dialogues & speech practice'),
        gT('حصة تجريبية مجانية 30 دقيقة مع معلم مباشر','Free 30-min live trial lesson with a tutor')
      ],
      btnText: gT('باقتك الحالية — تدرّب مجانًا','Active Free Plan — Play Now'),
      action: () => switchView('games')
    },
    {
      id:'learner', featured:true, ribbon: gT('الأكثر اختيارًا 🌟','Most Popular 🌟'),
      title: gT('باقة المتعلّم بلس','Learner Plus'),
      sub: gT('للطلاب وأولياء الأمور لتعلم الفصحى بلا حدود','For learners & parents unlocking unlimited AI'),
      price: isYr ? '$79' : '$9', unit: isYr ? gT('/ سنويًا','/ year') : gT('/ شهريًا','/ month'),
      features: [
        gT('توليد غير محدود للدروس والبطاقات عبر مداد العربية','Unlimited Midad AI lessons & flashcards'),
        gT('توليد غير محدود لتمارين المهارات الأربع والكتابة','Unlimited 4-skills tasks & writing reviews'),
        gT('ربط كل المولدات بصالة ألعاب الصغار والكبار بلا حدود','Unlimited Kids & Adults game generation'),
        gT('تصدير غير محدود لملفات Word وHTML وTXT','Unlimited Word, HTML & TXT downloads')
      ],
      btnText: (q.isPro && q.plan==='learner') ? gT('✅ مفعّلة حاليًا','✅ Currently Active') : gT('اشترك في المتعلّم بلس','Subscribe to Learner Plus'),
      action: () => openCheckoutModal('learner')
    },
    {
      id:'teacher', featured:false, ribbon: gT('للمعلمين والأكاديميات','For Tutors & Schools'),
      title: gT('باقة المعلّم برو','Teacher & Academy Pro'),
      sub: gT('لتحضير حصص متكاملة وأنشطة يومية لطلابك في ثوانٍ','Prep complete classes & games in seconds'),
      price: isYr ? '$169' : '$19', unit: isYr ? gT('/ سنويًا','/ year') : gT('/ شهريًا','/ month'),
      features: [
        gT('كل مزايا باقة المتعلّم بلس بلا قيود','All Learner Plus benefits with zero limits'),
        gT('توليد غير محدود لمصمّم الدرس المتكامل (21 سؤالًا + خطة)','Unlimited 21-question Integrated Lesson Studio'),
        gT('تحويل فوري لحزم المعلم إلى تحديات صغار وكبار','Instant Teacher Kit conversion to age games'),
        gT('أولوية في سرعة التوليد وتعديلات الدروس','Priority AI generation speed & edits')
      ],
      btnText: (q.isPro && q.plan==='teacher') ? gT('✅ مفعّلة حاليًا','✅ Currently Active') : gT('اشترك في المعلّم برو','Subscribe to Teacher Pro'),
      action: () => openCheckoutModal('teacher')
    }
  ];

  grid.replaceChildren();
  cards.forEach(c => {
    const el = mk('div', null, 'price-card' + (c.featured ? ' featured' : ''));
    if(c.ribbon) el.append(mk('span', c.ribbon, 'price-ribbon'));
    const top = mk('div');
    const h = mk('h3', c.title); h.style.cssText = 'color:var(--ink);font-size:22px;margin-bottom:4px';
    const sub = mk('p', c.sub); sub.style.cssText = 'font-size:13.5px;color:#5b5346;margin-bottom:14px';
    const pr = mk('div', null, 'price-amount');
    pr.innerHTML = `${esc(c.price)} <small>${esc(c.unit)}</small>`;
    const ul = mk('ul', null, 'price-list');
    ul.style.marginTop = '16px';
    c.features.forEach(f => ul.append(mk('li', f)));
    top.append(h, sub, pr, ul);
    const btn = mk('button', c.btnText, c.featured ? 'btn-primary' : 'btn-ai');
    btn.type = 'button';
    btn.style.cssText = 'width:100%;justify-content:center;padding:13px 18px';
    btn.onclick = () => { playSound('click'); c.action(); };
    el.append(top, btn);
    grid.append(el);
  });
}

function openCheckoutModal(planId, focusCode){
  currentCheckoutPlan = planId === 'teacher' ? 'teacher' : 'learner';
  currentPayTab = focusCode ? 'code' : 'card';
  renderCheckoutModalBody();
  document.getElementById('checkoutModal')?.classList.add('open');
}
function closeCheckoutModal(){
  document.getElementById('checkoutModal')?.classList.remove('open');
}

function renderCheckoutModalBody(){
  const body = document.getElementById('checkoutModalBody');
  if(!body) return;
  const isTeacher = currentCheckoutPlan === 'teacher';
  const isYr = currentBillingInterval === 'yearly';
  const planName = isTeacher ? gT('باقة المعلّم برو','Teacher Pro') : gT('باقة المتعلّم بلس','Learner Plus');
  const price = isTeacher ? (isYr ? 169 : 19) : (isYr ? 79 : 9);
  const periodLbl = isYr ? gT('سنويًا','/ year') : gT('شهريًا','/ month');

  body.innerHTML = `
    <div style="background:var(--parchment-soft);border:1.5px solid var(--gold);border-radius:12px;padding:14px 16px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <div>
        <b style="color:var(--ink);font-size:16px">${esc(planName)}</b>
        <div style="font-size:12.5px;color:#5b5346">${gT('إلغاء في أي وقت · تفعيل فوري للحساب غير المحدود','Cancel anytime · Instant unlimited AI unlock')}</div>
      </div>
      <div style="font-family:'Fraunces',serif;font-size:26px;font-weight:700;color:var(--ink)">$${price} <small style="font-size:12px">${esc(periodLbl)}</small></div>
    </div>

    <div class="pay-tabs">
      <button type="button" class="pay-tab ${currentPayTab==='card'?'on':''}" onclick="currentPayTab='card';renderCheckoutModalBody()">💳 ${gT('بطاقة بنكية (Stripe)','Card (Stripe)')}</button>
      <button type="button" class="pay-tab ${currentPayTab==='local'?'on':''}" onclick="currentPayTab='local';renderCheckoutModalBody()">📱 ${gT('InstaPay / واتساب','InstaPay / WhatsApp')}</button>
      <button type="button" class="pay-tab ${currentPayTab==='code'?'on':''}" onclick="currentPayTab='code';renderCheckoutModalBody()">🔑 ${gT('لديّ كود تفعيل','Activation Code')}</button>
    </div>

    <div id="payPane"></div>
  `;

  const pane = document.getElementById('payPane');
  if(currentPayTab === 'card'){
    pane.innerHTML = `
      <label style="display:block;font-size:13px;font-weight:700;margin-bottom:6px">${gT('البريد الإلكتروني لاستلام الفاتورة والتفعيل:','Email address for receipt & license:')}</label>
      <input type="email" id="chkEmail" placeholder="name@example.com" style="margin-bottom:14px">
      <button type="button" class="btn-primary" id="chkStripeBtn" style="width:100%;justify-content:center" onclick="startOnlineCheckout()">🔒 ${gT('المتابعة للدفع الآمن','Continue to Secure Checkout')}</button>
      <p id="chkMsg" style="font-size:12.5px;color:#5b5346;margin-top:10px;text-align:center"></p>
    `;
  } else if(currentPayTab === 'local'){
    const waText = encodeURIComponent(gT(`مرحبًا رُبى العربية، أرغب في الاشتراك في ${planName} (${periodLbl} — $${price}) وإرسال إيصال التحويل للحصول على كود التفعيل.`, `Hello Roba Academy, I'd like to subscribe to ${planName} ($${price} ${periodLbl}) and receive my activation code.`));
    const waUrl = `https://wa.me/${checkoutChannels.whatsapp || ROBA_CONFIG.whatsapp}?text=${waText}`;
    pane.innerHTML = `
      <div style="background:#FCFAF4;border:1px solid var(--line);border-radius:10px;padding:14px;margin-bottom:14px;font-size:13.5px;line-height:1.8">
        <div><b>1. ${gT('حوّل قيمة الاشتراك عبر InstaPay أو فودافون كاش إلى:','Transfer via InstaPay / Vodafone Cash to:')}</b> <span dir="ltr" style="color:var(--ink);font-weight:700">${esc(checkoutChannels.instapay || ROBA_CONFIG.whatsappLabel)}</span></div>
        <div><b>2. ${gT('أرسل صورة الإيصال عبر واتساب لتستلم كود التفعيل الفوري:','Send the receipt on WhatsApp to receive your instant activation code:')}</b></div>
      </div>
      <a class="btn-primary" href="${waUrl}" target="_blank" rel="noopener" style="width:100%;justify-content:center;background:#25D366;color:#fff">💬 ${gT('إرسال طلب التفعيل عبر واتساب','Confirm & Get Code via WhatsApp')}</a>
    `;
  } else {
    pane.innerHTML = `
      <label style="display:block;font-size:13px;font-weight:700;margin-bottom:6px">${gT('أدخل كود التفعيل (مثال: ROBA-PRO-2026):','Enter your activation code:')}</label>
      <input type="text" id="chkCodeInput" placeholder="ROBA-PRO-2026" dir="ltr" style="margin-bottom:10px;text-transform:uppercase">
      <label style="display:block;font-size:13px;font-weight:700;margin-bottom:6px">${gT('البريد الإلكتروني (اختياري):','Email (optional):')}</label>
      <input type="email" id="chkCodeEmail" placeholder="name@example.com" style="margin-bottom:14px">
      <button type="button" class="btn-primary" id="chkRedeemBtn" style="width:100%;justify-content:center" onclick="redeemActivationCode()">✨ ${gT('تفعيل العضوية الآن','Activate Subscription Now')}</button>
      <p id="chkMsg" style="font-size:12.5px;color:#5b5346;margin-top:10px;text-align:center"></p>
    `;
  }
}

async function startOnlineCheckout(){
  const btn = document.getElementById('chkStripeBtn');
  const msg = document.getElementById('chkMsg');
  const email = (document.getElementById('chkEmail')?.value || '').trim();
  if(btn) btn.disabled = true;
  if(msg) msg.textContent = gT('⏳ جارٍ تجهيز جلسة الدفع…','⏳ Preparing secure checkout...');
  try{
    const r = await fetch(ROBA_CONFIG.subApi, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ action:'create_checkout', plan: currentCheckoutPlan, interval: currentBillingInterval, email })
    });
    const d = await r.json().catch(() => ({}));
    if(d.checkoutUrl){
      window.location.href = d.checkoutUrl;
      return;
    }
    if(d.checkoutMode === 'local_whatsapp'){
      currentPayTab = 'local';
      renderCheckoutModalBody();
      showToast(gT('💳 الدفع بالبطاقات قيد الربط — استخدم التحويل السريع أو واتساب لتفعيل فوري','💳 Card gateway awaiting keys — use quick local transfer / WhatsApp for instant activation'));
      return;
    }
    if(msg) msg.textContent = d.message || gT('تعذر فتح صفحة الدفع الآن.','Could not start checkout.');
  }catch(e){
    currentPayTab = 'local';
    renderCheckoutModalBody();
  }finally{
    if(btn) btn.disabled = false;
  }
}

async function redeemActivationCode(){
  const code = (document.getElementById('chkCodeInput')?.value || '').trim();
  const email = (document.getElementById('chkCodeEmail')?.value || '').trim();
  const btn = document.getElementById('chkRedeemBtn');
  const msg = document.getElementById('chkMsg');
  if(!code){ showToast(gT('اكتب كود التفعيل أولًا','Enter an activation code first')); return; }
  if(btn) btn.disabled = true;
  if(msg) msg.textContent = gT('⏳ جارٍ التحقق من الكود…','⏳ Verifying code...');
  try{
    const r = await fetch(ROBA_CONFIG.subApi, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ action:'redeem_code', code, email })
    });
    const d = await r.json().catch(() => ({}));
    if(!r.ok || !d.ok){
      if(msg){ msg.style.color = 'var(--error)'; msg.textContent = d.message || gT('كود التفعيل غير صالح','Invalid activation code'); }
      playSound('error');
      return;
    }
    setActiveLicense({ token: d.token, plan: d.plan, exp: d.expiresAt });
    launchConfetti();
    playSound('success');
    showToast(gT('🎉 تم تفعيل الاشتراك بنجاح! استمتع بتوليدات غير محدودة','🎉 Subscription activated! Enjoy unlimited generations'));
    closeCheckoutModal();
    if(currentPageId() !== 'studio') switchView('studio');
  }catch(e){
    if(msg){ msg.style.color = 'var(--error)'; msg.textContent = gT('تعذر الاتصال بخادم التفعيل','Verification failed'); }
  }finally{
    if(btn) btn.disabled = false;
  }
}

async function initSubscriptionState(){
  try{
    const params = new URLSearchParams(location.search);
    const cs = params.get('checkout'), sid = params.get('session_id');
    if(cs === 'success' && sid){
      const vr = await fetch(ROBA_CONFIG.subApi, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ action:'verify_session', sessionId: sid })
      });
      const vd = await vr.json().catch(() => ({}));
      if(vd.ok && vd.token){
        setActiveLicense({ token: vd.token, plan: vd.plan, exp: vd.expiresAt });
        launchConfetti();
        showToast(gT('🎉 تم إتمام الدفع وتفعيل اشتراكك بنجاح!','🎉 Payment confirmed! Your Pro subscription is active!'));
        try{ history.replaceState(null, '', location.pathname); }catch(e){}
      }
    }
    const headers = {};
    const lic = getActiveLicense();
    if(lic && lic.token) headers['x-roba-license'] = lic.token;
    const sr = await fetch(ROBA_CONFIG.subApi, { headers });
    const sd = await sr.json().catch(() => ({}));
    if(sd.dailyLimit) DAILY_FREE_LIMIT_UI = Number(sd.dailyLimit) || 3;
    if(sd.paymentChannels) checkoutChannels = Object.assign(checkoutChannels, sd.paymentChannels);
    if(sd.subscription && sd.subscription.active && !lic){
      setActiveLicense({ token: 'cookie-active', plan: sd.subscription.plan, exp: sd.subscription.expiresAt });
    }
  }catch(e){}
  updateQuotaUI();
  renderPricingView();
}

/* ---------- INIT ---------- */
window.addEventListener('load', () => {
  applyLanguageToDom();
  hydrateSharedLessonState();
  renderPrograms();
  setGameAgeMode(gameAgeMode);
  buildSkills();
  QUIET=true; applyAndSyncDynamicContent(); QUIET=false;
  updateWordOfDay();
  initReveal();
  initBook(); renderDash(); ptRender(); renderSit(); mpGame(); renderSkills(); renderFullLesson();
  updateQuotaUI();
  renderPricingView();
  initSubscriptionState();
  { const iv=document.getElementById('inputVocab'); if(iv) iv.placeholder='مَدْرَسَةٌ=school، كِتَابٌ=book، قَلَمٌ=pen'; }
  if(ROBA_CONFIG.aiApi){const ci=document.getElementById('aiChatInput');if(ci&&ci.parentElement)ci.parentElement.insertAdjacentHTML('afterend','<div style="font-size:11.5px;opacity:.7;padding:4px 12px">'+esc(T('إجابات المساعد آلية وقد تخطئ. لا تكتب بيانات شخصية.','Assistant answers are automated and may be wrong. Do not type personal data.'))+'</div>')}
  showPrivacyBannerAuto();
  const page = currentPageId();
  document.querySelectorAll('[data-view-btn]').forEach(btn => btn.classList.toggle('nav-on', btn.dataset.viewBtn === page));
  if(page === 'home') setTimeout(() => selectProgram('school', true), 250);
  if(page === 'studio'){
    try{
      const pg = sessionStorage.getItem('roba_pending_gen');
      if(pg){
        sessionStorage.removeItem('roba_pending_gen');
        const obj = JSON.parse(pg);
        const autoTab = document.querySelector('.level-tab[onclick*="auto"]');
        if(autoTab) switchInputMode('auto', autoTab);
        const tEl = document.getElementById('autoLessonTitle'), lEl = document.getElementById('autoLessonLevel'), pEl = document.getElementById('autoLessonProgram');
        if(tEl && obj.title) tEl.value = obj.title;
        if(lEl && obj.level) lEl.value = obj.level;
        if(pEl && obj.program) pEl.value = obj.program;
        setTimeout(() => aiLesson(), 250);
      }
    }catch(e){}
  }
  if(page === 'practice'){
    try{
      const psk = sessionStorage.getItem('roba_pending_skill');
      if(psk && typeof skSk !== 'undefined'){
        sessionStorage.removeItem('roba_pending_skill');
        skSk = psk; skI = 0; renderSkills();
      }
    }catch(e){}
    try{ renderRemedialHub(); }catch(e){}
  }
  if(page === 'admin'){
    try{ initAdminPage(true); }catch(e){}
  }
});

/* ---------- ADAPTIVE AI, STUDENT ERROR RADAR, REMEDIAL PROGRAMS & RAG TRAINING ---------- */
const ROBA_ERR_KEY = 'roba_errors_v1';
const ROBA_LOG_KEY = 'roba_training_local_v1';
const ROBA_REMEDIAL_KEY = 'roba_last_remedial_v1';
const ROBA_ANON_KEY = 'roba_anon_id_v1';
const lastInteractionIds = {};
let lastRemedialPlan = null;
let selectedRemedialCat = '';
let remedialStage = 'slides';
let remedialSlideIdx = 0;

const ERR_CATS = [
  { id:'vocab', ar:'المفردات والمعاني', en:'Vocabulary' },
  { id:'grammar', ar:'النحو والكتابة', en:'Grammar & Writing' },
  { id:'tashkeel', ar:'التشكيل والحركات', en:'Tashkeel & Vowels' },
  { id:'pronunciation', ar:'النطق والأصوات', en:'Pronunciation & Sounds' },
  { id:'reading', ar:'الفهم والقراءة', en:'Reading & Comprehension' },
  { id:'sentence', ar:'تركيب الجملة', en:'Sentence Order' }
];

function classifyArabicSubType(prompt, expected, actual, category){
  const text = `${prompt || ''} ${expected || ''} ${actual || ''}`;
  if(category === 'sentence') return gT('ترتيب أركان الجملة','Word Order');
  if(category === 'tashkeel') return gT('ضبط الحركات والتشكيل','Diacritic Marks');
  if(category === 'pronunciation') return gT('مخارج الحروف المتقاربة','Arabic Phonetics');
  if(category === 'reading') return gT('استخراج المعنى والفهم','Reading Comprehension');
  if(category === 'grammar'){
    if(/أنت|هو|هي|أنا|نحن|ضمير/.test(text)) return gT('الضمائر المنفصلة','Pronouns');
    if(/هذه|هذا|ة|جديدة|جديد|مؤنث|مذكر/.test(text)) return gT('المطابقة في التذكير والتأنيث','Gender Agreement');
    return gT('التراكيب والقواعد النحوية','Arabic Syntax');
  }
  return gT('الربط الدلالي للمفردات','Vocabulary Meaning');
}

function getAnonId(){
  try{
    let id = localStorage.getItem(ROBA_ANON_KEY);
    if(!id){
      id = 'roba_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
      localStorage.setItem(ROBA_ANON_KEY, id);
    }
    return id;
  }catch(e){ return 'roba_anon'; }
}

function getStudentErrors(){
  try{
    const list = JSON.parse(localStorage.getItem(ROBA_ERR_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  }catch(e){ return []; }
}

function saveStudentErrors(list){
  try{ localStorage.setItem(ROBA_ERR_KEY, JSON.stringify((list || []).slice(-120))); }catch(e){}
}

function getLocalTrainingStore(){
  try{
    const obj = JSON.parse(localStorage.getItem(ROBA_LOG_KEY) || '{}');
    return {
      interactions: Array.isArray(obj.interactions) ? obj.interactions : [],
      corrections: Array.isArray(obj.corrections) ? obj.corrections : []
    };
  }catch(e){ return { interactions:[], corrections:[] }; }
}

function saveLocalTrainingStore(store){
  try{
    localStorage.setItem(ROBA_LOG_KEY, JSON.stringify({
      interactions: (store.interactions || []).slice(-80),
      corrections: (store.corrections || []).slice(-40)
    }));
  }catch(e){}
}

function telemetryPost(payload){
  if(!ROBA_CONFIG.telemetryApi) return Promise.resolve({ ok:false, offline:true });
  const body = Object.assign({ anonId: getAnonId() }, payload || {});
  return fetch(ROBA_CONFIG.telemetryApi, {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify(body)
  }).then(r => r.json().catch(() => ({ ok: r.ok }))).catch(() => ({ ok:false, offline:true }));
}

function summarizeWeakCategories(errs){
  const map = {};
  (errs || []).filter(e => !e.resolved).forEach(e => {
    const k = e.category || 'vocab';
    map[k] = (map[k] || 0) + 1;
  });
  return map;
}

function logStudentError(entry){
  if(!entry) return;
  const list = getStudentErrors();
  const prompt = String(entry.prompt || '').trim().slice(0, 260);
  const expected = String(entry.expected || '').trim().slice(0, 180);
  const actual = String(entry.actual || '').trim().slice(0, 180);
  if(!prompt && !expected && !actual) return;

  const last = list[list.length - 1];
  if(last && !last.resolved && last.prompt === prompt && last.actual === actual && (Date.now() - (last.ts || 0)) < 5000){
    return;
  }
  const cat = ERR_CATS.some(c => c.id === entry.category) ? entry.category : 'vocab';
  const rec = {
    id: 'err_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
    ts: Date.now(),
    category: cat,
    subType: classifyArabicSubType(prompt, expected, actual, cat),
    source: String(entry.source || 'practice').slice(0, 48),
    level: String(entry.level || (typeof pg === 'function' ? pg().level : 'A1') || 'A1').replace('—','A1').slice(0, 8),
    prompt,
    expected,
    actual,
    severity: Math.min(3, Math.max(1, Number(entry.severity) || 1)),
    resolved: false
  };
  list.push(rec);
  saveStudentErrors(list);
  telemetryPost({ action:'log_error', category:rec.category, source:rec.source, level:rec.level, prompt:rec.prompt, expected:rec.expected, actual:rec.actual, severity:rec.severity });
  try{
    const p = pg();
    telemetryPost({
      action:'sync_profile',
      level: p.level === '—' ? rec.level : p.level,
      ageGroup: gameAgeMode || 'adults',
      wordsCount: (p.words || []).length,
      gamesCount: p.games || 0,
      streakDays: typeof streak === 'function' ? streak(p.days || []) : 0,
      weakCategories: summarizeWeakCategories(list)
    });
  }catch(e){}
  if(document.getElementById('remedialBox')) renderRemedialHub();
}

function resolveStudentErrors(cat){
  const list = getStudentErrors().map(e => (!cat || e.category === cat) ? Object.assign({}, e, { resolved:true }) : e);
  saveStudentErrors(list);
  telemetryPost({ action:'resolve_errors', category: cat || '' });
  playSound('success');
  try{ launchConfetti(); }catch(e){}
  showToast(cat ? gT('✓ تم توثيق إتقان هذا المحور العلاجي!','✓ Remedial focus marked as mastered!') : gT('✓ تم إغلاق كل الأخطاء المرصودة بنجاح!','✓ All tracked mistakes marked as mastered!'));
  renderRemedialHub();
}

function recordAiInteractionLocal(mode, payload, response){
  const localId = response._interactionId || ('loc_' + Date.now().toString(36));
  if(mode) lastInteractionIds[mode] = response._interactionId || localId;
  const barId = mode === 'content' ? 'labFeedbackBar' : mode === 'full_lesson' ? 'flFeedbackBar' : '';
  if(barId){
    document.querySelectorAll('#' + barId + ' .fb-rate-btn').forEach(b => b.classList.remove('on'));
  }
  const store = getLocalTrainingStore();
  store.interactions.push({
    id: localId,
    mode: mode || 'chat',
    topic: String((payload && (payload.topic || payload.title || (payload.messages && payload.messages.slice(-1)[0]?.text))) || '').slice(0, 140),
    level: String((payload && payload.level) || 'A1'),
    rating: 0,
    teacher_edited: false,
    created_at: new Date().toISOString(),
    request_payload: payload,
    ai_response: response
  });
  saveLocalTrainingStore(store);
}

function rateAiInteraction(mode, rating, btn, explicitId){
  const targetRating = rating === -1 ? -1 : 1;
  if(btn && btn.parentElement){
    btn.parentElement.querySelectorAll('.fb-rate-btn').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
  }
  const id = explicitId || lastInteractionIds[mode] || '';
  const store = getLocalTrainingStore();
  let target = id ? store.interactions.find(x => String(x.id) === String(id)) : null;
  if(!target){
    for(let i = store.interactions.length - 1; i >= 0; i--){
      if(store.interactions[i].mode === mode){ target = store.interactions[i]; break; }
    }
  }
  if(target){
    target.rating = targetRating;
    saveLocalTrainingStore(store);
  }
  if(id && /^\d+$/.test(String(id))){
    telemetryPost({ action:'rate_interaction', interactionId: Number(id), rating: targetRating });
  }
  if(targetRating === 1){
    try{
      if(mode === 'full_lesson' && typeof fullLessonData !== 'undefined' && fullLessonData && fullLessonData.plan){
        saveTeacherEditRecord(fullLessonData, JSON.parse(JSON.stringify(fullLessonData)), 'Teacher approved Integrated Lesson (👍)');
      }else if(mode === 'content' && typeof activeData !== 'undefined' && activeData && activeData.title){
        const labSnap = { plan:{ title:activeData.title, level:(document.getElementById('autoLessonLevel')?.value||'A1'), ageGroup:'studio', learningGoal:gT('محتوى المختبر المعتمد','Approved Lab Content') }, vocabulary:(activeData.vocab||[]).map(w=>({ word:w, meaningEn:(activeData.translations&&activeData.translations[w])||'', icon:(activeData.icons&&activeData.icons[w])||'📘', sentenceAr:'' })), dialogue:activeData.dialogue||[], paragraph:activeData.paragraph||'' };
        saveTeacherEditRecord(labSnap, labSnap, 'Teacher approved Content Lab lesson (👍)');
      }
    }catch(e){}
  }
  playSound(targetRating === 1 ? 'success' : 'click');
  showToast(targetRating === 1
    ? gT('👍 شكرًا! تم اعتماد الدرس وحفظه في مكتبة الدروس المعتمدة وتدريب مداد.','👍 Approved & saved to Approved Lessons & Midad RAG!')
    : gT('📝 تم تسجيل ملاحظتك لتحسين المخرجات القادمة — يمكنك تعديل الدرس مباشرة لحفظ النسخة المثالية.','📝 Feedback noted! Edit the lesson directly to save the ideal version.'));
}

function saveTeacherEditRecord(originalObj, correctedObj, customNotes){
  const p = (correctedObj && correctedObj.plan) || {};
  const notes = customNotes || 'Teacher edited Integrated Lesson in Studio';
  const store = getLocalTrainingStore();
  const titleStr = p.title || 'درس في العربية الفصحى';
  const dup = store.corrections[store.corrections.length - 1];
  if(!dup || dup.topic !== titleStr || dup.teacher_notes !== notes || (Date.now() - Date.parse(dup.created_at || 0)) > 8000){
    store.corrections.push({
      id: 'corr_' + Date.now().toString(36),
      topic: titleStr,
      level: p.level || 'A2',
      age_group: p.ageGroup || '',
      goal: p.learningGoal || '',
      teacher_notes: notes,
      original_json: originalObj,
      corrected_json: correctedObj,
      created_at: new Date().toISOString()
    });
    saveLocalTrainingStore(store);
    telemetryPost({
      action: 'save_teacher_edit',
      interactionId: (/^\d+$/.test(String(lastInteractionIds.full_lesson || ''))) ? Number(lastInteractionIds.full_lesson) : null,
      topic: titleStr,
      level: p.level || 'A2',
      ageGroup: p.ageGroup || '',
      goal: p.learningGoal || '',
      original: originalObj,
      corrected: correctedObj,
      notes
    });
  }
}

function errCatLabel(catId){
  const found = ERR_CATS.find(c => c.id === catId) || ERR_CATS[0];
  return currentLang === 'en' ? found.en : found.ar;
}

function buildLocalRemedialFallback(unresolved, level, ageMode, focusCat){
  const isKids = ageMode === 'kids';
  const topCats = Object.entries(summarizeWeakCategories(unresolved)).sort((a,b) => b[1]-a[1]).map(x => x[0]);
  const mainCat = focusCat || topCats[0] || 'grammar';
  const sampleErrs = (focusCat ? unresolved.filter(e => e.category === focusCat) : unresolved).slice(-4);
  const firstErr = sampleErrs[0] || null;

  const REMEDIAL_KITS = {
    sentence: {
      ruleTitle: gT('أساس ترتيب الجملة العربية السليمة','Arabic Word Order Rule'),
      ruleBody: gT('الجملة العربية الفصيحة تبدأ إما بفعل + فاعل + مفعول به (جملة فعلية)، أو باسم + خبر يصفه (جملة اسمية)، مع بقاء الصفة بعد الموصوف وحرف الجر قبل الاسم المجرور.','An Arabic sentence starts cleanly with Verb + Subject + Object (Verbal) or Subject + Predicate (Nominal), keeping adjectives after nouns and prepositions directly before their noun.'),
      tip: gT('💡 قاعدة ذهبية: اسأل نفسك دائمًا «مَن فَعَلَ؟» أو «عَمَّن نتحدث؟» وضع الكلمة الأساسية أولًا، ثم أضف الزمان والمكان في الآخر.','💡 Golden rule: Identify the core Verb/Subject first, then attach object, place, and time in order.'),
      wrongEx: firstErr?.actual || 'فِي المَدْرَسَةِ كِتَابًا الطَّالِبُ يَقْرَأُ',
      rightEx: firstErr?.expected || 'يَقْرَأُ الطَّالِبُ كِتَابًا فِي المَدْرَسَةِ',
      examples: [
        'ذَهَبَ عُمَرُ إِلَى المَكْتَبَةِ صَبَاحًا.',
        'الطَّقْسُ جَمِيلٌ فِي هٰذَا الصَّبَاحِ.',
        'كَتَبَتِ الطَّالِبَةُ الدَّرْسَ بِقَلَمٍ أَزْرَقَ.'
      ],
      extraDrills: [
        { question:'أَيُّ تَرْتِيبٍ يُكَوِّنُ جُمْلَةً فِعْلِيَّةً سَلِيمَةً؟', options:['شَرِبَ الطِّفْلُ المَاءَ العَذْبَ','المَاءَ شَرِبَ العَذْبَ الطِّفْلُ','العَذْبَ الطِّفْلُ المَاءَ شَرِبَ'], answerIndex:0, explanation:'الجملة الفعلية تبدأ بالفعل (شَرِبَ) ثم الفاعل (الطِّفْلُ) ثم المفعول به وصفته.', category:'sentence' },
        { question:'اخْتَرِ التَّرْتِيبَ الصَّحِيحَ لِلْجُمْلَةِ الِاسْمِيَّةِ:', options:['الحَدِيقَةُ الوَاسِعَةُ جَمِيلَةٌ','جَمِيلَةٌ الوَاسِعَةُ الحَدِيقَةُ','الوَاسِعَةُ الحَدِيقَةُ جَمِيلَةٌ'], answerIndex:0, explanation:'المبتدأ (الحَدِيقَةُ) تتبعه صفته (الوَاسِعَةُ) ثم الخبر (جَمِيلَةٌ).', category:'sentence' },
        { question:'أَيُّ جُمْلَةٍ فِيهَا حَرْفُ الجَرِّ فِي مَوْضِعِهِ الصَّحِيحِ؟', options:['وَضَعْتُ القَلَمَ عَلَى الطَّاوِلَةِ','وَضَعْتُ عَلَى القَلَمَ الطَّاوِلَةِ','القَلَمَ الطَّاوِلَةِ وَضَعْتُ عَلَى'], answerIndex:0, explanation:'حرف الجر (عَلَى) يأتي مباشرةً قبل الاسم المجرور (الطَّاوِلَةِ).', category:'sentence' }
      ],
      vocabPack: [
        { word:'الفِعْلُ', meaningEn:'Verb / Action', icon:'⚡', sentenceAr:'يَبْدَأُ الفِعْلُ الجُمْلَةَ الفِعْلِيَّةَ بِوُضُوحٍ.' },
        { word:'الفَاعِلُ', meaningEn:'Subject (Doer)', icon:'🧑', sentenceAr:'يَأْتِي الفَاعِلُ بَعْدَ الفِعْلِ مَرْفُوعًا.' },
        { word:'المَفْعُولُ', meaningEn:'Object', icon:'🎯', sentenceAr:'يُوَضِّحُ المَفْعُولُ مَا وَقَعَ عَلَيْهِ الفِعْلُ.' },
        { word:'الجُمْلَةُ', meaningEn:'Sentence', icon:'📝', sentenceAr:'تَرْتِيبُ الجُمْلَةِ يُسَهِّلُ الفَهْمَ.' }
      ]
    },
    grammar: {
      ruleTitle: gT('المطابقة والضمائر في الفصحى','Agreement & Pronouns in Fusha'),
      ruleBody: gT('في العربية الفصحى يجب أن يتطابق اسم الإشارة والصفة والفعل مع الموصوف تذكيرًا وتأنيثًا: (هٰذَا طَالِبٌ مُجْتَهِدٌ — هٰذِهِ طَالِبَةٌ مُجْتَهِدَةٌ)، كما نميّز بدقة بين (أَنْتَ) للمذكر و(أَنْتِ) للمؤنث دون ياء.','In Fusha, demonstratives, adjectives, and pronouns must agree in gender, and أَنْتِ takes kasra without a trailing ياء.'),
      tip: gT('💡 قاعدة ذهبية: راقب «التاء المربوطة ة» دائمًا؛ وجودها يدل غالبًا على التأنيث فتستخدم معها «هٰذِهِ» و«هِيَ» وصفة تنتهي بـ «ة».','💡 Golden rule: Watch for ة (Taa Marbuta) — use هٰذِهِ / هِيَ and matching feminine endings.'),
      wrongEx: firstErr?.actual || 'هٰذِهِ كِتَابٌ جَدِيدٌ / أَنْتِي طَالِبَةٌ',
      rightEx: firstErr?.expected || 'هٰذَا كِتَابٌ جَدِيدٌ / أَنْتِ طَالِبَةٌ',
      examples: [
        'هٰذِهِ سَيَّارَةٌ جَدِيدَةٌ وَجَمِيلَةٌ.',
        'يَا سَارَةُ، هَلْ أَنْتِ مُسْتَعِدَّةٌ لِلْحِصَّةِ؟',
        'أَمْسِ كَتَبَ الطَّالِبُ الدَّرْسَ كَامِلًا.'
      ],
      extraDrills: [
        { question:'أَكْمِلْ بِالضَّمِيرِ الصَّحِيحِ: يَا مَرْيَمُ، هَلْ _____ مُسْتَعِدَّةٌ لِلدَّرْسِ؟', options:['أَنْتِ','أَنْتَ','أَنْتِي'], answerIndex:0, explanation:'نخاطب المؤنث بـ «أَنْتِ» بكسر التاء دون كتابة ياء في آخرها.', category:'grammar' },
        { question:'اخْتَرِ الجُمْلَةَ السَّلِيمَةَ فِي التَّذْكِيرِ وَالتَّأْنِيثِ:', options:['هٰذِهِ حَدِيقَةٌ جَمِيلَةٌ','هٰذَا حَدِيقَةٌ جَمِيلَةٌ','هٰذِهِ حَدِيقَةٌ جَمِيلٌ'], answerIndex:0, explanation:'«حَدِيقَةٌ» مؤنثة فتشير إليها بـ «هٰذِهِ» وتطابقها الصفة «جَمِيلَةٌ».', category:'grammar' },
        { question:'أَمْسِ _____ الأُسْتَاذُ قِصَّةً رَائِعَةً.', options:['حَكَى','يَحْكِي','سَيَحْكِي'], answerIndex:0, explanation:'كلمة «أَمْسِ» تدل على الزمن الماضي، فنستخدم الفعل الماضي «حَكَى».', category:'grammar' }
      ],
      vocabPack: [
        { word:'المُذَكَّرُ', meaningEn:'Masculine', icon:'👦', sentenceAr:'هٰذَا كِتَابٌ مُفِيدٌ لِلْمُذَكَّرِ.' },
        { word:'المُؤَنَّثُ', meaningEn:'Feminine', icon:'👧', sentenceAr:'هٰذِهِ مَدْرَسَةٌ جَمِيلَةٌ لِلْمُؤَنَّثِ.' },
        { word:'الضَّمِيرُ', meaningEn:'Pronoun', icon:'👉', sentenceAr:'الضَّمِيرُ يُحَدِّدُ المُتَكَلِّمَ وَالمُخَاطَبَ.' },
        { word:'المُطَابَقَةُ', meaningEn:'Agreement', icon:'⚖️', sentenceAr:'المُطَابَقَةُ تُجَمِّلُ الأُسْلُوبَ العَرَبِيَّ.' }
      ]
    },
    tashkeel: {
      ruleTitle: gT('أسرار ضبط الحركات والتشكيل','Mastering Arabic Tashkeel'),
      ruleBody: gT('الحركات القصيرة (الفتحة ــَ، الضمة ــُ، الكسرة ــِ، السكون ــْ) تغيّر المعنى تمامًا! لاحظ حركة الحرف الأول وبنية الوزن الصرفي (مثل مَفْعَلَة ← مَدْرَسَة، مَكْتَبَة) ولا تتسرع قبل قراءة الحركات كاملة.','Short vowel marks (Fatha, Damma, Kasra, Sukun) define both meaning and word pattern.'),
      tip: gT('💡 قاعدة ذهبية: اسماء المكان على وزن «مَفْعَلَة» تبدأ دائمًا بميم مفتوحة (مَـ): مَدْرَسَةٌ، مَكْتَبَةٌ، مَحَطَّةٌ.', '💡 Golden rule: Place nouns following مَفْعَلَة always begin with Fatha on Meem (مَـ).'),
      wrongEx: firstErr?.actual || 'مُدْرَسَةٌ / كُتَابٌ',
      rightEx: firstErr?.expected || 'مَدْرَسَةٌ / كِتَابٌ',
      examples: [
        'ذَهَبْتُ إِلَى المَدْرَسَةِ وَالمَكْتَبَةِ.',
        'قَرَأْتُ كِتَابًا مُفِيدًا بِاهْتِمَامٍ.',
        'يَجْلِسُ الطَّالِبُ فِي المَقْعَدِ الأَوَّلِ.'
      ],
      extraDrills: [
        { question:'أَيُّ كَلِمَةٍ مَشْكُولَةٌ شَكْلًا سَلِيمًا؟', options:['مَدْرَسَةٌ','مُدْرَسَةٌ','مَدْرُسَةٌ'], answerIndex:0, explanation:'النطق الفصيح الصحيح هو «مَدْرَسَةٌ» بفتح الميم والراء وسكون الدال.', category:'tashkeel' },
        { question:'اخْتَرِ الضَّبْطَ الصَّحِيحَ لِكَلِمَةِ «كِتَابٌ»:', options:['كِتَابٌ','كُتَابٌ','كَتَابٌ'], answerIndex:0, explanation:'تُكْسَرُ الكاف في «كِتَابٌ».', category:'tashkeel' },
        { question:'اخْتَرِ الضَّبْطَ الصَّحِيحَ لِـ «مَكْتَبَةٌ»:', options:['مَكْتَبَةٌ','مِكْتَبَةٌ','مُكْتَبَةٌ'], answerIndex:0, explanation:'اسم المكان على وزن مَفْعَلَة يأتي بفتح الميم: «مَكْتَبَةٌ».', category:'tashkeel' }
      ],
      vocabPack: [
        { word:'مَدْرَسَةٌ', meaningEn:'School', icon:'🏫', sentenceAr:'مَدْرَسَةٌ جَمِيلَةٌ بِنِظَامِهَا.' },
        { word:'مَكْتَبَةٌ', meaningEn:'Library', icon:'📚', sentenceAr:'فِي المَكْتَبَةِ كُتُبٌ كَثِيرَةٌ.' },
        { word:'كِتَابٌ', meaningEn:'Book', icon:'📖', sentenceAr:'هٰذَا كِتَابٌ نَافِعٌ.' },
        { word:'التَّشْكِيلُ', meaningEn:'Diacritics', icon:'✍️', sentenceAr:'التَّشْكِيلُ الدَّقِيقُ مِفْتَاحُ القِرَاءَةِ.' }
      ]
    },
    pronunciation: {
      ruleTitle: gT('التمييز الصوتي ومخارج الحروف','Pronunciation & Phonemic Contrast'),
      ruleBody: gT('تتشابه بعض الحروف العربية على الأذن الأجنبية (مثل س/ص، ت/ط، د/ض، ذ/ز، ح/هـ). التفخيم والهمس والمدّ الطويل تصنع الفارق بين كلمة وأخرى.','English/non-native learners often merge pairs like س/ص or ت/ط; tongue depth (tafkhim) keeps meanings distinct.'),
      tip: gT('💡 قاعدة ذهبية: استمع ببطء (0.55x) ثم انطق مع إخراج كل حرف من مخرجه ومطابقة اللسان لقاع الفم أو الحلق.', '💡 Golden rule: Listen at slow speed (0.55x) and exaggerate emphatic vs light consonants during practice.'),
      wrongEx: firstErr?.actual || 'سَبْر / تِين (خلط الحروف)',
      rightEx: firstErr?.expected || 'صَبْر / طِين',
      examples: [
        'الصَّبْرُ مِفْتَاحُ النَّجَاحِ، وَالسَّيْرُ بِتَأَنٍّ أَمَانٌ.',
        'لَوْنُ التِّينِ شَهِيٌّ، وَصِنَاعَةُ الطِّينِ قَدِيمَةٌ.',
        'قَلْبُ المُؤْمِنِ حَيٌّ، وَصَوْتُ الكَلْبِ عَالٍ.'
      ],
      extraDrills: [
        { question:'أَيُّ كَلِمَةٍ تَعْنِي «Heart» وتُبْدَأُ بِالقَافِ المُفَخَّمَةِ؟', options:['قَلْبٌ','كَلْبٌ','قَلَمٌ'], answerIndex:0, explanation:'«قَلْبٌ» بالقاف تعني Heart، بينما «كَلْبٌ» بالكاف تعني Dog.', category:'pronunciation' },
        { question:'أَيُّ كَلِمَةٍ تَعْنِي «Patience»؟', options:['صَبْرٌ','سَبْرٌ','شَبْرٌ'], answerIndex:0, explanation:'«صَبْرٌ» تبدأ بحرف الصاد المفخّم.', category:'pronunciation' },
        { question:'اخْتَرِ الجُمْلَةَ المَضْبُوطَةَ فِي التَّفْرِيقِ بَيْنَ الحُرُوفِ:', options:['سَافَرَ عُمَرُ صَبَاحًا','صَافَرَ عُمَرُ سَبَاحًا','ثَافَرَ عُمَرُ صَبَاحًا'], answerIndex:0, explanation:'«سَافَرَ» بالسين و«صَبَاحًا» بالصاد.', category:'pronunciation' }
      ],
      vocabPack: [
        { word:'صَبَاحٌ', meaningEn:'Morning', icon:'🌅', sentenceAr:'صَبَاحُ الخَيْرِ يَا صَدِيقِي.' },
        { word:'سَلَامٌ', meaningEn:'Peace', icon:'🕊️', sentenceAr:'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ.' },
        { word:'قَلْبٌ', meaningEn:'Heart', icon:'❤️', sentenceAr:'نَنْطِقُ القَافَ بِوُضُوحٍ فِي قَلْبٌ.' },
        { word:'طَرِيقٌ', meaningEn:'Road / Path', icon:'🛣️', sentenceAr:'طَرِيقُ العِلْمِ وَاضِحٌ.' }
      ]
    },
    reading: {
      ruleTitle: gT('مهارة الفهم القرائي واستخراج الكلمات المفتاحية','Reading Comprehension Strategy'),
      ruleBody: gT('عند قراءة نص عربي، لا تحاول ترجمة كل حرف دفعة واحدة؛ ابحث أولًا عن (الشخصيات، المكان، الزمان، والفعل الرئيس) ثم اربط الكلمات الجديدة بسياق الجملة.','Scan Arabic passages for WHO, WHERE, WHEN, and main ACTION before checking details.'),
      tip: gT('💡 قاعدة ذهبية: اقرأ السؤال قبل إعادة مسح الفقرة، وابحث عن الكلمة نفسها أو جذرها الثلاثي داخل النص.', '💡 Golden rule: Look for the Arabic 3-letter root inside the passage to find exact evidence.'),
      wrongEx: firstErr?.actual || 'اختيار كلمة عشوائية دون مراجعة السياق',
      rightEx: firstErr?.expected || 'الربط بالجذر والسياق داخل الفقرة',
      examples: [
        'الْتَقَى سَامِي وَعُمَرُ صَبَاحًا فِي المَرْكَزِ.',
        'يَدْرُسُ عُمَرُ اللُّغَةَ العَرَبِيَّةَ لِلتَّوَاصُلِ وَالقِرَاءَةِ.',
        'نَبْحَثُ عَنِ الكَلِمَاتِ المِفْتَاحِيَّةِ لِفَهْمِ الفِكْرَةِ.'
      ],
      extraDrills: [
        { question:'لَوْ قَرَأْتَ: «دَخَلَ الطَّبِيبُ العِيَادَةَ مُبْتَسِمًا» — مَا المَكَانُ فِي الجُمْلَةِ؟', options:['العِيَادَةُ','المَدْرَسَةُ','المَطَارُ'], answerIndex:0, explanation:'المكان المذكور بوضوح في الجملة هو «العِيَادَةُ».', category:'reading' },
        { question:'مَا الضَّدُّ الصَّحِيحُ لِكَلِمَةِ «صَدِيقٌ» فِي السِّيَاقِ؟', options:['عَدُوٌّ','زَمِيلٌ','رَفِيقٌ'], answerIndex:0, explanation:'مضاد «صَدِيقٌ» هو «عَدُوٌّ»، والبقية كلمات متقاربة المعنى.', category:'reading' },
        { question:'أَيُّ أَدَاةِ اسْتِفْهَامٍ تَسْأَلُ عَنِ المَكَانِ فِي النَّصِّ؟', options:['أَيْنَ','مَتَى','كَيْفَ'], answerIndex:0, explanation:'نستخدم «أَيْنَ» للسؤال عن المكان، و«مَتَى» للزمان.', category:'reading' }
      ],
      vocabPack: [
        { word:'السِّيَاقُ', meaningEn:'Context', icon:'🔎', sentenceAr:'السِّيَاقُ يَكْشِفُ مَعْنَى الكَلِمَةِ.' },
        { word:'الفِكْرَةُ', meaningEn:'Main Idea', icon:'💡', sentenceAr:'نَسْتَخْرِجُ الفِكْرَةَ الرَّئِيسَةَ مِنَ النَّصِّ.' },
        { word:'الجَذْرُ', meaningEn:'Word Root', icon:'🌱', sentenceAr:'الجَذْرُ العَرَبِيُّ يَرْبِطُ الكَلِمَاتِ.' },
        { word:'الدَّلِيلُ', meaningEn:'Evidence', icon:'📌', sentenceAr:'وُجِدَ الدَّلِيلُ فِي السَّطْرِ الثَّانِي.' }
      ]
    },
    vocab: {
      ruleTitle: gT('ترسيخ المفردات ومعانيها بالسياق','Vocabulary Mastery in Context'),
      ruleBody: gT('الكلمة العربية تثبت في الذاكرة أسرع بثلاث مرات عندما تقترن بصورة ذهنية وجملة قصيرة منطوقة بصوت مسموع بدل حفظها مفردة معزولة.','Arabic vocabulary sticks 3x faster when learned inside a spoken visual sentence rather than isolated lists.'),
      tip: gT('💡 قاعدة ذهبية: لكل كلمة جديدة ركّب جملة قصيرة من 3 كلمات تربطها بحياتك اليومية وانطقها بصوت مسموع.', '💡 Golden rule: Put every new word into a 3-word personal sentence and say it aloud.'),
      wrongEx: firstErr?.actual || 'الخلط بين معاني المفردات المتشابهة',
      rightEx: firstErr?.expected || 'ربط كل مفردة بمعناها وجملتها الحية',
      examples: [
        'تَشَرَّفْنَا بِمَعْرِفَتِكَ فِي الأَكَادِيمِيَّةِ.',
        'عِنْدِي صَدِيقٌ مُخْلِصٌ فِي الدِّرَاسَةِ.',
        'اللُّغَةُ العَرَبِيَّةُ جِسْرٌ لِلتَّوَاصُلِ.'
      ],
      extraDrills: [
        { question:'مَا مَعْنَى كَلِمَةِ «تَشَرَّفْنَا» عِنْدَ التَّعَارُفِ؟', options:['Nice to meet you','Goodbye','Excuse me'], answerIndex:0, explanation:'«تَشَرَّفْنَا» عبارة ترحيب تُقال عند التعرف بشخص للمرة الأولى.', category:'vocab' },
        { question:'أَكْمِلِ الجُمْلَةَ بِالكَلِمَةِ المُنَاسِبَةِ: _____ أَحْمَدُ، وَأَنَا مِنْ مِصْرَ.', options:['اسْمِي','صَدِيقِي','كِتَابِي'], answerIndex:0, explanation:'نستخدم «اسْمِي» للتعريف بالاسم الشخصي.', category:'vocab' },
        { question:'اخْتَرِ الكَلِمَةَ المُنَاسِبَةَ لِـ «Friend»:', options:['صَدِيقٌ','طَبِيبٌ','طَرِيقٌ'], answerIndex:0, explanation:'«صَدِيقٌ» تعني Friend.', category:'vocab' }
      ],
      vocabPack: [
        { word:'تَشَرَّفْنَا', meaningEn:'Nice to meet you', icon:'✨', sentenceAr:'تَشَرَّفْنَا بِحُضُورِكُمْ اليَوْمَ.' },
        { word:'صَدِيقٌ', meaningEn:'Friend', icon:'🤝', sentenceAr:'صَدِيقِي يُحِبُّ القِرَاءَةَ.' },
        { word:'مَرْحَبًا', meaningEn:'Hello / Welcome', icon:'👋', sentenceAr:'مَرْحَبًا بِكُمْ فِي دَرْسِ الفُصْحَى.' },
        { word:'العَرَبِيَّةُ', meaningEn:'Arabic', icon:'📚', sentenceAr:'أَتَعَلَّمُ العَرَبِيَّةَ كُلَّ يَوْمٍ.' }
      ]
    }
  };

  const kit = REMEDIAL_KITS[mainCat] || REMEDIAL_KITS.grammar;
  const catLabel = errCatLabel(mainCat);
  const presentationSlides = [
    {
      title: gT(`الشريحة 1: تشخيص الخطأ في «${catLabel}»`,`Slide 1: Diagnosing "${catLabel}"`),
      badge: gT('1 · تحديد نوع الخطأ','1 · Error Diagnosis'),
      body: firstErr
        ? gT(`رصدنا هذا الخطأ في تمرين (${firstErr.source}): عند السؤال «${firstErr.prompt}» تمت الإجابة بـ «${firstErr.actual}» بينما الصواب هو «${firstErr.expected}». لِنَرَ الفارق البصري الآن:`,`Detected in (${firstErr.source}): for "${firstErr.prompt}", "${firstErr.actual}" was chosen instead of "${firstErr.expected}".`)
        : gT(`يركّز هذا العرض التمهيدي على معالجة أخطاء «${catLabel}» خطوة بخطوة قبل الانتقال إلى التدريبات.`, `This visual presentation targets "${catLabel}" step by step before moving to drills.`),
      wrongExample: kit.wrongEx,
      rightExample: kit.rightEx,
      keyTip: gT('لاحظ الفرق بين الشكلين بهدوء قبل الانتقال للشريحة التالية.','Observe the contrast carefully before moving to the next slide.'),
      examples: [kit.rightEx]
    },
    {
      title: gT(`الشريحة 2: ${kit.ruleTitle}`,`Slide 2: ${kit.ruleTitle}`),
      badge: gT('2 · القاعدة الذهبية','2 · Core Rule'),
      body: kit.ruleBody,
      wrongExample: '',
      rightExample: kit.examples[0] || kit.rightEx,
      keyTip: kit.tip,
      examples: kit.examples.slice(0, 2)
    },
    {
      title: gT('الشريحة 3: أمثلة تطبيقية مشكولة في السياق','Slide 3: Vocalized Context Examples'),
      badge: gT('3 · نماذج تطبيقية','3 · Practical Examples'),
      body: gT('استمع لكل مثال بصوت واضح، وردد الجملة مع الانتباه لموضع القاعدة داخلها:', 'Listen to each example and repeat it aloud noticing how the rule works:'),
      wrongExample: '',
      rightExample: '',
      keyTip: gT('🔊 اضغط زر الصوت بجانب كل جملة لتثبيت السمع والنطق معًا.','🔊 Tap Listen beside each sentence to lock in sound and structure.'),
      examples: kit.examples
    },
    {
      title: gT('الشريحة 4: خلاصة سريعة قبل بدء التدريب','Slide 4: Pre-Drill Summary'),
      badge: gT('4 · جاهز للتدريب','4 · Ready for Drills'),
      body: gT('أصبح المفهوم الآن واضحًا تمامًا! راجع المقارنة الأخيرة ثم اضغط على زر «ابدأ التدريبات التطبيقية» بالأسفل لتثبيت الإتقان عمليًا.','You now have the key rule clear! Review this final contrast and click Start Practice Drills below.'),
      wrongExample: kit.wrongEx,
      rightExample: kit.rightEx,
      keyTip: isKids ? gT('أنت مستعد الآن لحصد النجوم في التدريبات! 🌟','You are ready to win stars in the drills! 🌟') : gT('تذكّر القاعدة الذهبية أثناء حل الأسئلة التالية.','Apply the golden rule in the interactive drills next.'),
      examples: kit.examples.slice(0, 2)
    }
  ];

  const errDrills = sampleErrs.filter(e => e.expected && e.actual && e.expected !== e.actual).slice(0, 3).map(e => {
    const opts = gshuf([e.expected, e.actual, kit.examples[0] || kit.rightEx].filter((v,i,a)=>v&&a.indexOf(v)===i));
    while(opts.length < 3) opts.push('التَّعَلُّمُ المُسْتَمِرُّ');
    return {
      question: e.prompt || gT('اختر الصواب مما يلي:','Choose the correct answer:'),
      options: opts,
      answerIndex: Math.max(0, opts.indexOf(e.expected)),
      explanation: gT('الصواب المعتمد بناءً على خطئك المرصود: ','Model correction from your tracked item: ') + e.expected,
      category: e.category || mainCat
    };
  });
  const drills = [...errDrills, ...kit.extraDrills].slice(0, 6);

  return {
    diagnosisSummary: sampleErrs.length
      ? gT(`تم تحديد محور «${catLabel}» (${sampleErrs.length} نقاط مرصودة). ابدأ بالعرض التعليمي من 4 شرائح ثم حلّ التدريبات التطبيقية.`, `Targeting "${catLabel}" (${sampleErrs.length} items). Start with the 4-slide lesson, then complete the drills.`)
      : gT(`خطة علاجية متكاملة لمحور «${catLabel}»: عرض تعليمي متدرج من 4 شرائح يليه 6 تدريبات تطبيقية.`, `Structured plan for "${catLabel}": 4-slide mini-lesson followed by 6 practice drills.`),
    encouragement: isKids ? gT('أحسنت يا بطل! شاهد الشرائح أولًا ثم اجمع النجوم في التدريبات! 🌟','Great job champion! Watch the slides first, then earn stars in drills! 🌟') : gT('الفهم أولًا ثم التطبيق هو أسرع طريق لإتقان العربية الفصحى.','Understanding first, then targeted drills, builds lasting fluency.'),
    presentationSlides,
    priorityAreas: [{
      title: kit.ruleTitle,
      category: mainCat,
      explanation: kit.ruleBody,
      exampleWrong: kit.wrongEx,
      exampleRight: kit.rightEx
    }],
    drills,
    vocabPack: kit.vocabPack,
    teacherAdvice: gT('في الحصة الحية القادمة: اعرض الشريحة (1 و2) على الطالب ثم اطلب منه تكوين 3 جمل شفهية على نفس النمط في محور: ','In the next live class, review Slide 1 & 2 and ask for 3 spoken examples in: ') + catLabel
  };
}

function selectRemedialCat(catId){
  selectedRemedialCat = (selectedRemedialCat === catId) ? '' : catId;
  playSound('click');
  renderRemedialHub();
}

function renderRemedialHub(){
  const box = document.getElementById('remedialBox');
  if(!box) return;
  if(!lastRemedialPlan){
    try{
      const saved = localStorage.getItem(ROBA_REMEDIAL_KEY);
      if(saved) lastRemedialPlan = JSON.parse(saved);
    }catch(e){}
  }
  const all = getStudentErrors();
  const unresolved = all.filter(e => !e.resolved);
  const catCounts = summarizeWeakCategories(unresolved);
  const filteredErrs = selectedRemedialCat ? unresolved.filter(e => e.category === selectedRemedialCat) : unresolved;
  const focusTitle = selectedRemedialCat ? errCatLabel(selectedRemedialCat) : gT('جميع الأخطاء المرصودة','All Tracked Errors');

  box.replaceChildren();
  const topRow = mk('div');
  topRow.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px';
  const info = mk('div');
  info.innerHTML = `<h3 style="color:var(--ink);margin-bottom:4px">🩺 ${esc(gT('رادار تحديد نوع الخطأ والعلاج التربوي','Error-Type Radar & Remedial Builder'))}</h3>
    <p style="font-size:13.5px;color:#5b5346">${unresolved.length
      ? esc(gT(`مرصود حاليًا ${unresolved.length} نقطة تعلم. اضغطي على أي بطاقة نوع خطأ بالأسفل لتحديدها وبناء عرض تعليمي + تدريبات مخصصة لها.`, `Currently tracking ${unresolved.length} error(s). Click any error type card below to build a mini-lesson presentation + drills for it.`))
      : esc(gT('🌿 يمكنك اختيار أي نوع خطأ من البطاقات بالأسفل لعمل عرض تعليمي وتدريبات علاجية له، أو ممارسة الاختبارات والألعاب ليتم الرصد تلقائيًا.', '🌿 Select any error type card below to build a custom mini-lesson & drills, or play quizzes/games for auto-tracking.'))}</p>`;
  const actions = mk('div');
  actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
  const genAd = mk('button', `🎬 ${gT('عرض تعليمي + تدريبات: ','Presentation + Drills: ')}${focusTitle} (${gT('كبار','Adults')})`, 'btn-primary');
  genAd.id = 'remGenAdultsBtn';
  genAd.onclick = () => generateRemedialProgram('adults');
  const genKd = mk('button', `🧒 ${gT('للصغار: ','Kids: ')}${focusTitle}`, 'btn-kids');
  genKd.id = 'remGenKidsBtn';
  genKd.onclick = () => generateRemedialProgram('kids');
  actions.append(genAd, genKd);
  if(filteredErrs.length){
    const clr = mk('button', '✓ ' + (selectedRemedialCat ? gT('إتقان هذا النوع','Master This Type') : gT('تم الإتقان (تصفير)','Mark All Mastered')), 'btn-ghost');
    clr.style.cssText = 'padding:10px 14px;font-size:13px';
    clr.onclick = () => resolveStudentErrors(selectedRemedialCat || '');
    actions.append(clr);
  }
  topRow.append(info, actions);
  box.append(topRow);

  const fBar = mk('div', null, 'rem-filter-bar');
  fBar.append(mk('span', '🎯 ' + gT('حدّد نوع الخطأ المستهدف للخطة العلاجية:','Target error type for remedial plan:'), 'g-hint'));
  const allPill = mk('button', `${gT('جميع الأنواع','All Types')} (${unresolved.length})`, 'rem-filter-pill' + (!selectedRemedialCat ? ' on' : ''));
  allPill.type = 'button';
  allPill.onclick = () => { selectedRemedialCat = ''; playSound('click'); renderRemedialHub(); };
  fBar.append(allPill);
  ERR_CATS.forEach(cat => {
    const cnt = catCounts[cat.id] || 0;
    const pBtn = mk('button', `${currentLang === 'en' ? cat.en : cat.ar} (${cnt})`, 'rem-filter-pill' + (selectedRemedialCat === cat.id ? ' on' : ''));
    pBtn.type = 'button';
    pBtn.onclick = () => selectRemedialCat(cat.id);
    fBar.append(pBtn);
  });
  box.append(fBar);

  const grid = mk('div', null, 'err-cat-grid');
  ERR_CATS.forEach(cat => {
    const cnt = catCounts[cat.id] || 0;
    const isSel = selectedRemedialCat === cat.id;
    const card = mk('div', null, 'err-cat-card' + (cnt > 0 ? ' has-err' : '') + (isSel ? ' selected' : ''));
    card.onclick = () => selectRemedialCat(cat.id);
    card.title = gT('اضغط لتحديد هذا النوع وبناء عرض علاجي له','Click to target this error type');
    card.innerHTML = `<div class="ec-num">${cnt}</div><div class="ec-lbl">${esc(currentLang === 'en' ? cat.en : cat.ar)}</div>`;
    if(cnt > 0){
      const fixBtn = mk('button', gT('✓ أتقنتُها','✓ Mastered'), 'btn-ghost');
      fixBtn.type = 'button';
      fixBtn.style.cssText = 'margin-top:8px;padding:4px 10px;font-size:11.5px';
      fixBtn.onclick = ev => { ev.stopPropagation(); resolveStudentErrors(cat.id); };
      card.append(fixBtn);
    }
    grid.append(card);
  });
  box.append(grid);

  if(filteredErrs.length){
    const listWrap = mk('div', null, 'err-log-list');
    filteredErrs.slice(-6).reverse().forEach(e => {
      const row = mk('div', null, 'err-row');
      const sub = e.subType ? ` · ${e.subType}` : '';
      row.innerHTML = `<div style="flex:1;min-width:200px">
          <span class="err-badge">${esc(errCatLabel(e.category) + sub)}</span>
          <div style="font-size:14px;font-weight:700;color:var(--ink);margin-top:4px">${esc(e.prompt || '')}</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:13px">
          <span style="color:var(--error)">✗ ${esc(e.actual || '—')}</span>
          <span style="color:var(--success);font-weight:700">✓ ${esc(e.expected || '—')}</span>
        </div>`;
      listWrap.append(row);
    });
    box.append(listWrap);
  }

  if(lastRemedialPlan){
    renderRemedialPlanInto(box, lastRemedialPlan);
  }
}

async function generateRemedialProgram(ageMode){
  const unresolved = getStudentErrors().filter(e => !e.resolved);
  const focusCat = selectedRemedialCat || '';
  const targetErrs = focusCat ? unresolved.filter(e => e.category === focusCat) : unresolved;
  const p = typeof pg === 'function' ? pg() : { level:'A1' };
  const level = (p.level && p.level !== '—') ? p.level : 'A1';
  const btn = document.getElementById(ageMode === 'kids' ? 'remGenKidsBtn' : 'remGenAdultsBtn');
  if(btn){ btn.disabled = true; btn.dataset.orig = btn.textContent; btn.textContent = '⏳ ' + gT('جارٍ إعداد العرض التعليمي والتدريبات…','Preparing presentation & drills…'); }
  showToast(gT('🎬 يُصمّم مداد العربية الآن العرض التعليمي ثم التدريبات…','🎬 Midad AI is building your mini-lesson slides + drills…'));

  let plan = null;
  try{
    if(ROBA_CONFIG.aiApi){
      const r = await aiCall({
        mode: 'remedial',
        level,
        ageMode: ageMode || 'adults',
        focusCategory: focusCat,
        lang: currentLang,
        studentErrors: targetErrs.slice(-18)
      });
      if(r && Array.isArray(r.drills) && r.drills.length) plan = r;
    }
  }catch(e){
    if(e.code === 'quota_exceeded'){
      if(btn){ btn.disabled = false; btn.textContent = btn.dataset.orig || btn.textContent; }
      return;
    }
  }
  if(!plan){
    plan = buildLocalRemedialFallback(targetErrs, level, ageMode, focusCat);
  }
  plan._ageMode = ageMode || 'adults';
  plan._level = level;
  plan._focusCategory = focusCat;
  plan._createdAt = new Date().toISOString();
  lastRemedialPlan = plan;
  remedialStage = 'slides';
  remedialSlideIdx = 0;
  try{ localStorage.setItem(ROBA_REMEDIAL_KEY, JSON.stringify(plan)); }catch(e){}
  const pushLocalHistory = pObj => {
    try{
      const arr = JSON.parse(localStorage.getItem('roba_remedial_history_v1') || '[]');
      const list = Array.isArray(arr) ? arr : [];
      const idx = pObj._localId ? list.findIndex(x => x.id === pObj._localId) : -1;
      const rec = { id: pObj._localId || ('rem_' + Date.now().toString(36)), anon_id: getAnonId(), level, focus_categories: focusCat ? [focusCat] : Object.keys(summarizeWeakCategories(unresolved)), plan_json: pObj, created_at: pObj._createdAt };
      if(idx >= 0) list[idx] = rec; else list.push(rec);
      localStorage.setItem('roba_remedial_history_v1', JSON.stringify(list.slice(-20)));
    }catch(e){}
  };
  plan._localId = 'rem_' + Date.now().toString(36);
  pushLocalHistory(plan);
  telemetryPost({
    action:'save_remedial',
    level,
    focusCategories: focusCat ? [focusCat] : Object.keys(summarizeWeakCategories(unresolved)),
    plan
  }).then(res => {
    if(res && res.id){
      plan._dbId = res.id;
      try{ localStorage.setItem(ROBA_REMEDIAL_KEY, JSON.stringify(plan)); }catch(e){}
      pushLocalHistory(plan);
    }
  });
  if(btn){ btn.disabled = false; btn.textContent = btn.dataset.orig || btn.textContent; }
  playSound('ai');
  renderRemedialHub();
}

function ensureRemedialSlides(plan){
  if(Array.isArray(plan.presentationSlides) && plan.presentationSlides.length) return plan.presentationSlides;
  const fallback = buildLocalRemedialFallback([], plan._level || 'A1', plan._ageMode || 'adults', plan._focusCategory || (plan.priorityAreas?.[0]?.category) || 'grammar');
  return fallback.presentationSlides;
}

function renderRemedialPlanInto(container, plan){
  const slides = ensureRemedialSlides(plan);
  const drills = Array.isArray(plan.drills) ? plan.drills : [];
  const wrap = mk('div', null, 'remedial-plan-wrap');
  const focusName = plan._focusCategory ? errCatLabel(plan._focusCategory) : gT('خطة شاملة','Comprehensive Plan');

  const headCard = mk('div', null, 'remedial-card');
  headCard.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
      <b style="color:var(--ink);font-size:17px">📋 ${esc(gT('الخطة العلاجية التفاعلية','Interactive Remedial Plan'))} — ${esc(focusName)} (${esc(plan._level || 'A1')})</b>
      <span class="ai-badge">${plan._ageMode === 'kids' ? gT('🧒 للصغار','🧒 Kids') : gT('🎓 للكبار','🎓 Adults')}</span>
    </div>
    <p style="font-size:14.5px;color:var(--ink);line-height:1.7">${esc(plan.diagnosisSummary || '')}</p>
    <p style="font-size:13.5px;color:var(--olive);font-weight:700;margin-top:6px">✨ ${esc(plan.encouragement || '')}</p>`;

  const stageTabs = mk('div', null, 'rem-stage-tabs');
  [
    ['slides', `① ${gT('العرض التعليمي','Lesson Presentation')} (${slides.length} ${gT('شرائح','Slides')})`],
    ['drills', `② ${gT('التدريبات العلاجية','Practice Drills')} (${drills.length})`],
    ['games', `③ ${gT('الألعاب وتوجيه المعلم','Games & Teacher Guide')}`]
  ].forEach(([stId, lbl]) => {
    const b = mk('button', lbl, 'rem-stage-btn' + (remedialStage === stId ? ' on' : ''));
    b.type = 'button';
    b.onclick = () => { remedialStage = stId; playSound('click'); renderRemedialHub(); };
    stageTabs.append(b);
  });
  headCard.append(stageTabs);
  wrap.append(headCard);

  if(remedialStage === 'slides'){
    remedialSlideIdx = ((remedialSlideIdx % slides.length) + slides.length) % slides.length;
    const s = slides[remedialSlideIdx];
    const deck = mk('div', null, 'rem-slide-deck');
    const head = mk('div', null, 'rem-slide-head');
    head.innerHTML = `<span class="rem-slide-badge">${esc(s.badge || '')}</span>
      <span style="font-size:13px;opacity:.85;font-weight:700">${esc(gT(`شريحة ${remedialSlideIdx + 1} من ${slides.length}`, `Slide ${remedialSlideIdx + 1} of ${slides.length}`))}</span>`;
    deck.append(head);

    const titleEl = mk('h3', s.title || '', 'rem-slide-title');
    const bodyEl = mk('p', s.body || '', 'rem-slide-body');
    deck.append(titleEl, bodyEl);

    if(s.wrongExample || s.rightExample){
      const cmp = mk('div', null, 'remedial-compare');
      if(s.wrongExample){
        cmp.innerHTML += `<div class="rc-wrong"><b>${esc(gT('انتبه من الخطأ: ','Watch out: '))}</b><span class="arabic" dir="rtl">${esc(s.wrongExample)}</span></div>`;
      }
      if(s.rightExample){
        cmp.innerHTML += `<div class="rc-right"><b>${esc(gT('الصواب الفصيح: ','Correct Form: '))}</b><span class="arabic" dir="rtl">${esc(s.rightExample)}</span></div>`;
      }
      deck.append(cmp);
    }

    if(Array.isArray(s.examples) && s.examples.length){
      const exList = mk('div', null, 'rem-slide-ex-list');
      s.examples.forEach(exTxt => {
        const row = mk('div', null, 'rem-slide-ex');
        const sp = mk('span', exTxt, 'arabic');
        sp.dir = 'rtl';
        const btn = mk('button', '🔊', 'btn-ghost');
        btn.type = 'button';
        btn.style.cssText = 'padding:5px 10px;background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.25)';
        btn.onclick = () => speak(exTxt);
        row.append(sp, btn);
        exList.append(row);
      });
      deck.append(exList);
    }

    if(s.keyTip){
      const tipBox = mk('div', s.keyTip, 'rem-slide-tip');
      deck.append(tipBox);
    }

    const nav = mk('div', null, 'rem-slide-nav');
    const prevBtn = mk('button', '◀ ' + gT('السابق','Prev'), 'btn-ghost');
    prevBtn.type = 'button';
    prevBtn.style.cssText = 'background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.25);padding:8px 14px';
    prevBtn.disabled = remedialSlideIdx === 0;
    prevBtn.onclick = () => { if(remedialSlideIdx > 0){ remedialSlideIdx--; playSound('click'); renderRemedialHub(); } };

    const dots = mk('div', null, 'rem-slide-dots');
    slides.forEach((_, di) => {
      const d = mk('button', '', 'rem-dot' + (di === remedialSlideIdx ? ' on' : ''));
      d.type = 'button';
      d.setAttribute('aria-label', 'Slide ' + (di + 1));
      d.onclick = () => { remedialSlideIdx = di; playSound('click'); renderRemedialHub(); };
      dots.append(d);
    });

    const rightBtns = mk('div');
    rightBtns.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    const speakSlide = mk('button', '🔊 ' + gT('اسمع الشريحة','Listen'), 'btn-ghost');
    speakSlide.type = 'button';
    speakSlide.style.cssText = 'background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.25);padding:8px 12px';
    speakSlide.onclick = () => speak([s.rightExample || '', ...(s.examples || [])].filter(Boolean).join('. '));
    rightBtns.append(speakSlide);

    if(remedialSlideIdx < slides.length - 1){
      const nextBtn = mk('button', gT('الشريحة التالية ▶','Next Slide ▶'), 'btn-primary');
      nextBtn.type = 'button';
      nextBtn.onclick = () => { remedialSlideIdx++; playSound('click'); renderRemedialHub(); };
      rightBtns.append(nextBtn);
    }
    const startDrillsBtn = mk('button', '✍️ ' + gT('ابدأ التدريبات التطبيقية الآن ←','Start Practice Drills →'), 'btn-ai');
    startDrillsBtn.type = 'button';
    startDrillsBtn.style.padding = '9px 16px';
    startDrillsBtn.onclick = () => { remedialStage = 'drills'; playSound('click'); renderRemedialHub(); };
    rightBtns.append(startDrillsBtn);

    nav.append(prevBtn, dots, rightBtns);
    deck.append(nav);
    wrap.append(deck);
  }

  if(remedialStage === 'drills'){
    const dCard = mk('div', null, 'remedial-card');
    dCard.append(mk('h4', '✍️ ' + gT('ثانيًا: التدريبات العلاجية التطبيقية (بناءً على العرض التعليمي)','Stage 2: Targeted Practice Drills')));
    let score = 0, answered = 0;
    const statusP = mk('p', '', 'g-res');
    drills.forEach((q, idx) => {
      const qBox = mk('div');
      qBox.style.cssText = 'margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)';
      const qTitle = mk('p', `${idx + 1}) ${q.question || ''}`);
      qTitle.style.cssText = 'font-weight:700;color:var(--ink);margin-bottom:8px;font-size:15px';
      qTitle.dir = 'rtl';
      const optsWrap = mk('div');
      optsWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
      const expl = mk('div', '', 'g-hint');
      expl.style.display = 'none';
      const ansTxt = (q.options || [])[q.answerIndex] || (q.options || [])[0] || '';
      (q.options || []).forEach((opt, oi) => {
        const b = mk('button', opt, 'btn-ghost');
        b.style.cssText = 'padding:8px 14px;font-size:14px';
        b.onclick = () => {
          [...optsWrap.children].forEach(x => x.disabled = true);
          answered++;
          const ok = oi === Number(q.answerIndex || 0);
          if(ok){
            score++;
            b.style.background = 'rgba(74,124,89,0.16)';
            b.style.borderColor = 'var(--success)';
          }else{
            b.style.background = 'rgba(168,50,50,0.14)';
            b.style.borderColor = 'var(--error)';
            logStudentError({ category:q.category||plan._focusCategory||'vocab', source:'remedial_drill', level:plan._level||'A1', prompt:q.question, expected:ansTxt, actual:opt });
          }
          playSound(ok ? 'success' : 'error');
          expl.style.display = 'block';
          expl.textContent = (ok ? '✓ ' : '✗ ') + (q.explanation || '');
          statusP.textContent = gT(`النتيجة: ${score} / ${drills.length}`, `Score: ${score} / ${drills.length}`);
          if(answered >= drills.length){
            const passed = score >= Math.ceil(drills.length * 0.7);
            plan._drillScore = score;
            plan._drillTotal = drills.length;
            plan._mastered = passed;
            try{
              localStorage.setItem(ROBA_REMEDIAL_KEY, JSON.stringify(plan));
              const hist = JSON.parse(localStorage.getItem('roba_remedial_history_v1') || '[]');
              const hRec = Array.isArray(hist) ? hist.find(x => x.id === plan._localId) : null;
              if(hRec){ hRec.plan_json = plan; localStorage.setItem('roba_remedial_history_v1', JSON.stringify(hist)); }
            }catch(e){}
            if(plan._dbId){
              telemetryPost({ action:'record_remedial_progress', planId: plan._dbId, score, total: drills.length, mastered: passed });
            }
            if(passed){
              const doneBtn = mk('button', '🎉 ' + gT('توثيق إتقان هذا المحور','Mark Error Type Mastered'), 'btn-primary');
              doneBtn.style.marginTop = '10px';
              doneBtn.onclick = () => resolveStudentErrors(plan._focusCategory || '');
              dCard.append(doneBtn);
            }
          }
        };
        optsWrap.append(b);
      });
      qBox.append(qTitle, optsWrap, expl);
      dCard.append(qBox);
    });
    dCard.append(statusP);
    const footNav = mk('div');
    footNav.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:14px';
    const backBtn = mk('button', '◀ ' + gT('مراجعة العرض التعليمي','Back to Slides'), 'btn-ghost');
    backBtn.onclick = () => { remedialStage = 'slides'; playSound('click'); renderRemedialHub(); };
    const nextBtn = mk('button', '🎮 ' + gT('انتقل للألعاب وتوجيه المعلم ←','Games & Teacher Guide →'), 'btn-primary');
    nextBtn.onclick = () => { remedialStage = 'games'; playSound('click'); renderRemedialHub(); };
    footNav.append(backBtn, nextBtn);
    dCard.append(footNav);
    wrap.append(dCard);
  }

  if(remedialStage === 'games'){
    (plan.priorityAreas || []).forEach(area => {
      const c = mk('div', null, 'remedial-card');
      c.innerHTML = `<h4 style="color:var(--ink);margin-bottom:6px">🎯 ${esc(area.title || '')} <span class="err-badge">${esc(errCatLabel(area.category))}</span></h4>
        <p style="font-size:13.5px;color:#5b5346;line-height:1.65">${esc(area.explanation || '')}</p>
        <div class="remedial-compare">
          <div class="rc-wrong"><b>${esc(gT('الخطأ الشائع: ','Common mistake: '))}</b><span class="arabic" dir="rtl">${esc(area.exampleWrong || '')}</span></div>
          <div class="rc-right"><b>${esc(gT('الصواب الفصيح: ','Correct Fusha: '))}</b><span class="arabic" dir="rtl">${esc(area.exampleRight || '')}</span></div>
        </div>`;
      wrap.append(c);
    });
    if(plan.teacherAdvice){
      const adv = mk('div', null, 'remedial-card');
      adv.innerHTML = `<b style="color:var(--ink)">👨‍🏫 ${esc(gT('توجيه للمعلم في الحصة الحية:','Guidance for your live teacher:'))}</b><p style="font-size:13.5px;color:#5b5346;margin-top:6px">${esc(plan.teacherAdvice)}</p>`;
      wrap.append(adv);
    }
    if(Array.isArray(plan.vocabPack) && plan.vocabPack.length && typeof createGameLinkBar === 'function'){
      wrap.append(createGameLinkBar(
        () => syncRemedialToGames('kids'),
        () => syncRemedialToGames('adults'),
        'حوّل مفردات الخطة العلاجية مباشرة إلى ألعاب تعليمية:',
        'Launch interactive games with this remedial vocabulary pack:'
      ));
    }
  }

  container.append(wrap);
}

function syncRemedialToGames(ageMode){
  if(!lastRemedialPlan || !Array.isArray(lastRemedialPlan.vocabPack) || !lastRemedialPlan.vocabPack.length){
    showToast(gT('ولّد الخطة العلاجية أولًا','Generate a remedial plan first'));
    return;
  }
  const pack = lastRemedialPlan.vocabPack;
  activeData.title = gT('مراجعة علاجية مخصصة','Custom Remedial Review');
  activeData.vocab = pack.map(v => v.word).filter(Boolean);
  activeData.translations = {};
  activeData.icons = {};
  pack.forEach(v => {
    if(v.word && v.meaningEn) activeData.translations[v.word] = v.meaningEn;
    if(v.word && v.icon) activeData.icons[v.word] = v.icon;
  });
  activeData.sentences = pack.map(v => v.sentenceAr).filter(Boolean);
  activeData.paragraph = activeData.sentences.join(' ');
  saveSharedLessonState();
  launchGamesWithMode(ageMode || 'adults', gT('✓ تم تحميل مفرداتك العلاجية في صالة الألعاب!','✓ Remedial words loaded into the Games Arcade!'));
}

async function initAdminPage(forceFetch){
  const wrap = document.getElementById('adminDashboardWrap');
  const statusEl = document.getElementById('admDbStatus');
  if(!wrap) return;
  const tokInput = document.getElementById('admTokenInput');
  let tok = (tokInput?.value || '').trim();
  if(tok){
    try{ sessionStorage.setItem('roba_admin_tok_v1', tok); }catch(e){}
  }else{
    try{
      tok = sessionStorage.getItem('roba_admin_tok_v1') || '';
      if(tok && tokInput) tokInput.value = tok;
    }catch(e){}
  }
  const localStore = getLocalTrainingStore();
  const localErrs = getStudentErrors().filter(e => !e.resolved);

  let data = null;
  let httpStatus = 0;
  let fetchErr = false;
  if(ROBA_CONFIG.telemetryApi && (forceFetch || location.protocol !== 'file:')){
    try{
      const r = await fetch(ROBA_CONFIG.telemetryApi + '?action=admin_dashboard', {
        headers: tok ? { 'x-roba-admin': tok } : {}
      });
      httpStatus = r.status;
      if(r.ok) data = await r.json();
    }catch(e){ fetchErr = true; }
  }

  const cloudOn = !!(data && data.supabaseEnabled);
  if(statusEl){
    if(data && data.keyWarning === 'anon_key_used'){
      statusEl.textContent = gT('⚠️ تحذير مهم: المفتاح الموضوع في SUPABASE_SERVICE_ROLE_KEY هو مفتاح anon العام! ومع تفعيل RLS يرفض Supabase القراءة والكتابة. استبدله بمفتاح service_role السري من Supabase ← Project Settings ← API ثم أعد النشر في Vercel.','⚠️ Warning: SUPABASE_SERVICE_ROLE_KEY is using the public anon key! Replace it with the secret service_role key and Redeploy.');
    }else if(data && Array.isArray(data.dbErrors) && data.dbErrors.length){
      statusEl.textContent = gT('⚠️ تعذّر استعلام بعض جداول Supabase: ','⚠️ Supabase query warning: ') + data.dbErrors.map(x => `${x.table}(${x.status}${x.error&&x.error.message?': '+x.error.message:''})`).join(', ');
    }else if(cloudOn){
      statusEl.textContent = gT('🟢 متصل بقاعدة بيانات Supabase Cloud (تخزين دائم وتغذية RAG سحابية)','🟢 Connected to Supabase Cloud DB (persistent RAG & telemetry active)');
    }else if(httpStatus === 401){
      statusEl.textContent = gT('🔒 هذه اللوحة محمية برمز ADMIN_TOKEN — اكتبه في الخانة ثم اضغط «تحديث البيانات».','🔒 Protected by ADMIN_TOKEN — enter your token and click Refresh.');
    }else if(httpStatus === 404){
      statusEl.textContent = gT('⚠️ ملف الخادم /api/telemetry غير موجود في النشر الحالي على Vercel — ارفع مجلد api/ وأعد النشر.','⚠️ /api/telemetry endpoint not found in current Vercel deployment.');
    }else if(data && data.ok && data.supabaseEnabled === false){
      statusEl.textContent = gT('🟡 خادم /api/telemetry يعمل، لكن SUPABASE_URL أو SUPABASE_SERVICE_ROLE_KEY غير مُطبّق بعد — اضغط Redeploy في Vercel.','🟡 Telemetry API is live, but Supabase env vars are not active in this build yet — trigger a Redeploy in Vercel.');
    }else{
      statusEl.textContent = gT('🟡 وضع المعاينة المحلية (أضف SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY في Vercel للتخزين السحابي الدائم)','🟡 Local Browser Preview (set SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY in Vercel for cloud persistence)');
    }
  }

  let localRems = [];
  try{ localRems = JSON.parse(localStorage.getItem('roba_remedial_history_v1') || '[]'); if(!Array.isArray(localRems)) localRems = []; }catch(e){ localRems = []; }

  const stats = cloudOn ? (data.stats || {}) : {
    interactions: localStore.interactions.length,
    positiveRatings: localStore.interactions.filter(x => x.rating === 1).length,
    negativeRatings: localStore.interactions.filter(x => x.rating === -1).length,
    teacherCorrections: localStore.corrections.length,
    unresolvedErrors: localErrs.length,
    remedialPlans: localRems.length
  };
  const topCats = cloudOn ? (data.topCategories || []) : Object.entries(summarizeWeakCategories(localErrs)).map(([category, count]) => ({ category, count })).sort((a,b) => b.count - a.count);
  const corrs = cloudOn ? (data.recentCorrections || []) : localStore.corrections.slice().reverse().slice(0, 20);
  const logs = cloudOn ? (data.recentInteractions || []) : localStore.interactions.slice().reverse().slice(0, 20);
  const errs = cloudOn ? (data.recentErrors || []) : localErrs.slice().reverse().slice(0, 25);
  const rems = cloudOn ? (data.recentRemedials || []) : localRems.slice().reverse().slice(0, 20);
  const profs = cloudOn ? (data.learnerProfiles || []) : [];

  window._admDashCache = { cloudOn, stats, topCats, corrs, logs, errs, rems, profs };

  wrap.replaceChildren();
  if(cloudOn && (stats.interactions === 0 && stats.unresolvedErrors === 0 && !rems.length) && (localStore.interactions.length > 0 || localErrs.length > 0 || localRems.length > 0)){
    const syncBanner = mk('div', null, 'remedial-card');
    syncBanner.style.cssText = 'margin-bottom:20px;border-color:#F59E0B;background:#FFFBEB;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between';
    syncBanner.innerHTML = `<div style="font-size:13.5px;color:#92400E"><b>ℹ️ ${esc(gT(`يوجد في هذا المتصفح ${localStore.interactions.length} تفاعلات و${localErrs.length} أخطاء سابقة لم تُرفع للسحابة بعد`, `Found ${localStore.interactions.length} interactions & ${localErrs.length} errors stored locally on this browser`))}</b><div style="font-size:12.5px;margin-top:2px">${esc(gT('إذا كانت الجداول جديدة أو حدثت تلك التجارب قبل تفعيل السحابة، اضغطي لرفعها إلى Supabase فورًا.','Click to sync unsent local browser activity into Supabase now.'))}</div></div>`;
    const syncBtn = mk('button', '⬆️ ' + gT('مزامنة السجل المحلي للسحابة','Sync Local Data to Cloud'), 'btn-primary');
    syncBtn.onclick = () => syncLocalDataToCloud(syncBtn);
    syncBanner.append(syncBtn);
    wrap.append(syncBanner);
  }

  const kpis = mk('div', null, 'admin-grid');
  [
    [stats.interactions || 0, gT('تفاعلات مداد المسجلة','Logged AI Interactions')],
    [stats.positiveRatings || 0, gT('تقييمات إيجابية 👍','Positive Ratings 👍')],
    [stats.teacherCorrections || 0, gT('الدروس المعتمدة (RAG)','Approved Lessons (RAG)')],
    [stats.unresolvedErrors || 0, gT('أخطاء طلاب مرصودة','Tracked Open Mistakes')],
    [rems.length || stats.remedialPlans || 0, gT('الخطط العلاجية المحفوظة','Saved Remedial Plans')]
  ].forEach(([val, lbl]) => {
    const c = mk('div', null, 'admin-card');
    c.innerHTML = `<div class="num">${esc(val)}</div><div style="font-size:13px;font-weight:700;color:#5b5346;margin-top:4px">${esc(lbl)}</div>`;
    kpis.append(c);
  });
  wrap.append(kpis);

  const catBox = mk('div', null, 'remedial-card');
  catBox.style.marginBottom = '20px';
  catBox.innerHTML = `<h3 style="color:var(--ink);margin-bottom:10px">📊 ${esc(gT('أكثر محاور الأخطاء شيوعًا لدى الطلاب','Top Student Mistake Categories'))}</h3>`;
  if(!topCats.length){
    catBox.append(mk('p', gT('لا توجد أخطاء مرصودة بعد في هذا النطاق.','No mistakes recorded yet in this view.'), 'g-hint'));
  }else{
    const g = mk('div', null, 'err-cat-grid');
    topCats.forEach(tc => {
      const c = mk('div', null, 'err-cat-card has-err');
      c.innerHTML = `<div class="ec-num">${esc(tc.count)}</div><div class="ec-lbl">${esc(errCatLabel(tc.category))}</div>`;
      g.append(c);
    });
    catBox.append(g);
  }
  wrap.append(catBox);

  const remAdminBox = mk('div', null, 'remedial-card');
  remAdminBox.style.marginBottom = '20px';
  remAdminBox.innerHTML = `<h3 style="color:var(--ink);margin-bottom:12px">🩺 ${esc(gT('الخطط العلاجية الآلية للمتعلمين (قراءة وتحسين شخصي)','Student Remedial Plans — Inspect & Improve'))}</h3>`;
  if(!rems.length){
    remAdminBox.append(mk('p', gT('لا توجد خطط علاجية محفوظة بعد. عند توليد أي خطة علاجية في صفحة «التعلّم والممارسة»، تُحفظ هنا آليًا لمتابعتها وتحسينها.','No remedial plans saved yet. Generated remedial plans appear here automatically.'), 'g-hint'));
  }else{
    const tbl = document.createElement('table');
    tbl.className = 'admin-table';
    tbl.innerHTML = `<thead><tr><th>${esc(gT('المتعلم','Learner'))}</th><th>${esc(gT('المستوى والمحور','Level & Type'))}</th><th>${esc(gT('النتيجة والحالة','Score & Status'))}</th><th>${esc(gT('التاريخ','Date'))}</th><th>${esc(gT('إجراء المشرف','Admin Action'))}</th></tr></thead>
      <tbody>${rems.map((rm, idx) => {
        const pj = rm.plan_json || {};
        const focus = pj._focusCategory ? errCatLabel(pj._focusCategory) : ((rm.focus_categories || []).map(errCatLabel).join('، ') || gT('شامل','All'));
        const scoreStr = typeof pj._drillScore === 'number' ? `${pj._drillScore}/${pj._drillTotal || 0} ${pj._mastered ? '✓' : ''}` : gT('عرض فقط','Slides viewed');
        const badge = pj._adminImproved ? ' ✨' : '';
        return `<tr>
          <td><code style="font-size:11.5px">${esc(String(rm.anon_id || '').slice(0,14))}</code></td>
          <td><b>${esc(rm.level || 'A1')}</b> · ${esc(focus)}</td>
          <td>${esc(scoreStr + badge)}</td>
          <td>${esc(String(rm.created_at || '').slice(0,10))}</td>
          <td><button type="button" class="btn-ghost" style="padding:5px 10px;font-size:12px" onclick="openAdminRemedialEditor(${idx})">👁️ ${esc(gT('قراءة وتحسين','Inspect & Improve'))}</button></td>
        </tr>`;
      }).join('')}</tbody>`;
    remAdminBox.append(tbl);
  }
  wrap.append(remAdminBox);

  const errDetailBox = mk('div', null, 'remedial-card');
  errDetailBox.style.marginBottom = '20px';
  errDetailBox.innerHTML = `<h3 style="color:var(--ink);margin-bottom:12px">📋 ${esc(gT('سجل أخطاء الطلاب التفصيلي (المرصودة آليًا)','Detailed Student Error Log'))}</h3>`;
  if(!errs.length){
    errDetailBox.append(mk('p', gT('لا توجد أخطاء مرصودة حاليًا.','No open errors recorded yet.'), 'g-hint'));
  }else{
    const tbl = document.createElement('table');
    tbl.className = 'admin-table';
    tbl.innerHTML = `<thead><tr><th>${esc(gT('النوع','Category'))}</th><th>${esc(gT('السؤال / المطلوب','Prompt'))}</th><th>${esc(gT('إجابة الطالب','Student'))}</th><th>${esc(gT('الصواب','Expected'))}</th><th>${esc(gT('المتعلم','Learner'))}</th></tr></thead>
      <tbody>${errs.slice(0, 20).map(e => `<tr>
        <td><span class="err-badge">${esc(errCatLabel(e.category))}</span></td>
        <td>${esc(String(e.prompt_text || e.prompt || '').slice(0,70))}</td>
        <td style="color:var(--error)">${esc(e.student_answer || e.actual || '—')}</td>
        <td style="color:var(--success);font-weight:700">${esc(e.expected_answer || e.expected || '—')}</td>
        <td><code style="font-size:11px">${esc(String(e.anon_id || '').slice(0,10))}</code></td>
      </tr>`).join('')}</tbody>`;
    errDetailBox.append(tbl);
  }
  wrap.append(errDetailBox);

  const corrBox = mk('div', null, 'remedial-card');
  corrBox.style.marginBottom = '20px';
  corrBox.innerHTML = `<h3 style="color:var(--ink);margin-bottom:12px">🎓 ${esc(gT('مكتبة الدروس والخطط المعتمدة (عرض وتنزيل وتغذية RAG)','Approved Lessons Library — View & Download'))}</h3>`;
  if(!corrs.length){
    corrBox.append(mk('p', gT('لم يُعتمد أو يُعدّل درس بعد. اضغط «👍 ممتاز (اعتمد للتدريب)» أو «✏️ تعديل الدرس» في استوديو الذكاء، أو حسّن خطة علاجية هنا.','No approved lessons yet. Approve 👍 or edit any lesson in Studio.'), 'g-hint'));
  }else{
    const tbl = document.createElement('table');
    tbl.className = 'admin-table';
    tbl.innerHTML = `<thead><tr><th>${esc(gT('الموضوع','Topic'))}</th><th>${esc(gT('المستوى','Level'))}</th><th>${esc(gT('النوع / الملاحظات','Type / Notes'))}</th><th>${esc(gT('التاريخ','Date'))}</th><th>${esc(gT('عرض وتنزيل','View & Download'))}</th></tr></thead>
      <tbody>${corrs.map((c, idx) => `<tr>
        <td><b>${esc(c.topic || '')}</b></td>
        <td>${esc(c.level || '')}</td>
        <td>${esc((c.goal || '') + (c.teacher_notes ? ' · ' + c.teacher_notes : ''))}</td>
        <td>${esc(String(c.created_at || '').slice(0,10))}</td>
        <td style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="btn-ghost" style="padding:4px 9px;font-size:12px" onclick="openAdminApprovedLesson(${idx})">👁️ ${esc(gT('عرض','View'))}</button>
          <button type="button" class="btn-ghost" style="padding:4px 9px;font-size:12px" onclick="downloadAdminApprovedLesson(${idx},'doc')">⬇️ Word</button>
          <button type="button" class="btn-ghost" style="padding:4px 9px;font-size:12px" onclick="downloadAdminApprovedLesson(${idx},'txt')">📝 TXT</button>
        </td>
      </tr>`).join('')}</tbody>`;
    corrBox.append(tbl);
  }
  wrap.append(corrBox);

  if(profs.length){
    const profBox = mk('div', null, 'remedial-card');
    profBox.style.marginBottom = '20px';
    profBox.innerHTML = `<h3 style="color:var(--ink);margin-bottom:12px">👤 ${esc(gT('متابعة ملفات المتعلمين (مجهولة الهوية)','Tracked Learner Profiles'))}</h3>`;
    const tbl = document.createElement('table');
    tbl.className = 'admin-table';
    tbl.innerHTML = `<thead><tr><th>anon_id</th><th>${esc(gT('المستوى','Level'))}</th><th>${esc(gT('الأنشطة','Games'))}</th><th>${esc(gT('نقاط الضعف','Weak Focus'))}</th><th>${esc(gT('آخر تحديث','Updated'))}</th></tr></thead>
      <tbody>${profs.map(pr => {
        const wk = Object.entries(pr.weak_categories || {}).map(([k,v]) => `${errCatLabel(k)}(${v})`).join('، ') || '—';
        return `<tr><td><code style="font-size:11.5px">${esc(String(pr.anon_id||'').slice(0,14))}</code></td><td>${esc(pr.level||'A1')}</td><td>${esc(pr.games_count||0)}</td><td>${esc(wk)}</td><td>${esc(String(pr.updated_at||'').slice(0,10))}</td></tr>`;
      }).join('')}</tbody>`;
    profBox.append(tbl);
    wrap.append(profBox);
  }

  const logBox = mk('div', null, 'remedial-card');
  logBox.innerHTML = `<h3 style="color:var(--ink);margin-bottom:12px">⚡ ${esc(gT('سجل تفاعلات الذكاء الاصطناعي الأخيرة (عرض وتنزيل)','Recent AI Interactions Log — View & Download'))}</h3>`;
  if(!logs.length){
    logBox.append(mk('p', gT('لا توجد تفاعلات مسجلة بعد.','No interactions logged yet.'), 'g-hint'));
  }else{
    const tbl = document.createElement('table');
    tbl.className = 'admin-table';
    tbl.innerHTML = `<thead><tr><th>${esc(gT('الوضع','Mode'))}</th><th>${esc(gT('الموضوع','Topic'))}</th><th>${esc(gT('المستوى','Level'))}</th><th>${esc(gT('التقييم','Rating'))}</th><th>${esc(gT('عرض وتنزيل','View & Download'))}</th></tr></thead>
      <tbody>${logs.map((l, idx) => `<tr>
        <td>${esc(l.mode || '')}</td>
        <td>${esc(l.topic || '—')}</td>
        <td>${esc(l.level || '')}</td>
        <td>${l.rating === 1 ? '👍' : l.rating === -1 ? '👎' : '—'}</td>
        <td style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="btn-ghost" style="padding:4px 9px;font-size:12px" onclick="openAdminInteractionView(${idx})">👁️ ${esc(gT('عرض','View'))}</button>
          <button type="button" class="btn-ghost" style="padding:4px 9px;font-size:12px" onclick="downloadAdminInteractionDoc(${idx})">⬇️ Word</button>
        </td>
      </tr>`).join('')}</tbody>`;
    logBox.append(tbl);
  }
  wrap.append(logBox);
}

function openAdminInteractionView(idx){
  const l = window._admDashCache?.logs?.[idx];
  const overlay = document.getElementById('gameModalOverlay');
  const titleEl = document.getElementById('modalGameTitle');
  const badgeEl = document.getElementById('modalAgeBadge');
  const body = document.getElementById('modalGameBody');
  if(!l || !overlay || !body) return;
  const resp = l.ai_response || {};
  const fakeItem = { topic: l.topic || (resp.plan && resp.plan.title) || l.mode || 'مخرج ذكي', level: l.level || 'A1', goal: l.mode || '', teacher_notes: l.rating === 1 ? '👍' : '' };
  if(titleEl) titleEl.textContent = '⚡ ' + fakeItem.topic;
  if(badgeEl) badgeEl.textContent = `${fakeItem.level} · ${l.mode || 'AI'}`;
  body.replaceChildren();
  const bar = mk('div', null, 'sit-bar');
  bar.style.marginBottom = '14px';
  const bDoc = mk('button', '⬇️ ' + gT('تنزيل Word (.doc)','Download Word (.doc)'), 'btn-primary');
  bDoc.onclick = () => downloadAdminInteractionDoc(idx);
  const bApprove = mk('button', '🎓 ' + gT('اعتماد في مكتبة الدروس (RAG)','Approve to RAG Library'), 'btn-ai');
  bApprove.onclick = async () => {
    bApprove.disabled = true;
    await telemetryPost({ action:'save_teacher_edit', interactionId: (/^\d+$/.test(String(l.id||'')))?Number(l.id):null, topic:fakeItem.topic, level:fakeItem.level, ageGroup:'', goal:l.mode||'', original:resp, corrected:resp, notes:'Approved from Admin log' });
    playSound('success');
    showToast(gT('✅ تم اعتماد هذا التفاعل وإضافته لمكتبة الدروس وRAG!','✅ Approved & added to RAG library!'));
    closeGameModalDirect();
    initAdminPage(true);
  };
  bar.append(bDoc, bApprove);
  body.append(bar);
  const pre = mk('pre');
  pre.style.cssText = 'white-space:pre-wrap;font-family:inherit;background:var(--parchment-soft);padding:16px;border-radius:12px;border:1px solid var(--line);line-height:1.8;font-size:14px;max-height:60vh;overflow:auto';
  pre.dir = 'rtl';
  pre.textContent = (typeof resp.reply === 'string') ? resp.reply : formatApprovedRecordAsText(fakeItem, resp);
  body.append(pre);
  overlay.classList.add('open');
}

function downloadAdminInteractionDoc(idx){
  const l = window._admDashCache?.logs?.[idx];
  if(!l) return;
  const resp = l.ai_response || {};
  const fakeItem = { topic: l.topic || (resp.plan && resp.plan.title) || l.mode || 'roba-ai-output', level: l.level || 'A1', goal: l.mode || '', teacher_notes: '' };
  const txt = (typeof resp.reply === 'string') ? resp.reply : formatApprovedRecordAsText(fakeItem, resp);
  const safe = fakeItem.topic.replace(/[\\/:*?"<>|]/g,'-');
  const htmlBody = `<div dir="rtl" style="font-family:Amiri,Tahoma,sans-serif;line-height:1.9">${txt.split('\n').map(line => `<p>${esc(line)}</p>`).join('')}</div>`;
  downloadFile(safe + '.doc', buildWordHtmlDoc(fakeItem.topic, htmlBody), 'application/msword;charset=utf-8');
  showToast(gT('⬇️ تم تنزيل الملف بصيغة Word!','⬇️ Downloaded as Word!'));
}

function openAdminApprovedLesson(idx){
  const item = window._admDashCache?.corrs?.[idx];
  const overlay = document.getElementById('gameModalOverlay');
  const titleEl = document.getElementById('modalGameTitle');
  const badgeEl = document.getElementById('modalAgeBadge');
  const body = document.getElementById('modalGameBody');
  if(!item || !overlay || !body) return;
  const d = item.corrected_json || {};
  if(titleEl) titleEl.textContent = '🎓 ' + (item.topic || gT('درس معتمد','Approved Lesson'));
  if(badgeEl) badgeEl.textContent = (item.level || 'A2') + ' · ' + (item.goal || '');
  body.replaceChildren();
  const bar = mk('div', null, 'sit-bar');
  bar.style.marginBottom = '14px';
  const bDoc = mk('button', '⬇️ ' + gT('تنزيل Word (.doc)','Download Word (.doc)'), 'btn-primary');
  bDoc.onclick = () => downloadAdminApprovedLesson(idx, 'doc');
  const bTxt = mk('button', '📝 ' + gT('تنزيل نص (.txt)','Download Text (.txt)'), 'btn-ghost');
  bTxt.onclick = () => downloadAdminApprovedLesson(idx, 'txt');
  const bJson = mk('button', '📦 ' + gT('تنزيل JSON','Download JSON'), 'btn-ghost');
  bJson.onclick = () => downloadAdminApprovedLesson(idx, 'json');
  bar.append(bDoc, bTxt, bJson);
  body.append(bar);

  const pre = mk('pre');
  pre.style.cssText = 'white-space:pre-wrap;font-family:inherit;background:var(--parchment-soft);padding:16px;border-radius:12px;border:1px solid var(--line);line-height:1.8;font-size:14px;max-height:60vh;overflow:auto';
  pre.dir = 'rtl';
  pre.textContent = formatApprovedRecordAsText(item, d);
  body.append(pre);
  overlay.classList.add('open');
}

function formatApprovedRecordAsText(item, d){
  const lines = [`=== ${item.topic || 'درس معتمد في رُبى العربية'} ===`, `المستوى: ${item.level || ''} | الهدف: ${item.goal || ''} | الملاحظات: ${item.teacher_notes || ''}`, ''];
  if(d.plan && Array.isArray(d.plan.objectives)){
    lines.push('الأهداف:', ...d.plan.objectives.map(x => '- ' + x), '');
  }
  if(Array.isArray(d.vocabulary) && d.vocabulary.length){
    lines.push('المفردات:', ...d.vocabulary.map(v => `- ${v.word} (${v.meaningEn || ''}): ${v.sentenceAr || ''}`), '');
  }
  if(Array.isArray(d.dialogue) && d.dialogue.length){
    lines.push('الحوار:', ...d.dialogue.map(l => `${l.speaker}: ${l.text}`), '');
  }
  if(d.paragraph){ lines.push('الفقرة:', d.paragraph, ''); }
  if(d.grammar && d.grammar.title){ lines.push('القاعدة: ' + d.grammar.title, d.grammar.explanation || '', ''); }
  if(Array.isArray(d.presentationSlides) && d.presentationSlides.length){
    lines.push('شرائح العرض التعليمي:', ...d.presentationSlides.map((s,i) => `\n[شريحة ${i+1}] ${s.title}\n${s.body}\nالقاعدة الذهبية: ${s.keyTip || ''}`), '');
  }
  if(Array.isArray(d.drills) && d.drills.length){
    lines.push('التدريبات:', ...d.drills.map((q,i) => `${i+1}) ${q.question}\n   الإجابة الصحيحة: ${(q.options||[])[q.answerIndex] || ''}`), '');
  }
  if(d.teacherAdvice){ lines.push('توجيه المعلم:', d.teacherAdvice); }
  return lines.join('\n');
}

function downloadAdminApprovedLesson(idx, fmt){
  const item = window._admDashCache?.corrs?.[idx];
  if(!item) return;
  const d = item.corrected_json || {};
  const safe = (item.topic || 'roba-approved-lesson').replace(/[\\/:*?"<>|]/g,'-');
  if(fmt === 'json'){
    downloadFile(safe + '.json', JSON.stringify(d, null, 2), 'application/json;charset=utf-8');
    return;
  }
  const txt = formatApprovedRecordAsText(item, d);
  if(fmt === 'doc'){
    const htmlBody = `<div dir="rtl" style="font-family:Amiri,Tahoma,sans-serif;line-height:1.9">${txt.split('\n').map(l => `<p>${esc(l)}</p>`).join('')}</div>`;
    downloadFile(safe + '.doc', buildWordHtmlDoc(item.topic || 'Roba Lesson', htmlBody), 'application/msword;charset=utf-8');
  }else{
    downloadFile(safe + '.txt', txt, 'text/plain;charset=utf-8');
  }
  showToast(gT('⬇️ تم تنزيل الدرس المعتمد بنجاح!','⬇️ Approved lesson downloaded!'));
}

function openAdminRemedialEditor(idx){
  const rm = window._admDashCache?.rems?.[idx];
  const overlay = document.getElementById('gameModalOverlay');
  const titleEl = document.getElementById('modalGameTitle');
  const badgeEl = document.getElementById('modalAgeBadge');
  const body = document.getElementById('modalGameBody');
  if(!rm || !overlay || !body) return;
  const pj = JSON.parse(JSON.stringify(rm.plan_json || {}));
  const slides = ensureRemedialSlides(pj);
  const drills = Array.isArray(pj.drills) ? pj.drills : [];
  const focus = pj._focusCategory ? errCatLabel(pj._focusCategory) : gT('شامل','Comprehensive');

  if(titleEl) titleEl.textContent = '🩺 ' + gT('مراجعة وتحسين الخطة العلاجية','Review & Improve Remedial Plan');
  if(badgeEl) badgeEl.textContent = `${rm.level || 'A1'} · ${focus}`;
  body.replaceChildren();

  const wrap = mk('div');
  wrap.dir = 'rtl';
  wrap.innerHTML = `<p style="font-size:13px;color:#5b5346;margin-bottom:10px"><b>${esc(gT('المتعلم:','Learner:'))}</b> <code>${esc(rm.anon_id||'')}</code> · <b>${esc(gT('النتيجة المسجلة:','Drill Score:'))}</b> ${typeof pj._drillScore==='number' ? `${pj._drillScore}/${pj._drillTotal||drills.length}` : gT('لم تُحل التدريبات بعد','Not completed yet')}</p>
    <label style="font-weight:700;font-size:13px;display:block;margin-top:8px">${esc(gT('ملخص التشخيص (قابل للتعديل الشخصي):','Diagnosis Summary:'))}</label>
    <textarea id="admEdDiag" rows="2" class="sk-ta" style="min-height:60px;margin-top:4px">${esc(pj.diagnosisSummary || '')}</textarea>`;

  slides.slice(0, 2).forEach((s, si) => {
    const d = mk('div');
    d.style.cssText = 'margin-top:10px;padding:10px;background:var(--parchment-soft);border-radius:10px;border:1px solid var(--line)';
    d.innerHTML = `<b style="font-size:13px;color:var(--ink)">${esc(s.title || `شريحة ${si+1}`)}</b>
      <textarea id="admEdSlideBody_${si}" rows="2" class="sk-ta" style="min-height:54px;margin-top:6px">${esc(s.body || '')}</textarea>
      <input type="text" id="admEdSlideTip_${si}" value="${esc(s.keyTip || '')}" placeholder="القاعدة الذهبية" style="width:100%;margin-top:6px;padding:8px;border:1px solid var(--line);border-radius:8px;font-size:13px">`;
    wrap.append(d);
  });

  if(drills.length){
    const dPrev = mk('div');
    dPrev.style.cssText = 'margin-top:12px;padding:10px;background:#fff;border-radius:10px;border:1px solid var(--line);font-size:13px';
    dPrev.innerHTML = `<b>✍️ ${esc(gT('التدريبات المرفقة في الخطة:','Included Drills:'))}</b>` + drills.map((q,qi) => `<div style="margin-top:6px">${qi+1}) ${esc(q.question)} — <b style="color:var(--success)">✓ ${esc((q.options||[])[q.answerIndex]||'')}</b></div>`).join('');
    wrap.append(dPrev);
  }

  const advWrap = mk('div');
  advWrap.innerHTML = `<label style="font-weight:700;font-size:13px;display:block;margin-top:12px">👨‍🏫 ${esc(gT('توجيهك الشخصي للمعلم / المتعلم:','Your Personal Advice:'))}</label>
    <textarea id="admEdAdvice" rows="2" class="sk-ta" style="min-height:58px;margin-top:4px">${esc(pj.teacherAdvice || '')}</textarea>
    <label style="font-weight:700;font-size:13px;display:block;margin-top:8px">🧠 ${esc(gT('ملاحظات التحسين لتدريب مداد العربية (RAG):','Improvement Notes for Midad RAG:'))}</label>
    <input type="text" id="admEdNotes" value="${esc(pj._adminNotes || '')}" placeholder="مثال: أضف أمثلة أبسط على المطابقة..." style="width:100%;margin-top:4px;padding:8px;border:1px solid var(--line);border-radius:8px;font-size:13px">`;
  wrap.append(advWrap);

  const btnBar = mk('div');
  btnBar.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:14px';
  const saveBtn = mk('button', '💾 ' + gT('حفظ التحسين وتغذية ذكاء مداد (RAG)','Save Improvement & Train Midad (RAG)'), 'btn-primary');
  saveBtn.onclick = async () => {
    saveBtn.disabled = true;
    const updated = JSON.parse(JSON.stringify(pj));
    updated.diagnosisSummary = document.getElementById('admEdDiag')?.value.trim() || updated.diagnosisSummary;
    updated.presentationSlides = slides;
    [0, 1].forEach(si => {
      if(updated.presentationSlides[si]){
        updated.presentationSlides[si].body = document.getElementById(`admEdSlideBody_${si}`)?.value.trim() || updated.presentationSlides[si].body;
        updated.presentationSlides[si].keyTip = document.getElementById(`admEdSlideTip_${si}`)?.value.trim() || updated.presentationSlides[si].keyTip;
      }
    });
    updated.teacherAdvice = document.getElementById('admEdAdvice')?.value.trim() || updated.teacherAdvice;
    const notes = document.getElementById('admEdNotes')?.value.trim() || 'Admin personalized remedial plan';

    const tok = (document.getElementById('admTokenInput')?.value || '').trim();
    if(/^\d+$/.test(String(rm.id || '')) && ROBA_CONFIG.telemetryApi && location.protocol !== 'file:'){
      const r = await fetch(ROBA_CONFIG.telemetryApi, {
        method:'POST',
        headers: Object.assign({ 'Content-Type':'application/json' }, tok ? { 'x-roba-admin': tok } : {}),
        body: JSON.stringify({
          action: 'admin_improve_remedial',
          planId: Number(rm.id),
          level: rm.level || 'A1',
          topic: 'خطة علاجية: ' + focus,
          originalPlan: pj,
          updatedPlan: updated,
          adminNotes: notes,
          saveToRag: true
        })
      }).then(x => x.json()).catch(() => ({ ok:false }));
      if(!r.ok){
        saveBtn.disabled = false;
        showToast(gT('⚠️ تعذّر الحفظ — تحققي من ADMIN_TOKEN','⚠️ Save failed — check ADMIN_TOKEN'));
        return;
      }
    }else{
      saveTeacherEditRecord(pj, updated, notes);
      try{
        const hist = JSON.parse(localStorage.getItem('roba_remedial_history_v1') || '[]');
        const h = Array.isArray(hist) ? hist.find(x => x.id === rm.id) : null;
        if(h){ h.plan_json = Object.assign(updated, { _adminImproved:true, _adminNotes:notes }); localStorage.setItem('roba_remedial_history_v1', JSON.stringify(hist)); }
      }catch(e){}
    }
    playSound('success');
    showToast(gT('✅ تم حفظ تحسينك الشخصي وتغذية ذاكرة مداد (RAG)!','✅ Saved personal improvement to Midad RAG!'));
    closeGameModalDirect();
    initAdminPage(true);
  };
  btnBar.append(saveBtn);
  wrap.append(btnBar);
  body.append(wrap);
  overlay.classList.add('open');
}

function downloadAdminResultsCsv(){
  const c = window._admDashCache || {};
  const q = v => '"' + String(v ?? '').replace(/"/g,'""').replace(/[\r\n]+/g,' ') + '"';
  const rows = [['Section','ID / Learner','Topic / Category','Level','Score / Rating / Student Answer','Notes / Expected Answer','Date'].map(q).join(',')];

  (c.corrs || []).forEach(x => rows.push(['Approved Lesson', x.id || '', x.topic || '', x.level || '', x.goal || '', x.teacher_notes || '', String(x.created_at||'').slice(0,10)].map(q).join(',')));
  (c.rems || []).forEach(r => {
    const p = r.plan_json || {};
    const sc = typeof p._drillScore === 'number' ? `${p._drillScore}/${p._drillTotal||0}${p._mastered?' Mastered':''}` : 'Slides';
    rows.push(['Remedial Plan', r.anon_id || '', p._focusCategory || '', r.level || '', sc, p.diagnosisSummary || '', String(r.created_at||'').slice(0,10)].map(q).join(','));
  });
  (c.errs || []).forEach(e => rows.push(['Student Error', e.anon_id || '', e.category || '', e.level || '', e.student_answer || e.actual || '', `${e.prompt_text || e.prompt || ''} => ${e.expected_answer || e.expected || ''}`, String(e.created_at||'').slice(0,10)].map(q).join(',')));
  (c.logs || []).forEach(l => rows.push(['AI Interaction', l.id || '', `${l.mode||''}: ${l.topic||''}`, l.level || '', l.rating === 1 ? 'Positive' : l.rating === -1 ? 'Negative' : 'Unrated', '', String(l.created_at||'').slice(0,10)].map(q).join(',')));

  downloadFile('roba-academy-results.csv', '\uFEFF' + rows.join('\n'), 'text/csv;charset=utf-8');
  showToast(gT('📊 تم تنزيل تقرير النتائج الشامل (CSV)!','📊 Full results report downloaded (CSV)!'));
}

async function downloadTrainingJsonl(){
  const tok = (document.getElementById('admTokenInput')?.value || '').trim();
  if(ROBA_CONFIG.telemetryApi && location.protocol !== 'file:'){
    try{
      const r = await fetch(ROBA_CONFIG.telemetryApi + '?action=export_jsonl', {
        headers: tok ? { 'x-roba-admin': tok } : {}
      });
      const ct = r.headers.get('content-type') || '';
      if(r.ok && ct.includes('ndjson')){
        const txt = await r.text();
        if(txt.trim()){
          downloadFile('roba-gemini-training.jsonl', txt, 'application/x-ndjson;charset=utf-8');
          showToast(gT('⬇️ تم تصدير ملف تدريب Gemini السحابي!','⬇️ Exported cloud Gemini JSONL dataset!'));
          return;
        }
      }
    }catch(e){}
  }
  const store = getLocalTrainingStore();
  const lines = [];
  store.corrections.forEach(c => {
    lines.push(JSON.stringify({
      contents: [
        { role:'user', parts:[{ text:`صمّم درسًا متكاملًا في العربية الفصحى لموضوع «${c.topic}» لمستوى ${c.level}.` }] },
        { role:'model', parts:[{ text: JSON.stringify(c.corrected_json || {}) }] }
      ]
    }));
  });
  store.interactions.filter(x => x.rating === 1).forEach(g => {
    lines.push(JSON.stringify({
      contents: [
        { role:'user', parts:[{ text: JSON.stringify({ mode:g.mode, topic:g.topic, level:g.level, input:g.request_payload }) }] },
        { role:'model', parts:[{ text: JSON.stringify(g.ai_response || {}) }] }
      ]
    }));
  });
  if(!lines.length){
    showToast(gT('لا توجد أمثلة مقيمة 👍 أو معدّلة بعد للتصدير — قيّم توليدًا أو عدّل درسًا أولًا.','No 👍 rated outputs or teacher edits yet to export.'));
    return;
  }
  downloadFile('roba-gemini-training-local.jsonl', lines.join('\n'), 'application/x-ndjson;charset=utf-8');
  showToast(gT('⬇️ تم تصدير بيانات التدريب بصيغة Gemini JSONL!','⬇️ Exported Gemini JSONL training file!'));
}

async function syncLocalDataToCloud(btn){
  if(btn){ btn.disabled = true; btn.textContent = '⏳ ' + gT('جارٍ المزامنة…','Syncing…'); }
  const store = getLocalTrainingStore();
  const errs = getStudentErrors().filter(e => !e.resolved);
  let localRems = [];
  try{ localRems = JSON.parse(localStorage.getItem('roba_remedial_history_v1') || '[]'); if(!Array.isArray(localRems)) localRems = []; }catch(e){ localRems = []; }
  let synced = 0;
  try{
    for(const e of errs.slice(-30)){
      const r = await telemetryPost({ action:'log_error', category:e.category, source:e.source, level:e.level, prompt:e.prompt, expected:e.expected, actual:e.actual, severity:e.severity });
      if(r && r.ok) synced++;
    }
    for(const it of store.interactions.slice(-20)){
      const r = await telemetryPost({ action:'log_interaction', mode:it.mode, topic:it.topic, level:it.level, request:it.request_payload, response:it.ai_response });
      if(r && r.ok){
        synced++;
        if(it.rating && r.id){
          await telemetryPost({ action:'rate_interaction', interactionId:r.id, rating:it.rating });
        }
      }
    }
    for(const c of store.corrections.slice(-15)){
      const r = await telemetryPost({ action:'save_teacher_edit', topic:c.topic, level:c.level, ageGroup:c.age_group, goal:c.goal, original:c.original_json, corrected:c.corrected_json, notes:c.teacher_notes });
      if(r && r.ok) synced++;
    }
    for(const rm of localRems.slice(-15)){
      const r = await telemetryPost({ action:'save_remedial', level:rm.level, focusCategories:rm.focus_categories, plan:rm.plan_json });
      if(r && r.ok) synced++;
    }
    if(synced > 0){
      playSound('success');
      showToast(gT(`✓ تم رفع ${synced} سجلًا إلى سحابة Supabase بنجاح!`, `✓ Synced ${synced} records to Supabase!`));
    }else{
      showToast(gT('⚠️ تعذّر الحفظ في Supabase — تحققي من مفتاح service_role في Vercel.','⚠️ Failed to write to Supabase — verify your service_role key in Vercel.'));
    }
  }finally{
    if(btn){ btn.disabled = false; btn.textContent = '⬆️ ' + gT('مزامنة السجل المحلي للسحابة','Sync Local Data to Cloud'); }
    initAdminPage(true);
  }
}
