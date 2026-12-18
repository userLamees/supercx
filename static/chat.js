/* SuperCX chat (v2): start screen, recommendation questions, tier card, escalation with
   consent, confirmation, email verification and membership status. */
const { t, icon } = I18N;

I18N.add({
  ar: {
    "page.title": "SuperCX | مساعد جمعية تجربة العميل",
    "chat.new": "محادثة جديدة",
    "hero.title": "أهلًا، أنا {assistant}",
    "hero.sub": "أجيب عن أسئلتك عن الجمعية وعضوياتها، وأساعدك في اختيار العضوية المناسبة، وأوصل طلبك إلى فريق الجمعية.",
    "hero.start": "ابدأ بسؤال",
    "start.fit": "أي عضوية تناسبني؟",
    "start.compare": "قارن بين العضويات",
    "start.events": "الفعاليات القادمة",
    "start.status": "حالة عضويتي",
    "start.eventsQ": "ما الفعاليات القادمة للجمعية؟",
    "followups": "اقتراحات",
    "followup.contact": "تواصل مع الفريق",
    "nav.chat": "المحادثة",
    "nav.faq": "الأسئلة الشائعة",
    "nav.main": "التنقل الرئيسي",
    "req.contact": "تفضّل التواصل مع الفريق مباشرة؟",
    "composer.note": "{assistant} يجيب من المحتوى المعتمد للجمعية فقط، وما لا يعرفه يحوّله للفريق.",
    "typing": "{assistant} يكتب...",
    "hero.privacy": "لا نطلب بياناتك الشخصية إلا بموافقتك",
    "privacy.link": "أين تُحفظ بياناتك؟",
    "privacy.title": "أين تُحفظ بياناتك؟",
    "privacy.sub": "ما نحفظه، وأين، ومن يراه.",
    "privacy.close": "إغلاق",
    "privacy.ok": "فهمت",
    "privacy.chat.t": "المحادثة",
    "privacy.chat.d": "لا نحفظ نص رسائلك. نسجّل نوع الرد فقط (إجابة، توصية، تحويل) لقياس جودة الخدمة. السؤال الذي لا نجد له إجابة يُحفظ بعد حذف الأرقام والبريد منه، ليضيف الفريق إجابته.",
    "privacy.cases.t": "طلباتك للفريق",
    "privacy.cases.d": "تُحفظ في قاعدة بيانات الجمعية: نص الطلب بعد حذف بياناتك الشخصية، وبريدك فقط إن وافقت على التواصل. يراها فريق الدعم وحده بعد تسجيل الدخول.",
    "privacy.verify.t": "رمز التحقق",
    "privacy.verify.d": "لا نحفظ بريدك ولا الرمز كما هما، بل بصيغة مشفّرة لا يمكن استرجاعها، وتُحذف خلال يوم. بيانات العضوية تُقرأ من سجل الجمعية ولا تُنسخ.",
    "privacy.device.t": "على جهازك",
    "privacy.device.d": "رقم الحالة ورمز المتابعة فقط، في هذا المتصفح، لتظهر طلباتك في «طلباتي». تستطيع إزالتها في أي وقت.",
    "privacy.services.t": "خدمات خارجية",
    "privacy.services.d": "تُرسل الرسائل البريدية عبر مزوّد البريد. وإن كان الذكاء الاصطناعي أو الصوت مفعّلًا، يُرسل سؤالك أو تسجيلك الصوتي إلى OpenAI لصياغة الإجابة فقط، ولا نحفظ التسجيل.",
    "privacy.contact": "لحذف طلب أو بياناتك منه، أرسل طلبًا من «تواصل مع الفريق» واذكر رقم الحالة.",
    "hero.status": "حالة عضويتي",
    "hero.faq": "الأسئلة الشائعة",
    "hero.contact": "تواصل مع الفريق",
    "cat.inquiry": "استفسار",
    "cat.complaint": "شكوى",
    "cat.suggestion": "مقترح",
    "cat.service": "طلب خدمة",
    "consent.type": "نوع الطلب",
    "contact.title": "تواصل مع فريق الجمعية",
    "contact.sub": "اكتب استفسارك أو شكواك أو مقترحك، ويصل مباشرة إلى فريق الجمعية.",
    "contact.type": "نوع الطلب",
    "contact.message": "رسالتك",
    "contact.messagePh": "اكتب رسالتك هنا…",
    "contact.messageHelp": "لا تكتب بيانات شخصية في الرسالة؛ نحذف أي رقم أو بريد قبل حفظها.",
    "contact.consent": "أوافق على إرسال رسالتي إلى فريق الجمعية",
    "contact.needMessage": "اكتب رسالتك (10 أحرف على الأقل).",
    "contact.needConsent": "يلزم الموافقة على إرسال الرسالة.",
    "composer.ph": "اكتب سؤالك…",
    "composer.phQuiz": "أو اكتب احتياجك بأسلوبك…",
    "composer.aria": "رسالتك",
    "composer.send": "إرسال",
    "voice.record": "تسجيل سؤالك بالصوت",
    "voice.stop": "إيقاف التسجيل",
    "voice.listen": "استمع",
    "voice.stopListen": "إيقاف",
    "voice.transcribing": "جارٍ تحويل الصوت إلى نص…",
    "voice.listening": "أستمع إليك… {time} · اضغط ■ عند الانتهاء",
    "voice.unclear": "لم أتمكن من فهم التسجيل. تحدّث بوضوح بعد ظهور «أستمع إليك» ثم حاول مرة أخرى.",
    "voice.check": "راجع النص ثم اضغط إرسال",
    "voice.silent": "لم أسمع شيئًا. اضغط الميكروفون وتحدّث بعد ظهور «أستمع إليك».",
    "voice.failed": "تعذّر تحويل الصوت. حاول مرة أخرى أو اكتب سؤالك.",
    "voice.denied": "لم يُسمح باستخدام الميكروفون. فعّله من إعدادات المتصفح.",
    "voice.noMic": "لم نجد ميكروفونًا متصلًا بجهازك. يمكنك كتابة سؤالك.",
    "voice.playFailed": "تعذّر تشغيل الصوت.",
    "voice.preparing": "جارٍ التحضير…",
    "sugg.fit": "أي عضوية تناسبني؟",
    "sugg.diff": "ما الفرق بين العضويات؟",
    "sugg.vote": "أي عضوية تمنحني حق التصويت؟",
    "sugg.student": "هل يوجد خصم للطلاب؟",

    "quiz.intro": "سؤالان سريعان، ثم أقدّم لك توصية واحدة.",
    "quiz.step": "السؤال {n} من 2",
    "quiz.q1": "تنضم كفرد أو كجهة؟",
    "quiz.individual": "فرد",
    "quiz.org": "جهة",
    "quiz.q2": "ما الأهم لك في العضوية؟",
    "quiz.basic": "الأساسيات بأقل رسوم",
    "quiz.exclusive": "فعاليات حصرية وترحيب شخصي",
    "quiz.vote": "حق التصويت في الجمعية العمومية",
    "quiz.note": "الأسئلة مبنية على المزايا المنشورة فقط، لأن شروط الأهلية بانتظار تأكيد الجمعية.",
    "quiz.orgQuestion": "هل تتوفر عضوية للجهات والشركات؟",
    "quiz.orgSummary": "سؤال عن توفر عضوية للجهات والشركات.",
    "quiz.orgNoInfo": "لا أجد معلومات منشورة عن عضوية الجهات في المحتوى المعتمد للجمعية، ولا أريد أن أخمّن. يمكنني تحويل سؤالك إلى فريق الدعم.",

    "tier.popular": "الأكثر شعبية",
    "tier.best": "الأنسب لك",
    "tier.get": "احصل على العضوية",
    "tier.cardsIntro": "هذه عضويات الجمعية المتاحة:",
    "tier.cardsAria": "بطاقات العضويات",
    "tier.perYear": "ريال سنويًا",
    "tier.perYears": "ريال لكل {n} سنوات",
    "tier.pending": "شروط الأهلية والمستندات بانتظار تأكيد الجمعية",
    "tier.register": "انتقل لصفحة التسجيل",
    "tier.compare": "قارن بين العضويات",
    "tier.compareThree": "قارن بين العضويات الثلاث",
    "src.label": "المصدر:",
    "src.memberships": "صفحة العضويات",
    "src.checked": "آخر تحقق {date}",

    "state.kind.progress": "جارٍ",
    "state.kind.warn": "تنبيه",
    "state.kind.success": "نجاح",
    "state.kind.error": "خطأ",
    "state.searching": "جارٍ البحث",
    "state.searchingBody": "نبحث في المحتوى المعتمد للجمعية…",
    "state.noInfo": "لا توجد معلومة",
    "state.request": "تحويل لفريق الجمعية",
    "state.sending": "جارٍ الإرسال",
    "state.sendingBody": "نرسل طلبك إلى فريق الدعم، لحظات من فضلك.",
    "state.failed": "تعذّر الإرسال",
    "state.failedBody": "لم يصل طلبك إلى النظام. لم نحفظ شيئًا، يمكنك المحاولة مرة أخرى.",
    "state.offline": "لا يوجد اتصال",
    "state.offlineBody": "تحقق من اتصالك بالإنترنت ثم أعد المحاولة. نحتفظ بنص سؤالك.",
    "state.chatFailed": "تعذّر الحصول على إجابة",
    "state.chatFailedBody": "حدث خلل مؤقت. احتفظنا بنص سؤالك، أعد المحاولة بعد قليل.",
    "state.retry": "أعد المحاولة",
    "state.slow": "تأخر الرد",
    "state.slowBody": "استغرقت الإجابة وقتًا أطول من المعتاد. احتفظنا بنص سؤالك، أعد المحاولة.",
    "state.rateLimited": "أرسلت طلبات كثيرة",
    "state.rateLimitedBody": "حاول مرة أخرى بعد {m}، أو راسل الفريق مباشرة على البريد.",
    "state.contactTeam": "تواصل مع الفريق",
    "announce.reply": "{assistant}: {text}",

    "consent.summary": "أوافق على إرسال ملخص سؤالي إلى فريق الدعم",
    "consent.preview": "الملخص الذي سيُرسل (بعد حذف بياناتك الشخصية)",
    "consent.contact": "أوافق على أن يتواصل معي فريق الدعم (اختياري)",
    "consent.contactLabel": "البريد الإلكتروني",
    "consent.contactPh": "بريدك الإلكتروني",
    "consent.send": "إرسال إلى فريق الدعم",
    "consent.no": "لا، شكرًا",
    "consent.alt": "أو راسلهم مباشرة:",
    "consent.needSummary": "يلزم الموافقة على إرسال الملخص قبل الإرسال.",
    "consent.needContact": "أدخل بريدًا إلكترونيًا صحيحًا، أو ألغِ الموافقة على التواصل.",
    "consent.sending": "جارٍ الإرسال…",
    "consent.declined": "لن نرسل شيئًا. يمكنك متابعة أسئلتك هنا.",


    "statusPrompt": "لعرض حالة عضويتك أحتاج أولًا إلى التحقق من بريدك الإلكتروني.",
    "statusPrompt.btn": "التحقق من البريد الإلكتروني",

    "verify.title": "التحقق من البريد الإلكتروني",
    "verify.sub": "لعرض بيانات عضويتك نحتاج التحقق من بريدك الإلكتروني",
    "verify.send": "إرسال رمز التحقق",
    "verify.resend": "إعادة إرسال الرمز",
    "verify.code": "رمز التحقق",
    "verify.codeHelp": "أدخل الرمز المكوّن من 4 أرقام المرسل إلى بريدك",
    "verify.check": "تحقق",
    "verify.sending": "جارٍ إرسال الرمز…",
    "verify.checking": "جارٍ التحقق…",
    "verify.privacy": "لا نعرض أي بيانات شخصية قبل التحقق",
    "verify.badCode": "أدخل الرمز كاملًا (4 أرقام).",
    "verify.failed": "تعذّر التحقق. أعد المحاولة.",
    "verify.registryDown": "تحققنا من رمزك، لكن سجل الأعضاء لا يرد الآن. حاول بعد قليل.",
    "verify.offline": "لا يوجد اتصال. تحقق من الإنترنت ثم أعد المحاولة.",
    "verify.cell": "الخانة {n}",
    "verify.unavailable": "خدمة التحقق غير متاحة حاليًا. حاول لاحقًا، أو تواصل مع فريق الجمعية.",
    "verify.contact": "تواصل مع الفريق",
    "verify.email": "البريد الإلكتروني",
    "verify.badEmail": "أدخل بريدًا إلكترونيًا صحيحًا.",
    "verify.codeSentEmail": "أرسلنا رمزًا إلى \u2066{to}\u2069. صالح لمدة 5 دقائق. تحقق من مجلد الرسائل غير المرغوب فيها إن لم يصلك.",
    "verify.resendIn": "إعادة الإرسال بعد {s} ث",
    "verify.cooldown": "انتظر {s} قبل طلب رمز جديد.",
    "verify.rateLimited": "طلبت رموزًا كثيرة. حاول مرة أخرى بعد {m}.",
    "verify.deliveryEmail": "تعذّر إرسال البريد الآن. تحقق من العنوان أو حاول لاحقًا.",
    "verify.wrongCode": "الرمز غير صحيح. بقي لك {n}.",
    "verify.expired": "انتهت صلاحية الرمز. اطلب رمزًا جديدًا.",
    "verify.tooMany": "تجاوزت عدد المحاولات. اطلب رمزًا جديدًا.",
    "verify.noCode": "لا يوجد رمز نشط. اطلب رمزًا جديدًا.",
    "verify.changeEmail": "تغيير البريد",
    "verify.why": "نتحقق من هويتك حتى لا يطّلع أحد غيرك على بيانات عضويتك. نستخدم البريد للتحقق فقط، ولا نحتفظ به بعده.",

    "status.title": "حالة العضوية",
    "status.sub": "تم التحقق من بريدك الإلكتروني. إليك بيانات عضويتك.",
    "status.subNone": "تم التحقق من بريدك الإلكتروني.",
    "status.type": "نوع العضوية",
    "status.active": "نشطة",
    "status.expired": "منتهية",
    "status.expires": "تاريخ الانتهاء",
    "status.remaining": "المدة المتبقية",
    "status.progress": "المدة المتبقية من العضوية",
    "status.renew": "تجديد العضوية",
    "status.source": "المصدر: سجل أعضاء الجمعية",
    "status.altCaption": "بعد التحقق",
    "status.none": "هذا البريد غير مسجل لدينا",
    "status.noneBody": "يمكنك استعراض أنواع العضويات واختيار الأنسب لك.",
    "status.browse": "استعراض العضويات",
  },
  en: {
    "page.title": "SuperCX | Customer Experience Association assistant",
    "chat.new": "New chat",
    "hero.title": "Hi, I'm {assistant}",
    "hero.sub": "I answer your questions about the association and its memberships, help you choose a membership, and pass your request to the team.",
    "hero.start": "Start with a question",
    "start.fit": "Which membership suits me?",
    "start.compare": "Compare the memberships",
    "start.events": "Upcoming events",
    "start.status": "My membership status",
    "start.eventsQ": "What are the association's upcoming events?",
    "followups": "Suggestions",
    "followup.contact": "Contact the team",
    "nav.chat": "Chat",
    "nav.faq": "FAQ",
    "nav.main": "Main navigation",
    "req.contact": "Prefer to contact the team directly?",
    "composer.note": "{assistant} answers only from the association's approved content, and passes anything it doesn't know to the team.",
    "typing": "{assistant} is typing...",
    "hero.privacy": "We never ask for personal details without your consent",
    "privacy.link": "Where is your data kept?",
    "privacy.title": "Where is your data kept?",
    "privacy.sub": "What we keep, where, and who sees it.",
    "privacy.close": "Close",
    "privacy.ok": "Got it",
    "privacy.chat.t": "The chat",
    "privacy.chat.d": "We don't keep the text of your messages. We only record the kind of reply (answer, recommendation, referral) to measure service quality. A question we can't answer is kept with numbers and emails removed, so the team can add its answer.",
    "privacy.cases.t": "Your requests to the team",
    "privacy.cases.d": "Kept in the association's database: the request text with your personal details removed, and your email only if you agreed to be contacted. Only the support team sees them, after signing in.",
    "privacy.verify.t": "Verification code",
    "privacy.verify.d": "We don't keep your email or the code as they are, only in a scrambled form that can't be reversed, deleted within a day. Membership details are read from the association's registry, not copied.",
    "privacy.device.t": "On your device",
    "privacy.device.d": "Only the case number and tracking code, in this browser, so your requests show in My requests. You can remove them at any time.",
    "privacy.services.t": "Outside services",
    "privacy.services.d": "Emails are sent through our email provider. If AI or voice is on, your question or voice recording goes to OpenAI only to write the answer, and we don't keep the recording.",
    "privacy.contact": "To delete a request or your details in it, send a request from Contact the team with the case number.",
    "hero.status": "My membership status",
    "hero.faq": "FAQ",
    "hero.contact": "Contact the team",
    "cat.inquiry": "Inquiry",
    "cat.complaint": "Complaint",
    "cat.suggestion": "Suggestion",
    "cat.service": "Service request",
    "consent.type": "Request type",
    "contact.title": "Contact the association team",
    "contact.sub": "Write your inquiry, complaint or suggestion and it goes straight to the association team.",
    "contact.type": "Request type",
    "contact.message": "Your message",
    "contact.messagePh": "Write your message here…",
    "contact.messageHelp": "Don't include personal details in the message; any number or email is removed before saving.",
    "contact.consent": "I agree to send my message to the association team",
    "contact.needMessage": "Write your message (at least 10 characters).",
    "contact.needConsent": "Please agree to send the message.",
    "composer.ph": "Type your question…",
    "composer.phQuiz": "Or describe what you need…",
    "composer.aria": "Your message",
    "composer.send": "Send",
    "voice.record": "Ask by voice",
    "voice.stop": "Stop recording",
    "voice.listen": "Listen",
    "voice.stopListen": "Stop",
    "voice.transcribing": "Turning your voice into text…",
    "voice.listening": "Listening… {time} · press ■ when done",
    "voice.unclear": "I couldn't understand the recording. Speak clearly once \u201cListening\u201d appears, then try again.",
    "voice.check": "Check the text, then press send",
    "voice.silent": "I didn't hear anything. Press the mic and speak once \u201cListening\u201d appears.",
    "voice.failed": "Couldn't transcribe the recording. Try again or type your question.",
    "voice.denied": "Microphone access was blocked. Allow it in your browser settings.",
    "voice.noMic": "No microphone was found on this device. You can type your question.",
    "voice.playFailed": "Couldn't play the audio.",
    "voice.preparing": "Preparing…",
    "sugg.fit": "Which membership suits me?",
    "sugg.diff": "What's the difference between the memberships?",
    "sugg.vote": "Which membership lets me vote?",
    "sugg.student": "Is there a student discount?",

    "quiz.intro": "Two quick questions, then I'll recommend one membership.",
    "quiz.step": "Question {n} of 2",
    "quiz.q1": "Are you joining as an individual or an organization?",
    "quiz.individual": "Individual",
    "quiz.org": "Organization",
    "quiz.q2": "What matters most to you in a membership?",
    "quiz.basic": "The essentials at the lowest fee",
    "quiz.exclusive": "Exclusive events and a personal welcome",
    "quiz.vote": "Voting rights in the General Assembly",
    "quiz.note": "These questions use published benefits only, because eligibility conditions await the association's confirmation.",
    "quiz.orgQuestion": "Is there a membership for organizations and companies?",
    "quiz.orgSummary": "Question about membership for organizations and companies.",
    "quiz.orgNoInfo": "I can't find published information about organization memberships in the association's approved content, and I won't guess. I can pass your question to the support team.",

    "tier.popular": "Most popular",
    "tier.best": "Best for you",
    "tier.get": "Get the membership",
    "tier.cardsIntro": "These are the association's memberships:",
    "tier.cardsAria": "Membership cards",
    "tier.perYear": "SAR per year",
    "tier.perYears": "SAR per {n} years",
    "tier.pending": "Eligibility conditions and documents await the association's confirmation",
    "tier.register": "Go to the registration page",
    "tier.compare": "Compare the memberships",
    "tier.compareThree": "Compare the three memberships",
    "src.label": "Source:",
    "src.memberships": "Memberships page",
    "src.checked": "last verified {date}",

    "state.kind.progress": "In progress",
    "state.kind.warn": "Notice",
    "state.kind.success": "Success",
    "state.kind.error": "Error",
    "state.searching": "Searching",
    "state.searchingBody": "Searching the association's approved content…",
    "state.noInfo": "No information found",
    "state.request": "Handed to the association's team",
    "state.sending": "Sending",
    "state.sendingBody": "Sending your request to the support team, one moment please.",
    "state.failed": "Couldn't send",
    "state.failedBody": "Your request didn't reach our system. Nothing was saved; you can try again.",
    "state.offline": "No connection",
    "state.offlineBody": "Check your internet connection and try again. We kept your question.",
    "state.chatFailed": "Couldn't get an answer",
    "state.chatFailedBody": "Something went wrong for a moment. We kept your question; please try again shortly.",
    "state.retry": "Try again",
    "state.slow": "The answer is taking too long",
    "state.slowBody": "This took longer than usual. We kept your question; please try again.",
    "state.rateLimited": "Too many requests sent",
    "state.rateLimitedBody": "Try again in {m}, or email the team directly.",
    "state.contactTeam": "Contact the team",
    "announce.reply": "{assistant}: {text}",

    "consent.summary": "I agree to send a summary of my question to the support team",
    "consent.preview": "Summary to be sent (personal data removed)",
    "consent.contact": "I agree that the support team may contact me (optional)",
    "consent.contactLabel": "Email address",
    "consent.contactPh": "Your email address",
    "consent.send": "Send to the support team",
    "consent.no": "No, thanks",
    "consent.alt": "Or email them directly:",
    "consent.needSummary": "Please agree to send the summary first.",
    "consent.needContact": "Enter a valid email address, or untick the contact consent.",
    "consent.sending": "Sending…",
    "consent.declined": "Nothing was sent. You can keep asking here.",


    "statusPrompt": "To show your membership status I first need to verify your email.",
    "statusPrompt.btn": "Verify email",

    "verify.title": "Email verification",
    "verify.sub": "To show your membership details we need to verify your email",
    "verify.send": "Send verification code",
    "verify.resend": "Resend code",
    "verify.code": "Verification code",
    "verify.codeHelp": "Enter the 4-digit code sent to your email",
    "verify.check": "Verify",
    "verify.sending": "Sending code…",
    "verify.checking": "Verifying…",
    "verify.privacy": "We don't show any personal data before verification",
    "verify.badCode": "Enter the full 4-digit code.",
    "verify.failed": "Verification failed. Please try again.",
    "verify.registryDown": "Your code was verified, but the member registry isn't answering right now. Please try again shortly.",
    "verify.offline": "No connection. Check your internet and try again.",
    "verify.cell": "Digit {n}",
    "verify.unavailable": "Verification isn't available right now. Try later, or contact the association's team.",
    "verify.contact": "Contact the team",
    "verify.email": "Email",
    "verify.badEmail": "Enter a valid email address.",
    "verify.codeSentEmail": "We sent a code to \u2066{to}\u2069. It is valid for 5 minutes. Check your spam folder if it doesn't arrive.",
    "verify.resendIn": "Resend in {s}s",
    "verify.cooldown": "Wait {s} before requesting a new code.",
    "verify.rateLimited": "Too many codes requested. Try again in {m}.",
    "verify.deliveryEmail": "Couldn't send the email right now. Check the address or try later.",
    "verify.wrongCode": "Incorrect code. {n} left.",
    "verify.expired": "The code has expired. Request a new one.",
    "verify.tooMany": "Too many attempts. Request a new code.",
    "verify.noCode": "No active code. Request a new one.",
    "verify.changeEmail": "Change email",
    "verify.why": "We verify it's you so no one else can see your membership details. Your email is used only for this check and isn't kept afterwards.",

    "status.title": "Membership status",
    "status.sub": "Your email is verified. Here are your membership details.",
    "status.subNone": "Your email is verified.",
    "status.type": "Membership type",
    "status.active": "Active",
    "status.expired": "Expired",
    "status.expires": "Expiry date",
    "status.remaining": "Time remaining",
    "status.progress": "Membership time remaining",
    "status.renew": "Renew membership",
    "status.source": "Source: the association's member registry",
    "status.altCaption": "After verification",
    "status.none": "This email isn't registered with us",
    "status.noneBody": "You can browse the membership types and choose the one that suits you.",
    "status.browse": "Browse memberships",
  },
});

