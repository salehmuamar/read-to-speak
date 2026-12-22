import type { GrammarLesson } from "@/types/curriculum";

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: "contrast-but-however",
    bookNumber: 1,
    level: "B1",
    title: "Contrast with 'but' and 'however'",
    arabicTitle: "التباين باستخدام 'but' و 'however'",
    summary:
      "Use 'but' inside a single sentence to link two contrasting ideas. Use 'However,' at the start of a new sentence for a stronger, more thoughtful contrast.",
    arabicSummary:
      "نستخدم 'but' داخل جملة واحدة للربط بين فكرتين متعارضتين، بينما نستخدم 'However,' في بداية جملة جديدة لإبراز التباين بشكل أقوى وأكثر وضوحاً.",
    pattern: "Clause A, but Clause B.  |  Sentence A. However, Sentence B.",
    examples: [
      {
        sentence: "Resilience sounds natural, but it is actually a skill you build over time.",
        note: "Single sentence contrast using a comma before 'but'.",
      },
      {
        sentence: "Setbacks hurt at first. However, they often teach us what we need to adjust.",
        note: "Strong contrast starting a new sentence followed by a comma.",
      },
    ],
    commonMistake: {
      wrong: "He was tired, however he kept practicing.",
      right: "He was tired. However, he kept practicing.",
      tip: "Do not join two independent clauses with only a comma and 'however' — use a period or semicolon.",
    },
  },
  {
    id: "purpose-in-order-to-so-that",
    bookNumber: 1,
    level: "B1",
    title: "Expressing Purpose: 'in order to' vs 'so that'",
    arabicTitle: "التعبير عن الهدف: 'in order to' و 'so that'",
    summary:
      "Follow 'in order to' with a base verb (infinitive). Follow 'so that' with a subject + modal/verb clause.",
    arabicSummary:
      "يتبع 'in order to' فعل مجرد (المصدر)، بينما يتبع 'so that' فاعل + فعل (جملة كاملة).",
    pattern: "in order to + base verb  |  so that + subject + can/will/verb",
    examples: [
      {
        sentence: "I shadow the audio three times in order to match the speaker's rhythm.",
        note: "Uses base verb 'match' directly.",
      },
      {
        sentence: "I hide the passage first so that my brain learns the real pronunciation.",
        note: "Uses a full clause: 'my brain learns'.",
      },
    ],
    commonMistake: {
      wrong: "I practice daily in order to I speak faster.",
      right: "I practice daily so that I can speak faster.",
      tip: "Whenever you include a subject after the connector, switch to 'so that'.",
    },
  },
  {
    id: "rhetorical-questions",
    bookNumber: 2,
    level: "B1",
    title: "Rhetorical Questions for Engaging Speaking",
    arabicTitle: "الأسئلة البلاغية لجعل حديثك أكثر تشويقاً",
    summary:
      "Rhetorical questions pull listeners into your thought process. You ask them not to wait for an answer, but to highlight an idea before answering it yourself.",
    arabicSummary:
      "الأسئلة البلاغية تجذب انتباه المستمع ولا تنتظر إجابة مباشرة، بل تُمهّد لفكرتك الرئيسية وتُقوّي تأثيرها.",
    pattern: "Have you ever noticed...? / What if...? / Why do we keep...?",
    examples: [
      {
        sentence: "Why do we often chase goals that don't actually make us happy? Because we copy other people.",
        note: "Sets up a sharp personal insight.",
      },
      {
        sentence: "What can I learn from this setback? That question changes everything.",
        note: "Shifts focus from emotion to action.",
      },
    ],
    commonMistake: {
      wrong: "Do you want to know why I am late. Traffic was bad.",
      right: "Why was I late? Honestly, traffic was completely stuck.",
      tip: "Keep the question brief, punchy, and follow it immediately with your main point.",
    },
  },
  {
    id: "conditionals-real-hypothetical",
    bookNumber: 2,
    level: "B1+",
    title: "Conditionals with 'if' (Real & Hypothetical)",
    arabicTitle: "الجمل الشرطية مع 'if' (الواقعية والافتراضية)",
    summary:
      "Use the 1st Conditional (if + present, will + verb) for realistic future outcomes, and the 2nd Conditional (if + past, would + verb) for imagined scenarios.",
    arabicSummary:
      "استخدم الشرط الأول للأحداث الواقعية المحتملة مستقبلاً، والشرط الثاني للسيناريوهات الافتراضية أو الخيالية.",
    pattern: "Real: If + present, will + verb  |  Hypothetical: If + past, would + verb",
    examples: [
      {
        sentence: "If you use a new word five times, it will become part of your active speaking.",
        note: "Real, predictable cause and effect.",
      },
      {
        sentence: "If I had an extra hour every morning, I would practice shadowing before work.",
        note: "Hypothetical reflection on a wish or alternate routine.",
      },
    ],
    commonMistake: {
      wrong: "If I will have time, I would read more.",
      right: "If I have time, I will read more.",
      tip: "Never put 'will' inside the 'if' clause for standard conditionals.",
    },
  },
  {
    id: "not-only-but-also",
    bookNumber: 3,
    level: "B2",
    title: "Emphasis with 'not just ... but also'",
    arabicTitle: "التأكيد باستخدام 'not just ... but also'",
    summary:
      "Pairs two related benefits or ideas while highlighting that the second point goes even further than the first.",
    arabicSummary:
      "يربط بين فكرتين أو فائدتين لإبراز أن النقطة الثانية تضيف قيمة أعمق أو أهم من الأولى.",
    pattern: "Subject + verb + not just [A], but also [B].",
    examples: [
      {
        sentence: "Shadowing improves not just your pronunciation, but also your listening speed.",
        note: "Balances two noun phrases cleanly.",
      },
      {
        sentence: "Our brain does not just record reality, but also actively interprets every signal.",
        note: "Parallel verb phrases keep the sentence sharp.",
      },
    ],
    commonMistake: {
      wrong: "It is not just helpful, but also it saves time.",
      right: "It is not just helpful, but it also saves time.",
      tip: "Keep both halves grammatically parallel (noun with noun, adjective with adjective).",
    },
  },
  {
    id: "distinguishing-abstract-claims",
    bookNumber: 4,
    level: "C1",
    title: "Framing Academic & Critical Distinctions",
    arabicTitle: "صياغة الفروقات الدقيقة والنقدية (C1)",
    summary:
      "High-level speakers contrast two theories cleanly using 'distinguish between X and Y', 'the view that...', and appositive definitions.",
    arabicSummary:
      "المتحدثون بمستوى C1 يميّزون بين النظريات والآراء بدقة عبر تراكيب مثل 'distinguish between' وشرح المصطلحات داخل الجملة.",
    pattern: "distinguish between [A], the view that [...], and [B], the view that [...].",
    examples: [
      {
        sentence: "Philosophers distinguish between hard determinism, the view that events are fixed, and compatibilism, the view that choice can coexist with prior causes.",
        note: "Uses balanced appositive clauses for crystal-clear precision.",
      },
    ],
    commonMistake: {
      wrong: "We must distinguish determinism with compatibilism.",
      right: "We must distinguish between determinism and compatibilism.",
      tip: "Always pair 'distinguish between' with 'and' (never 'with').",
    },
  },
  {
    id: "a2-going-to-will",
    bookNumber: 1,
    level: "A2",
    title: "Future Forms: 'going to' vs 'will'",
    arabicTitle: "المستقبل باستخدام 'going to' و 'will'",
    summary:
      "Use 'be going to' for plans and intentions you already decided. Use 'will' for quick decisions made at the moment of speaking and simple promises.",
    arabicSummary:
      "نستخدم 'going to' للخطط والنوايا المقررة مسبقاً، ونستخدم 'will' للقرارات السريعة لحظة الكلام والوعود.",
    pattern: "Plan: am/is/are going to + verb  |  Instant decision: will + verb",
    examples: [
      {
        sentence: "I am going to wake up at 6:30 tomorrow and study for 45 minutes.",
        note: "Already planned routine.",
      },
      {
        sentence: "Oh, it is raining! I will take an umbrella.",
        note: "Decision made right now.",
      },
    ],
    commonMistake: {
      wrong: "Tomorrow I will visit my aunt — I already bought the tickets.",
      right: "Tomorrow I am going to visit my aunt — I already bought the tickets.",
      tip: "When a plan is already decided, prefer 'going to' (or present continuous).",
    },
  },
  {
    id: "a2-past-simple-continuous",
    bookNumber: 1,
    level: "A2",
    title: "Past Simple vs Past Continuous",
    arabicTitle: "الماضي البسيط مقابل الماضي المستمر",
    summary:
      "Use Past Continuous (was/were + -ing) for a background action in progress, and Past Simple for a shorter event that happened or interrupted it.",
    arabicSummary:
      "نستخدم الماضي المستمر للحدث الخلفي المستمر، والماضي البسيط للحدث القصير الذي قطعه أو وقع أثناءه.",
    pattern: "While I was [verb-ing], [Subject] [past verb].",
    examples: [
      {
        sentence: "While we were walking to the station, the sky suddenly turned dark.",
        note: "Background walking interrupted by the weather change.",
      },
      {
        sentence: "I was packing my bag when my friend called with a surprise.",
        note: "Uses 'when' right before the shorter past simple action.",
      },
    ],
    commonMistake: {
      wrong: "When I walked home, I saw a stray cat.",
      right: "While I was walking home, I saw a stray cat.",
      tip: "Put the longer background action in the continuous form.",
    },
  },
  {
    id: "a2-comparatives-superlatives",
    bookNumber: 1,
    level: "A2",
    title: "Comparatives & Superlatives",
    arabicTitle: "صيغ المقارنة والتفضيل",
    summary:
      "Use '-er / more ... than' to compare two things. Use 'the -est / the most ...' to single out the top one in a group.",
    arabicSummary:
      "نستخدم المقارنة للمقارنة بين شيئين، والتفضيل لتحديد الأفضل أو الأعلى ضمن مجموعة.",
    pattern: "Short: faster than / the fastest  |  Long: more comfortable than / the most comfortable",
    examples: [
      {
        sentence: "A bright kitchen feels bigger than a dark one.",
        note: "Short adjective + -er + than.",
      },
      {
        sentence: "My reading corner is the most peaceful spot in the whole apartment.",
        note: "Long adjective preceded by 'the most'.",
      },
    ],
    commonMistake: {
      wrong: "This chair is more better than the old one.",
      right: "This chair is much better than the old one.",
      tip: "Never use 'more' with irregular comparatives like 'better' or 'worse'.",
    },
  },
  {
    id: "b1p-modals-deduction",
    bookNumber: 2,
    level: "B1+",
    title: "Modals of Deduction: must, might, can't",
    arabicTitle: "أفعال الاستنتاج: must و might و can't",
    summary:
      "Use 'must' when you are almost certain something is true, 'might/could' when it is possible, and 'can't' when you are sure it is impossible.",
    arabicSummary:
      "نستخدم 'must' عند شبه اليقين بالإثبات، و'might' للاحتمال، و'can't' عند شبه اليقين بالنفي.",
    pattern: "Subject + must / might / can't + base verb (or be + adj/noun).",
    examples: [
      {
        sentence: "He hasn't checked his phone for hours — he must be deeply focused.",
        note: "Strong positive deduction from evidence.",
      },
      {
        sentence: "She might feel hesitant because the tone sounded overly formal.",
        note: "Tentative guess leaving room for doubt.",
      },
    ],
    commonMistake: {
      wrong: "He didn't answer, so he mustn't be at home.",
      right: "He didn't answer, so he can't be at home.",
      tip: "For negative deduction (opposite of 'must'), always use 'can't', not 'mustn't'.",
    },
  },
  {
    id: "b1p-defining-relative-clauses",
    bookNumber: 2,
    level: "B1+",
    title: "Relative Clauses: who, which, where, that",
    arabicTitle: "جمل الوصل: who و which و where و that",
    summary:
      "Connect descriptions smoothly into a single sentence using 'who' for people, 'which/that' for things, and 'where' for places.",
    arabicSummary:
      "اربط أوصافك بسلاسة في جملة واحدة باستخدام 'who' للأشخاص، و'which/that' للأشياء، و'where' للأماكن.",
    pattern: "The café [where I study] ...  |  People [who listen well] ...",
    examples: [
      {
        sentence: "A neighborhood where people greet each other immediately feels safer.",
        note: "'where' replaces 'in that place'.",
      },
      {
        sentence: "It is the kind of atmosphere that invites long, honest conversations.",
        note: "Defining relative clause needs no commas.",
      },
    ],
    commonMistake: {
      wrong: "The café where I met him there was very cozy.",
      right: "The café where I met him was very cozy.",
      tip: "Do not repeat 'there' or 'it' inside a relative clause.",
    },
  },
  {
    id: "b2-despite-although",
    bookNumber: 3,
    level: "B2",
    title: "Concession: although vs despite / in spite of",
    arabicTitle: "التعبير عن التنازل: although مقابل despite",
    summary:
      "Follow 'although / even though' with a full clause (subject + verb). Follow 'despite / in spite of' with a noun, pronoun, or -ing phrase.",
    arabicSummary:
      "يتبع 'although' جملة كاملة (فاعل + فعل)، بينما يتبع 'despite' أو 'in spite of' اسم أو فعل مضاف إليه -ing.",
    pattern: "Although + S + V, ...  |  Despite + noun / -ing / the fact that..., ...",
    examples: [
      {
        sentence: "Although the project faced severe delays, the team stayed committed.",
        note: "Full clause after 'Although'.",
      },
      {
        sentence: "Despite feeling exhausted, she delivered a persuasive presentation.",
        note: "Gerund phrase directly after 'Despite'.",
      },
    ],
    commonMistake: {
      wrong: "Despite of the rain, we kept running.",
      right: "Despite the rain, we kept running.",
      tip: "Never put 'of' after 'despite' — say 'despite' OR 'in spite of'.",
    },
  },
  {
    id: "b2-third-conditional",
    bookNumber: 3,
    level: "B2",
    title: "Third Conditional & Reflecting on Past Choices",
    arabicTitle: "الجملة الشرطية الثالثة والتأمل في الماضي",
    summary:
      "Use the Third Conditional to imagine how a past situation would have turned out differently if one earlier condition had changed.",
    arabicSummary:
      "نستخدم الشرط الثالث لتخيل كيف كان يمكن أن تتغير نتيجة ماضية لو تغيّر شرط واحد قبلها.",
    pattern: "If + had + past participle, would have + past participle.",
    examples: [
      {
        sentence: "If I had asked for feedback earlier, I would have avoided months of wasted effort.",
        note: "Imaginary alternative past.",
      },
      {
        sentence: "She wouldn't have missed the opportunity if she had trusted her preparation.",
        note: "Reversed clause order needs no comma.",
      },
    ],
    commonMistake: {
      wrong: "If I would have known, I would have helped.",
      right: "If I had known, I would have helped.",
      tip: "Keep 'had + past participle' inside the 'if' clause — never 'would have'.",
    },
  },
  {
    id: "b2-used-to-be-used-to",
    bookNumber: 3,
    level: "B2",
    title: "used to / be used to / get used to",
    arabicTitle: "الفرق بين used to و be used to و get used to",
    summary:
      "Use 'used to + verb' for past habits that ended. Use 'be/get used to + noun/-ing' to express familiarity or adapting to something.",
    arabicSummary:
      "نستخدم 'used to' لعادات ماضية انتهت، و'be/get used to' للتأقلم والاعتياد على شيء جديد.",
    pattern: "used to + base verb  |  be / get used to + noun / -ing",
    examples: [
      {
        sentence: "I used to translate every sentence in my head before speaking.",
        note: "Finished past habit.",
      },
      {
        sentence: "You will quickly get used to thinking directly in English.",
        note: "Process of adapting ('-ing' after 'to').",
      },
    ],
    commonMistake: {
      wrong: "I am used to wake up early now.",
      right: "I am used to waking up early now.",
      tip: "Here 'to' is a preposition, so it must be followed by a noun or '-ing'.",
    },
  },
  {
    id: "b2p-participle-clauses",
    bookNumber: 3,
    level: "B2+",
    title: "Participle Clauses for Concise Flow",
    arabicTitle: "الجمل التشاركية (-ing / past participle) لاختصار الكلام",
    summary:
      "Compress related actions or causes into sleek opening clauses so your spoken and written English sounds fluid rather than choppy.",
    arabicSummary:
      "اختصر الجمل المتتالية باستخدام جمل تشاركية في بداية الجملة ليبدو أسلوبك أكثر سلاسة واحترافية.",
    pattern: "Verb-ing..., [same subject] ...  |  Past participle..., [same subject] ...",
    examples: [
      {
        sentence: "Removing every small friction from daily life, apps leave us less patient with real effort.",
        note: "Active present participle replacing 'By removing...'.",
      },
      {
        sentence: "Designed for speed, modern interfaces rarely encourage slow reflection.",
        note: "Passive past participle clause describing 'modern interfaces'.",
      },
    ],
    commonMistake: {
      wrong: "Walking down the street, the trees looked green.",
      right: "Walking down the street, I noticed the green trees.",
      tip: "Ensure the implied subject of the participle matches the main clause subject.",
    },
  },
  {
    id: "b2p-past-modals",
    bookNumber: 3,
    level: "B2+",
    title: "Modals in the Past: should have, might have, could have",
    arabicTitle: "الأفعال الناقصة في الماضي للتقييم والندم",
    summary:
      "Evaluate past decisions sharply: 'should have' expresses hindsight criticism or regret; 'might have' speculates; 'could have' names unused possibilities.",
    arabicSummary:
      "قيّم قرارات الماضي بدقة: 'should have' للعتاب أو التعلّم المتأخر، و'might have' للتخمين، و'could have' للإمكانيات غير المستغلة.",
    pattern: "should / might / could + have + past participle.",
    examples: [
      {
        sentence: "Planners should have weighed the long-term trade-offs before scaling the policy.",
        note: "Hindsight evaluation of a mistake.",
      },
      {
        sentence: "The crisis could have been prevented with earlier transparency.",
        note: "Passive past modal naming a missed alternative.",
      },
    ],
    commonMistake: {
      wrong: "We should of checked the data first.",
      right: "We should have checked the data first.",
      tip: "Always write 'have' (never 'of'), even though it sounds like 'of' in fast speech.",
    },
  },
  {
    id: "c1-inversion-negative",
    bookNumber: 4,
    level: "C1",
    title: "Inversion after Negative Adverbials",
    arabicTitle: "القلب النحوي بعد الظروف السلبية (C1)",
    summary:
      "Place negative or limiting adverbials (Seldom, Rarely, Not only, Never) at the start of a sentence and invert the auxiliary and subject for dramatic precision.",
    arabicSummary:
      "ضع الظروف السلبية في بداية الجملة مع تقديم الفعل المساعد على الفاعل لإضافة قوة وبلاغة في الأسلوب.",
    pattern: "Rarely / Seldom / Not only + auxiliary + subject + verb...",
    examples: [
      {
        sentence: "Rarely has public trust recovered once an institution loses credibility.",
        note: "Inverted 'has public trust' after 'Rarely'.",
      },
      {
        sentence: "Not only did the policy fail to lower costs, but it also eroded accountability.",
        note: "Uses 'did' to invert past simple after 'Not only'.",
      },
    ],
    commonMistake: {
      wrong: "Seldom people question their own default assumptions.",
      right: "Seldom do people question their own default assumptions.",
      tip: "Add 'do/does/did' when there is no auxiliary verb in the original sentence.",
    },
  },
  {
    id: "c1-cleft-sentences",
    bookNumber: 4,
    level: "C1",
    title: "Cleft Sentences for Rhetorical Emphasis",
    arabicTitle: "الجمل المنشقة للتركيز والتوكيد البلاغي (C1)",
    summary:
      "Split a sentence with 'What ... is/was' or 'It is/was ... that/who' to spotlight the exact idea, cause, or contrast you want the listener to remember.",
    arabicSummary:
      "قسّم الجملة باستخدام 'What... is' أو 'It is... that' لتسليط الضوء بدقة على الفكرة الأساسية أو السبب الأهم.",
    pattern: "What [clause] is/was [focus].  |  It is/was [focus] that/who [clause].",
    examples: [
      {
        sentence: "What makes this paradox striking is how quietly good intentions backfire.",
        note: "'What'-cleft spotlights the main insight.",
      },
      {
        sentence: "It was a flawed incentive structure that undermined the entire initiative.",
        note: "'It'-cleft isolates the decisive cause.",
      },
    ],
    commonMistake: {
      wrong: "What I really value it is honest feedback.",
      right: "What I really value is honest feedback.",
      tip: "Do not add an extra 'it' before 'is/was' in a 'What'-cleft sentence.",
    },
  },
];
