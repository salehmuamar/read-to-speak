# Read to Speak — Smart English Learning Platform (A2 → C1)
## تقرير مشروع التخرج (Graduation Project Report)

**إعداد الطالب / Prepared by:** Saleh Muamar  
**التواصل / Contact:** WhatsApp `+962 78 041 6659` (`https://wa.me/962780416659`)  
**السنة / Year:** 2026  
**التخصص / Domain:** تطوير الويب وتقنيات التعليم الذكية (EdTech & Full-Stack Web Engineering)  
**مسار المشروع / Project Path:** `C:\Users\Administrator\.gemini\antigravity\scratch\read-to-speak`

---

## 1. ملخص المشروع (Abstract)

منصة **Read to Speak** هي تطبيق ويب تعليمي متكامل ثنائي اللغة (**العربية / الإنجليزية** مع دعم كامل لـ `RTL / LTR`) يهدف إلى حل الفجوة الشائعة لدى متعلمي اللغة الإنجليزية العرب: **فهم اللغة نظرياً دون القدرة على التحدث بها فعلياً**.

يطبّق النظام حلقة تعلّم عملية داخل **جلسة واحدة مدتها 45 دقيقة** تمتد عبر 6 مستويات وفق الإطار الأوروبي المرجعي للغات (**CEFR: A2 → C1**):
1. **المُدخَل (Input):** استماع بصوت بشري عالي الدقة (**Neural HD**) مع تزامن دقيق كلمة بكلمة، تظليل صوتي (**Shadow Mode**)، ثم قراءة القطعة (مخفية افتراضياً لإجبار الدماغ على تعلّم النطق أولاً).
2. **التدريب السمعي-الكتابي (Listen & Type):** إملاء سمعي جملة بجملة (**Dictation**) وتلخيص فهم (**Dictogloss**) مع مقارنة ملوّنة كلمة بكلمة وحساب الدقة (%).
3. **المُخرَج (Output):** شبكة تتبّع المفردات بقاعدة **5 استخدامات حقيقية = كلمة مفعّلة (`Activated`)**، 4 أسئلة تحدث بالتسجيل الصوتي، و**شريك محادثة ذكي (`AI Study Partner`)** يصحّح القواعد ويحسّن الصياغة ويحتسب الكلمات المستخدمة تلقائياً في قاعدة البيانات.

---

## 2. مشكلة البحث وأهداف المشروع (Problem Statement & Objectives)

### المشكلة
- يستهلك كثير من المتعلمين سنوات في المشاهدة العشوائية وحفظ قوائم كلمات معزولة، مما يبقيهم في مرحلة **الفهم السلبي (Passive Knowledge)**.
- معظم المنصات الحالية تفصل بين الاستماع والقراءة والقواعد والتحدث، أو تضع الأدوات الأساسية خلف اشتراكات مدفوعة.
- أصوات المتصفح الافتراضية (`Web Speech API`) تبدو آلية وغير متزامنة بدقة مع حركة الكلمة، مما يضعف فائدة التظليل الصوتي (**Shadowing**).

### الأهداف
1. بناء نظام تعلّم موحّد ومتدرّج من **A2 إلى C1** يدمج **36 وحدة أصلية** + **18 درس قواعد في السياق**.
2. توفير **محرّك صوت بشري Neural HD** مجاني ومخزّن مؤقتاً (Cache) مع **مزامنة 1-إلى-1 بالمللي ثانية** (`WordBoundary`) لكل كلمة.
3. تحويل المفردات من سلبية إلى نشطة عبر **شبكة تتبّع 5 استخدامات** وربطها مباشرة بـ **AI Study Partner**.
4. دعم **Dictation & Dictogloss** لقياس الفهم السمعي والإملاء بدقة باستخدام خوارزمية `LCS Word Diff` و`Levenshtein Distance`.
5. إتاحة **مولّد وحدات ذكي** و**اختبار تحديد مستوى** و**أوراق عمل قابلة للطباعة (A4)** دون أي قيود دفع.

---

## 3. المعمارية والتقنيات المستخدمة (Architecture & Tech Stack)