const CARE_EMAIL = "Care@cxa.sa"; // from the v2 design
const log = document.getElementById("log");
const hero = document.getElementById("hero");
const startGrid = document.getElementById("start-grid");
const form = document.getElementById("composer");
const input = document.getElementById("input");
const sendBtn = document.getElementById("send");

let history = [];
let tiersById = {};
let busy = false;
let quizActive = false;
let lastRecommended = null;  // keeps "Best for you" on later comparisons in the same chat
let lastStatus = null;
const asked = new Set();     // questions sent in this chat, so suggestions don't repeat them
const announcer = document.getElementById("announcer");

/* ---------- DOM helpers ---------- */
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v; // trusted markup only (icons)
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}
const ic = (name, cls = "") => h("i", { "data-lucide": name, class: `icon ${cls}` });
const dirOf = (lang) => (lang === "ar" ? "rtl" : "ltr");
const detectLang = (text) => (/[؀-ۿ]/.test(text) ? "ar" : "en");

// Smooth scrolling only when the visitor hasn't asked for reduced motion.
const scrollBehavior = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

function add(el) {
  log.appendChild(el);
  I18N.icons();
  requestAnimationFrame(() => el.scrollIntoView({ block: "nearest", behavior: scrollBehavior() }));
  return el;
}

function setBusy(on) { busy = on; syncSend(); micBtn.disabled = on && !recorder; }
// Send is active only when there is something to send.
function syncSend() { sendBtn.disabled = busy || !input.value.trim(); }

