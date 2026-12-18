/* Staff dashboard (v2): unanswered questions -> FAQ, plus the existing support cases list. */
const { t } = I18N;
const PAGE_SIZE = 5;

I18N.add({
  ar: {
    "page.title": "SuperCX | لوحة الموظف",
    "dash.navAria": "أقسام لوحة الموظف",
    "dash.unanswered": "الأسئلة غير المجابة",
    "dash.cases": "حالات الدعم",
    "dash.faq": "الأسئلة الشائعة",
    "dash.team": "فريق إدارة المعرفة",
    "dash.role": "صلاحية: محرر محتوى",
    "dash.workspace": "مساحة عمل الجمعية",
    "dash.langToggle": "English",
    "dash.logout": "خروج",
    "dash.loginTitle": "دخول فريق الدعم",
    "dash.signIn": "دخول",
    "dash.sessionEnded": "انتهت جلستك. سجّل الدخول مرة أخرى.",
    "dash.title": "لوحة الموظف",
    "dash.sub": "راجع الأسئلة المتكررة وحدّث قاعدة المعرفة.",
    "dash.statPending": "سؤالًا بانتظار الإجابة",
    "dash.statHigh": "أسئلة عالية التكرار",
    "dash.statHighHint": "تكررت {n} مرات أو أكثر",
    "dash.statApproved": "إجابة معتمدة",
    "dash.tableTitle": "أسئلة لم يُجب عنها",
    "dash.sortLabel": "ترتيب الأسئلة",
    "dash.sortCount": "الأكثر تكرارًا أولًا",
    "dash.sortRecent": "الأحدث أولًا",
    "dash.colQuestion": "السؤال",
    "dash.colCount": "عدد مرات تكراره",
    "dash.colLast": "آخر ظهور",
    "dash.colAction": "الإجراء",
    "dash.convert": "حوّل إلى سؤال شائع",
    "dash.pager": "عرض {shown} من {total} سؤالًا",
    "dash.prev": "السابق",
    "dash.next": "التالي",
    "dash.note": "تُراجع الإجابات والمصادر قبل إضافتها إلى الأسئلة الشائعة.",
    "dash.empty": "لا توجد أسئلة غير مجابة حاليًا. ستظهر هنا الأسئلة التي حوّلها المساعد لعدم وجود إجابة معتمدة.",
    "dash.loadError": "تعذّر تحميل البيانات من الخادم. أعد المحاولة.",
    "dash.offline": "لا يوجد اتصال. تحقق من الإنترنت ثم أعد المحاولة.",
    "dash.loading": "جارٍ تحميل البيانات…",
    "dash.statusSaved": "تم حفظ الحالة.",
    "dash.signingIn": "جارٍ الدخول…",
    "login.email": "البريد الإلكتروني",
    "login.password": "كلمة المرور",
    "login.bad": "البريد أو كلمة المرور غير صحيحة.",
    "login.need": "اكتب بريدك وكلمة المرور.",
    "login.tooMany": "محاولات كثيرة. حاول بعد {time}.",
    "login.viaToken": "دخول برمز الفريق",
    "role.admin": "مدير",
    "role.staff": "موظف",
    "pw.change": "تغيير كلمة المرور",
    "pw.title": "تغيير كلمة المرور",
    "pw.required": "كلمة المرور الحالية مؤقتة. اختر كلمة جديدة لتكمل.",
    "pw.optional": "اختر كلمة مرور جديدة. ستخرج الأجهزة الأخرى من حسابك.",
    "pw.current": "كلمة المرور الحالية",
    "pw.new": "كلمة المرور الجديدة",
    "pw.confirm": "تأكيد كلمة المرور الجديدة",
    "pw.rule": "10 أحرف على الأقل، وتجمع بين الحروف والأرقام أو الرموز.",
    "pw.save": "حفظ كلمة المرور",
    "pw.saved": "تم تغيير كلمة المرور.",
    "pw.mismatch": "كلمتا المرور غير متطابقتين.",
    "pw.e.wrong_password": "كلمة المرور الحالية غير صحيحة.",
    "pw.e.too_short": "كلمة المرور قصيرة: 10 أحرف على الأقل.",
    "pw.e.too_simple": "اجمع بين الحروف والأرقام أو الرموز.",
    "pw.e.same_password": "اختر كلمة مختلفة عن الحالية.",
    "pw.e.failed": "تعذّر حفظ كلمة المرور. حاول مرة أخرى.",
    "sync.title": "نظام الجمعية",
    "sync.none": "لم يُرسل شيء لنظام الجمعية بعد.",
    "sync.off": "إرسال الطلبات لنظام الجمعية متوقف.",
    "sync.e.case.created": "طلب جديد",
    "sync.e.case.replied": "الرد",
    "sync.e.case.status": "تغيّر الحالة",
    "sync.t.webhook": "رابط النظام",
    "sync.t.email": "بريد الفريق",
    "sync.t.demo": "صندوق الإرسال",
    "sync.s.pending": "قيد الإرسال",
    "sync.s.sent": "أُرسل",
    "sync.s.simulated": "في صندوق الإرسال",
    "sync.s.failed": "تعذّر الإرسال",
    "sync.external": "رقمه في نظام الجمعية: {id}",
    "sync.resend": "إعادة الإرسال",
    "sync.resent": "أُعيد الإرسال لنظام الجمعية.",
    "sync.resendError": "تعذّر إعادة الإرسال. حاول مرة أخرى.",
    "action.case.sync": "أعاد الإرسال لنظام الجمعية",
    "team.nav": "الفريق",
    "team.title": "حسابات الفريق",
    "team.sub": "لكل موظف حساب باسمه، فيظهر اسمه في السجل وفي «تم الرد بواسطة». المدير وحده يضيف الحسابات ويعدّلها.",
    "team.tempHelp": "سلّمها للموظف بطريقة آمنة؛ سيُطلب منه تغييرها عند أول دخول.",
    "team.add": "إضافة حساب",
    "team.name": "الاسم",
    "team.role": "الصلاحية",
    "team.status": "الحالة",
    "team.lastLogin": "آخر دخول",
    "team.temp": "كلمة مرور مؤقتة",
    "team.generate": "توليد",
    "team.create": "إضافة الحساب",
    "team.created": "أُضيف الحساب. سلّم كلمة المرور المؤقتة للموظف.",
    "team.active": "نشط",
    "team.inactive": "موقوف",
    "team.mustChange": "بانتظار تغيير كلمة المرور",
    "team.never": "لم يدخل بعد",
    "team.you": "أنت",
    "team.makeAdmin": "اجعله مديرًا",
    "team.makeStaff": "اجعله موظفًا",
    "team.deactivate": "إيقاف",
    "team.activate": "تفعيل",
    "team.reset": "كلمة مؤقتة",
    "team.resetDone": "كلمة المرور المؤقتة لـ {name}:",
    "team.copy": "نسخ",
    "team.copied": "نُسخت.",
    "team.saved": "حُفظ التعديل.",
    "team.empty": "لا توجد حسابات بعد. أضف أول حساب من النموذج أعلاه.",
    "team.need": "اكتب الاسم والبريد وكلمة المرور المؤقتة.",
    "team.e.email_taken": "يوجد حساب بهذا البريد.",
    "team.e.invalid_email": "البريد غير صحيح.",
    "team.e.last_admin": "لا يمكن إيقاف آخر مدير أو تحويله إلى موظف.",
    "team.e.cannot_deactivate_self": "لا يمكنك إيقاف حسابك.",
    "team.e.failed": "تعذّر الحفظ. حاول مرة أخرى.",
    "action.staff.login": "سجّل الدخول",
    "action.staff.password": "غيّر كلمة المرور",
    "action.staff.create": "أضاف حسابًا",
    "action.staff.update": "عدّل حسابًا",
    "action.staff.reset_password": "عيّن كلمة مؤقتة",
    "modal.approving": "جارٍ الاعتماد…",
    "modal.offline": "لا يوجد اتصال. لم يُحفظ شيء، أعد المحاولة.",
    "dash.today": "اليوم، {time}",
    "dash.yesterday": "أمس، {time}",
    "dash.casesSub": "الحالات المحالة من المساعد مع وسيلة التواصل إن وُجدت.",
    "dash.casesEmpty": "لا توجد حالات بعد. ستظهر هنا عند تحويل أي سؤال من المساعد.",
    "dash.colRef": "رقم الحالة",
    "dash.colDate": "التاريخ",
    "dash.colSummary": "الملخص",
    "dash.colTier": "العضوية",
    "dash.colContact": "التواصل",
    "dash.colStatus": "الحالة",
    "dash.noContact": "بدون تواصل",
    "dash.statusSaveError": "لم يُحفظ تغيير الحالة. أعد المحاولة.",
    "dash.statusAria": "حالة الطلب",
    "dash.tab.needs": "بحاجة لرد",
    "dash.tab.waiting": "بانتظار صاحب الطلب",
    "dash.tab.closed": "مغلقة",
    "dash.tab.all": "الكل",
    "dash.tabEmpty.needs": "لا توجد طلبات تنتظر ردًا. أحسنتم!",
    "dash.tabEmpty.waiting": "لا توجد طلبات بانتظار أصحابها.",
    "dash.tabEmpty.closed": "لا توجد طلبات مغلقة في هذه الفترة.",
    "dash.ratedHelpful": "أفاده الرد",
    "dash.ratedNot": "لم يفده الرد",
    "dash.reply": "الرد",
    "closed.helpful": "أغلقه صاحبه: أفاده الرد",
    "closed.auto": "أُغلق تلقائيًا: لا رد من صاحبه",
    "closed.staff": "أغلقه الفريق",
    "closed.legacy": "مغلق",
    "detail.close": "إغلاق الطلب",
    "detail.closedToast": "أُغلق الطلب.",
    "status.new": "جديدة",
    "status.in_progress": "قيد المعالجة",
    "status.replied": "تم الرد",
    "period.label": "الفترة",
    "period.all": "كل الفترات",
    "period.today": "اليوم",
    "period.7d": "آخر 7 أيام",
    "period.30d": "آخر 30 يومًا",
    "period.month": "هذا الشهر",
    "period.lastMonth": "الشهر الماضي",
    "period.custom": "مدة مخصصة",
    "period.from": "من",
    "period.to": "إلى",
    "period.apply": "تطبيق",
    "period.range": "من {from} إلى {to}",
    "period.allRange": "كل البيانات منذ البداية",
    "period.needDates": "اختر تاريخ البداية والنهاية، وأن تكون البداية قبل النهاية.",
    "badge.newCases": "{n} طلبات جديدة",
    "dash.emptyPeriod": "لا توجد أسئلة غير مجابة في هذه الفترة. وسّع الفترة أو اختر «كل الفترات» من الأعلى.",
    "dash.casesEmptyPeriod": "لا توجد حالات في هذه الفترة. وسّع الفترة أو اختر «كل الفترات» من الأعلى.",
    "status.closed": "مغلقة",
    "cat.unanswered": "سؤال غير مجاب",
    "dash.overdue": "رد جديد مطلوب",
    "dash.overdueHint": "مضى أكثر من يومي عمل دون رد",
    "dash.details": "التفاصيل",
    "dash.replied": "تم الرد",
    "detail.title": "تفاصيل الحالة",
    "detail.type": "النوع",
    "detail.date": "تاريخ الإرسال",
    "detail.status": "الحالة",
    "detail.contact": "وسيلة التواصل",
    "detail.tier": "العضوية",
    "detail.lang": "لغة الطلب",
    "detail.lang.ar": "العربية",
    "detail.lang.en": "الإنجليزية",
    "detail.due": "الرد المتوقع قبل",
    "detail.text": "نص الطلب",
    "detail.summary": "الملخص",
    "detail.log": "السجل",
    "detail.logReceived": "تم استلام الطلب",
    "detail.lastReply": "آخر رد أُرسل",
    "detail.replyBy": "{actor} · {when}",
    "detail.replyLabel": "الرد على المستخدم",
    "detail.replyPh": "اكتب ردًا واضحًا ومهذبًا…",
    "detail.replyHelp": "يُضاف الرد إلى المحادثة ويصل للمستخدم بريد بأن لديه ردًا جديدًا. لا يظهر له اسمك.",
    "detail.send": "إرسال الرد",
    "detail.update": "تحديث الرد",
    "detail.sendAnother": "إرسال رد آخر",
    "detail.answerFollowUp": "الرد على المتابعة",
    "detail.conversation": "المحادثة على الطلب",
    "detail.member": "صاحب الطلب",
    "detail.rating": "تقييم صاحب الطلب",
    "detail.rating.helpful": "أفادني",
    "detail.rating.not_helpful": "لم يفدني",
    "detail.rating.none": "لم يقيّم بعد",
    "dash.followUp": "متابعة جديدة",
    "dash.followUpHint": "كتب صاحب الطلب متابعة بعد الرد",
    "action.case.follow_up_reply": "رد على متابعة",
    "action.digest.send": "أرسل تنبيه الطلبات المتأخرة",
    "detail.sending": "جارٍ الإرسال…",
    "detail.sent": "أُرسل الرد وتغيّرت الحالة إلى «تم الرد».",
    "detail.needReply": "اكتب الرد قبل الإرسال.",
    "detail.error": "تعذّر إرسال الرد. حاول مرة أخرى.",
    "detail.offline": "لا يوجد اتصال بالإنترنت. لم يُرسل الرد.",
    "detail.loadError": "تعذّر تحميل سجل الحالة.",
    "action.case.status": "غيّر الحالة",
    "action.case.reply": "ردّ على المستخدم",
    "action.case.reply_update": "حدّث الرد",
    "action.case.notify": "أعاد إرسال الإشعار",
    "notify.title": "إشعار المستخدم",
    "notify.none": "يصل الإشعار بعد إرسال الرد إذا ترك المستخدم وسيلة تواصل.",
    "notify.email": "بريد إلكتروني",
    "notify.s.pending": "قيد الإرسال",
    "notify.s.sent": "أُرسل",
    "notify.s.simulated": "في صندوق الإرسال",
    "notify.s.failed": "تعذّر الإرسال",
    "notify.s.skipped": "لم يُرسل",
    "notify.e.no_contact": "لم يترك المستخدم وسيلة تواصل؛ يقرأ الرد في «طلباتي» أو برقم الحالة.",
    "notify.e.unsupported_contact": "وسيلة التواصل ليست بريدًا إلكترونيًا، والإشعارات تُرسل بالبريد فقط.",
    "notify.preview": "نص الرسالة",
    "notify.update": "تحديث",
    "notify.k.received": "تأكيد الاستلام",
    "notify.k.late": "اعتذار عن التأخر",
    "notify.resend": "إعادة الإرسال",
    "notify.resent": "أُعيد إرسال الإشعار.",
    "notify.resendError": "تعذّر إعادة الإرسال. حاول مرة أخرى.",
    "notify.attempts": "{n} محاولات",
    "modal.title": "تحويل إلى سؤال شائع",
    "modal.sub": "أضف إجابة واضحة وأرفق مصدرها قبل الاعتماد.",
    "modal.close": "إغلاق",
    "modal.question": "السؤال",
    "modal.category": "القسم",
    "modal.answer": "الإجابة",
    "modal.answerPh": "اكتب الإجابة المعتمدة هنا…",
    "modal.source": "المصدر",
    "modal.sourcePh": "رابط الصفحة الرسمية أو اسم المرجع",
    "modal.checked": "تاريخ آخر تحقق: {date}",
    "modal.approve": "اعتماد",
    "modal.cancel": "إلغاء",
    "modal.required": "أكمل السؤال والإجابة والمصدر قبل الاعتماد.",
    "modal.error": "تعذّر الاعتماد. أعد المحاولة.",
    "modal.done": "أُضيف السؤال إلى الأسئلة الشائعة.",
    "xl.export": "تصدير Excel",
    "xl.exportTitle": "تصدير تقرير Excel",
    "xl.exportBody": "ملف واحد فيه أربع أوراق: الملخص، والطلبات (المتأخرة ملوّنة)، والأسئلة بلا إجابة، وقاعدة المعرفة.",
    "xl.period": "الفترة",
    "xl.allTime": "كل الوقت",
    "xl.contact": "أضف بيانات التواصل",
    "xl.contactHelp": "بيانات شخصية: احفظ الملف في مكان آمن. يُسجَّل التصدير في سجل الإجراءات.",
    "xl.download": "تنزيل الملف",
    "xl.import": "استيراد من Excel",
    "xl.importTitle": "استيراد أسئلة من Excel",
    "xl.importBody": "نزّل القالب، املأه، ثم ارفعه. ننظّف الملف ونعرض لك النتيجة قبل حفظ أي شيء.",
    "xl.template": "تنزيل القالب",
    "xl.templateHelp": "أو استخدم ورقة «قاعدة المعرفة» من ملف مصدَّر لتعديل أسئلة موجودة.",
    "xl.pick": "اختر ملف Excel",
    "xl.reading": "نقرأ الملف وننظّفه…",
    "xl.saving": "جارٍ الحفظ…",
    "xl.again": "اختيار ملف آخر",
    "xl.skippedTitle": "لن تُحفظ هذه الصفوف",
    "xl.report": "تنزيل تقرير الصفوف",
    "xl.row": "الصف",
    "xl.question": "السؤال",
    "xl.reason": "السبب",
    "xl.reviewNote": "الأسئلة الجديدة تُحفظ في «بانتظار الاعتماد»، ولا يجيب منها {assistant} حتى تعتمدها.",
    "xl.c.new": "{n} سؤال جديد: يُحفظ بانتظار الاعتماد",
    "xl.c.update": "{n} تحديث لأسئلة موجودة",
    "xl.c.unchanged": "{n} بلا تغيير",
    "xl.c.skipped": "{n} مكرر أو موجود مسبقًا: يُتجاهل",
    "xl.c.error": "{n} فيه مشكلة: يُتجاهل (السبب في الجدول)",
    "xl.c.cleaned": "{n} نُظّف تلقائيًا (مسافات، اسم التصنيف، الرابط)",
    "xl.c.empty": "{n} صف فارغ حُذف",
    "xl.save": "حفظ {n}",
    "xl.nothing": "لا يوجد ما يُحفظ في هذا الملف.",
    "xl.saved": "حُفظ: {created} جديد، {updated} تحديث.",
    "xl.more": "و{n} صفوف أخرى في التقرير.",
    "xl.e.empty_file": "الملف فارغ.",
    "xl.e.too_big": "الملف أكبر من 5 ميجابايت.",
    "xl.e.not_excel": "هذا ليس ملف Excel (.xlsx). احفظه بصيغة Excel وأعد المحاولة.",
    "xl.e.no_columns": "لم نجد أعمدة السؤال والمصدر. استخدم القالب أو ورقة «قاعدة المعرفة» من ملف مصدَّر.",
    "xl.e.too_many_rows": "الملف فيه أكثر من 2000 صف. قسّمه إلى ملفات أصغر.",
    "xl.i.formula": "فيه معادلة: اكتب النص فقط",
    "xl.i.category_missing": "التصنيف فارغ",
    "xl.i.category_unknown": "التصنيف غير موجود: اختره من القائمة",
    "xl.i.no_question": "لا يوجد سؤال",
    "xl.i.no_answer": "لا توجد إجابة",
    "xl.i.no_source": "المصدر مطلوب",
    "xl.i.bad_link": "الرابط ليس عنوان موقع",
    "xl.i.too_long": "النص أطول من المسموح",
    "xl.i.unknown_id": "المعرّف غير موجود: احذفه ليُضاف سؤالًا جديدًا",
    "xl.i.duplicate": "مكرر في الملف (الصف {n})",
    "xl.i.exists": "موجود في قاعدة المعرفة: «{q}»",
    "closed.self_service": "أغلقه صاحبه: وجد الإجابة وهو ينتظر",
    "action.faq.import": "استورد من Excel",
    "action.export.workbook": "صدّر تقرير Excel",
    "dash.exporting": "جارٍ التصدير…",
    "dash.exported": "تم تنزيل الملف.",
    "dash.exportError": "تعذّر التصدير. أعد المحاولة.",
    "dash.colType": "النوع",
    "dash.filterCategory": "نوع الطلب",
    "dash.filterStatus": "حالة الطلب",
    "dash.allTypes": "كل الأنواع",
    "dash.allStatuses": "كل الحالات",
    "dash.casesFilteredEmpty": "لا توجد حالات تطابق التصفية.",
    "cat.inquiry": "استفسار",
    "cat.complaint": "شكوى",
    "cat.suggestion": "مقترح",
    "cat.service": "طلب خدمة",
    "alert.high_frequency_unanswered": "{count} من الأسئلة تكررت {threshold} مرات أو أكثر بلا إجابة معتمدة.",
    "alert.complaints_spike": "وصلت {count} شكاوى خلال آخر 7 أيام. راجع ما إذا كانت عن موضوع واحد.",
    "alert.action.unanswered": "عرض الأسئلة",
    "alert.action.complaints": "عرض الشكاوى",
    "dash.faqTitle": "إدارة الأسئلة الشائعة",
    "dash.faqSub": "التعديلات تظهر فورًا في صفحة الأسئلة الشائعة للزوار، ويعتمد عليها {assistant} في إجاباته مباشرة.",
    "dash.searchFaq": "ابحث في الأسئلة",
    "dash.searchCases": "ابحث برقم الحالة أو النص",
    "dash.searchEmpty": "لا توجد نتائج تطابق البحث.",
    "faq.approved": "معتمد",
    "faq.pending": "بانتظار اعتماد الجمعية",
    "faq.pendingHint": "محتوى أولي لم تعتمده الجمعية بعد.",
    "dash.allSections": "كل الأقسام",
    "dash.viewPublic": "عرض الصفحة العامة",
    "dash.addFaq": "إضافة سؤال",
    "dash.colFaqStatus": "الحالة",
    "dash.colLastChange": "آخر تعديل",
    "dash.faqEmpty": "لا توجد أسئلة في هذا القسم.",
    "dash.edit": "تعديل",
    "dash.delete": "حذف",
    "faq.onlyAr": "عربي فقط",
    "faq.onlyEn": "إنجليزي فقط",
    "audit.by": "{actor} · {when}",
    "audit.unknown": "بدون اسم",
    "action.faq.promote": "اعتمده",
    "action.faq.create": "أضافه",
    "action.faq.update": "عدّله",
    "action.faq.approve": "اعتمده",
    "faq.approve": "اعتماد",
    "faq.approved.done": "اعتُمد السؤال ويظهر الآن كإجابة معتمدة.",
    "faq.approveError": "تعذّر اعتماد السؤال. حاول مرة أخرى.",
    "faqEdit.addTitle": "إضافة سؤال شائع",
    "faqEdit.editTitle": "تعديل سؤال شائع",
    "faqEdit.sub": "اكتب السؤال والإجابة بلغة واحدة على الأقل، وأرفق المصدر.",
    "faqEdit.arabic": "العربية",
    "faqEdit.english": "الإنجليزية",
    "faqEdit.questionAr": "السؤال",
    "faqEdit.answerAr": "الإجابة",
    "faqEdit.questionEn": "السؤال (بالإنجليزية)",
    "faqEdit.answerEn": "الإجابة (بالإنجليزية)",
    "faqEdit.sourceTitleEn": "اسم المصدر (بالإنجليزية)",
    "faqEdit.sourceTitle": "اسم المصدر",
    "faqEdit.url": "رابط المصدر (اختياري)",
    "faqEdit.save": "حفظ",
    "faqEdit.saving": "جارٍ الحفظ…",
    "faqEdit.saved": "تم حفظ السؤال.",
    "faqEdit.required": "اكتب السؤال والإجابة بلغة واحدة على الأقل، واسم المصدر.",
    "faqEdit.badUrl": "رابط المصدر يجب أن يبدأ بـ https://",
    "faqDelete.title": "حذف السؤال؟",
    "faqDelete.body": "سيُحذف السؤال نهائيًا من الأسئلة الشائعة ولا يمكن التراجع. يبقى أثر الحذف في سجل الإجراءات.",
    "faqDelete.confirm": "حذف نهائيًا",
    "faqDelete.deleting": "جارٍ الحذف…",
    "faqDelete.done": "حُذف السؤال.",
    "modal.addEnglish": "إضافة الترجمة الإنجليزية (اختياري)",
    "modal.questionEn": "السؤال بالإنجليزية",
    "modal.answerEn": "الإجابة بالإنجليزية",
    "modal.sourceEn": "اسم المصدر بالإنجليزية",
  },
  en: {
    "page.title": "SuperCX | Staff dashboard",
    "dash.navAria": "Dashboard sections",
    "dash.unanswered": "Unanswered questions",
    "dash.cases": "Support cases",
    "dash.faq": "FAQ",
    "dash.team": "Knowledge management team",
    "dash.role": "Role: content editor",
    "dash.workspace": "Association workspace",
    "dash.langToggle": "العربية",
    "dash.logout": "Sign out",
    "dash.loginTitle": "Support team sign-in",
    "dash.signIn": "Sign in",
    "dash.sessionEnded": "Your session ended. Please sign in again.",
    "dash.title": "Staff dashboard",
    "dash.sub": "Review frequent questions and update the knowledge base.",
    "dash.statPending": "questions awaiting an answer",
    "dash.statHigh": "high-frequency questions",
    "dash.statHighHint": "asked {n} times or more",
    "dash.statApproved": "approved answers",
    "dash.tableTitle": "Unanswered questions",
    "dash.sortLabel": "Sort questions",
    "dash.sortCount": "Most frequent first",
    "dash.sortRecent": "Most recent first",
    "dash.colQuestion": "Question",
    "dash.colCount": "Times asked",
    "dash.colLast": "Last seen",
    "dash.colAction": "Action",
    "dash.convert": "Convert to FAQ",
    "dash.pager": "Showing {shown} of {total} questions",
    "dash.prev": "Previous",
    "dash.next": "Next",
    "dash.note": "Answers and sources are reviewed before they are added to the FAQ.",
    "dash.empty": "No unanswered questions right now. Questions the assistant couldn't answer from approved content will appear here.",
    "dash.loadError": "Couldn't load the data from the server. Please try again.",
    "dash.offline": "No connection. Check your internet and try again.",
    "dash.loading": "Loading data…",
    "dash.statusSaved": "Status saved.",
    "dash.signingIn": "Signing in…",
    "login.email": "Email",
    "login.password": "Password",
    "login.bad": "Incorrect email or password.",
    "login.need": "Enter your email and password.",
    "login.tooMany": "Too many attempts. Try again in {time}.",
    "login.viaToken": "Signed in with the team token",
    "role.admin": "Admin",
    "role.staff": "Staff",
    "pw.change": "Change password",
    "pw.title": "Change password",
    "pw.required": "Your current password is temporary. Choose a new one to continue.",
    "pw.optional": "Choose a new password. Your other devices will be signed out.",
    "pw.current": "Current password",
    "pw.new": "New password",
    "pw.confirm": "Confirm new password",
    "pw.rule": "At least 10 characters, mixing letters with digits or symbols.",
    "pw.save": "Save password",
    "pw.saved": "Password changed.",
    "pw.mismatch": "The passwords don't match.",
    "pw.e.wrong_password": "The current password is incorrect.",
    "pw.e.too_short": "Too short: at least 10 characters.",
    "pw.e.too_simple": "Mix letters with digits or symbols.",
    "pw.e.same_password": "Choose a password different from the current one.",
    "pw.e.failed": "Couldn't save the password. Please try again.",
    "sync.title": "Association system",
    "sync.none": "Nothing sent to the association's system yet.",
    "sync.off": "Sending requests to the association's system is off.",
    "sync.e.case.created": "New request",
    "sync.e.case.replied": "Reply",
    "sync.e.case.status": "Status change",
    "sync.t.webhook": "System link",
    "sync.t.email": "Team inbox",
    "sync.t.demo": "Outbox",
    "sync.s.pending": "Sending",
    "sync.s.sent": "Sent",
    "sync.s.simulated": "In the outbox",
    "sync.s.failed": "Failed",
    "sync.external": "Its id in the association's system: {id}",
    "sync.resend": "Send again",
    "sync.resent": "Sent again to the association's system.",
    "sync.resendError": "Couldn't send it again. Please try again.",
    "action.case.sync": "Resent to the association's system",
    "team.nav": "Team",
    "team.title": "Team accounts",
    "team.sub": "Each staff member has their own account, so their name appears in the log and as the replier. Only admins add and edit accounts.",
    "team.tempHelp": "Give it to the staff member safely; they must change it at first sign-in.",
    "team.add": "Add an account",
    "team.name": "Name",
    "team.role": "Role",
    "team.status": "Status",
    "team.lastLogin": "Last sign-in",
    "team.temp": "Temporary password",
    "team.generate": "Generate",
    "team.create": "Add account",
    "team.created": "Account added. Give the temporary password to the staff member.",
    "team.active": "Active",
    "team.inactive": "Deactivated",
    "team.mustChange": "Must change password",
    "team.never": "Not signed in yet",
    "team.you": "You",
    "team.makeAdmin": "Make admin",
    "team.makeStaff": "Make staff",
    "team.deactivate": "Deactivate",
    "team.activate": "Activate",
    "team.reset": "Temporary password",
    "team.resetDone": "Temporary password for {name}:",
    "team.copy": "Copy",
    "team.copied": "Copied.",
    "team.saved": "Saved.",
    "team.empty": "No accounts yet. Add the first one with the form above.",
    "team.need": "Enter the name, email and temporary password.",
    "team.e.email_taken": "An account with this email already exists.",
    "team.e.invalid_email": "The email is not valid.",
    "team.e.last_admin": "The last admin can't be deactivated or made staff.",
    "team.e.cannot_deactivate_self": "You can't deactivate your own account.",
    "team.e.failed": "Couldn't save. Please try again.",
    "action.staff.login": "Signed in",
    "action.staff.password": "Changed password",
    "action.staff.create": "Added an account",
    "action.staff.update": "Edited an account",
    "action.staff.reset_password": "Set a temporary password",
    "modal.approving": "Approving…",
    "modal.offline": "No connection. Nothing was saved; please try again.",
    "dash.today": "Today, {time}",
    "dash.yesterday": "Yesterday, {time}",
    "dash.casesSub": "Cases passed on by the assistant, with contact details when provided.",
    "dash.casesEmpty": "No cases yet. They will appear here when the assistant passes a question on.",
    "dash.colRef": "Case no.",
    "dash.colDate": "Date",
    "dash.colSummary": "Summary",
    "dash.colTier": "Membership",
    "dash.colContact": "Contact",
    "dash.colStatus": "Status",
    "dash.noContact": "No contact",
    "dash.statusSaveError": "The status change wasn't saved. Please try again.",
    "dash.statusAria": "Case status",
    "dash.tab.needs": "Need a reply",
    "dash.tab.waiting": "Waiting for the requester",
    "dash.tab.closed": "Closed",
    "dash.tab.all": "All",
    "dash.tabEmpty.needs": "No requests are waiting for a reply. Well done!",
    "dash.tabEmpty.waiting": "No requests are waiting for their requesters.",
    "dash.tabEmpty.closed": "No closed requests in this period.",
    "dash.ratedHelpful": "Found it helpful",
    "dash.ratedNot": "Didn't find it helpful",
    "dash.reply": "Reply",
    "closed.helpful": "Closed by the requester: helpful",
    "closed.auto": "Closed automatically: no answer from the requester",
    "closed.staff": "Closed by the team",
    "closed.legacy": "Closed",
    "detail.close": "Close the request",
    "detail.closedToast": "The request was closed.",
    "status.new": "New",
    "status.in_progress": "In progress",
    "status.replied": "Replied",
    "period.label": "Period",
    "period.all": "All time",
    "period.today": "Today",
    "period.7d": "Last 7 days",
    "period.30d": "Last 30 days",
    "period.month": "This month",
    "period.lastMonth": "Last month",
    "period.custom": "Custom range",
    "period.from": "From",
    "period.to": "To",
    "period.apply": "Apply",
    "period.range": "{from} to {to}",
    "period.allRange": "All data since the start",
    "period.needDates": "Choose a start and an end date, with the start before the end.",
    "badge.newCases": "{n} new requests",
    "dash.emptyPeriod": "No unanswered questions in this period. Widen the period or choose “All time” above.",
    "dash.casesEmptyPeriod": "No cases in this period. Widen the period or choose “All time” above.",
    "status.closed": "Closed",
    "cat.unanswered": "Unanswered question",
    "dash.overdue": "Reply needed",
    "dash.overdueHint": "More than two business days without a reply",
    "dash.details": "Details",
    "dash.replied": "Replied",
    "detail.title": "Case details",
    "detail.type": "Type",
    "detail.date": "Sent",
    "detail.status": "Status",
    "detail.contact": "Contact",
    "detail.tier": "Membership",
    "detail.lang": "Request language",
    "detail.lang.ar": "Arabic",
    "detail.lang.en": "English",
    "detail.due": "Reply expected by",
    "detail.text": "Request text",
    "detail.summary": "Summary",
    "detail.log": "History",
    "detail.logReceived": "Request received",
    "detail.lastReply": "Last reply sent",
    "detail.replyBy": "{actor} · {when}",
    "detail.replyLabel": "Reply to the user",
    "detail.replyPh": "Write a clear, polite reply…",
    "detail.replyHelp": "The reply is added to the conversation and the user gets an email that a new reply is waiting. Your name isn't shown to them.",
    "detail.send": "Send reply",
    "detail.update": "Update reply",
    "detail.sendAnother": "Send another reply",
    "detail.answerFollowUp": "Answer the follow-up",
    "detail.conversation": "Conversation on this request",
    "detail.member": "Requester",
    "detail.rating": "Requester's rating",
    "detail.rating.helpful": "Helpful",
    "detail.rating.not_helpful": "Not helpful",
    "detail.rating.none": "Not rated yet",
    "dash.followUp": "New follow-up",
    "dash.followUpHint": "The requester wrote again after the reply",
    "action.case.follow_up_reply": "Answered a follow-up",
    "action.digest.send": "Sent the overdue-requests alert",
    "detail.sending": "Sending…",
    "detail.sent": "Reply sent. The status changed to Replied.",
    "detail.needReply": "Write the reply before sending.",
    "detail.error": "Couldn't send the reply. Please try again.",
    "detail.offline": "No internet connection. The reply wasn't sent.",
    "detail.loadError": "Couldn't load the case history.",
    "action.case.status": "Changed status",
    "action.case.reply": "Replied to the user",
    "action.case.reply_update": "Updated the reply",
    "action.case.notify": "Resent the notification",
    "notify.title": "User notification",
    "notify.none": "Sent after you reply, if the user left contact details.",
    "notify.email": "Email",
    "notify.s.pending": "Sending",
    "notify.s.sent": "Sent",
    "notify.s.simulated": "In the outbox",
    "notify.s.failed": "Failed",
    "notify.s.skipped": "Not sent",
    "notify.e.no_contact": "The user left no contact details; they read the reply in My requests or by case number.",
    "notify.e.unsupported_contact": "The contact isn't an email address; notifications go by email only.",
    "notify.preview": "Message text",
    "notify.update": "Update",
    "notify.k.received": "Received",
    "notify.k.late": "Sorry for the delay",
    "notify.resend": "Send again",
    "notify.resent": "Notification sent again.",
    "notify.resendError": "Couldn't send it again. Please try again.",
    "notify.attempts": "{n} attempts",
    "modal.title": "Convert to FAQ",
    "modal.sub": "Add a clear answer and its source before approving.",
    "modal.close": "Close",
    "modal.question": "Question",
    "modal.category": "Section",
    "modal.answer": "Answer",
    "modal.answerPh": "Write the approved answer here…",
    "modal.source": "Source",
    "modal.sourcePh": "Official page link or reference name",
    "modal.checked": "Last verified: {date}",
    "modal.approve": "Approve",
    "modal.cancel": "Cancel",
    "modal.required": "Complete the question, answer and source before approving.",
    "modal.error": "Couldn't approve. Please try again.",
    "modal.done": "The question was added to the FAQ.",
    "xl.export": "Export Excel",
    "xl.exportTitle": "Export an Excel report",
    "xl.exportBody": "One file with four sheets: summary, requests (overdue ones shaded), unanswered questions and the knowledge base.",
    "xl.period": "Period",
    "xl.allTime": "All time",
    "xl.contact": "Include contact details",
    "xl.contactHelp": "Personal data: keep the file somewhere safe. The export is recorded in the action log.",
    "xl.download": "Download",
    "xl.import": "Import from Excel",
    "xl.importTitle": "Import questions from Excel",
    "xl.importBody": "Download the template, fill it in, then upload it. We clean the file and show you the result before saving anything.",
    "xl.template": "Download the template",
    "xl.templateHelp": "Or use the Knowledge base sheet from an export to edit existing questions.",
    "xl.pick": "Choose an Excel file",
    "xl.reading": "Reading and cleaning the file…",
    "xl.saving": "Saving…",
    "xl.again": "Choose another file",
    "xl.skippedTitle": "These rows won't be saved",
    "xl.report": "Download the row report",
    "xl.row": "Row",
    "xl.question": "Question",
    "xl.reason": "Reason",
    "xl.reviewNote": "New questions are saved under Awaiting approval; {assistant} doesn't answer from them until you approve them.",
    "xl.c.new": "{n} new: saved awaiting approval",
    "xl.c.update": "{n} updates to existing questions",
    "xl.c.unchanged": "{n} unchanged",
    "xl.c.skipped": "{n} duplicates or already there: skipped",
    "xl.c.error": "{n} with a problem: skipped (reason in the table)",
    "xl.c.cleaned": "{n} cleaned automatically (spaces, category name, link)",
    "xl.c.empty": "{n} empty rows removed",
    "xl.save": "Save {n}",
    "xl.nothing": "Nothing to save in this file.",
    "xl.saved": "Saved: {created} new, {updated} updated.",
    "xl.more": "And {n} more rows in the report.",
    "xl.e.empty_file": "The file is empty.",
    "xl.e.too_big": "The file is larger than 5 MB.",
    "xl.e.not_excel": "This isn't an Excel file (.xlsx). Save it as Excel and try again.",
    "xl.e.no_columns": "We couldn't find the question and source columns. Use the template or the Knowledge base sheet from an export.",
    "xl.e.too_many_rows": "The file has more than 2,000 rows. Split it into smaller files.",
    "xl.i.formula": "Has a formula: write text only",
    "xl.i.category_missing": "No category",
    "xl.i.category_unknown": "Unknown category: pick one from the list",
    "xl.i.no_question": "No question",
    "xl.i.no_answer": "No answer",
    "xl.i.no_source": "Source is required",
    "xl.i.bad_link": "The link isn't a web address",
    "xl.i.too_long": "Text is too long",
    "xl.i.unknown_id": "Unknown ID: delete it to add the row as a new question",
    "xl.i.duplicate": "Repeated in the file (row {n})",
    "xl.i.exists": "Already in the knowledge base: “{q}”",
    "closed.self_service": "Closed by the requester: found the answer while waiting",
    "action.faq.import": "Imported from Excel",
    "action.export.workbook": "Exported an Excel report",
    "dash.exporting": "Exporting…",
    "dash.exported": "File downloaded.",
    "dash.exportError": "Couldn't export. Please try again.",
    "dash.colType": "Type",
    "dash.filterCategory": "Request type",
    "dash.filterStatus": "Request status",
    "dash.allTypes": "All types",
    "dash.allStatuses": "All statuses",
    "dash.casesFilteredEmpty": "No cases match the filter.",
    "cat.inquiry": "Inquiry",
    "cat.complaint": "Complaint",
    "cat.suggestion": "Suggestion",
    "cat.service": "Service request",
    "alert.high_frequency_unanswered": "{count} question(s) asked {threshold}+ times still have no approved answer.",
    "alert.complaints_spike": "{count} complaints arrived in the last 7 days. Check whether they share a topic.",
    "alert.action.unanswered": "View questions",
    "alert.action.complaints": "View complaints",
    "dash.faqTitle": "Manage FAQ",
    "dash.faqSub": "Changes appear immediately on the public FAQ page, and {assistant} uses them in its answers right away.",
    "dash.searchFaq": "Search questions",
    "dash.searchCases": "Search by case number or text",
    "dash.searchEmpty": "No results match your search.",
    "faq.approved": "Approved",
    "faq.pending": "Awaiting the association's approval",
    "faq.pendingHint": "Initial content the association hasn't approved yet.",
    "dash.allSections": "All sections",
    "dash.viewPublic": "View public page",
    "dash.addFaq": "Add question",
    "dash.colFaqStatus": "Status",
    "dash.colLastChange": "Last change",
    "dash.faqEmpty": "No questions in this section.",
    "dash.edit": "Edit",
    "dash.delete": "Delete",
    "faq.onlyAr": "Arabic only",
    "faq.onlyEn": "English only",
    "audit.by": "{actor} · {when}",
    "audit.unknown": "No name",
    "action.faq.promote": "Approved by",
    "action.faq.create": "Added by",
    "action.faq.update": "Edited by",
    "action.faq.approve": "Approved by",
    "faq.approve": "Approve",
    "faq.approved.done": "Approved. It now shows as an approved answer.",
    "faq.approveError": "Couldn't approve the question. Please try again.",
    "faqEdit.addTitle": "Add FAQ entry",
    "faqEdit.editTitle": "Edit FAQ entry",
    "faqEdit.sub": "Write the question and answer in at least one language, and add the source.",
    "faqEdit.arabic": "Arabic",
    "faqEdit.english": "English",
    "faqEdit.questionAr": "Question (Arabic)",
    "faqEdit.answerAr": "Answer (Arabic)",
    "faqEdit.questionEn": "Question",
    "faqEdit.answerEn": "Answer",
    "faqEdit.sourceTitleEn": "Source name",
    "faqEdit.sourceTitle": "Source name (Arabic)",
    "faqEdit.url": "Source link (optional)",
    "faqEdit.save": "Save",
    "faqEdit.saving": "Saving…",
    "faqEdit.saved": "Question saved.",
    "faqEdit.required": "Write the question and answer in at least one language, plus the source name.",
    "faqEdit.badUrl": "The source link must start with https://",
    "faqDelete.title": "Delete this question?",
    "faqDelete.body": "It will be permanently removed from the FAQ and can't be undone. The deletion stays in the action log.",
    "faqDelete.confirm": "Delete permanently",
    "faqDelete.deleting": "Deleting…",
    "faqDelete.done": "Question deleted.",
    "modal.addEnglish": "Add English translation (optional)",
    "modal.questionEn": "Question in English",
    "modal.answerEn": "Answer in English",
    "modal.sourceEn": "Source name in English",
  },
});

