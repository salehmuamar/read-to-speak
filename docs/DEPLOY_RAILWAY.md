# دليل رفع Read to Speak لايف على Railway + GitHub (5 دقائق)

المشروع مجهّز بالكامل بملفات **`Dockerfile`** و**`.dockerignore`** و**`railway.json`**.

---

## الخطوة 1: رفع المشروع إلى GitHub
افتح PowerShell داخل مجلد المشروع ونفّذ:

```powershell
cd "F:\New folder (4)\read-to-speak"
git init
git add .
git commit -m "Initial commit: Read to Speak by Saleh Muamar"
git branch -M main
```

1. افتح https://github.com/new وأنشئ مستودعاً جديداً باسم **`read-to-speak`** (فارغ بدون README).
2. اربط المستودع وارفع الملفات:
```powershell
git remote add origin https://github.com/YOUR_USERNAME/read-to-speak.git
git push -u origin main
```

---

## الخطوة 2: النشر على Railway
1. افتح https://railway.app وسجّل الدخول بحساب GitHub.
2. اضغط **New Project → Deploy from GitHub repo** واختر **`read-to-speak`**.
3. سيقرأ Railway ملف **`Dockerfile`** و**`railway.json`** تلقائياً ويبدأ البناء.

---

## الخطوة 3: إضافة Persistent Volume (مهم جداً لحفظ PostgreSQL 18 وكاش الصوت!)
1. داخل الخدمة في Railway، افتح تبويب **Volumes** → **Add Volume**.
2. اكتب مسار الربط (Mount Path):
   ```
   /app/data
   ```
3. *(اختياري)* من تبويب **Variables** يمكنك إضافة:
   - `GEMINI_API_KEY` أو `OPENAI_API_KEY` (للمحادثة الذكية بـ LLM مباشر)
   - `ELEVENLABS_API_KEY` (لصوت ElevenLabs)

---

## الخطوة 4: تفعيل الرابط العام (HTTPS)
1. افتح تبويب **Settings → Networking → Generate Domain**.
2. ستحصل فوراً على رابط دائم مثل:
   `https://read-to-speak-production.up.railway.app`
3. انسخ الرابط وضعه في عرض التخرج `PRESENTATION.html` والتقرير!

---
**Built by Saleh Muamar** · [LinkedIn](https://www.linkedin.com/in/saleh-muamar/) · WhatsApp: `+962 78 041 6659`