| الطبقة (Layer) | التقنية (Technology) | سبب الاختيار (Rationale) |
|---|---|---|
| **Framework & Language** | Next.js `16.5.3` (App Router + Turbopack) + React `19.3.1` + TypeScript (strict) | بنية موحّدة للواجهة والـ API مع حماية مفاتيح الذكاء الاصطناعي على الخادم. |
| **Styling & Typography** | Tailwind CSS `4.3.3` + `Newsreader` + `Inter` + `IBM Plex Sans Arabic` | تصميم تحريري متجاوب يدعم `RTL / LTR` وطباعة `A4` (`@media print`). |
| **Database** | PostgreSQL 18 (`pg (node-postgres)`, JSONB & user_id FK) | قاعدة بيانات محلية سريعة وصفرية الإعداد لحفظ التقدّم، التتبع، المحادثات، والوحدات المخصّصة. |
| **Neural Audio & Sync** | `msedge-tts` (`audio-24khz-48kbitrate-mono-mp3` + `WordBoundary`) | صوت بشري واضح وواثق (5 أصوات US/UK) مع طوابع زمنية دقيقة لكل كلمة وكاش فوري. |
| **Speech Input** | Web Speech API (`SpeechRecognition`) | تسجيل إجابات التحدث صوتياً مباشرة من المتصفح. |
| **Validation** | `zod` | التحقق الصارم من جميع مدخلات الـ API لمنع البيانات غير الصالحة. |
| **Testing** | Vitest `3.2.7` | اختبارات وحدة سريعة لمنطق التفعيل، الإملاء، المنهج، وتحديد المستوى. |

### مخطط المعمارية (System Architecture)

```mermaid
flowchart LR
    U["المتعلّم (EN / العربية RTL)"] --> UI["Next.js App Router UI"]
    UI --> L["6 Levels (A2 -> C1) · 36 Units"]
    UI --> P["Placement Test · Method Tour · Grammar"]
    L --> TTS["/api/tts (msedge-tts + WordBoundary Cache)"]
    L --> LT["Listen & Type (LCS Diff + Levenshtein)"]
    L --> AI["/api/ai-partner (Grammar Fix + Auto-Credit)"]
    L --> GEN["/api/generate-unit (Custom AI Units)"]
    AI --> DB[("PostgreSQL 18 (user_id FK)")]
    L --> PRG["/api/units/[unitId]/progress"]
    PRG --> DB
    GEN --> DB
```

---

## 4. مخطط قاعدة البيانات (Database Schema — PostgreSQL 18)

```mermaid
erDiagram
    user_profile {
        INTEGER id PK
        TEXT current_level
        TEXT locale
        INTEGER streak_days
        INTEGER total_sessions
        TEXT updated_at
    }
    unit_progress {
        TEXT unit_id PK
        INTEGER listen_count
        INTEGER shadow_count
        INTEGER reading_completed
        INTEGER audio_completed
        INTEGER session_seconds
        TEXT updated_at
    }
    word_tracking {
        TEXT unit_id PK
        TEXT word_id PK
        INTEGER uses_count
        INTEGER activated
        TEXT example_used
        TEXT updated_at
    }
    ai_messages {
        INTEGER id PK
        TEXT unit_id
        TEXT role
        TEXT content
        TEXT grammar_correction
        TEXT natural_upgrade
        TEXT detected_words_json
        TEXT created_at
    }
    custom_units {
        TEXT id PK
        TEXT level
        TEXT data_json
        TEXT created_at
    }
```

- جميع الاستعلامات تستخدم **Prepared Parameterized Statements** لمنع ثغرات `SQL Injection`.
- تفعيل وضع **`WAL` (`Write-Ahead Logging`)** لضمان أداء ممتاز واستقرار القراءة والكتابة.

---

## 5. المحتوى التعليمي المبني على مراجع CEFR

تم إعداد المحتوى بالاستناد إلى معايير:
- **Oxford 3000 / Oxford 5000** لتدرّج المفردات عالية التواتر.
- **British Council LearnEnglish** لتسلسل القواعد الوظيفية.
- **Cambridge English Profile (EGP)** لمخرجات كل مستوى.

| المستوى | عدد الوحدات المدمجة | الكلمات لكل وحدة | أمثلة على القواعد المرتبطة |
|---|---:|---:|---|
| **A2 Foundation** | 5 وحدات + 1 Review | 20 كلمة | `going to / will`, `Past Simple vs Continuous`, `Comparatives` |
| **B1 Core** | 5 وحدات + 1 Review | 15 كلمة | `but / however`, `in order to / so that`, `Rhetorical Questions` |
| **B1+ Bridge** | 5 وحدات + 1 Review | 15 كلمة | `Modals of Deduction`, `Relative Clauses`, `Conditionals` |
| **B2 Advanced** | 5 وحدات + 1 Review | 15 كلمة | `although vs despite`, `Third Conditional`, `used to / be used to` |
| **B2+ Near-Advanced** | 5 وحدات + 1 Review | 15 كلمة | `Participle Clauses`, `Past Modals` |
| **C1 Mastery** | 5 وحدات + 1 Review | 15 كلمة | `Inversion`, `Cleft Sentences`, `Critical Distinctions` |