const $ = (id) => document.getElementById(id);
let tierNames = {};
let categories = [];

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}
const ic = (name, cls = "") => h("i", { "data-lucide": name, class: `icon ${cls}` });

const store = {
  get: (k) => { try { return sessionStorage.getItem(k) || ""; } catch { return ""; } },
  set: (k, v) => { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch { /* ignore */ } },
};
const token = () => store.get("supportToken");          // shared team token (admin key)
const setToken = (v) => store.set("supportToken", v);
const staffName = () => store.get("staffName");
const sessionToken = () => store.get("staffSession");   // personal account session
const setSessionToken = (v) => store.set("staffSession", v);
const isAuthed = () => Boolean(sessionToken() || token());
let me = null;          // the signed-in staff member (GET /api/staff/me)
let pwOptional = false; // password panel opened from the sidebar (can be cancelled)

const isOffline = (err) => !navigator.onLine || err instanceof TypeError;
const staffHeaders = () => (sessionToken()
  ? { Authorization: `Bearer ${sessionToken()}` }
  : { "X-Support-Token": token(), "X-Staff-Name": encodeURIComponent(staffName()) });

async function api(path, options = {}) {
  if (!navigator.onLine) throw new TypeError("offline");
  const res = await fetch(path, { ...options, headers: { "Content-Type": "application/json", ...staffHeaders(), ...(options.headers || {}) } });
  if (res.status === 401) throw new Error("auth");
  if (!res.ok) {
    let detail = "";
    try { detail = (await res.json()).detail; } catch { /* no body */ }
    if (detail === "password_change_required") throw new Error("pwchange");
    const err = new Error(String(res.status));
    err.detail = typeof detail === "string" ? detail : "";
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

function toast(text) {
  const el = $("toast");
  el.textContent = text; el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, 3500);
}

function signOutLocal() { setToken(""); setSessionToken(""); me = null; pwOptional = false; }
function authFailed() { signOutLocal(); document.querySelectorAll("dialog[open]").forEach((d) => d.close()); show(currentView()); showAuthError(); }

const asUtc = (iso) => new Date(/[zZ]|[+-]\d\d:\d\d$/.test(iso) ? iso : `${iso}Z`);
const locale = () => (I18N.lang === "ar" ? "ar-u-nu-latn" : "en-GB");
function relative(iso) {
  const d = asUtc(iso);
  const opts = { timeZone: "Asia/Riyadh" };
  const day = (x) => x.toLocaleDateString("en-CA", opts);
  const time = d.toLocaleTimeString(locale(), { ...opts, hour: "2-digit", minute: "2-digit", hour12: false });
  const now = new Date();
  if (day(d) === day(now)) return t("dash.today", { time });
  if (day(d) === day(new Date(now - 864e5))) return t("dash.yesterday", { time });
  return `${d.toLocaleDateString(locale(), { ...opts, day: "numeric", month: "long" })}${I18N.lang === "ar" ? "،" : ","} ${time}`;
}
const ref = (id) => `CX-${id.replace(/-/g, "").slice(0, 6).toUpperCase()}`;

/* ---------- Views ---------- */
const VIEWS = ["overview", "cases", "knowledge", "insights", "team"];
const PERIOD_VIEWS = ["overview", "cases", "knowledge", "insights"];
const RANGE_VIEWS = ["overview", "insights"];  // always cover a date range (no "all time")
// Older links (#unanswered, #faq: emails, bookmarks, the overview) open the knowledge hub's matching tab.
const OLD_VIEWS = { unanswered: "new", faq: "published" };
function currentView() { const v = location.hash.slice(1).split("?")[0]; return VIEWS.includes(v) ? v : "overview"; }
const hashParams = () => new URLSearchParams(location.hash.split("?")[1] || "");

/* ---------- Date period (kept in the hash: #view?period=7d or ?period=custom&from=..&to=..) ---------- */
const riyadhToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });
function shiftDay(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
function currentPeriod(view = currentView()) {
  const p = hashParams();
  let kind = p.get("period") || (RANGE_VIEWS.includes(view) ? "7d" : "all");
  if (kind === "all" && RANGE_VIEWS.includes(view)) kind = "7d";  // the overview and insights always cover a range
  const today = riyadhToday();
  if (kind === "today") return { kind, from: today, to: today };
  if (kind === "7d") return { kind, from: shiftDay(today, -6), to: today };
  if (kind === "30d") return { kind, from: shiftDay(today, -29), to: today };
  // This month so far, and the whole month before (the overview compares each with the month before it).
  if (kind === "month") return { kind, from: `${today.slice(0, 8)}01`, to: today };
  if (kind === "lastMonth") {
    const end = shiftDay(`${today.slice(0, 8)}01`, -1);
    return { kind, from: `${end.slice(0, 8)}01`, to: end };
  }
  if (kind === "custom") {
    const from = p.get("from"), to = p.get("to");
    if (ISO_DAY.test(from || "") && ISO_DAY.test(to || "") && from <= to) return { kind, from, to };
  }
  return { kind: "all", from: null, to: null };
}
/* Query string for the API (date_from/date_to), "" for all time. */
function periodQuery(view) {
  const p = currentPeriod(view);
  return p.from ? `date_from=${p.from}&date_to=${p.to}` : "";
}
/* The period part of the hash, carried over when moving between views. */
function periodHash() {
  const p = hashParams();
  const keep = new URLSearchParams();
  for (const k of ["period", "from", "to"]) if (p.get(k)) keep.set(k, p.get(k));
  return keep.toString();
}
function setHash(view, extra = {}) {
  const params = new URLSearchParams(periodHash());
  for (const [k, v] of Object.entries(extra)) { if (v) params.set(k, v); else params.delete(k); }
  const qs = params.toString();
  const next = `#${view}${qs ? `?${qs}` : ""}`;
  if (location.hash !== next) location.hash = next; else route();
}
const shortDay = (iso) => new Intl.DateTimeFormat(locale(), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
  .format(new Date(`${iso}T00:00:00Z`));
function syncPeriodBar(view) {
  const bar = $("period-bar");
  // In a list's toolbar when the list has one; above the page otherwise (overview).
  const slot = document.querySelector(`[data-period-slot="${view}"]`);
  const home = slot || $("period-home");
  if (bar.parentElement !== home) (slot ? home.append(bar) : home.after(bar));
  bar.classList.toggle("is-inline", Boolean(slot));
  bar.hidden = !isAuthed() || needsPassword() || !PERIOD_VIEWS.includes(view);
  if (bar.hidden) return;
  const p = currentPeriod(view);
  $("period").querySelector('option[value="all"]').hidden = RANGE_VIEWS.includes(view);
  $("period").value = p.kind;
  closePeriodCustom(false);
  bar.dataset.kind = p.kind;
  bar.dataset.view = view;
  $("period-range").textContent = !p.from ? t("period.allRange")
    : p.from === p.to ? shortDay(p.from) : t("period.range", { from: shortDay(p.from), to: shortDay(p.to) });
  $("period").title = $("period-range").textContent;  // the dates, when the text is hidden in a toolbar
  // Sidebar and tab links keep the chosen period.
  const qs = periodHash();
  document.querySelectorAll("[data-view]").forEach((a) => {
    a.setAttribute("href", `#${a.dataset.view}${qs && PERIOD_VIEWS.includes(a.dataset.view) ? `?${qs}` : ""}`);
  });
}
function openPeriodCustom() {
  const p = currentPeriod();
  $("period-error").hidden = true;
  $("period-from").value = p.from || shiftDay(riyadhToday(), -13);
  $("period-to").value = p.to || riyadhToday();
  $("period-custom").hidden = false;
  $("period-range").setAttribute("aria-expanded", "true");
  $("period-from").focus();
}
function closePeriodCustom(restore = true) {
  if ($("period-custom").hidden) return;
  $("period-custom").hidden = true;
  $("period-range").setAttribute("aria-expanded", "false");
  if (restore) { $("period").value = currentPeriod().kind; $("period").focus(); }
}
$("period-range").addEventListener("click", () => ($("period-custom").hidden ? openPeriodCustom() : closePeriodCustom()));
$("period-cancel").addEventListener("click", () => closePeriodCustom());
$("period-custom").addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); closePeriodCustom(); } });
document.addEventListener("click", (e) => { if (!$("period-bar").contains(e.target)) closePeriodCustom(); });
$("period").addEventListener("change", () => {
  const kind = $("period").value;
  $("period-error").hidden = true;
  if (kind === "custom") { openPeriodCustom(); return; }
  const params = new URLSearchParams(hashParams());
  params.delete("from"); params.delete("to");
  if (kind === "all") params.delete("period"); else params.set("period", kind);
  location.hash = `#${currentView()}${params.toString() ? `?${params}` : ""}`;
});
$("period-custom").addEventListener("submit", (e) => {
  e.preventDefault();
  const from = $("period-from").value, to = $("period-to").value;
  if (!ISO_DAY.test(from) || !ISO_DAY.test(to) || from > to) { formError("period-error", "period.needDates"); return; }
  $("period-error").hidden = true;
  const params = new URLSearchParams(hashParams());
  params.set("period", "custom"); params.set("from", from); params.set("to", to);
  location.hash = `#${currentView()}?${params}`;
});