/* Screen readers hear each reply once, as text, instead of every card and form added to the log. */
function announce(text) {
  announcer.textContent = "";
  setTimeout(() => { announcer.textContent = text; }, 60);
}

function setPlaceholder() { input.placeholder = t(quizActive ? "composer.phQuiz" : "composer.ph"); }

/* Same rules as app/redact.py: emails and phone numbers are removed. */
function redact(text) {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]")
    .replace(/(?:\+|00)?[\d٠-٩][\d٠-٩\s-]{6,}[\d٠-٩]/g, "[phone]")
    .replace(/\s+/g, " ").trim();
}

/* ---------- Start screen ---------- */
const START = [
  { key: "start.fit", icon: "sparkles", ask: "start.fit" },
  { key: "start.compare", icon: "scale", ask: "start.compare" },
  { key: "start.events", icon: "calendar-days", ask: "start.eventsQ" },
  { key: "start.status", icon: "badge-check", ask: "start.status" },
];
function renderStart() {
  startGrid.replaceChildren(...START.map((c) =>
    h("button", { class: "start-card", type: "button", onclick: () => send(t(c.ask)) },
      h("span", { class: "start-icon" }, ic(c.icon)), h("span", {}, t(c.key)))));
  I18N.icons();
}

/* Pill suggestions under the latest reply (only the newest reply keeps them), chosen by what
   just happened: after a recommendation the cards already compare the tiers, after a comparison
   the natural next step is "which suits me?". A topic already asked in this chat is not offered. */
