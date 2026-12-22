import type { Locale } from "@/types/curriculum";

export interface Dictionary {
  brandTagline: string;
  navHome: string;
  navMethod: string;
  navLevels: string;
  navGrammar: string;
  navPlacement: string;
  navGenerator: string;
  heroEyebrow: string;
  heroTitle: string;
  heroAccent: string;
  heroSubtitle: string;
  ctaStart: string;
  ctaMethod: string;
  ctaPlacement: string;
  sectionLevelsTitle: string;
  sectionLevelsSubtitle: string;
  previewUnitBadge: string;
  openUnit: string;
  digitalBooksIncluded: string;
  unitsLabel: string;
  wordsPerUnitLabel: string;
  methodHeading: string;
  methodSubheading: string;
  inputLabel: string;
  outputLabel: string;
  reviewLabel: string;
  formulaInput: string;
  formulaOutput: string;
  formulaReview: string;
  listenTitle: string;
  listenDesc: string;
  shadowTitle: string;
  shadowDesc: string;
  readTitle: string;
  readDesc: string;
  vocabTitle: string;
  vocabDesc: string;
  speakTitle: string;
  speakDesc: string;
  reviewTitle: string;
  reviewDesc: string;
  sessionTimer: string;
  nowListening: string;
  listenTip: string;
  quickTip: string;
  speed: string;
  repeat: string;
  restart: string;
  shadowMode: string;
  shadowStop: string;
  hidePassage: string;
  showPassage: string;
  passageHiddenTitle: string;
  passageHiddenHint: string;
  grammarFocus: string;
  viewGrammarGuide: string;
  tabVocabulary: string;
  tabWordTracking: string;
  tabSpeakingPrompts: string;
  printUnit: string;
  practiceWithAi: string;
  meaningLabel: string;
  exampleLabel: string;
  arabicHintLabel: string;
  allAudio: string;
  trackingRule: string;
  colWord: string;
  colPos: string;
  colUses: string;
  colProgress: string;
  colExampleUsed: string;
  activated: string;
  filterAll: string;
  filterInProgress: string;
  filterActivated: string;
  unitProgressLabel: string;
  promptsInstruction: string;
  voiceRecordStart: string;
  voiceRecordStop: string;
  aiTitle: string;
  aiSubtitle: string;
  aiPlaceholder: string;
  aiSend: string;
  aiGrammarFix: string;
  aiNaturalUpgrade: string;
  aiDetectedWords: string;
  aiModeLocal: string;
  coreTrack: string;
  continuationTrack: string;
  finishAudioComplete: string;
  audioCompletedBadge: string;
  printSheetTitle: string;
  printNow: string;
  backToUnit: string;
}