/* ---------- Sidebar badge: new requests ---------- */
async function loadCounts() {
  const { new_cases: n } = await api("/api/staff/counts");
  document.querySelectorAll('[data-badge="new-cases"]').forEach((b) => {
    b.hidden = !n;
    b.textContent = n > 99 ? "99+" : I18N.formatNumber(n);
    b.setAttribute("aria-label", t("badge.newCases", { n: I18N.formatNumber(n) }));
  });
}

const needsPassword = () => Boolean(me?.must_change_password) || pwOptional;
function show(view) {
  const authed = isAuthed();
  const pw = authed && needsPassword();
  $("login").hidden = authed;
  $("pw-panel").hidden = !pw;
  $("logout").hidden = !authed;
  if (!authed || pw) $("period-bar").hidden = true;
  VIEWS.forEach((v) => { $(`view-${v}`).hidden = !authed || pw || v !== view; });
  document.querySelectorAll("[data-view]").forEach((a) => {
    if (a.dataset.view === view) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.querySelectorAll("[data-admin]").forEach((el) => { el.hidden = me?.role !== "admin"; });
  // The signed-in person: initial, name and role; the email on hover. Hidden until someone signs in.
  const name = (me ? me.name || staffName() : "").trim() || t("dash.team");
  $("side-foot").hidden = !authed || !me;
  $("side-avatar").textContent = Array.from(name)[0] || "";
  $("side-name").textContent = name;
  $("side-role").textContent = !me ? "" : me.via === "token" ? t("login.viaToken") : t(`role.${me.role}`);
  $("side-role").dataset.role = me?.role || "";
  $("side-user").title = me?.email || "";
  $("open-pw").hidden = !(authed && me?.via === "account") || pw;
  if (pw) {
    $("pw-why").textContent = t(me?.must_change_password ? "pw.required" : "pw.optional");
    $("pw-cancel").hidden = Boolean(me?.must_change_password);
    $("pw-user").value = me?.email || "";
  }
}

const STATE = { overview: ["overview-state", "overview-body"], knowledge: ["knowledge-state", "knowledge-body"],
                insights: ["insights-state", "insights-body"],
                cases: ["cases-state", "cases-table"], team: ["team-state", "team-table"] };
const LOADERS = { overview: () => Overview.load(periodQuery("overview")), knowledge: () => Knowledge.load(),
                  insights: () => Knowledge.loadInsights(), cases: () => loadCases(), team: () => loadTeam() };
async function route() {
  const old = location.hash.slice(1).split("?")[0];
  if (OLD_VIEWS[old]) {
    const params = hashParams(); params.set("tab", OLD_VIEWS[old]);
    location.replace(`#knowledge?${params}`);
    return;
  }
  let view = currentView();
  if (!isAuthed()) { show(view); syncPeriodBar(view); $("login-email").focus(); return; }
  if (!me) {
    try { me = await api("/api/staff/me"); } catch (e) {
      if (e.message === "auth") return authFailed();
      show(view); $("overview-state").textContent = t(isOffline(e) ? "dash.offline" : "dash.loadError"); return;
    } finally { resetSignInButtons(); }
  }
  if (view === "team" && me.role !== "admin") { location.replace("#overview"); return; }
  show(view);
  if (needsPassword()) { $("pw-current").focus(); return; }
  syncPeriodBar(view);
  const [stateId, tableId] = STATE[view];
  $(stateId).textContent = t("dash.loading"); $(stateId).hidden = false; $(tableId).hidden = true;
  if (view === "cases") {  // filters can come from the hash (links from the overview)
    const p = hashParams();
    if (p.has("category")) $("filter-category").value = p.get("category");
  }
  try {
    await Promise.all([loadCounts(), LOADERS[view]()]);
    $(stateId).hidden = view !== "overview" ? $(stateId).hidden : true;
    $(tableId).hidden = view === "overview" ? false : $(tableId).hidden;
    // #cases?case=<id>: the link in the team email opens that request.
    const linked = view === "cases" && hashParams().get("case");
    if (linked) {
      const params = hashParams(); params.delete("case");
      history.replaceState(null, "", `#cases${params.toString() ? `?${params}` : ""}`);
      openCase(linked);
    }
  } catch (e) {
    if (e.message === "auth") return authFailed();
    if (e.message === "pwchange") { me = { ...me, must_change_password: true }; return route(); }
    $(stateId).textContent = t(isOffline(e) ? "dash.offline" : "dash.loadError"); $(stateId).hidden = false;
  } finally {
    resetSignInButtons();
  }
}

function resetSignInButtons() {
  const a = $("auth").querySelector("button");
  a.disabled = false; a.textContent = t("dash.signIn");
}
// A session that ended (expired, or signed out elsewhere).
function showAuthError() { formError("auth-error", "dash.sessionEnded"); }

/* ---------- Smart alerts (idea 62) ---------- */
const ALERT_ACTION = {
  high_frequency_unanswered: ["alert.action.unanswered", () => { $("kn-sort").value = "priority"; setHash("knowledge", { tab: "new" }); }],
  complaints_spike: ["alert.action.complaints", () => { setHash("cases", { category: "complaint", tab: "all" }); }],
};
/* The overview lists the alerts under "Needs your attention now"; after a change made from the
   overview (a reply, a status), its numbers and list are refreshed. */
async function loadAlerts() {
  if (currentView() === "overview" && isAuthed() && !needsPassword()) await LOADERS.overview();
}

/* ---------- Excel: export one workbook (the period on screen), import the knowledge base ---------- */
async function download(path, fallback) {
  const res = await fetch(path, { headers: staffHeaders() });
  if (res.status === 401) { authFailed(); throw new Error("auth"); }
  if (!res.ok) throw new Error(String(res.status));
  const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") || "")?.[1] || fallback;
  saveBlob(await res.blob(), name);
}
function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = h("a", { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
let exportView = "cases";
document.querySelectorAll("[data-export]").forEach((btn) => btn.addEventListener("click", () => {
  exportView = btn.dataset.export;
  const p = currentPeriod(exportView);
  $("xe-period").textContent = p.from ? ($("period-range").textContent.trim() || `${p.from} – ${p.to}`) : t("xl.allTime");
  $("xe-contact").checked = false; $("xe-error").hidden = true;
  $("xl-export").showModal();
}));
$("xe-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("xe-go"), label = btn.querySelector("span");
  btn.disabled = true; label.textContent = t("dash.exporting"); $("xe-error").hidden = true;
  try {
    if (!navigator.onLine) throw new TypeError("offline");
    const params = new URLSearchParams(periodQuery(exportView));
    params.set("lang", I18N.lang);
    if ($("xe-contact").checked) params.set("contact", "true");
    await download(`/api/staff/export.xlsx?${params}`, "supercx-report.xlsx");
    $("xl-export").close();
    toast(t("dash.exported"));
  } catch (err) {
    if (err.message !== "auth") formError("xe-error", isOffline(err) ? "dash.offline" : "dash.exportError");
  } finally {
    btn.disabled = false; label.textContent = t("xl.download");
  }
});

const importer = { file: null, preview: null };
function importReset() {
  importer.file = null; importer.preview = null;
  $("xi-file").value = "";
  $("xi-start").hidden = false; $("xi-preview").hidden = true; $("xi-state").hidden = true; $("xi-error").hidden = true;
  $("xi-save").hidden = true; $("xi-again").hidden = true;
  $("xi-close").textContent = t("modal.cancel");
}
$("kn-import").addEventListener("click", () => { importReset(); $("xl-import").showModal(); });
$("xi-again").addEventListener("click", importReset);
$("xi-template").addEventListener("click", async () => {
  try { await download(`/api/staff/faq-items/template.xlsx?lang=${I18N.lang}`, "supercx-knowledge-template.xlsx"); }
  catch (err) { if (err.message !== "auth") formError("xi-error", isOffline(err) ? "dash.offline" : "dash.exportError"); }
});
async function sendImport(apply) {
  if (!navigator.onLine) throw new TypeError("offline");
  const res = await fetch(`/api/staff/faq-items/import?apply=${apply}`, {
    method: "POST", body: importer.file, headers: { ...staffHeaders(), "Content-Type": "application/octet-stream" } });
  if (res.status === 401) { authFailed(); throw new Error("auth"); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 422 && data.detail?.code) { const e = new Error("file"); e.code = data.detail.code; throw e; }
  if (!res.ok) throw new Error(String(res.status));
  return data;
}
function importReason(r) {
  if (r.action === "duplicate") return t("xl.i.duplicate", { n: I18N.formatNumber(Number(r.existing)) });
  if (r.action === "exists") return t("xl.i.exists", { q: r.existing || "" });
  return r.issues.map((code) => t(code.startsWith("too_long") ? "xl.i.too_long" : `xl.i.${code}`)).join(" · ");
}
function renderImport(out) {
  const c = out.counts;
  const line = (icon, key, n, cls = "") => n ? h("li", { class: cls }, ic(icon, "icon-sm"), t(key, { n: I18N.formatNumber(n) })) : null;
  $("xi-counts").replaceChildren(...[
    line("circle-plus", "xl.c.new", c.new, "xi-good"),
    line("refresh-cw", "xl.c.update", c.update, "xi-good"),
    line("equal", "xl.c.unchanged", c.unchanged),
    line("copy", "xl.c.skipped", c.duplicate + c.exists),
    line("circle-alert", "xl.c.error", c.error, "xi-bad"),
    line("sparkles", "xl.c.cleaned", c.cleaned),
    line("eraser", "xl.c.empty", c.empty),
  ].filter(Boolean));
  const skipped = out.rows.filter((r) => ["duplicate", "exists", "error"].includes(r.action));
  $("xi-issues-wrap").hidden = !skipped.length;
  const SHOW = 50;
  $("xi-rows").replaceChildren(...skipped.slice(0, SHOW).map((r) => h("tr", { class: r.action === "error" ? "xi-err" : "" },
    h("td", {}, I18N.formatNumber(r.row)), h("td", { dir: "auto" }, r.question || "—"), h("td", {}, importReason(r)))),
    ...(skipped.length > SHOW ? [h("tr", {}, h("td", { colspan: "3", class: "muted" }, t("xl.more", { n: I18N.formatNumber(skipped.length - SHOW) })))] : []));
  const n = c.new + c.update;
  $("xi-note").hidden = !c.new;
  $("xi-save").hidden = false; $("xi-save").disabled = !n;
  $("xi-save").textContent = n ? t("xl.save", { n: I18N.formatNumber(n) }) : t("xl.nothing");
  $("xi-again").hidden = false;
  $("xi-start").hidden = true; $("xi-preview").hidden = false;
  I18N.icons();
}
$("xi-file").addEventListener("change", async () => {
  importer.file = $("xi-file").files[0] || null;
  if (!importer.file) return;
  $("xi-error").hidden = true; $("xi-state").textContent = t("xl.reading"); $("xi-state").hidden = false;
  try {
    importer.preview = await sendImport(false);
    renderImport(importer.preview);
  } catch (err) {
    if (err.message === "auth") return;
    formError("xi-error", err.code ? `xl.e.${err.code}` : isOffline(err) ? "dash.offline" : "dash.loadError");
    $("xi-file").value = "";
  } finally {
    $("xi-state").hidden = true;
  }
});
$("xi-report").addEventListener("click", () => {
  const rows = importer.preview.rows.filter((r) => ["duplicate", "exists", "error"].includes(r.action));
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
  const csv = [[t("xl.row"), t("xl.question"), t("xl.reason")], ...rows.map((r) => [r.row, r.question, importReason(r)])]
    .map((r) => r.map(cell).join(",")).join("\r\n");
  saveBlob(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }), "supercx-import-report.csv");
});
$("xi-save").addEventListener("click", async () => {
  const btn = $("xi-save");
  btn.disabled = true; btn.textContent = t("xl.saving");
  try {
    const out = await sendImport(true);
    $("xl-import").close();
    toast(t("xl.saved", { created: I18N.formatNumber(out.saved.created), updated: I18N.formatNumber(out.saved.updated) }));
    if (out.saved.created) setHash("knowledge", { tab: "pending" });
    else if (window.Knowledge) await Knowledge.load();
  } catch (err) {
    if (err.message === "auth") return;
    formError("xi-error", err.code ? `xl.e.${err.code}` : isOffline(err) ? "dash.offline" : "dash.loadError");
    btn.disabled = false; btn.textContent = t("xl.save", { n: I18N.formatNumber(importer.preview.counts.new + importer.preview.counts.update) });
  }
});

/* Dialog close buttons */
document.querySelectorAll("dialog [data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
const categoryOptions = (selected) => categories.map((c) => new Option(c.title[I18N.lang], c.id, false, c.id === selected));
const val = (id) => $(id).value.trim();
function formError(id, key, vars) { $(id).textContent = t(key, vars); $(id).hidden = false; }

/* ---------- Support cases ---------- */
function statusSelect(c) {
  const select = h("select", { class: "select", "aria-label": t("dash.statusAria") });
  ["new", "in_progress", "replied", "closed"].forEach((v) => select.add(new Option(t(`status.${v}`), v, false, v === c.status)));
  select.addEventListener("change", async () => {
    select.disabled = true;
    try {
      await api(`/api/support-cases/${c.id}`, { method: "PATCH", body: JSON.stringify({ status: select.value }) });
      casesById[c.id] = await api(`/api/support-cases/${c.id}`);
      toast(t("dash.statusSaved")); loadAlerts().catch(() => {}); loadCounts().catch(() => {}); loadCases().catch(() => {});
      if (openCaseId === c.id) openCase(c.id);
    } catch (err) {
      if (err.message === "auth") return authFailed();
      select.value = c.status; toast(t(isOffline(err) ? "dash.offline" : "dash.statusSaveError"));
    } finally { select.disabled = false; }
  });
  return select;
}

/* Tabs: what needs the team first (oldest waiting at the top), then requests waiting for their
   requester, then closed ones. All cases of the period are loaded once; tabs only filter and sort. */
const TABS = {
  needs: { statuses: ["new", "in_progress"], sort: (a, b) => (a.due_at < b.due_at ? -1 : 1) },
  waiting: { statuses: ["replied"], sort: (a, b) => (a.replied_at > b.replied_at ? -1 : 1) },
  closed: { statuses: ["closed"], sort: (a, b) => ((a.closed_at || a.updated_at) > (b.closed_at || b.updated_at) ? -1 : 1) },
  all: { statuses: null, sort: (a, b) => (a.created_at > b.created_at ? -1 : 1) },
};
function currentTab() {
  const p = hashParams();
  const tab = p.get("tab") || (p.get("status") === "replied" ? "waiting" : p.get("status") === "closed" ? "closed" : "needs");
  return TABS[tab] ? tab : "needs";
}
document.querySelectorAll("#case-tabs [data-tab]").forEach((b) => b.addEventListener("click", () =>
  setHash("cases", { tab: b.dataset.tab === "needs" ? null : b.dataset.tab, status: null, category: $("filter-category").value })));

function statusCell(c) {
  const tag = h("span", { class: `tag st-${c.status}` }, t(`status.${c.status}`));
  const rated = c.rating ? h("span", { class: `rated rated-${c.rating}`, title: t(c.rating === "helpful" ? "dash.ratedHelpful" : "dash.ratedNot") },
    ic(c.rating === "helpful" ? "thumbs-up" : "thumbs-down", "icon-sm")) : null;
  const why = c.status === "closed" && c.closed_reason ? h("span", { class: "caption" }, t(`closed.${c.closed_reason}`)) : null;
  return h("span", { class: "status-cell" }, h("span", { class: "tag-row" }, tag, rated), why);
}

let allCases = [];
async function loadCases() {
  const params = new URLSearchParams();
  if ($("filter-category").value) params.set("category", $("filter-category").value);
  for (const [k, v] of new URLSearchParams(periodQuery("cases"))) params.set(k, v);
  const [cases, tiers] = await Promise.all([api(`/api/support-cases?${params}`), fetch("/api/memberships").then((r) => r.json())]);
  tierNames = Object.fromEntries(tiers.map((tier) => [tier.id, tier.name]));
  casesById = Object.fromEntries(cases.map((c) => [c.id, c]));
  allCases = cases;
  drawCases();
}

function drawCases() {
  const tab = currentTab();
  const inTab = (name, c) => !TABS[name].statuses || TABS[name].statuses.includes(c.status);
  document.querySelectorAll("#case-tabs [data-tab]").forEach((b) => {
    const on = b.dataset.tab === tab;
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.classList.toggle("is-active", on);
    b.querySelector(".tab-count").textContent = I18N.formatNumber(allCases.filter((c) => inTab(b.dataset.tab, c)).length);
  });
  const cases = allCases.filter((c) => inTab(tab, c)).sort(TABS[tab].sort);
  $("cases-rows").replaceChildren(...cases.map((c) => h("tr", { class: [c.overdue ? "overdue" : "", c.status === "closed" ? "is-closed" : ""].join(" ").trim() || null },
    h("td", { class: "q", dir: "ltr" }, h("span", { class: "tag-row" }, ref(c.id),
      c.overdue ? h("span", { class: "tag tag-overdue", title: t("dash.overdueHint"), dir: "auto" }, ic("clock-alert", "icon-sm"), t("dash.overdue")) : null,
      c.follow_up_pending ? h("span", { class: "tag tag-followup", title: t("dash.followUpHint"), dir: "auto" }, ic("message-square-plus", "icon-sm"), t("dash.followUp")) : null)),
    h("td", { "data-label": t("dash.colDate"), class: "muted" }, relative(c.created_at)),
    h("td", { "data-label": t("dash.colType") }, h("span", { class: `tag cat-${c.category || "inquiry"}` }, t(`cat.${c.category || "inquiry"}`))),
    h("td", { "data-label": t("dash.colQuestion"), dir: "auto" }, c.question,
      c.summary && c.summary !== c.question ? h("span", { class: "case-summary", dir: "auto" }, c.summary) : null),
    h("td", { "data-label": t("dash.colContact"), dir: "auto", class: "contact-cell" }, c.contact || t("dash.noContact")),
    h("td", { "data-label": t("dash.colStatus") }, statusCell(c)),
    h("td", { class: "act" }, h("button", { class: `btn btn-sm ${tab === "needs" ? "btn-primary" : "btn-secondary"}`, type: "button", onclick: () => openCase(c.id) },
      ic(tab === "needs" ? "reply" : "message-square-text", "icon-sm"), t(tab === "needs" ? "dash.reply" : "dash.details"))))));
  I18N.icons();
  $("cases-table").hidden = cases.length === 0;
  $("cases-state").hidden = cases.length > 0;
  $("cases-state").textContent = tab !== "all" && allCases.length ? t(`dash.tabEmpty.${tab}`)
    : t($("filter-category").value ? "dash.casesFilteredEmpty" : periodQuery("cases") ? "dash.casesEmptyPeriod" : "dash.casesEmpty");
  if (cases.length) searchCases();
}

/* Search within the loaded cases (case number, question or summary), without another request. */
function searchCases() {
  const q = $("cases-search").value.trim().toLowerCase();
  const rows = [...$("cases-rows").children];
  let shown = 0;
  rows.forEach((tr) => { const hit = !q || tr.textContent.toLowerCase().includes(q); tr.hidden = !hit; if (hit) shown += 1; });
  if (!rows.length) return;
  $("cases-table").hidden = shown === 0;
  $("cases-state").hidden = shown > 0;
  if (!shown) $("cases-state").textContent = t("dash.searchEmpty");
}
$("cases-search").addEventListener("input", searchCases);

/* ---------- Case details + reply to the user ---------- */
let casesById = {};
let openCaseId = null;
// Every reply is a new message in the conversation: the box is always empty and nothing is overwritten.
const replyLabel = (c) => (c.follow_up_pending ? "detail.answerFollowUp" : c.reply ? "detail.sendAnother" : "detail.send");

/* The reply and the requester's follow-ups, oldest first (earlier replies come in c.messages). */
function conversationBlock(c) {
  const items = (c.messages || []).map((m) => ({ ...m }));
  if (c.reply) items.push({ author: "team", text: c.reply, created_at: c.replied_at, staff_name: c.replied_by });
  if (!items.length) return null;
  items.sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0));
  const title = (c.messages || []).length ? t("detail.conversation") : t("detail.lastReply");
  return h("section", { class: "detail-block" }, h("h3", {}, title),
    ...items.map((m) => h("div", { class: m.author === "team" ? "team-reply" : "member-note" },
      h("span", { class: "caption" }, m.author === "team"
        ? t("detail.replyBy", { actor: m.staff_name || t("audit.unknown"), when: relative(m.created_at) })
        : `${t("detail.member")} · ${relative(m.created_at)}`),
      h("p", { dir: "auto" }, m.text))));
}