const SUGGESTIONS = {
  fit: { label: "start.fit", covered: (q) => QUIZ_TRIGGER.test(q) },
  compare: { label: "start.compare", covered: (q) => Tiers.isComparison(q) },
  events: { label: "start.events", ask: "start.eventsQ", covered: (q) => /فعالي|event/i.test(q) },
  vote: { label: "sugg.vote", covered: (q) => /تصويت|vote|voting/i.test(q) },
};
const NEXT = { recommend: ["vote", "events"], cards: ["fit", "vote", "events"], answer: ["fit", "compare", "events"] };
function followUps(kind, question) {
  log.querySelectorAll(".followups").forEach((el) => el.remove());
  const items = (NEXT[kind] || NEXT.answer)
    .map((k) => ({ ...SUGGESTIONS[k], label: t(SUGGESTIONS[k].label), ask: t(SUGGESTIONS[k].ask || SUGGESTIONS[k].label) }))
    .filter((it) => ![...asked].some((q) => q === it.ask || q === it.label || it.covered(q)))
    .slice(0, 2);
  const row = h("div", { class: "followups", role: "group", "aria-label": t("followups") },
    ...items.map((it) => h("button", { class: "pill", type: "button", onclick: () => send(it.ask) }, it.label)),
    h("a", { class: "pill", href: "#contact" }, ic("message-square", "icon-sm"), t("followup.contact")));
  return add(row);
}

function hideStart() { hero.hidden = true; document.body.classList.add("chatting"); }

function resetChat() {
  if (recorder?.state === "recording") recorder.stop();
  player?.pause();
  history = []; quizActive = false; lastRecommended = null; asked.clear(); setBusy(false);
  log.replaceChildren(hero);
  hero.hidden = false; document.body.classList.remove("chatting");
  if (location.hash && location.hash !== "#chat") location.hash = "#chat";
  input.value = ""; setPlaceholder(); syncSend(); input.focus();
}

/* ---------- Messages ---------- */
function userBubble(text) { return add(h("div", { class: "msg msg-user", dir: "auto" }, text)); }
function botText(text, lang) { return add(h("div", { class: "msg msg-bot", dir: lang ? dirOf(lang) : "auto" }, h("p", { class: "msg-text" }, text))); }

/* The agent's replies may use light markdown (paragraphs, "- " or "1." lists, **bold**, links).
   They are built as DOM nodes from text, never as HTML, so nothing in a reply can inject markup. */
const LIST_LINE = /^\s*(?:[•\-*]|(\d+)[.)])\s+(.*)$/;
function inline(text) {
  const out = [];
  const re = /\*\*(.+?)\*\*|(https?:\/\/[^\s<>()]+[^\s<>().,،:;!?])/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(m[1] != null ? h("strong", {}, m[1]) : h("a", { href: m[2], target: "_blank", rel: "noopener", dir: "ltr" }, m[2]));
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
function formatAnswer(text) {
  const nodes = [];
  let list = null, para = [];
  const flush = () => {
    if (para.length) nodes.push(h("p", {}, ...para.flatMap((line, i) => (i ? [h("br"), ...inline(line)] : inline(line)))));
    para = [];
  };
  for (const raw of String(text || "").replace(/\r/g, "").split("\n")) {
    const line = raw.replace(/^\s*#{1,6}\s+/, "").trim();
    const m = line.match(LIST_LINE);
    if (m) {
      flush();
      const tag = m[1] ? "ol" : "ul";
      if (!list || list.tagName.toLowerCase() !== tag) { list = h(tag, {}); nodes.push(list); }
      list.append(h("li", {}, ...inline(m[2])));
    } else if (!line) { flush(); list = null; }
    else { list = null; para.push(line); }
  }
  flush();
  return nodes;
}
/* The same text without markdown symbols: for "Listen" and the screen-reader announcement. */
const plainText = (text) => String(text || "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/^\s*#{1,6}\s+/gm, "")
  .replace(/^\s*[•\-*]\s+/gm, "").trim();

function botAnswer(text, lang) {
  const el = add(h("div", { class: "msg msg-bot", dir: lang ? dirOf(lang) : "auto" },
    h("div", { class: "msg-text msg-rich" }, ...formatAnswer(text))));
  announce(t("announce.reply", { text: plainText(text).slice(0, 240) }, lang));
  return el;
}

/* The assistant's avatar and name above its turn (user messages have neither). */
function agentMeta(l = I18N.lang) {
  return add(h("div", { class: "bot-meta", dir: dirOf(l) }, Brand.avatar("sm"), h("span", {}, I18N.assistantName(l))));
}
function typingRow() {
  return add(h("div", { class: "bot-meta", role: "status", "aria-live": "polite" }, Brand.avatar("sm"),
    h("span", { class: "typing" }, t("typing"), h("span", { class: "typing-dots", "aria-hidden": "true" }, h("i"), h("i"), h("i")))));
}

// "Listen" goes on the agent's replies only (not on interface notes like "nothing was sent"),
// placed last, after the sources line.
function addListen(msg, text, lang) {
  if (!voiceEnabled) return;
  msg.append(h("div", {}, listenButton(text, lang)));
  I18N.icons();
}

function sourcesLine(sources, lang, checkedAt) {
  const row = h("div", { class: "sources", dir: dirOf(lang) }, ic("link", "icon-sm"), t("src.label", null, lang));
  const membershipUrls = new Set(Object.values(tiersById).map((tier) => tier.source_url));
  sources.forEach((s, i) => {
    const title = membershipUrls.has(s.url) ? t("src.memberships", null, lang) : s.title;
    row.append(h("a", { href: s.url, target: "_blank", rel: "noopener", dir: "auto" }, title));
    if (i < sources.length - 1) row.append(lang === "ar" ? "، " : ", ");
  });
  if (checkedAt) row.append(" · ", t("src.checked", { date: I18N.formatDate(checkedAt, lang) }, lang));
  return row;
}

/* 09 Status messages. kind: info | warn | success | error */
function stateCard(kind, title, body, action, lang = I18N.lang) {
  const kindKey = { info: "progress", warn: "warn", success: "success", error: "error" }[kind];
  const act = typeof action === "function" ? { label: t("state.retry", null, lang), onClick: action } : action;
  const el = h("div", { class: "state", "data-kind": kind, role: kind === "error" ? "alert" : "status" },
    h("span", { class: "state-kind" }, t(`state.kind.${kindKey}`, null, lang)),
    h("span", { class: "state-title" }, title),
    body ? h("p", { class: "state-body", dir: "auto" }, body) : null,
    act ? h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: act.onClick }, act.label) : null);
  return el;
}

function isOffline(err) { return !navigator.onLine || err instanceof TypeError; }

/* ---------- Agent call ---------- */
const CHAT_TIMEOUT_MS = 60000;  // the AI answers in seconds; past this the visitor can try again

async function askAgent(text) {
  userBubble(text);
  const searching = typingRow();
  setBusy(true);
  const timer = new AbortController();
  const timeout = setTimeout(() => timer.abort(), CHAT_TIMEOUT_MS);
  try {
    if (!navigator.onLine) throw new TypeError("offline");
    const res = await fetch("/api/chat", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, history }), signal: timer.signal,
    });
    if (!res.ok) throw new Error(String(res.status));
    const reply = await res.json();
    searching.remove();
    history.push({ role: "user", content: text }, { role: "assistant", content: reply.answer });
    renderReply(text, reply);
  } catch (err) {
    searching.remove();
    const kind = err?.name === "AbortError" ? "slow" : isOffline(err) ? "offline" : "chatFailed";
    const retry = () => { if (busy) return; failed.remove(); input.value = ""; askAgentRetry(text); };
    const failed = add(stateCard("error", t(`state.${kind}`), t(`state.${kind}Body`), retry));
    input.value = text; // keep the question
  } finally {
    clearTimeout(timeout);
    setBusy(false);
  }
}

// A retry should not repeat the user's bubble.
async function askAgentRetry(text) {
  const last = log.querySelector(".msg-user:last-of-type");
  if (last && last.textContent === text) last.remove();
  return askAgent(text);
}

