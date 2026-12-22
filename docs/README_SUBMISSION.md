# Read to Speak — دليل تسليم وتشغيل مشروع التخرج
**إعداد:** Saleh Muamar  
**واتساب:** `+962 78 041 6659`

---

## محتويات مجلد التقديم (`docs/`)
| الملف | الوصف |
|---|---|
| [PROJECT_REPORT.md](./PROJECT_REPORT.md) | التقرير الأكاديمي والتقني الكامل للمشروع (مع مخططات Mermaid ونتائج الاختبارات) |
| [PRESENTATION.html](./PRESENTATION.html) | عرض تقديمي تفاعلي (12 شريحة) قابل للعرض في المتصفح أو التصدير إلى **PDF** |
| [SPEAKER_NOTES.md](./SPEAKER_NOTES.md) | نص الإلقاء الشفهي (5–7 دقائق) + أهم أسئلة لجنة المناقشة وإجاباتها الجاهزة |
| [README_SUBMISSION.md](./README_SUBMISSION.md) | دليل التشغيل السريع للجنة التحكيم |

---

## تشغيل المشروع محلياً (Quick Start)

```powershell
cd C:\Users\Administrator\.gemini\antigravity\scratch\read-to-speak
npm install
npm run dev
```
ثم افتح المتصفح على: **http://localhost:3000**

### لتشغيل نسخة الإنتاج (Production)
```powershell
npm run build
npm run start
```

### تشغيل الاختبارات وفحص الجودة
```powershell
npm run typecheck   # فحص TypeScript الصارم
npm test            # تشغيل اختبارات Vitest (14 اختباراً)
```

### تفعيل نموذج LLM مباشر (اختياري)
التطبيق يعمل فوراً **بدون أي مفتاح API** عبر وضع **Local Coach Mode**.
لتفعيل Gemini أو OpenAI مباشرة:
1. انسخ `.env.example` إلى `.env.local`.
2. أضف `GEMINI_API_KEY` أو `OPENAI_API_KEY`.
3. أعد تشغيل الخادم.

---

## فتح ملف البرزنتيشن وتصديره إلى PDF
1. افتح الملف `docs/PRESENTATION.html` مباشرة في Chrome أو Edge.
2. استخدم أزرار الأسهم (`←` / `→`) للتنقل أو زر **Fullscreen** للعرض أمام اللجنة.
3. لتصديره كـ **PDF** (شريحة واحدة في كل صفحة): اضغط **`Ctrl + P`** ثم اختر **Save as PDF** وفعّل خيار **Background graphics**.

---

## خريطة الصفحات الرئيسية داخل التطبيق
- `/` — الصفحة الرئيسية (Hero + أغلفة الكتب + المستويات الستة + شريط المعادلة)
- `/method` — جولة المنهج التفاعلية (6 دروس)
- `/grammar` — مكتبة القواعد في السياق (18 درساً)
- `/placement-test` — اختبار تحديد المستوى (`A2 → C1`)
- `/generator` — مولّد الوحدات الذكي
- `/learn/[level]/[unitId]` — مساحة الوحدة الكاملة (الصوت، التظليل، إخفاء القطعة، المفردات، شبكة التتبع، أسئلة التحدث، `Listen & Type`، شريك AI، ورقة الطباعة)

---
© 2026 **Saleh Muamar** · WhatsApp: `+962 78 041 6659`