async function openCase(id) {
  if (!Object.keys(tierNames).length) {
    fetch("/api/memberships").then((r) => r.json())
      .then((tiers) => { tierNames = Object.fromEntries(tiers.map((tier) => [tier.id, tier.name])); }).catch(() => {});
  }
  if (!casesById[id]) {  // opened from the overview
    try { casesById[id] = await api(`/api/support-cases/${encodeURIComponent(id)}`); } catch (err) {
      if (err.message === "auth") return authFailed();
      toast(t(isOffline(err) ? "dash.offline" : "dash.loadError")); return;
    }
  }
  const c = casesById[id];
  openCaseId = id;
  $("cd-ref").textContent = c.reference;
  $("cd-error").hidden = true;
  $("cd-text").value = "";
  $("cd-close").hidden = c.status === "closed";
  $("cd-send").textContent = t(replyLabel(c));
  renderCase(c, null);
  if (!$("case-detail").open) $("case-detail").showModal();
  $("cd-text").focus();
  try {
    const soft = (err) => { if (err.message === "auth") throw err; return null; };
    const [log, notes, sent] = await Promise.all([
      api(`/api/audit-log?target_id=${encodeURIComponent(id)}`),
      api(`/api/support-cases/${encodeURIComponent(id)}/notifications`).catch(soft),
      api(`/api/support-cases/${encodeURIComponent(id)}/syncs`).catch(soft),
    ]);
    caseNotes[id] = notes;
    caseSyncs[id] = sent;
    if (openCaseId === id) renderCase(casesById[id], log);
    // Sending runs right after the reply is saved: look again once if it is still going.
    if ([...(notes || []), ...(sent || [])].some((n) => n.status === "pending")) setTimeout(() => { if (openCaseId === id) openCase(id); }, 1500);
  } catch (err) {
    if (err.message === "auth") return authFailed();
    if (openCaseId === id) renderCase(casesById[id], "error");
  }
}