const en: Dictionary = {
  brandTagline: "From input to active speaking",
  navHome: "Home",
  navMethod: "Method",
  navLevels: "Levels",
  navGrammar: "Grammar in Context",
  navPlacement: "Placement Test",
  navGenerator: "AI Unit Generator",
  heroEyebrow: "One System · A2 → C1 · 45-Minute Sessions",
  heroTitle: "Turn what you know into what",
  heroAccent: "you can use.",
  heroSubtitle:
    "Follow the complete Read to Speak loop in one study session: Listen first, Shadow the native rhythm, Read aloud, activate every word 5 times, and speak with your AI Study Partner.",
  ctaStart: "Start B1 Core Unit 01",
  ctaMethod: "Explore the 6-Step Method",
  ctaPlacement: "Take Placement Test",
  sectionLevelsTitle: "Practice online. Master A2 → C1.",
  sectionLevelsSubtitle: "Choose your CEFR tier. Every tool — AI partner, print sheets, and review units — is fully unlocked.",
  previewUnitBadge: "Featured Unit",
  openUnit: "Open Unit",
  digitalBooksIncluded: "2 books included",
  unitsLabel: "units",
  wordsPerUnitLabel: "words/unit",
  methodHeading: "How to Use Read to Speak",
  methodSubheading: "Input comes first. Output comes second. Review reinforces both.",
  inputLabel: "INPUT",
  outputLabel: "OUTPUT",
  reviewLabel: "REVIEW",
  formulaInput: "Listen · Shadow · Read = INPUT",
  formulaOutput: "Active Vocabulary · Speak = OUTPUT",
  formulaReview: "Review reinforces both",
  listenTitle: "01. Listen",
  listenDesc: "Before reading anything, listen 3–5 times. Focus on pronunciation, rhythm, stress, and natural intonation.",
  shadowTitle: "02. Shadow",
  shadowDesc: "Play the audio again and shadow the speaker 3–5 times, imitating connected speech and natural flow.",
  readTitle: "03. Read",
  readDesc: "Reveal the passage and read aloud on your own while keeping the rhythm you absorbed from listening.",
  vocabTitle: "04. Build Active Vocabulary",
  vocabDesc: "Study each word with meaning, example, and Arabic hint. Tick 5 real uses in the Word Tracking Grid to activate it.",
  speakTitle: "05. Speak",
  speakDesc: "Answer the 4 personal speaking prompts aloud and practice with the AI Study Partner using target words naturally.",
  reviewTitle: "06. Review",
  reviewDesc: "After every 3 units, complete a Review unit that recycles vocabulary, grammar, reading, and speaking.",
  sessionTimer: "45-min Session",
  nowListening: "Now Listening",
  listenTip: "Listen 3–5 times for the best results.",
  quickTip: "Quick tip · Listen once for the idea, then listen again and say the words in your own voice.",
  speed: "Speed",
  repeat: "Repeat",
  restart: "Restart",
  shadowMode: "Shadow Mode",
  shadowStop: "Stop Shadowing",
  hidePassage: "Hide passage",
  showPassage: "Show passage (1st Test)",
  passageHiddenTitle: "Passage hidden for Listening-First training",
  passageHiddenHint: "Listen and shadow first before reading the text so your brain learns the real pronunciation first.",
  grammarFocus: "Grammar Focus",
  viewGrammarGuide: "Open Grammar in Context",
  tabVocabulary: "Vocabulary",
  tabWordTracking: "Word Tracking",
  tabSpeakingPrompts: "Speaking Prompts",
  printUnit: "Print Unit",
  practiceWithAi: "Practice with AI",
  meaningLabel: "Meaning",
  exampleLabel: "Example",
  arabicHintLabel: "Arabic hint",
  allAudio: "All",
  trackingRule: "Each word has five marks. Tick one box every time you use it in real speaking or writing — 5 marks means Activated.",
  colWord: "Word",
  colPos: "Part of speech",
  colUses: "Uses (aim for 5)",
  colProgress: "Progress",
  colExampleUsed: "Example I used it",
  activated: "Activated",
  filterAll: "All",
  filterInProgress: "In Progress",
  filterActivated: "Activated",
  unitProgressLabel: "Unit progress",
  promptsInstruction: "Speak aloud and try to use as many of the unit's words as you can, naturally.",
  voiceRecordStart: "Speak Answer",
  voiceRecordStop: "Stop Recording",
  aiTitle: "AI Study Partner",
  aiSubtitle: "Talk or type — it fixes grammar, upgrades phrasing, and auto-credits your target words.",
  aiPlaceholder: "Type or speak your answer using the unit's words...",
  aiSend: "Send",
  aiGrammarFix: "Grammar Correction",
  aiNaturalUpgrade: "More Natural Way to Say It",
  aiDetectedWords: "Target Words Used & Credited",
  aiModeLocal: "Local Coach Mode (add GEMINI_API_KEY or OPENAI_API_KEY in .env.local for live LLM)",
  coreTrack: "Core Track",
  continuationTrack: "Continuation",
  finishAudioComplete: "Mark listening complete",
  audioCompletedBadge: "Listening Done",
  printSheetTitle: "Printable Practice Sheet",
  printNow: "Print / Save as PDF",
  backToUnit: "Back to Unit",
};

