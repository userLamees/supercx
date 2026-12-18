# نقل SuperCX إلى Replit

دليل خطوة بخطوة لتشغيل المشروع على Replit. كل شيء يعمل بالبيانات التجريبية من أول يوم، وكل ربط يتحول إلى فعلي بإضافة إعداداته في **Secrets** دون تعديل الكود.

## 1. استيراد المشروع
1. في Replit: **Create App** ← **Import from GitHub** ← اختر المستودع `userLamees/supercx` (فرع `main`).
2. Replit يقرأ ملف `.replit` الموجود: Python 3.12، والتشغيل بـ `uvicorn` على المنفذ 8000.
3. ثبّت المتطلبات مرة واحدة من **Shell**:

```bash
pip install -r requirements.txt
```

## 2. قاعدة البيانات (Postgres)
1. من الأدوات: **Database** ← **Create a database** (PostgreSQL).
2. Replit يضيف `DATABASE_URL` تلقائيًا في Secrets. لا تكتبه بيدك.
3. الجداول تُنشأ وتُحدّث تلقائيًا عند كل تشغيل (Alembic). لا يلزم أي أمر.

> بدون Postgres يستخدم التطبيق SQLite، وملفها **لا يبقى** بين عمليات النشر. لذلك Postgres ضروري.

## 3. الإعدادات (Secrets)
ولّد قيمًا عشوائية جديدة من **Shell**:

```bash
python -m app.preflight --secrets
```

ثم أضفها في **Tools ← Secrets**. لا تضع أي قيمة سرية في الكود أو في المحادثات.

### مطلوبة للتشغيل
| المفتاح | القيمة |
|---|---|
| `DATABASE_URL` | يضيفه Replit تلقائيًا مع Postgres |
| `OTP_SECRET` | من أمر `--secrets` |
| `STAFF_ADMIN_EMAIL` | بريد أول مدير (مثل بريدك في الجمعية) |
| `STAFF_ADMIN_PASSWORD` | من أمر `--secrets`؛ مؤقتة، تُغيَّر عند أول دخول |

### لتفعيل كل ربط (حين يتوفر)
| الربط | المفاتيح |
|---|---|
| المساعد الذكي | `OPENAI_API_KEY` |
| البريد (رموز التحقق والإشعارات) | `BREVO_API_KEY` و`MAIL_FROM` (مجاني من brevo.com، ويعمل حتى لو كانت منافذ SMTP مغلقة)؛ أو بدلًا منه `SMTP_HOST`، `SMTP_PORT`، `SMTP_USERNAME`، `SMTP_PASSWORD`، `SMTP_FROM` |
| سجل الأعضاء | `MEMBER_REGISTRY=api`، `MEMBER_REGISTRY_URL`، `MEMBER_REGISTRY_TOKEN` |
| تنبيه يومي بالطلبات المتأخرة | `TEAM_ALERT_EMAIL` (بريد الفريق؛ وإن تُرك يُستخدم `CASE_EMAIL_TO`)، و`OVERDUE_DIGEST_HOUR` (الساعة بتوقيت الرياض، افتراضيًا 8) |
| إرسال الطلبات لنظام الجمعية | `CASE_SYNC=webhook` مع `CASE_WEBHOOK_URL` و`CASE_WEBHOOK_SECRET`، أو `CASE_SYNC=email` مع `CASE_EMAIL_TO` |
| عنوان الروابط في الإشعارات | `PUBLIC_BASE_URL` (اختياري: يُؤخذ من عنوان Replit تلقائيًا؛ اضبطه إن ربطتم نطاقًا خاصًا) |

## 4. التشغيل والفحص
1. اضغط **Run**. في الـ Console تظهر أي مشكلة تمنع الإطلاق بعبارة `Go-live check: ...`.
2. للتفصيل، شغّل في **Shell**:

```bash
python -m app.preflight
```