/* What was sent to the association's system for this case: webhook, team email, or demo outbox. */
const caseSyncs = {};
const SYNC_TAG = { sent: "badge-success", simulated: "tag-demo", failed: "badge-danger", pending: "req-new" };
function syncBlock(c) {
  // Shown only when the case really went to the association's system (webhook or email).
  const rows = (caseSyncs[c.id] || []).filter((r) => r.target !== "demo");
  if (!rows.length) return null;
  const head = h("h3", {}, t("sync.title"));
  const items = rows.map((r) => h("li", { class: "notify-item" },
    h("div", { class: "notify-row" },
      h("span", { class: "notify-chan" }, ic(r.target === "webhook" ? "webhook" : r.target === "email" ? "mail" : "archive", "icon-sm"),
        t(`sync.e.${r.event}`), h("span", { class: "muted" }, `· ${t(`sync.t.${r.target}`)}`)),
      h("span", { class: `tag ${SYNC_TAG[r.status] || ""}` }, t(`sync.s.${r.status}`))),
    h("span", { class: "caption" }, relative(r.sent_at || r.created_at), r.attempts > 1 ? ` · ${t("notify.attempts", { n: r.attempts })}` : ""),
    r.external_id ? h("p", { class: "caption" }, t("sync.external", { id: r.external_id })) : null,
    r.status === "failed" ? h("p", { class: "caption notify-error" }, r.error) : null));
  const canResend = rows[0].status === "failed";
  return h("section", { class: "detail-block" }, head, h("ol", { class: "notify-list" }, ...items),
    canResend ? h("button", { class: "btn btn-sm btn-primary", type: "button",
      onclick: (e) => resendSync(c.id, e.currentTarget) }, ic("send", "icon-sm"), t("sync.resend")) : null);
}