function renderReply(question, reply) {
  const lang = reply.lang;  // language of the agent's own text
  const ui = I18N.lang;     // language of everything the interface adds around it
  agentMeta(ui);

  if (reply.action === "verify") {
    // Personal question: the agent never shows member data, it sends the user to verification.
    const msg = botAnswer(reply.answer, lang);
    msg.append(h("div", {}, h("a", { class: "chip", href: "#verify" }, ic("badge-check", "icon-sm"), t("statusPrompt.btn"))));
    addListen(msg, reply.answer, lang);
    I18N.icons();
    return;
  }

  if (reply.action === "escalate") {
    announce(t("announce.reply", { text: plainText(reply.answer).slice(0, 240) }, lang));
    if (reply.needs_contact) consentCard(question, reply, reply.answer);
    // Never a dead end: the visitor can still reach the team.
    else add(stateCard("warn", t("state.noInfo"), reply.answer,
      { label: t("state.contactTeam"), onClick: () => { location.hash = "#contact"; } }));
    return;
  }

  // Comparison cards: for a recommendation, a comparison question, or a reply naming 2+ tiers.
  const decision = Tiers.cardsFor(reply, question, Object.values(tiersById), lastRecommended);
  if (decision) {
    if (reply.action === "recommend") lastRecommended = reply.tier_id;
    // The cards carry prices and benefits, so list lines are dropped from the text above them.
    const text = reply.action === "recommend" ? reply.answer.split(/\n\s*\n/)[0]
      : reply.answer.split("\n")
        // The cards replace the list, so its items and the line introducing it ("…3 memberships:") go.
        .filter((l) => !/^\s*([•\-*]|\d+[.)])\s/.test(l) && !/[:：]\s*$/.test(l))
        .join("\n").replace(/\n{3,}/g, "\n\n").trim();
    const shown = text || t("tier.cardsIntro", null, lang);
    addListen(botAnswer(shown, lang), shown, lang);
    const block = add(tierCards(decision, ui, reply.chat_event_id));
    // On a phone the cards scroll sideways: bring the recommended one into view.
    const rec = block.querySelector(".tier.is-recommended");
    const row = block.querySelector(".tier-cards");
    if (rec && row.scrollWidth > row.clientWidth) {
      // inline "center" works in both RTL and LTR scroll containers.
      setTimeout(() => rec.scrollIntoView({ inline: "center", block: "nearest", behavior: scrollBehavior() }), 50);
    }
    followUps(reply.action === "recommend" ? "recommend" : "cards", question);
    return;
  }

  const msg = botAnswer(reply.answer, lang);
  if (reply.sources?.length) msg.append(sourcesLine(reply.sources, ui));
  addListen(msg, reply.answer, lang);
  followUps("answer", question);
}

/* 03 Recommendation card (matched by tier_id, never by name) */
/* Counts "registration after a recommendation" on the staff overview. Only the event id is sent. */
function trackRegister(eventId) {
  if (!eventId) return;
  const url = `/api/chat-events/${encodeURIComponent(eventId)}/register`;
  try { if (navigator.sendBeacon && navigator.sendBeacon(url)) return; } catch { /* fall back to fetch */ }
  fetch(url, { method: "POST", keepalive: true }).catch(() => {});
}

/* 03 Membership cards, in the pattern of the cxa.sa membership cards. Data comes from the tiers
   API only (matched by tier_id); see static/tiers.js for which cards show and their badges. */
function tierCards(decision, lang, eventId) {
  const tones = Tiers.tones(Object.values(tiersById));
  const models = decision.ids.map((id) => Tiers.cardModel(tiersById[id], lang, decision));
  const cards = models.map((m) => {
    const unit = m.periodYears > 1 ? t("tier.perYears", { n: m.periodYears }, lang) : t("tier.perYear", null, lang);
    const badge = m.badge ? t(m.badge === "recommended" ? "tier.best" : "tier.popular", null, lang) : null;
    return h("article", { class: `tier${m.recommended ? " is-recommended" : ""}`, role: "listitem",
                          "aria-label": badge ? `${m.name} · ${badge}` : m.name },
      h("div", { class: "tier-top", "data-tone": tones[m.id] },
        badge ? h("span", { class: `tier-badge tier-badge-${m.badge}` }, badge) : null,
        h("h3", {}, m.name),
        h("div", { class: "tier-cost" }, h("strong", { class: "num-latin" }, I18N.formatNumber(m.price, lang)), h("span", {}, unit))),
      h("div", { class: "tier-body" },
        h("ul", { class: "benefits" }, ...m.features.map((f) => h("li", {}, ic("check"), h("span", {}, f)))),
        h("a", { class: `btn ${m.recommended ? "btn-primary" : "btn-secondary"}`, href: m.url, target: "_blank", rel: "noopener",
                 onclick: () => trackRegister(eventId) }, t("tier.get", null, lang))));
  });
  const first = tiersById[decision.ids[0]];
  const row = h("div", { class: "tier-cards", role: "list", "aria-label": t("tier.cardsAria", null, lang) }, ...cards);
  // Position dots (phones only, where the cards scroll sideways).
  const dots = h("div", { class: "tier-dots", "aria-hidden": "true" }, ...cards.map(() => h("span")));
  const mark = () => {
    const box = row.getBoundingClientRect();
    const mid = box.left + box.width / 2;
    let best = 0, dist = Infinity;
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < dist) { dist = d; best = i; } });
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i === best));
  };
  row.addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
  requestAnimationFrame(mark);
  return h("div", { class: "tiers", dir: dirOf(lang) }, row, dots,
    sourcesLine([{ title: t("src.memberships", null, lang), url: first.source_url }], lang, first.checked_at),
    h("p", { class: "footnote" }, t("tier.pending", null, lang)));
}

/* A random id sent with a new request: if the response is lost and the visitor retries,
   the server returns the same case instead of creating a second one. */
function newClientRef() {
  return (crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^A-Za-z0-9_-]/g, "");
}
async function rateLimitedCard(res, lang = I18N.lang) {
  let wait = 900;
  try { wait = (await res.json()).detail?.retry_after || wait; } catch { /* default wait */ }
  return stateCard("warn", t("state.rateLimited", null, lang),
    t("state.rateLimitedBody", { m: I18N.count(Math.ceil(wait / 60), "minute") }, lang), null, lang);
}

/* Same rule as the server: replies and notifications go by email only. */
function validContact(value) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(value.trim());
}

/* 04 Unpublished question. One card holds the notice, both consents and the send
   state; on success it collapses to a "sent" line and the confirmation opens as its own page. */
function consentCard(question, reply, notice) {
  const lang = reply.lang;  // sent to support as the question's language
  const ui = I18N.lang;
  const tl = (k, v) => t(k, v, ui);
  const summary = redact((reply.summary || question).replace(/^\[(ar|en)\]\s*/, ""));
  const uid = Math.random().toString(36).slice(2, 8);
  // The same id for every retry of this card while nothing in it changes: one case at most.

  const consentSummary = h("input", { type: "checkbox", id: `cs-${uid}` });
  const consentContact = h("input", { type: "checkbox", id: `cc-${uid}` });
  const contactInput = h("input", { class: "input", id: `ci-${uid}`, type: "text", inputmode: "email", autocomplete: "email", maxlength: "200", dir: "auto", placeholder: tl("consent.contactPh"), "aria-describedby": `ce-${uid}` });
  const contactField = h("div", { class: "field", hidden: true },
    h("label", { class: "label", for: `ci-${uid}` }, tl("consent.contactLabel")), contactInput);
  // A question the assistant couldn't answer is filed as "unanswered" unless the visitor picks a request type.
  const types = reply.category ? ["inquiry", "complaint", "suggestion", "service"] : ["unanswered", "inquiry", "complaint", "suggestion", "service"];
  const categorySelect = h("select", { class: "select", id: `ct-${uid}` }, ...types.map((c) => new Option(tl(`cat.${c}`), c)));
  categorySelect.value = reply.category || "unanswered";  // the agent recognized a request, or not
  const error = h("p", { class: "form-error", id: `ce-${uid}`, role: "alert", hidden: true });
  const status = h("div", { class: "consent-status" });
  const sendButton = h("button", { class: "btn btn-primary btn-block", type: "submit" }, tl("consent.send"));
  const noButton = h("button", { class: "btn btn-text btn-block", type: "button" }, tl("consent.no"));

  // An edited request is a new request: it gets its own id (the server refuses one id for two requests).
  let clientRef = newClientRef();
  const renewRef = () => { clientRef = newClientRef(); };
  consentContact.addEventListener("change", () => {
    contactField.hidden = !consentContact.checked;
    if (consentContact.checked) contactInput.focus();
    else { error.hidden = true; contactInput.removeAttribute("aria-invalid"); }
  });
  contactInput.addEventListener("input", () => { if (!error.hidden && validContact(contactInput.value)) { error.hidden = true; contactInput.removeAttribute("aria-invalid"); } });

  const wrap = h("form", { class: "escalation", dir: dirOf(ui), novalidate: true, oninput: renewRef, onchange: renewRef },
    h("div", { class: "card consent" },
      h("div", { class: "escalation-head" },
        h("span", { class: "state-kind" }, tl("state.kind.warn")),
        h("span", { class: "state-title" }, tl(reply.category ? "state.request" : "state.noInfo")),
        notice ? h("p", { class: "state-body", dir: "auto" }, notice) : null),
      h("hr", { class: "divider" }),
      // What will be sent comes first, then its type, then the consent to send it.
      h("div", { class: "preview" }, h("span", { class: "caption" }, tl("consent.preview")), h("p", { dir: "auto" }, summary)),
      h("button", { class: "privacy-link", type: "button", "data-privacy": true, style: "justify-self:start" }, tl("privacy.link")),
      h("div", { class: "field" }, h("label", { class: "label", for: `ct-${uid}` }, tl("consent.type")), categorySelect),
      h("label", { class: "check", for: `cs-${uid}` }, consentSummary, h("span", {}, tl("consent.summary"))),
      h("label", { class: "check", for: `cc-${uid}` }, consentContact, h("span", {}, tl("consent.contact"))),
      contactField),
    error, status, sendButton, noButton,
    h("p", { class: "alt-channel" }, ic("mail", "icon-sm"), tl("consent.alt"), " ",
      h("a", { href: `mailto:${CARE_EMAIL}`, dir: "ltr" }, CARE_EMAIL)));

  noButton.addEventListener("click", () => { wrap.replaceWith(botText(tl("consent.declined"), ui)); });

  const fail = (msg, focusEl) => { error.textContent = msg; error.hidden = false; focusEl.focus(); };
  wrap.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.hidden = true; contactInput.removeAttribute("aria-invalid");
    if (!consentSummary.checked) return fail(tl("consent.needSummary"), consentSummary);
    const contact = consentContact.checked ? contactInput.value.trim() : "";
    if (consentContact.checked && !validContact(contact)) {
      contactInput.setAttribute("aria-invalid", "true");
      return fail(tl("consent.needContact"), contactInput);
    }

    sendButton.disabled = true; noButton.disabled = true;
    sendButton.textContent = tl("consent.sending");
    status.replaceChildren(stateCard("info", tl("state.sending"), tl("state.sendingBody"), null, ui));
    try {
      if (!navigator.onLine) throw new TypeError("offline");
      const body = { question: redact(question), language: lang, summary, tier_id: reply.tier_id || null,
                     category: categorySelect.value, chat_event_id: reply.chat_event_id || null, client_ref: clientRef };
      if (contact) body.contact = contact; else body.anonymous = true;
      const res = await fetch("/api/support-cases", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      if (res.status === 422 && contact) {
        status.replaceChildren();
        contactInput.setAttribute("aria-invalid", "true");
        fail(tl("consent.needContact"), contactInput);
        return;
      }
      if (res.status === 429) { status.replaceChildren(await rateLimitedCard(res, ui)); return; }
      if (res.status === 409) renewRef();  // the id was already used for another request
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json(); // success is shown only after the server confirms
      // The conversation stays open: the confirmation replaces the form in place.
      const saved = Requests.remember(data.reference, data.tracking_code);
      const card = Requests.confirmCard(data, ui, saved, Boolean(contact));
      wrap.replaceWith(card);
      I18N.icons();
      card.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
      Requests.updateDot();
    } catch (err) {
      const offline = isOffline(err);
      status.replaceChildren(stateCard("error", tl(offline ? "state.offline" : "state.failed"),
        tl(offline ? "state.offlineBody" : "state.failedBody"), () => wrap.requestSubmit(), ui));
    } finally {
      if (wrap.isConnected) {
        sendButton.disabled = false; noButton.disabled = false;
        sendButton.textContent = tl("consent.send");
      }
    }
  });
  add(wrap);
}