يعرض كل بند: `LIVE` أو `demo` أو `MISSING`، والإعدادات التي يحتاجها. إذا انتهى بـ "Ready to go live" فالتطبيق جاهز (البنود التجريبية تبقى تعمل بالبيانات التجريبية).

3. افتح `/support` وادخل بـ `STAFF_ADMIN_EMAIL` وكلمة المرور المؤقتة، ثم غيّرها.

## 5. بيانات تجريبية للعرض (اختياري)
لملء لوحة الموظف بأمثلة (أسئلة، طلبات، إشعارات، وحسابان تجريبيان):

```bash
python -m app.seed_demo
```

يطبع كلمة مرور الحسابين التجريبيين مرة واحدة. لا تشغّله على قاعدة الإنتاج بعد بدء الاستخدام الفعلي.

## 6. النشر (Deploy)
- **أنصح بـ Reserved VM**: الإشعارات وإرسال الطلبات تعمل بعد الرد على الزائر، وحدود المحاولات محفوظة في الذاكرة؛ والخادم الدائم يضمن الاثنين.
- مع **Autoscale** اجعل الحد الأقصى نسخة واحدة، واعلم أن العمل بعد الرد قد يتأخر إذا نام الخادم.
- أوامر البناء والتشغيل جاهزة في `.replit`: البناء `pip install -r requirements.txt`، والتشغيل `uvicorn` مع `--proxy-headers` (ليرى التطبيق عنوان الزائر الحقيقي وhttps خلف وكيل Replit).
- **عنوان الزائر الحقيقي (`TRUSTED_PROXY_HOPS`)**: بعد النشر افتح الموقع مرة، ثم ابحث في السجل (Logs) عن السطر `X-Forwarded-For has N entries`. ضع الرقم N في Secrets باسم `TRUSTED_PROXY_HOPS` وأعد النشر. بدونه (القيمة 0) يستطيع زائر أن يزوّر عنوانه ويتجاوز حدود المحاولات. السطر يذكر العدد فقط، لا العناوين.
- حدود المحاولات **لكل عنوان IP وليست لكل جهاز**: من يتشاركون شبكة مكتب أو شبكة جوال قد يتشاركون الحد. الحد الافتراضي 20 طلبًا و20 رمز تحقق لكل عنوان كل 15 دقيقة (`CASES_PER_IP`، `VERIFY_SENDS_PER_IP`)؛ ارفعه إن كانت فعالية كبيرة على شبكة واحدة.
- بعد النشر: افتح الرابط، جرّب محادثة، وأرسل طلبًا، وتأكد أنه ظهر في لوحة الموظف.

## 7. بعد الإطلاق
- **نسخ احتياطي**: قبل أي تحديث يضيف ملف migration جديدًا (`migrations/versions/`)، خذ نسخة من قاعدة البيانات من أداة Database.
- **التحديث**: ادمج في `main` على GitHub، ثم في Replit اسحب التحديث (Git ← Pull) وأعد النشر. الجداول تتحدث تلقائيًا.
- **الدخول بحساب شخصي فقط**: رمز الفريق المشترك متوقف افتراضيًا، ولا يوجد «نسيت كلمة المرور».
- **إذا نُسيت كلمة مرور المدير الوحيد**: من Shell في Replit، ضع البريد وكلمة مؤقتة (10 أحرف على الأقل، أحرف مع أرقام) ثم شغّل:
  ```bash
  python - <<'PY'
  from sqlmodel import Session, select
  from app.db import engine, StaffUser
  from app.staff import hash_password, end_all_sessions
  EMAIL, TEMP = "admin@example.com", "Cx-temporary-123"
  with Session(engine) as s:
      u = s.exec(select(StaffUser).where(StaffUser.email == EMAIL)).one()
      u.password_hash, u.must_change_password = hash_password(TEMP), True
      end_all_sessions(s, u.id); s.add(u); s.commit()
  print("done: sign in with the temporary password and choose a new one")
  PY
  ```