async function resendSync(id, btn) {
  btn.disabled = true;
  try {
    await api(`/api/support-cases/${encodeURIComponent(id)}/sync`, { method: "POST" });
    toast(t("sync.resent"));
    await openCase(id);
  } catch (err) {
    if (err.message === "auth") return authFailed();
    toast(t(isOffline(err) ? "dash.offline" : err.status === 409 ? "sync.off" : "sync.resendError"));
    btn.disabled = false;
  }
}

/* The message to the user about the reply: by email, or the demo outbox. */
const caseNotes = {};
const NOTE_TAG = { sent: "badge-success", simulated: "tag-demo", failed: "badge-danger", skipped: "req-status", pending: "req-new" };
function notificationBlock(c) {
  const notes = caseNotes[c.id];
  if (notes === undefined) return null;
  const head = h("h3", {}, t("notify.title"));
  if (!notes || !notes.length) {
    return h("section", { class: "detail-block" }, head, h("p", { class: "muted" }, t(notes === null ? "detail.loadError" : "notify.none")));
  }
  const items = notes.map((n, i) => h("li", { class: "notify-item" },
    h("div", { class: "notify-row" },
      h("span", { class: "notify-chan" },
        ic(n.channel === "email" ? "mail" : "bell-off", "icon-sm"),
        // Older rows may name a channel that no longer exists: shown as stored.
        n.channel === "email" ? t("notify.email") : n.channel === "none" ? t("notify.s.skipped") : n.channel,
        n.recipient ? h("span", { class: "muted", dir: "ltr" }, n.recipient) : null,
        n.kind === "case.reply_update" ? h("span", { class: "muted" }, `· ${t("notify.update")}`) :
          n.kind === "case.received" || n.kind === "case.late" ? h("span", { class: "muted" }, `· ${t(`notify.k.${n.kind.slice(5)}`)}`) : null),
      h("span", { class: `tag ${NOTE_TAG[n.status] || ""}` }, t(`notify.s.${n.status}`))),
    h("span", { class: "caption" }, relative(n.sent_at || n.created_at),
      n.attempts > 1 ? ` · ${t("notify.attempts", { n: n.attempts })}` : ""),
    n.error && n.status === "skipped" ? h("p", { class: "caption" }, t(`notify.e.${n.error}`)) : null,
    n.status === "failed" ? h("p", { class: "caption notify-error" }, n.error) : null,
    n.body ? h("details", { class: "translation" }, h("summary", {}, t("notify.preview")),
      n.subject ? h("strong", { dir: "auto" }, n.subject) : null,
      h("p", { class: "notify-body", dir: "auto" }, n.body)) : null));
  const canResend = c.reply && c.contact && notes[0].status === "failed";
  return h("section", { class: "detail-block" }, head, h("ol", { class: "notify-list" }, ...items),
    canResend ? h("button", { class: "btn btn-sm btn-primary", type: "button",
      onclick: (e) => resendNotification(c.id, e.currentTarget) }, ic("send", "icon-sm"), t("notify.resend")) : null);
}