/* ---------- 02 Recommendation questions ---------- */
const QUIZ_TRIGGER = /تناسبني|يناسبني|المناسبة لي|suits me|right for me|which membership should/i;
const STATUS_TRIGGER = /حالة عضويتي|متى تنتهي عضويتي|تجديد عضويتي|عضويتي سارية|membership status|renew my membership|when does my membership/i;

function stepHeader(n) {
  return h("div", { class: "quiz-step" },
    h("span", { class: "caption" }, t("quiz.step", { n })),
    h("span", { class: "progress-steps", "aria-hidden": "true" }, h("span", { class: "on" }), h("span", { class: n >= 2 ? "on" : "" })));
}

function answeredRow(question, value) {
  return h("div", { class: "answered" }, h("span", {}, question), h("span", { class: "chip" }, value));
}

function startQuiz(text) {
  userBubble(text);
  quizActive = true; setPlaceholder();
  agentMeta();
  botText(t("quiz.intro"));
  history.push({ role: "user", content: text }, { role: "assistant", content: `${t("quiz.intro")}\n${t("quiz.q1")}` });

  let picked = false;  // a double tap must not ask question 2 twice
  const pick = (value, isOrg) => {
    if (picked) return;
    picked = true;
    card.replaceWith(answeredRow(t("quiz.q1"), value));
    history.push({ role: "user", content: value });
    if (isOrg) return orgEscalation();
    quizQ2();
  };
  const card = add(h("div", { class: "card quiz" }, stepHeader(1), h("h2", {}, t("quiz.q1")),
    h("div", { class: "option-row" },
      h("button", { class: "chip", type: "button", onclick: () => pick(t("quiz.individual"), false) }, t("quiz.individual")),
      h("button", { class: "chip", type: "button", onclick: () => pick(t("quiz.org"), true) }, t("quiz.org")))));
  card.querySelector("button").focus();
}

function quizQ2() {
  history.push({ role: "assistant", content: t("quiz.q2") });
  const options = ["quiz.basic", "quiz.exclusive", "quiz.vote"].map((key) => {
    const label = t(key);
    return h("button", { class: "option", type: "button", "aria-pressed": "false", onclick: (e) => choose(e.currentTarget, label) },
      h("span", {}, label), ic("check"));
  });
  const choose = (btn, label) => {
    if (busy || btn.disabled) return;
    btn.setAttribute("aria-pressed", "true");
    options.forEach((o) => { o.disabled = true; });
    quizActive = false; setPlaceholder();
    asked.add(label);  // the chosen need counts as asked: no suggestion repeats it
    askAgent(label); // the agent recommends; the card is matched by tier_id
  };
  add(h("div", { class: "quiz" },
    h("div", { class: "card quiz" }, stepHeader(2), h("h2", {}, t("quiz.q2")), h("div", { class: "options" }, ...options)),
    h("p", { class: "footnote" }, t("quiz.note"))));
  options[0].focus();
}

function orgEscalation() {
  quizActive = false; setPlaceholder();
  const lang = I18N.lang;
  consentCard(t("quiz.orgQuestion"), { lang, action: "escalate", needs_contact: true, summary: t("quiz.orgSummary"), tier_id: null },
              t("quiz.orgNoInfo"));
}

function statusPrompt(text) {
  userBubble(text);
  agentMeta();
  const msg = botText(t("statusPrompt"));
  msg.append(h("div", {}, h("a", { class: "chip", href: "#verify" }, ic("badge-check", "icon-sm"), t("statusPrompt.btn"))));
  I18N.icons();
}

/* ---------- Voice (speech-to-text and text-to-speech) ----------
   Shown only when the server has an OpenAI key (GET /api/speech) and the browser can record. */
const micBtn = document.getElementById("mic");
let voiceEnabled = false;
let recorder = null;
let recordTimer = null;
let clockTimer = null;
let player = null;
const MAX_RECORDING_MS = 60000;
const MIN_SPEECH_MS = 300;       // at least this much sound above the threshold counts as speech
const SPEECH_LEVEL = 0.015;      // RMS loudness; room noise is about 0.002-0.008, speech 0.03 and up

// Measures how long the microphone actually heard sound while recording.
function listenForSpeech(stream) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return { stop: () => Infinity };  // cannot measure: let the server decide
  const ctx = new AudioCtx();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  let spokenMs = 0;
  let last = performance.now();
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(samples);
    let sum = 0;
    for (const s of samples) sum += s * s;
    const now = performance.now();
    if (Math.sqrt(sum / samples.length) > SPEECH_LEVEL) spokenMs += now - last;
    last = now;
  }, 50);
  return {
    stop() { clearInterval(timer); ctx.close(); return spokenMs; },
  };
}