const ar: Dictionary = {
  brandTagline: "من المُدخَل إلى التحدّث الفعّال",
  navHome: "الرئيسية",
  navMethod: "المنهجية",
  navLevels: "المستويات",
  navGrammar: "القواعد في السياق",
  navPlacement: "اختبار المستوى",
  navGenerator: "مولّد الوحدات",
  heroEyebrow: "نظام واحد · من A2 إلى C1 · جلسة 45 دقيقة",
  heroTitle: "حوّل ما تعرفه إلى لغة",
  heroAccent: "تستطيع استخدامها.",
  heroSubtitle:
    "طبّق حلقة Read to Speak الكاملة في نفس جلسة المذاكرة: استمع أولاً، ظلّل النطق الطبيعي، اقرأ بصوت عالٍ، فعّل كل كلمة 5 مرات، وتحدّث مع شريك الذكاء الاصطناعي.",
  ctaStart: "ابدأ وحدة B1 Core رقم 01",
  ctaMethod: "استكشف خطوات المنهج الستة",
  ctaPlacement: "اختبار تحديد المستوى",
  sectionLevelsTitle: "تدرّب أونلاين وتدرّج من A2 إلى C1.",
  sectionLevelsSubtitle: "اختر مستواك. جميع الأدوات مفتوحة بالكامل: شريك AI، أوراق الطباعة، ووحدات المراجعة.",
  previewUnitBadge: "وحدة متاحة",
  openUnit: "افتح الوحدة",
  digitalBooksIncluded: "كتابين ضمن المسار",
  unitsLabel: "وحدة",
  wordsPerUnitLabel: "كلمة/وحدة",
  methodHeading: "كيف تستخدم نظام Read to Speak",
  methodSubheading: "المُدخَل أولاً، المُخرَج ثانياً، والمراجعة تُعزّز الاثنين.",
  inputLabel: "المُدخَل",
  outputLabel: "المُخرَج",
  reviewLabel: "المراجعة",
  formulaInput: "استمع · ظلِّل · اقرأ = المُدخَل",
  formulaOutput: "فعّل مفرداتك · تحدّث = المُخرَج",
  formulaReview: "المراجعة تُعزّز الاثنين",
  listenTitle: "01. استمع",
  listenDesc: "قبل أن تقرأ أي شيء، استمع 3–5 مرات وركّز على النطق والإيقاع والنبر الطبيعي.",
  shadowTitle: "02. ظلِّل (Shadow)",
  shadowDesc: "شغّل الصوت وكرّر بالتزامن مع المتحدث 3–5 مرات لتقليد الكلام المتصل والنبرة الطبيعية.",
  readTitle: "03. اقرأ",
  readDesc: "أظهر القطعة واقرأها بصوت عالٍ بنفس الإيقاع الذي التقطته من الاستماع.",
  vocabTitle: "04. فعّل مفرداتك",
  vocabDesc: "ادرس الكلمات مع المعنى والمثال والتلميح العربي، وعلّم على 5 استخدامات حقيقية في شبكة التتبع لتفعيل الكلمة.",
  speakTitle: "05. تحدّث",
  speakDesc: "أجب عن أسئلة التحدث الأربعة بصوت عالٍ وتدرّب مع شريك الذكاء الاصطناعي باستخدام كلمات الوحدة طبيعياً.",
  reviewTitle: "06. راجع",
  reviewDesc: "بعد كل 3 وحدات، أكمل وحدة مراجعة لإعادة تدوير الكلمات والقواعد والقراءة والتحدث.",
  sessionTimer: "جلسة 45 دقيقة",
  nowListening: "قيد الاستماع",
  listenTip: "استمع 3–5 مرات للحصول على أفضل نتيجة.",
  quickTip: "نصيحة سريعة · استمع مرة لفهم الفكرة، ثم أعد الاستماع وردّد الكلمات بصوتك.",
  speed: "السرعة",
  repeat: "التكرار",
  restart: "إعادة من البداية",
  shadowMode: "وضع التظليل",
  shadowStop: "إيقاف التظليل",
  hidePassage: "إخفاء القطعة",
  showPassage: "إظهار القطعة (الاختبار الأول)",
  passageHiddenTitle: "القطعة مخفية لتطبيق قاعدة الاستماع أولاً",
  passageHiddenHint: "لا تبدأ بالقراءة! استمع وظلِّل أولاً حتى يتعلّم عقلك النطق الصحيح قبل رؤية النص.",
  grammarFocus: "التركيز النحوي",
  viewGrammarGuide: "فتح درس القواعد في السياق",
  tabVocabulary: "المفردات",
  tabWordTracking: "شبكة تتبّع الكلمات",
  tabSpeakingPrompts: "أسئلة التحدث",
  printUnit: "طباعة الوحدة",
  practiceWithAi: "تدرّب مع AI",
  meaningLabel: "المعنى",
  exampleLabel: "مثال",
  arabicHintLabel: "تلميح عربي",
  allAudio: "الكل",
  trackingRule: "لكل كلمة 5 مربعات. علّم مربعاً عند كل استخدام حقيقي في الكلام أو الكتابة — 5 علامات تعني أن الكلمة أصبحت مفعّلة.",
  colWord: "الكلمة",
  colPos: "النوع",
  colUses: "الاستخدامات (الهدف 5)",
  colProgress: "التقدّم",
  colExampleUsed: "مثال استخدمتها فيه",
  activated: "مفعّلة",
  filterAll: "الكل",
  filterInProgress: "قيد التفعيل",
  filterActivated: "مفعّلة",
  unitProgressLabel: "تقدّم الوحدة",
  promptsInstruction: "تحدّث بصوت عالٍ وحاول استخدام أكبر عدد ممكن من كلمات الوحدة بشكل طبيعي.",
  voiceRecordStart: "سجّل إجابتك صوتياً",
  voiceRecordStop: "إيقاف التسجيل",
  aiTitle: "شريك المذاكرة الذكي",
  aiSubtitle: "تحدّث أو اكتب — يصحّح أخطاءك، يحسّن صياغتك لتبدو طبيعية، ويحتسب الكلمات المستخدمة تلقائياً.",
  aiPlaceholder: "اكتب أو تحدّث بإجابتك باستخدام كلمات الوحدة...",
  aiSend: "إرسال",
  aiGrammarFix: "تصحيح القواعد",
  aiNaturalUpgrade: "صياغة أكثر طبيعية",
  aiDetectedWords: "كلمات الوحدة التي استخدمتها واحتُسبت لك",
  aiModeLocal: "وضع المدرب المحلي (أضف GEMINI_API_KEY أو OPENAI_API_KEY في .env.local للربط المباشر بـ LLM)",
  coreTrack: "الجزء الأساسي",
  continuationTrack: "التتمة",
  finishAudioComplete: "اعتماد إتمام الاستماع",
  audioCompletedBadge: "اكتمل الاستماع",
  printSheetTitle: "ورقة التدريب القابلة للطباعة",
  printNow: "طباعة / حفظ كـ PDF",
  backToUnit: "العودة للوحدة",
};

export function getDictionary(locale: Locale): Dictionary {
  return locale === "ar" ? ar : en;
}