async function resendNotification(id, btn) {
  btn.disabled = true;
  try {
    await api(`/api/support-cases/${encodeURIComponent(id)}/notify`, { method: "POST" });
    toast(t("notify.resent"));
    await openCase(id);
  } catch (err) {
    if (err.message === "auth") return authFailed();
    toast(t(isOffline(err) ? "dash.offline" : "notify.resendError"));
    btn.disabled = false;
  }
}

function renderCase(c, log) {
  const fact = (label, value, attrs = {}) => h("div", {}, h("dt", { class: "caption" }, label), h("dd", attrs, value));
  const cat = c.category || "inquiry";
  const history = log === "error" ? h("p", { class: "muted" }, t("detail.loadError"))
    : log === null ? h("p", { class: "muted" }, t("dash.loading"))
    : h("ol", { class: "case-log" },
      ...[...log].reverse().map((e) => h("li", {},
        h("span", {}, t(`action.${e.action}`), " · ", e.actor || t("audit.unknown")),
        h("span", { class: "muted" }, relative(e.at)))),
      h("li", {}, h("span", {}, t("detail.logReceived")), h("span", { class: "muted" }, relative(c.created_at))));
  if (Array.isArray(log)) history.prepend(history.lastChild); // oldest first: received, then actions
  // The reply form sits between what the visitor wrote and the case history, so staff reply
  // without scrolling past notifications and logs.
  $("cd-body").replaceChildren(...[
    h("dl", { class: "detail-grid" },
      fact(t("detail.type"), h("span", { class: `tag cat-${cat}` }, t(`cat.${cat}`))),
      // Status changes happen here, in the request window, never from the list.
      fact(t("detail.status"), h("span", { class: "status-cell" }, h("span", { class: "tag-row" }, statusSelect(c),
        c.overdue ? h("span", { class: "tag tag-overdue" }, t("dash.overdue")) : null),
        c.status === "closed" && c.closed_reason ? h("span", { class: "caption" }, t(`closed.${c.closed_reason}`)) : null)),
      fact(t("detail.date"), relative(c.created_at)),
      fact(t("detail.due"), relative(c.due_at)),
      fact(t("detail.contact"), c.contact || t("dash.noContact"), { dir: "auto" }),
      fact(t("detail.tier"), tierNames[c.tier_id]?.[I18N.lang] || "—"),
      fact(t("detail.lang"), t(`detail.lang.${c.language}`)),
      c.reply ? fact(t("detail.rating"), c.rating
        ? h("span", { class: `tag ${c.rating === "helpful" ? "badge-success" : "badge-danger"}` }, t(`detail.rating.${c.rating}`))
        : h("span", { class: "muted" }, t("detail.rating.none"))) : null),
    h("section", { class: "detail-block" }, h("h3", {}, t("detail.text")), h("p", { dir: "auto" }, c.question)),
    c.summary && c.summary !== c.question
      ? h("section", { class: "detail-block" }, h("h3", {}, t("detail.summary")), h("p", { dir: "auto" }, c.summary)) : null,
    conversationBlock(c),
  ].filter(Boolean));
  $("cd-more").replaceChildren(...[
    notificationBlock(c),
    syncBlock(c),
    h("section", { class: "detail-block" }, h("h3", {}, t("detail.log")), history)].filter(Boolean));
  I18N.icons();
}