async function initVoice() {
  try {
    voiceEnabled = (await (await fetch("/api/speech")).json()).enabled === true;
  } catch { voiceEnabled = false; }
  micBtn.hidden = !(voiceEnabled && window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
}

function setMicIcon(recording) {
  micBtn.classList.toggle("recording", recording);
  form.classList.toggle("recording", recording);
  micBtn.setAttribute("aria-label", t(recording ? "voice.stop" : "voice.record"));
  micBtn.replaceChildren(ic(recording ? "square" : "mic"));
  input.disabled = recording;
  clearInterval(clockTimer);
  if (recording) {
    // The box itself shows that the microphone is on, with a running timer.
    const started = Date.now();
    const tick = () => {
      const s = Math.floor((Date.now() - started) / 1000);
      input.value = "";
      input.placeholder = t("voice.listening", { time: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` });
    };
    tick();
    clockTimer = setInterval(tick, 500);
  } else {
    setPlaceholder();
  }
  I18N.icons();
}

async function startRecording() {
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    add(stateCard("error", t(err?.name === "NotFoundError" ? "voice.noMic" : "voice.denied")));
    return;
  }
  const chunks = [];
  let startedAt = 0;
  const level = listenForSpeech(stream);
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = async () => {
    clearTimeout(recordTimer);
    const spokenMs = level.stop();
    stream.getTracks().forEach((track) => track.stop());
    const type = (recorder.mimeType || "audio/webm").split(";")[0];
    recorder = null;
    setMicIcon(false);
    if (Date.now() - startedAt < 800) return;  // a tap, not a question: nothing to transcribe
    // Silence is never sent: speech models invent a sentence from an empty recording.
    if (spokenMs < MIN_SPEECH_MS) { add(stateCard("warn", t("voice.silent"))); return; }
    if (chunks.length) await transcribe(new Blob(chunks, { type }));
  };
  recorder.onstart = () => { startedAt = Date.now(); setMicIcon(true); };  // "Listening" appears only once audio is really captured
  recorder.start();
  recordTimer = setTimeout(() => recorder?.state === "recording" && recorder.stop(), MAX_RECORDING_MS);
}

async function transcribe(blob) {
  const working = add(stateCard("info", t("voice.transcribing")));
  setBusy(true);
  try {
    const res = await fetch("/api/speech/transcribe", {
      method: "POST", headers: { "Content-Type": blob.type }, body: blob,
    });
    if (res.status === 422) throw new Error("unclear");
    if (!res.ok) throw new Error(String(res.status));
    const { text } = await res.json();
    working.remove();
    setBusy(false);
    // The transcript goes into the box so the user can check or fix it before sending.
    input.value = text.trim();
    syncSend();
    input.placeholder = t("voice.check");
    input.focus();
  } catch (err) {
    working.remove();
    setBusy(false);
    add(stateCard("error", t(err.message === "unclear" ? "voice.unclear" : "voice.failed")));
  }
}

micBtn.addEventListener("click", () => {
  if (recorder?.state === "recording") recorder.stop();
  else if (!busy) startRecording();
});

function listenButton(text, lang) {
  text = plainText(text);
  const label = h("span", {}, t("voice.listen", null, lang));
  const btn = h("button", { class: "listen-btn", type: "button" }, ic("volume-2", "icon-sm"), label);
  let audioUrl = null;  // generated once per reply, replayed from memory
  btn.addEventListener("click", async () => {
    if (player && btn.classList.contains("playing")) { player.pause(); return; }
    player?.pause();
    try {
      if (!audioUrl) {
        btn.disabled = true;
        label.textContent = t("voice.preparing", null, lang);
        const res = await fetch("/api/speech/synthesize", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: text.slice(0, 1500), lang }),
        });
        if (!res.ok) throw new Error(String(res.status));
        audioUrl = URL.createObjectURL(await res.blob());
      }
      player = new Audio(audioUrl);
      const done = () => { btn.classList.remove("playing"); label.textContent = t("voice.listen", null, lang); };
      player.onpause = done;
      player.onended = done;
      btn.classList.add("playing");
      label.textContent = t("voice.stopListen", null, lang);
      await player.play();
    } catch {
      label.textContent = t("voice.listen", null, lang);
      add(stateCard("error", t("voice.playFailed")));
    } finally {
      btn.disabled = false;
    }
  });
  return btn;
}

/* ---------- Send ---------- */
function send(text) {
  if (busy || !text) return;
  asked.add(text);
  hideStart();
  log.querySelectorAll(".followups").forEach((el) => el.remove());
  if (QUIZ_TRIGGER.test(text) && !quizActive) return startQuiz(text);
  if (STATUS_TRIGGER.test(text)) return statusPrompt(text);
  quizActive = false; setPlaceholder();
  askAgent(text);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || busy) return;
  input.value = "";
  send(text);
  syncSend();
});
input.addEventListener("input", syncSend);
document.getElementById("new-chat").addEventListener("click", resetChat);

async function loadTiers() {
  try {
    const tiers = await (await fetch("/api/memberships")).json();
    tiersById = Object.fromEntries(tiers.map((tier) => [tier.id, tier]));
  } catch { /* chat still works; recommendation cards just won't render */ }
}

/* =====================================================================
   06 Email verification and 07 membership status
   ===================================================================== */
const targetForm = document.getElementById("target-form");
const emailInput = document.getElementById("verify-email");
const targetError = document.getElementById("target-error");
const sendCodeBtn = document.getElementById("send-code");
const codeForm = document.getElementById("code-form");
const codeError = document.getElementById("code-error");
const codeSent = document.getElementById("code-sent");
const unavailableNote = document.getElementById("verify-unavailable");
const checkBtn = document.getElementById("check-code");
const changeTarget = document.getElementById("change-target");
const codeDivider = document.getElementById("code-divider");
let checking = false;
const cells = [...document.querySelectorAll("#otp input")];
let pending = null;     // { channel, email, display } while a code is outstanding
let cooldownTimer = null;

const toLatin = (s) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
const normalizeEmail = (raw) => { const e = raw.trim().toLowerCase(); return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(e) ? e : null; };
function showError(el, key, vars) { el.textContent = key ? t(key, vars) : ""; el.hidden = !key; }
function code() { return cells.map((c) => c.value).join(""); }
function updateCheck() { checkBtn.disabled = !pending || code().length !== 4; }

/* With no email service configured, no code can be sent: the page says so and offers nothing to fill in. */
function setUnavailable(off) {
  unavailableNote.hidden = !off;
  targetForm.hidden = off;
}
async function loadChannels() {
  try { setUnavailable(!(await (await fetch("/api/verify/channels")).json()).email); }
  catch { /* unknown: the send step reports it if so */ }
}

/* Step 2 (the code) appears only once a code is on its way; the address is locked meanwhile
   and "Change email" goes back to step 1. */
function showCodeStep(on) {
  codeForm.hidden = !on; codeDivider.hidden = !on;
  emailInput.readOnly = on;
}

function resetCode() {
  pending = null; clearInterval(cooldownTimer);
  showCodeStep(false);
  cells.forEach((c) => { c.value = ""; c.disabled = true; });
  codeSent.hidden = true; showError(codeError, null);
  sendCodeBtn.disabled = false; sendCodeBtn.textContent = t("verify.send");
  updateCheck();
}

function startCooldown(seconds) {
  clearInterval(cooldownTimer);
  let left = seconds;
  const tick = () => {
    if (left <= 0) { clearInterval(cooldownTimer); sendCodeBtn.disabled = false; sendCodeBtn.textContent = t(pending ? "verify.resend" : "verify.send"); return; }
    sendCodeBtn.disabled = true; sendCodeBtn.textContent = t("verify.resendIn", { s: left }); left -= 1;
  };
  tick(); cooldownTimer = setInterval(tick, 1000);
}

/* Fills the cells from index `from` with the digits of a pasted or autofilled code. */
function spread(digits, from) {
  digits.slice(0, 4 - from).split("").forEach((d, k) => { cells[from + k].value = d; });
  cells[Math.min(from + digits.length, 3)].focus();
}
// A complete code is checked at once: no extra tap needed.
function autoCheck() { updateCheck(); if (pending && !checking && code().length === 4) codeForm.requestSubmit(); }

cells.forEach((cell, i) => {
  cell.setAttribute("aria-label", t("verify.cell", { n: i + 1 }));
  cell.addEventListener("input", (e) => {
    const digits = toLatin(cell.value).replace(/\D/g, "");
    if (digits.length > 1 && e.inputType !== "insertText") spread(digits, i);  // paste or SMS autofill
    else {
      cell.value = digits.slice(-1);  // typing over a filled cell replaces its digit
      if (cell.value && i < 3) cells[i + 1].focus();
    }
    autoCheck();
  });
  cell.addEventListener("paste", (e) => {
    const digits = toLatin(e.clipboardData?.getData("text") || "").replace(/\D/g, "");
    if (!digits) return;
    e.preventDefault();
    spread(digits, digits.length >= 4 ? 0 : i);  // a whole code always starts at the first cell
    autoCheck();
  });
  cell.addEventListener("focus", () => cell.select());
  cell.addEventListener("keydown", (e) => {
    if (e.key === "Backspace" && !cell.value && i > 0) cells[i - 1].focus();
  });
});

changeTarget.addEventListener("click", () => {
  resetCode(); showError(targetError, null);
  emailInput.focus();
});

async function readError(res) { try { return (await res.json()).detail || {}; } catch { return {}; } }

targetForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  showError(targetError, null);
  const target = normalizeEmail(emailInput.value);
  if (!target) {
    showError(targetError, "verify.badEmail");
    emailInput.focus();
    return;
  }
  const label = pending ? "verify.resend" : "verify.send";
  sendCodeBtn.disabled = true; sendCodeBtn.textContent = t("verify.sending");
  const body = { channel: "email", email: target, lang: I18N.lang };
  try {
    if (!navigator.onLine) throw new TypeError("offline");
    const res = await fetch("/api/verify/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.status === 422) { showError(targetError, "verify.badEmail"); sendCodeBtn.disabled = false; sendCodeBtn.textContent = t(label); return; }
    if (res.status === 429) {
      const d = await readError(res);
      showError(targetError, d.code === "cooldown" ? "verify.cooldown" : "verify.rateLimited",
                { s: I18N.count(d.retry_after || 30, "second"), m: I18N.count(Math.ceil((d.retry_after || 60) / 60), "minute") });
      startCooldown(d.retry_after || 30);
      return;
    }
    if (res.status === 503) { setUnavailable(true); resetCode(); return; }
    if (res.status === 502) { showError(targetError, "verify.deliveryEmail"); sendCodeBtn.disabled = false; sendCodeBtn.textContent = t(label); return; }
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    pending = { ...body, display: target };
    showCodeStep(true);
    cells.forEach((c) => { c.disabled = false; c.value = ""; });
    codeSent.textContent = t("verify.codeSentEmail", { to: pending.display });
    codeSent.hidden = false;
    showError(codeError, null);
    updateCheck();
    cells[0].focus();
    startCooldown(30);
  } catch (err) {
    showError(targetError, isOffline(err) ? "verify.offline" : "verify.failed");
    sendCodeBtn.disabled = false; sendCodeBtn.textContent = t(label);
  }
});

const CHECK_ERRORS = { invalid_code: "verify.wrongCode", expired: "verify.expired", too_many_attempts: "verify.tooMany", no_code: "verify.noCode" };
codeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  showError(codeError, null);
  if (!pending || code().length !== 4) { showError(codeError, "verify.badCode"); return; }
  checkBtn.disabled = true; checking = true;
  checkBtn.textContent = t("verify.checking");
  const { display, ...body } = pending;
  try {
    if (!navigator.onLine) throw new TypeError("offline");
    const res = await fetch("/api/verify/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, code: code() }) });
    if (res.status === 422 || res.status === 429) {
      const d = await readError(res);
      const key = CHECK_ERRORS[d.code] || "verify.badCode";
      showError(codeError, key, { n: I18N.count(d.attempts_left ?? 0, "attempt") });
      cells.forEach((c) => { c.value = ""; });
      if (d.code === "expired" || d.code === "too_many_attempts" || d.code === "no_code") { cells.forEach((c) => { c.disabled = true; }); pending = null; }
      else cells[0].focus();
      return;
    }
    if (res.status === 503) { showError(codeError, "verify.registryDown"); return; }
    if (!res.ok) throw new Error(String(res.status));
    lastStatus = await res.json();
    // The email is not kept once verification is done.
    emailInput.value = "";
    resetCode();
    location.hash = "#status";
  } catch (err) {
    showError(codeError, isOffline(err) ? "verify.offline" : "verify.failed");
  } finally {
    checking = false;
    checkBtn.textContent = t("verify.check");
    updateCheck();
  }
});

/* ---------- Contact the team (idea 79) ---------- */
const contactForm = document.getElementById("contact-form");
const contactReply = document.getElementById("contact-reply");
const contactChannel = document.getElementById("contact-channel");
const contactError = document.getElementById("contact-error");
document.getElementById("contact-form").addEventListener("input", (e) => e.target.removeAttribute?.("aria-invalid"));
const contactStatus = document.getElementById("contact-status");
const contactSend = document.getElementById("contact-send");
let contactRef = newClientRef();  // renewed after each request that goes through, and on every edit
contactForm.addEventListener("input", () => { contactRef = newClientRef(); });
contactForm.addEventListener("change", () => { contactRef = newClientRef(); });
contactReply.addEventListener("change", () => {
  document.getElementById("contact-reply-field").hidden = !contactReply.checked;
  if (contactReply.checked) contactChannel.focus();
});
contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  showError(contactError, null);
  contactForm.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  const message = document.getElementById("contact-message").value.trim();
  const consent = document.getElementById("contact-consent");
  const invalid = (el) => { el.setAttribute("aria-invalid", "true"); el.focus(); };
  if (message.length < 10) { showError(contactError, "contact.needMessage"); invalid(document.getElementById("contact-message")); return; }
  if (!consent.checked) { showError(contactError, "contact.needConsent"); consent.focus(); return; }
  const contact = contactReply.checked ? contactChannel.value.trim() : "";
  if (contactReply.checked && !validContact(contact)) { showError(contactError, "consent.needContact"); invalid(contactChannel); return; }
  contactSend.disabled = true; contactSend.textContent = t("consent.sending");
  contactStatus.replaceChildren(stateCard("info", t("state.sending"), t("state.sendingBody")));
  try {
    if (!navigator.onLine) throw new TypeError("offline");
    const clean = redact(message);
    const body = { question: clean, summary: clean, language: detectLang(message), category: document.getElementById("contact-category").value, client_ref: contactRef };
    if (contact) body.contact = contact; else body.anonymous = true;
    const res = await fetch("/api/support-cases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.status === 422 && contact) { contactStatus.replaceChildren(); showError(contactError, "consent.needContact"); return; }
    if (res.status === 429) { contactStatus.replaceChildren(await rateLimitedCard(res)); return; }
    if (res.status === 409) contactRef = newClientRef();  // the id was already used for another request
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    contactRef = newClientRef();
    contactForm.reset(); contactStatus.replaceChildren();
    document.getElementById("contact-reply-field").hidden = true;
    // Back to the conversation, with the confirmation as its latest message.
    const saved = Requests.remember(data.reference, data.tracking_code);
    hideStart();
    add(Requests.confirmCard(data, I18N.lang, saved, Boolean(contact)));
    Requests.updateDot();
    location.hash = "#chat";
  } catch (err) {
    const offline = isOffline(err);
    contactStatus.replaceChildren(stateCard("error", t(offline ? "state.offline" : "state.failed"),
      t(offline ? "state.offlineBody" : "state.failedBody"), () => contactForm.requestSubmit()));
  } finally {
    contactSend.disabled = false; contactSend.textContent = t("consent.send");
  }
});

function renderStatus() {
  const body = document.getElementById("status-body");
  const sub = document.getElementById("status-sub");
  const s = lastStatus;
  if (!s) return;
  if (!s.registered) {
    const key = "status.subNone";
    sub.textContent = t(key); sub.dataset.i18n = key;
    body.replaceChildren(h("section", { class: "card card-white status-alt" },
      h("h2", {}, t("status.none")),
      h("p", {}, t("status.noneBody")),
      h("button", { class: "btn btn-secondary btn-block", type: "button", onclick: () => { location.hash = "#chat"; send(t("sugg.diff")); } }, t("status.browse"))));
    return;
  }
  const key = "status.sub";
  sub.textContent = t(key); sub.dataset.i18n = key;
  const tier = tiersById[s.tier_id];
  const pct = Math.max(0, Math.min(100, Math.round((s.days_remaining / s.period_days) * 100)));
  body.replaceChildren(h("section", { class: "card card-white status-card" },
    h("div", { class: "status-type" },
      h("div", {}, h("span", { class: "caption" }, t("status.type")), h("strong", {}, s.tier_name[I18N.lang])),
      h("span", { class: `tag ${s.active ? "badge-success" : "badge-danger"}` }, t(s.active ? "status.active" : "status.expired"))),
    h("hr", { class: "divider" }),
    h("div", { class: "status-grid" },
      h("div", {}, h("span", { class: "caption" }, t("status.expires")), h("strong", {}, I18N.formatDate(s.expires_at))),
      h("div", {}, h("span", { class: "caption" }, t("status.remaining")), h("strong", {}, I18N.days(s.days_remaining)))),
    h("div", { class: "progress", role: "progressbar", "aria-label": t("status.progress"), "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct) },
      h("span", { style: `width:${pct}%` })),
    s.can_renew ? h("a", { class: "btn btn-primary btn-block", href: tier?.source_url || "https://cxa.sa/membership", target: "_blank", rel: "noopener" }, t("status.renew")) : null,
    h("p", { class: "caption" }, t("status.source"))));
}

/* ---------- Views (hash routing) ---------- */
const views = { chat: "view-chat", verify: "view-verify", status: "view-status", contact: "view-contact", requests: "view-requests" };
function route() {
  let name = location.hash.slice(1).split("?")[0] || "chat";
  if (!views[name]) name = "chat";
  if (name === "status" && !lastStatus) { location.replace("#verify"); return; }
  for (const [key, id] of Object.entries(views)) document.getElementById(id).hidden = key !== name;
  if (name === "status") renderStatus();
  if (name === "requests") Requests.render();
  if (name === "chat") { // back to the conversation where it left off
    window.scrollTo(0, document.body.scrollHeight);
    input.focus({ preventScroll: true });
  } else {
    window.scrollTo(0, 0);
    // Keyboard and screen-reader users land on the new page's title, not on a hidden link.
    const title = document.querySelector(`#${views[name]} h1`);
    if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
  }
}
window.addEventListener("hashchange", route);

/* Laptop nav: the link of the current view is marked. */
function markNav() {
  const name = location.hash.slice(1) || "chat";
  document.querySelectorAll(".nav-links [data-nav]").forEach((a) => {
    if (a.dataset.nav === name) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("hashchange", markNav);

document.addEventListener("langchange", () => {
  renderStart(); setPlaceholder(); markNav();
  cells.forEach((c, i) => c.setAttribute("aria-label", t("verify.cell", { n: i + 1 })));
  if (pending) codeSent.textContent = t("verify.codeSentEmail", { to: pending.display });
  renderStatus();
  if (!document.getElementById("view-requests").hidden) Requests.render(false);
});

document.getElementById("hero-avatar").append(Brand.avatar("lg"));
I18N.apply();
renderStart();
markNav();
setPlaceholder();
loadChannels();
initVoice();
Requests.init();
loadTiers().then(route);
/* "Where is your data kept?" links open one shared dialog. */
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-privacy]");
  if (!link) return;
  e.preventDefault();
  const dlg = document.getElementById("privacy-info");
  if (dlg && !dlg.open) dlg.showModal();
});