**الإجمالي:** **36 وحدة أصلية كاملة** + **18 درس قواعد في السياق** + إمكانية توليد وحدات لا محدودة عبر **`/generator`**.

---

## 6. أبرز الميزات الهندسية

1. **مزامنة صوت-كلمة دقيقة 100% (`v3 WordBoundary Sync`):**
   - جمع إطارات JSON الكاملة من `metadataStream` داخل `msedge-tts`.
   - مطابقة كل كلمة كاملة 1-إلى-1 بدون انحراف أو سقوط إطارات.
   - تحديث التظليل عبر `requestAnimationFrame` (60fps) وبحث ثنائي (`Binary Search`).
   - اختبار حقيقي على وحدة `b1-unit-01`: تطابق **`142 / 142`** كلمة بدقة مللي ثانية.
2. **كاش صوتي فوري (`data/tts-cache/`):**
   - التوليد الأول ~`2s`، الإعادة من الكاش **`35ms`** فقط.
   - 5 أصوات استوديو (US/UK): `Guy`, `Aria`, `Jenny`, `Ryan`, `Sonia`.
3. **نظام `Listen & Type` (`Dictation` & `Dictogloss`):**
   - خوارزمية `LCS Word Diff` + مطابقة الأخطاء الإملائية (`Levenshtein Distance <= 2`) حتى داخل الفجوات التي تحتوي على كلمات ناقصة مجاورة.
   - عرض ملوّن (`correct` أخضر، `typo` أصفر، `missing` أحمر متقطع، `extra` أحمر مشطوب) مع السكور (%) ونسبة تغطية مفردات الوحدة.
4. **شريك المذاكرة الذكي (`AI Study Partner`):**
   - يدعم `GEMINI_API_KEY` و`OPENAI_API_KEY` مع **Local Coach Mode** جاهز للعمل فوراً بدون مفتاح.
   - يصحّح القواعد، يقترح صياغة طبيعية، و**يحتسب الكلمات المستخدمة تلقائياً** في `word_tracking`.
5. **أدوات مساندة:**
   - إخفاء القطعة افتراضياً لتطبيق قاعدة *الاستماع أولاً*.
   - 4 أزرار نطق لكل كلمة (`Word / All / Meaning / Example`).
   - ورقة عمل قابلة للطباعة (`PrintUnitSheet.tsx`).
   - شعار بطريق مخصّص (`PenguinLogo.tsx`) وحقوق ملكية **Saleh Muamar**.

---

## 7. الاختبارات والتحقق (Testing & Verification Results)

| الفحص | الأمر / النطاق | النتيجة |
|---|---|---|
| **Type Safety** | `npm run typecheck` (`tsc --noEmit`) | **PASS** (0 errors) |
| **Unit Tests** | `npm test` (`vitest run`) | **PASS** (`14 / 14` tests across 3 suites) |
| **Production Build** | `npm run build` (`next build`) | **PASS** (`13 / 13` routes built) |
| **Live Route Checks** | HTTP GET على الصفحات والوحدات | **PASS** (`HTTP 200` on all tested routes) |
| **Word Sync Accuracy** | `POST /api/tts` (`includeTimings: true`) on `b1-unit-01` | **PASS** (`142 / 142` exact word match) |
| **TTS Cache Speed** | طلب أول vs طلب مكرّر | `2086ms` → **`35ms`** |
| **PostgreSQL 18 Persistence** | `PATCH /api/units/b1-unit-01/progress` | **PASS** (تفعيل `5/5` وحفظ المثال) |

---

## 8. التطوير المستقبلي (Future Work)

1. دمج محرّك صوت محلي بالكامل مثل **`Kokoro-82M`** (`hexgrad/kokoro`) أو خيار **`ElevenLabs API`** لأعلى واقعية استوديو.
2. إضافة مصادقة متعددة المستخدمين وتقارير تقدّم أسبوعية برسوم بيانية.
3. تحويل المنصة إلى تطبيق **PWA** يعمل دون اتصال (Offline-first) على الهواتف.
4. إضافة تقييم نطق صوتي تفصيلي (Phoneme-level Pronunciation Scoring).

---

**© 2026 Saleh Muamar — Read to Speak**  
WhatsApp: `+962 78 041 6659`