$("cd-reply").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = openCaseId;
  const text = $("cd-text").value.trim();
  const btn = $("cd-send");
  $("cd-error").hidden = true;
  if (text.length < 2) { formError("cd-error", "detail.needReply"); $("cd-text").focus(); return; }
  btn.disabled = true; btn.textContent = t("detail.sending");
  try {
    const updated = await api(`/api/support-cases/${id}/reply`, { method: "POST", body: JSON.stringify({ reply: text }) });
    casesById[id] = updated;
    toast(t("detail.sent"));
    loadAlerts().catch(() => {});
    loadCounts().catch(() => {});
    (currentView() === "overview" ? LOADERS.overview() : loadCases()).catch(() => {});
    await openCase(id);
  } catch (err) {
    if (err.message === "auth") return authFailed();
    formError("cd-error", isOffline(err) ? "detail.offline" : "detail.error");
  } finally {
    btn.disabled = false;
    btn.textContent = t(replyLabel(casesById[id] || {}));
  }
});
$("cd-close").addEventListener("click", async () => {
  const id = openCaseId, btn = $("cd-close");
  btn.disabled = true;
  try {
    casesById[id] = await api(`/api/support-cases/${id}`, { method: "PATCH", body: JSON.stringify({ status: "closed" }) });
    toast(t("detail.closedToast"));
    loadAlerts().catch(() => {}); loadCounts().catch(() => {});
    (currentView() === "overview" ? LOADERS.overview() : loadCases()).catch(() => {});
    await openCase(id);
  } catch (err) {
    if (err.message === "auth") return authFailed();
    toast(t(isOffline(err) ? "dash.offline" : "dash.statusSaveError"));
  } finally { btn.disabled = false; }
});
$("case-detail").addEventListener("close", () => { openCaseId = null; });

$("filter-category").addEventListener("change", () => setHash("cases", { category: $("filter-category").value }));

/* ---------- Auth: personal accounts only. A team code left from an earlier version is dropped. ---------- */
setToken("");
$("auth").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("auth-error").hidden = true;
  const email = val("login-email"), password = $("login-password").value;
  if (!email || !password) { formError("auth-error", "login.need"); return; }
  const btn = $("auth").querySelector("button");
  btn.disabled = true; btn.textContent = t("dash.signingIn");
  try {
    const res = await fetch("/api/staff/login", { method: "POST", headers: { "Content-Type": "application/json" },
                                                 body: JSON.stringify({ email, password }) });
    if (res.status === 429) {
      const wait = Number(res.headers.get("Retry-After")) || 60;
      formError("auth-error", "login.tooMany", { time: I18N.count(Math.ceil(wait / 60), "minute") }); return;
    }
    if (!res.ok) { formError("auth-error", res.status === 401 ? "login.bad" : "dash.loadError"); return; }
    const data = await res.json();
    setToken(""); setSessionToken(data.token); me = data.user; pwOptional = false;
    $("login-password").value = "";
    route();
  } catch (err) {
    formError("auth-error", isOffline(err) ? "dash.offline" : "dash.loadError");
  } finally {
    resetSignInButtons();
  }
});
$("logout").addEventListener("click", () => {
  if (sessionToken()) fetch("/api/staff/logout", { method: "POST", headers: staffHeaders() }).catch(() => {});
  signOutLocal();
  route();
});

/* Change password: required after a temporary one, or chosen from the sidebar. */
$("open-pw").addEventListener("click", () => { pwOptional = true; route(); });
$("pw-cancel").addEventListener("click", () => { pwOptional = false; $("pw-form").reset(); route(); });
$("pw-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("pw-error").hidden = true;
  const current = $("pw-current").value, next = $("pw-new").value;
  if (!current || !next) { formError("pw-error", "pw.e.too_short"); return; }
  if (next !== $("pw-confirm").value) { formError("pw-error", "pw.mismatch"); $("pw-confirm").focus(); return; }
  const btn = $("pw-save");
  btn.disabled = true;
  try {
    me = { ...me, ...(await api("/api/staff/me/password", { method: "POST", body: JSON.stringify({ current_password: current, new_password: next }) })) };
    pwOptional = false;
    $("pw-form").reset();
    toast(t("pw.saved"));
    route();
  } catch (err) {
    if (err.message === "auth") return authFailed();
    const known = ["wrong_password", "too_short", "too_simple", "same_password"];
    formError("pw-error", isOffline(err) ? "dash.offline" : `pw.e.${known.includes(err.detail) ? err.detail : "failed"}`);
  } finally {
    btn.disabled = false;
  }
});

/* ---------- Team accounts (admins) ---------- */
let teamNotice = null;  // { name, password } after a reset, shown once above the table
function genPassword() {
  const abc = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ", num = "23456789";
  const pick = (set, n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => set[x % set.length]).join("");
  return `${pick(abc, 4)}-${pick(num, 2)}${pick(abc, 2)}-${pick(abc + num, 4)}`;
}
async function loadTeam() {
  const users = await api("/api/staff/users");
  renderTeam(users);
}
function teamError(err) {
  const known = ["email_taken", "invalid_email", "last_admin", "cannot_deactivate_self"];
  if (["too_short", "too_simple"].includes(err.detail)) return `pw.e.${err.detail}`;
  return `team.e.${known.includes(err.detail) ? err.detail : "failed"}`;
}
async function teamAction(path, body, method = "PATCH") {
  try {
    const updated = await api(path, { method, body: JSON.stringify(body) });
    return updated;
  } catch (err) {
    if (err.message === "auth") { authFailed(); return null; }
    toast(t(isOffline(err) ? "dash.offline" : teamError(err)));
    return null;
  }
}
function renderTeam(users) {
  $("team-state").hidden = users.length > 0;
  $("team-state").textContent = t("team.empty");
  $("team-table").hidden = users.length === 0;
  const notice = teamNotice ? h("tr", { class: "team-notice-row" }, h("td", { colspan: "5", class: "q" },
    h("div", { class: "team-notice", role: "status" },
      h("span", {}, t("team.resetDone", { name: teamNotice.name })),
      h("code", { dir: "ltr" }, teamNotice.password),
      h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: () => {
        navigator.clipboard?.writeText(teamNotice.password).then(() => toast(t("team.copied")), () => {});
      } }, ic("copy", "icon-sm"), t("team.copy"))))) : null;
  $("team-rows").replaceChildren(...[notice, ...users.map((u) => {
    const self = me && u.id === me.id;
    return h("tr", { class: u.active ? "" : "row-muted" },
      h("td", { class: "q", "data-label": t("team.name") },
        h("span", { class: "tag-row" }, h("span", { dir: "auto" }, u.name), self ? h("span", { class: "tag" }, t("team.you")) : null),
        h("span", { class: "case-summary", dir: "ltr" }, u.email)),
      h("td", { "data-label": t("team.role") }, t(`role.${u.role}`)),
      h("td", { "data-label": t("team.status") }, h("span", { class: "tag-row" },
        h("span", { class: `tag ${u.active ? "badge-success" : "req-status"}` }, t(u.active ? "team.active" : "team.inactive")),
        u.must_change_password && u.active ? h("span", { class: "tag tag-demo" }, t("team.mustChange")) : null)),
      h("td", { "data-label": t("team.lastLogin") }, u.last_login_at ? relative(u.last_login_at) : h("span", { class: "muted" }, t("team.never"))),
      h("td", { class: "act" }, h("div", { class: "row-actions" },
        h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: async () => {
          if (await teamAction(`/api/staff/users/${u.id}`, { role: u.role === "admin" ? "staff" : "admin" })) { toast(t("team.saved")); loadTeam(); }
        } }, t(u.role === "admin" ? "team.makeStaff" : "team.makeAdmin")),
        h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: async () => {
          const password = genPassword();
          if (await teamAction(`/api/staff/users/${u.id}/password`, { password }, "POST")) { teamNotice = { name: u.name, password }; loadTeam(); }
        } }, ic("key-round", "icon-sm"), t("team.reset")),
        self ? null : h("button", { class: `btn btn-sm ${u.active ? "btn-danger-text" : "btn-secondary"}`, type: "button", onclick: async () => {
          if (await teamAction(`/api/staff/users/${u.id}`, { active: !u.active })) { toast(t("team.saved")); loadTeam(); }
        } }, t(u.active ? "team.deactivate" : "team.activate")))));
  })].filter(Boolean));
  I18N.icons();
}
$("tm-generate").addEventListener("click", () => { $("tm-password").value = genPassword(); });
$("team-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("tm-error").hidden = true;
  const body = { name: val("tm-name"), email: val("tm-email"), role: $("tm-role").value, password: $("tm-password").value };
  if (!body.name || !body.email || !body.password) { formError("tm-error", "team.need"); return; }
  const btn = $("tm-save");
  btn.disabled = true;
  try {
    await api("/api/staff/users", { method: "POST", body: JSON.stringify(body) });
    teamNotice = { name: body.name, password: body.password };
    $("team-form").reset();
    toast(t("team.created"));
    await loadTeam();
  } catch (err) {
    if (err.message === "auth") return authFailed();
    formError("tm-error", isOffline(err) ? "dash.offline" : teamError(err));
  } finally {
    btn.disabled = false;
  }
});
window.addEventListener("hashchange", route);
document.addEventListener("langchange", () => {
  // The knowledge editor stays open with what was typed; only its labels change language.
  if (isAuthed()) route(); else show(currentView());
  if ($("kn-editor").open) Knowledge.relabel();
  if (openCaseId) openCase(openCaseId);
});
// Start once every dashboard script (knowledge.js adds its own strings) has run.
document.addEventListener("DOMContentLoaded", () => { I18N.apply(); route(); });
