/* Knowledge hub and question insights (staff dashboard).
   Uses only the existing API: /api/unanswered (+ /stats, /promote), /api/staff/faq-items (+ approve, delete),
   /api/audit-log, /api/overview, /api/faq. Grouping, duplicate warnings and priority are worked out here from
   shared words and counts (no AI), and the screen says so. Uses helpers from support.js at call time
   (api, h, ic, $, t, relative, toast, authFailed, isOffline, formError, val, categoryOptions, periodQuery, route). */
window.Knowledge = (function () {
  I18N.add({
    ar: {
      "kn.nav": "قاعدة المعرفة",
      "kn.title": "قاعدة المعرفة",
      "kn.sub": "الأسئلة التي لم يجد لها {assistant} إجابة، والإجابات المعتمدة التي يجيب منها. كل إجابة تنشرها هنا يستخدمها {assistant} فورًا.",
      "kn.tabsAria": "حالة المحتوى",
      "kn.tab.new": "أسئلة جديدة",
      "kn.tab.pending": "بانتظار الاعتماد",
      "kn.tab.published": "منشورة",
      "kn.tab.review": "تحتاج مراجعة",
      "kn.tab.incomplete": "ناقصة الترجمة",
      "kn.help.new": "أسئلة سألها الزوار ولم يجد لها {assistant} إجابة. الصياغات المتشابهة مجمّعة معًا، والأولوية محسوبة من عدد مرات السؤال وحداثته.",
      "kn.help.pending": "محتوى أولي لم تعتمده الجمعية بعد ويستخدمه {assistant} الآن، وأسئلة مستوردة من Excel لا يجيب منها حتى تعتمدها. راجعها ثم اعتمدها أو عدّلها.",
      "kn.status.imported": "مستورد: لا يُستخدم بعد",
      "kn.help.published": "إجابات معتمدة يجيب منها {assistant} وتظهر في صفحة الأسئلة الشائعة.",
      "kn.help.review": "إجابات لم يُتحقق منها منذ أكثر من 6 أشهر. افتحها وتأكد أنها ما زالت صحيحة؛ الحفظ يسجّل تاريخ تحقق جديدًا.",
      "kn.help.incomplete": "إجابات مكتوبة بلغة واحدة: من يتصفح باللغة الأخرى يرى النص بلغته الأصلية.",
      "kn.search": "ابحث في الأسئلة والإجابات",
      "kn.sortPriority": "الأولوية أولًا",
      "kn.selectAll": "تحديد الكل",
      "kn.selected": "{n} محددة",
      "kn.bulkApprove": "اعتماد المحدد",
      "kn.bulkTitle": "اعتماد الإجابات المحددة؟",
      "kn.bulkBody": "ستُعتمد {n} وتُسجَّل باسمك في سجل الإجراءات. تأكد أنك راجعت نصها ومصدرها.",
      "kn.bulkConfirm": "اعتماد",
      "kn.bulkDone": "اعتُمدت {ok}.",
      "kn.bulkPartial": "اعتُمدت {ok}، وتعذّر اعتماد {fail}. أعد المحاولة.",
      "kn.answers": "{n} إجابة",
      "kn.more": "عرض المزيد",
      "kn.colQuestion": "السؤال",
      "kn.colTimes": "عدد المرات",
      "kn.colLast": "آخر ظهور",
      "kn.colPriority": "الأولوية",
      "kn.colChecked": "آخر تحقق",
      "kn.colChange": "آخر تعديل",
      "kn.colAction": "الإجراء",
      "kn.colSelect": "تحديد",
      "kn.priority.high": "عالية",
      "kn.priority.medium": "متوسطة",
      "kn.priority.low": "منخفضة",
      "kn.priorityHow": "الأولوية: عالية إذا سُئل {n} مرات أو أكثر، ومتوسطة إذا تكرر أو ظهر خلال آخر يومين.",
      "kn.variants": "صياغات مشابهة ({n})",
      "kn.variantsHow": "مجمّعة لأنها تتشارك أغلب كلماتها، لا بالذكاء الاصطناعي.",
      "kn.similarFaq": "يشبه سؤالًا موجودًا:",
      "kn.answer": "إضافة إجابة",
      "kn.edit": "تعديل",
      "kn.approve": "اعتماد",
      "kn.delete": "حذف",
      "kn.status.published": "منشورة",
      "kn.status.pending": "بانتظار الاعتماد",
      "kn.status.new": "جديد",
      "kn.status.visitor": "سؤال من زائر",
      "kn.missing.en": "ينقصه: الإنجليزية",
      "kn.missing.ar": "ينقصه: العربية",
      "kn.due": "تحتاج مراجعة",
      "kn.nextReview": "المراجعة القادمة {date}",
      "kn.empty.new": "لا توجد أسئلة جديدة. عندما لا يجد {assistant} إجابة، يظهر السؤال هنا لتضيف إجابته.",
      "kn.empty.newPeriod": "لا توجد أسئلة جديدة في هذه الفترة.",
      "kn.empty.pending": "لا توجد إجابات بانتظار الاعتماد.",
      "kn.empty.published": "لا توجد إجابات منشورة بعد. أضف سؤالًا، أو أجب عن سؤال من «أسئلة جديدة».",
      "kn.empty.review": "كل الإجابات تم التحقق منها خلال آخر 6 أشهر.",
      "kn.empty.incomplete": "كل الإجابات مكتوبة بالعربية والإنجليزية.",
      "kn.empty.search": "لا توجد نتائج لهذا البحث.",
      "kn.approved": "اعتُمدت الإجابة.",
      "kn.approveError": "تعذّر الاعتماد. أعد المحاولة.",

      "ke.titleEdit": "تعديل سؤال",
      "ke.titleNew": "سؤال جديد",
      "ke.titlePromote": "إضافة إجابة لسؤال زائر",
      "ke.visitor": "سؤال الزائر",
      "ke.visitorMeta": "سُئل {times} · آخر مرة {when}",
      "ke.variants": "صياغات مشابهة",
      "ke.variantsNote": "تبقى الصياغات المشابهة في «أسئلة جديدة» بعد النشر. إن عادت للظهور فالإجابة لا تغطيها بعد.",
      "ke.save.promote": "اعتماد ونشر",
      "ke.save.new": "حفظ ونشر",
      "ke.save.pending": "حفظ واعتماد",
      "ke.save.edit": "حفظ التعديلات",
      "ke.saving": "جارٍ الحفظ…",
      "ke.saved": "حُفظت الإجابة، ويستخدمها {assistant} الآن.",
      "ke.publishNote": "الحفظ ينشر الإجابة: يستخدمها {assistant} وتظهر في صفحة الأسئلة الشائعة فورًا.",
      "ke.checks": "جاهزية الإجابة",
      "ke.check.ar": "السؤال والإجابة بالعربية",
      "ke.check.en": "السؤال والإجابة بالإنجليزية",
      "ke.check.source": "اسم المصدر",
      "ke.check.url": "رابط المصدر (اختياري)",
      "ke.half": "أكمل السؤال والإجابة بـ{lang} معًا، أو اتركهما فارغين.",
      "ke.oneLang": "ستُنشر هذه الإجابة بـ{lang} فقط، ومن يتصفح باللغة الأخرى سيراها بـ{lang}.",
      "ke.oneLangOk": "أفهم ذلك، انشرها بـ{lang} فقط",
      "ke.lang.ar": "العربية",
      "ke.lang.en": "الإنجليزية",
      "ke.need.text": "اكتب السؤال وإجابته بلغة واحدة على الأقل.",
      "ke.need.source": "اكتب اسم المصدر الذي تعتمد عليه الإجابة.",
      "ke.need.half": "أكمل السؤال والإجابة باللغة نفسها.",
      "ke.need.oneLang": "أكّد النشر بلغة واحدة، أو أضف الترجمة.",
      "ke.badUrl": "رابط المصدر يجب أن يبدأ بـ https://",
      "ke.dupes": "أسئلة موجودة مشابهة",
      "ke.dupesHow": "تتشارك أغلب كلماتها مع ما تكتبه. إن كانت السؤال نفسه فعدّل الموجود بدل إضافة نسخة ثانية.",
      "ke.open": "فتح",
      "kn.preview": "معاينة كما يراها الزائر",
      "kn.showPreview": "عرض المعاينة",
      "kn.hidePreview": "إخفاء المعاينة",
      "ke.previewEmpty": "اكتب الإجابة لترى معاينتها.",
      "ke.source": "المصدر:",
      "kn.fmtBar": "تنسيق الإجابة",
      "ke.fmt.bold": "عريض",
      "ke.fmt.list": "قائمة نقطية",
      "ke.fmt.numbered": "قائمة مرقمة",
      "ke.fmtHint": "الروابط التي تبدأ بـ https:// تصبح قابلة للضغط تلقائيًا.",
      "ke.history": "السجل",
      "ke.historyLoading": "جارٍ تحميل السجل…",
      "ke.historyError": "تعذّر تحميل السجل.",
      "ke.historyEmpty": "لا توجد إجراءات مسجلة على هذا السؤال.",
      "ke.dates": "آخر تحقق {checked} · المراجعة القادمة {next}",
      "kn.discardAsk": "لديك تعديلات لم تُحفظ. هل تريد تجاهلها؟",
      "kn.discardYes": "تجاهل التعديلات",
      "kn.discardNo": "متابعة التحرير",
      "ke.e.422": "تحقق من الحقول: بعض القيم غير مقبولة.",
      "ke.e.404": "لم يعد هذا السؤال موجودًا. حدّث الصفحة.",

      "ins.nav": "رؤى الأسئلة",
      "ins.title": "رؤى الأسئلة",
      "ins.sub": "ما يسأل عنه الزوار وأين تنقص الإجابات، في الفترة المختارة. كل رقم محسوب من قاعدة البيانات.",
      "ins.questions": "أسئلة الزوار",
      "ins.answered": "أجاب عنها {assistant}",
      "ins.escalated": "حُوّلت للفريق",
      "ins.sourced": "إجابات بمصدر معتمد",
      "ins.gaps": "مواضيع بلا إجابة",
      "ins.satisfaction": "رضا الزوار عن ردود الفريق",
      "ins.ofN": "{a} من {b}",
      "ins.noData": "لا بيانات",
      "ins.delta.up": "▲ {n} نقطة عن الفترة السابقة",
      "ins.delta.down": "▼ {n} نقطة عن الفترة السابقة",
      "ins.delta.same": "بلا تغيير عن الفترة السابقة",
      "ins.notes": "ملاحظات للعمل عليها",
      "ins.notesHow": "محسوبة بقواعد ثابتة من أرقام هذه الفترة، لا بالذكاء الاصطناعي.",
      "ins.notesNone": "لا ملاحظات في هذه الفترة: لا مواضيع متكررة بلا إجابة، والمحتوى معتمد ومكتمل.",
      "ins.note.topGap": "«{q}» سُئل {times} دون إجابة. أضف إجابة معتمدة له.",
      "ins.note.variants": "{n} صياغات مختلفة للموضوع نفسه «{q}». إجابة واحدة واضحة تغطيها.",
      "ins.note.escUp": "ارتفعت نسبة التحويل للفريق من {from}٪ إلى {to}٪. راجع «أسئلة جديدة» لمعرفة ما ينقص.",
      "ins.note.escDown": "انخفضت نسبة التحويل للفريق من {from}٪ إلى {to}٪: الإجابات الجديدة تغطي أسئلة أكثر.",
      "ins.note.pending": "{n} يستخدمها {assistant} ولم تُعتمد بعد. راجعها واعتمدها.",
      "ins.note.review": "{n} لم يُتحقق منها منذ أكثر من 6 أشهر.",
      "ins.note.incomplete": "{n} مكتوبة بلغة واحدة فقط.",
      "ins.note.sat": "رضا الزوار عن ردود الفريق {v}٪ من {n} تقييم. راجع الطلبات التي قُيّمت «لم يفدني».",
      "ins.go.answer": "إضافة إجابة",
      "ins.go.tab": "عرضها",
      "ins.go.cases": "عرض الطلبات",
      "ins.top": "أكثر المواضيع تكرارًا بلا إجابة",
      "ins.topHow": "الصياغات المتشابهة مجمّعة في موضوع واحد، ومرتبة بعدد مرات السؤال.",
      "ins.topEmpty": "لا توجد أسئلة بلا إجابة في هذه الفترة.",
      "ins.timesVariants": "{times} · {n} صياغات",
      "ins.wordings": "من {n} صياغة مختلفة",
      "ins.kb": "حالة قاعدة المعرفة",
      "ins.kbHow": "الآن، بغض النظر عن الفترة.",
      "ins.kbByCat": "الإجابات المنشورة حسب القسم",
      "ins.compare": "مقارنة بالفترة السابقة",
      "ins.compareHow": "الفترة السابقة بنفس الطول: {from} – {to}.",
      "ins.compareNone": "لا توجد فترة سابقة للمقارنة.",
      "ins.trendLink": "الرسم اليومي في «نظرة عامة»",
      "ins.empty": "لا توجد أسئلة في هذه الفترة. جرّب فترة أطول.",
      "ins.metric": "المؤشر",
      "ins.now": "هذه الفترة",
      "ins.before": "الفترة السابقة",
    },
    en: {
      "kn.nav": "Knowledge base",
      "kn.title": "Knowledge base",
      "kn.sub": "Questions {assistant} couldn't answer, and the approved answers it answers from. Any answer you publish here is used by {assistant} right away.",
      "kn.tabsAria": "Content status",
      "kn.tab.new": "New questions",
      "kn.tab.pending": "Awaiting approval",
      "kn.tab.published": "Published",
      "kn.tab.review": "Needs review",
      "kn.tab.incomplete": "Missing translation",
      "kn.help.new": "Questions visitors asked that {assistant} couldn't answer. Similar wordings are grouped, and priority comes from how often and how recently each was asked.",
      "kn.help.pending": "Initial content the association hasn't approved yet, which {assistant} already uses, and questions imported from Excel, which it doesn't use until you approve them. Review them, then approve or edit them.",
      "kn.status.imported": "Imported: not used yet",
      "kn.help.published": "Approved answers that {assistant} answers from and that appear on the FAQ page.",
      "kn.help.review": "Answers not checked for more than 6 months. Open each and make sure it is still correct; saving records a new check date.",
      "kn.help.incomplete": "Answers written in one language: visitors browsing in the other language see the original text.",
      "kn.search": "Search questions and answers",
      "kn.sortPriority": "Priority first",
      "kn.selectAll": "Select all",
      "kn.selected": "{n} selected",
      "kn.bulkApprove": "Approve selected",
      "kn.bulkTitle": "Approve the selected answers?",
      "kn.bulkBody": "{n} will be approved and recorded under your name in the action log. Make sure you've reviewed their text and source.",
      "kn.bulkConfirm": "Approve",
      "kn.bulkDone": "Approved {ok}.",
      "kn.bulkPartial": "Approved {ok}; {fail} couldn't be approved. Try again.",
      "kn.answers": "{n} answers",
      "kn.more": "Show more",
      "kn.colQuestion": "Question",
      "kn.colTimes": "Times asked",
      "kn.colLast": "Last asked",
      "kn.colPriority": "Priority",
      "kn.colChecked": "Last checked",
      "kn.colChange": "Last change",
      "kn.colAction": "Action",
      "kn.colSelect": "Select",
      "kn.priority.high": "High",
      "kn.priority.medium": "Medium",
      "kn.priority.low": "Low",
      "kn.priorityHow": "Priority: high when asked {n} times or more; medium when repeated or asked in the last 2 days.",
      "kn.variants": "Similar wordings ({n})",
      "kn.variantsHow": "Grouped because they share most of their words, not by AI.",
      "kn.similarFaq": "Similar to an existing question:",
      "kn.answer": "Add answer",
      "kn.edit": "Edit",
      "kn.approve": "Approve",
      "kn.delete": "Delete",
      "kn.status.published": "Published",
      "kn.status.pending": "Awaiting approval",
      "kn.status.new": "New",
      "kn.status.visitor": "Visitor question",
      "kn.missing.en": "Missing: English",
      "kn.missing.ar": "Missing: Arabic",
      "kn.due": "Needs review",
      "kn.nextReview": "Next review {date}",
      "kn.empty.new": "No new questions. When {assistant} can't answer, the question appears here so you can add its answer.",
      "kn.empty.newPeriod": "No new questions in this period.",
      "kn.empty.pending": "No answers awaiting approval.",
      "kn.empty.published": "No published answers yet. Add a question, or answer one from New questions.",
      "kn.empty.review": "Every answer was checked in the last 6 months.",
      "kn.empty.incomplete": "Every answer is written in Arabic and English.",
      "kn.empty.search": "No results for this search.",
      "kn.approved": "Answer approved.",
      "kn.approveError": "Couldn't approve. Try again.",

      "ke.titleEdit": "Edit question",
      "ke.titleNew": "New question",
      "ke.titlePromote": "Answer a visitor's question",
      "ke.visitor": "Visitor's question",
      "ke.visitorMeta": "Asked {times} · last {when}",
      "ke.variants": "Similar wordings",
      "ke.variantsNote": "Similar wordings stay in New questions after publishing. If they come back, the answer doesn't cover them yet.",
      "ke.save.promote": "Approve and publish",
      "ke.save.new": "Save and publish",
      "ke.save.pending": "Save and approve",
      "ke.save.edit": "Save changes",
      "ke.saving": "Saving…",
      "ke.saved": "Answer saved; {assistant} uses it now.",
      "ke.publishNote": "Saving publishes the answer: {assistant} uses it and it appears on the FAQ page right away.",
      "ke.checks": "Answer readiness",
      "ke.check.ar": "Question and answer in Arabic",
      "ke.check.en": "Question and answer in English",
      "ke.check.source": "Source name",
      "ke.check.url": "Source link (optional)",
      "ke.half": "Fill in both the question and the answer in {lang}, or leave both empty.",
      "ke.oneLang": "This answer will be published in {lang} only; visitors browsing in the other language will see it in {lang}.",
      "ke.oneLangOk": "I understand, publish in {lang} only",
      "ke.lang.ar": "Arabic",
      "ke.lang.en": "English",
      "ke.need.text": "Write the question and its answer in at least one language.",
      "ke.need.source": "Write the name of the source the answer relies on.",
      "ke.need.half": "Complete the question and the answer in the same language.",
      "ke.need.oneLang": "Confirm publishing in one language, or add the translation.",
      "ke.badUrl": "The source link must start with https://",
      "ke.dupes": "Similar existing questions",
      "ke.dupesHow": "They share most of their words with what you're typing. If it's the same question, edit the existing one instead of adding a second copy.",
      "ke.open": "Open",
      "kn.preview": "Preview as visitors see it",
      "kn.showPreview": "Show preview",
      "kn.hidePreview": "Hide preview",
      "ke.previewEmpty": "Write the answer to see its preview.",
      "ke.source": "Source:",
      "kn.fmtBar": "Answer formatting",
      "ke.fmt.bold": "Bold",
      "ke.fmt.list": "Bulleted list",
      "ke.fmt.numbered": "Numbered list",
      "ke.fmtHint": "Links starting with https:// become clickable automatically.",
      "ke.history": "History",
      "ke.historyLoading": "Loading history…",
      "ke.historyError": "Couldn't load the history.",
      "ke.historyEmpty": "No actions recorded on this question.",
      "ke.dates": "Last checked {checked} · next review {next}",
      "kn.discardAsk": "You have unsaved changes. Discard them?",
      "kn.discardYes": "Discard changes",
      "kn.discardNo": "Keep editing",
      "ke.e.422": "Check the fields: some values weren't accepted.",
      "ke.e.404": "This question no longer exists. Refresh the page.",

      "ins.nav": "Question insights",
      "ins.title": "Question insights",
      "ins.sub": "What visitors ask and where answers fall short, in the selected period. Every number comes from the database.",
      "ins.questions": "Visitor questions",
      "ins.answered": "Answered by {assistant}",
      "ins.escalated": "Handed to the team",
      "ins.sourced": "Answers with an approved source",
      "ins.gaps": "Topics without an answer",
      "ins.satisfaction": "Visitor satisfaction with team replies",
      "ins.ofN": "{a} of {b}",
      "ins.noData": "No data",
      "ins.delta.up": "▲ {n} points vs the previous period",
      "ins.delta.down": "▼ {n} points vs the previous period",
      "ins.delta.same": "No change vs the previous period",
      "ins.notes": "Things to work on",
      "ins.notesHow": "Worked out with fixed rules from this period's numbers, not by AI.",
      "ins.notesNone": "Nothing to flag this period: no repeated unanswered topics, and the content is approved and complete.",
      "ins.note.topGap": "“{q}” was asked {times} without an answer. Add an approved answer.",
      "ins.note.variants": "{n} different wordings of the same topic “{q}”. One clear answer covers them.",
      "ins.note.escUp": "Hand-offs to the team rose from {from}% to {to}%. Check New questions to see what's missing.",
      "ins.note.escDown": "Hand-offs to the team fell from {from}% to {to}%: new answers cover more questions.",
      "ins.note.pending": "{n} used by {assistant} but not approved yet. Review and approve them.",
      "ins.note.review": "{n} not checked for more than 6 months.",
      "ins.note.incomplete": "{n} written in one language only.",
      "ins.note.sat": "Visitor satisfaction with team replies is {v}% from {n} ratings. Review requests rated “Not helpful”.",
      "ins.go.answer": "Add answer",
      "ins.go.tab": "View them",
      "ins.go.cases": "View requests",
      "ins.top": "Most repeated topics without an answer",
      "ins.topHow": "Similar wordings are grouped into one topic and sorted by times asked.",
      "ins.topEmpty": "No unanswered questions in this period.",
      "ins.timesVariants": "{times} · {n} wordings",
      "ins.wordings": "from {n} different wordings",
      "ins.kb": "Knowledge base status",
      "ins.kbHow": "Right now, whatever the period.",
      "ins.kbByCat": "Published answers by section",
      "ins.compare": "Compared with the previous period",
      "ins.compareHow": "The previous period of the same length: {from} – {to}.",
      "ins.compareNone": "No previous period to compare with.",
      "ins.trendLink": "The daily chart is in Overview",
      "ins.empty": "No questions in this period. Try a longer period.",
      "ins.metric": "Measure",
      "ins.now": "This period",
      "ins.before": "Previous period",
    },
  });

  const REVIEW_DAYS = 180;     // an answer not checked for this long needs review
  const PAGE = 20;
  const TABS = ["new", "pending", "published", "review", "incomplete"];
  const state = { unanswered: [], stats: null, items: [], groups: [], shown: PAGE, selected: new Set(), visible: [] };

  /* ---------- Shared words (same idea as the assistant's backup matching) ---------- */
  const STOP = new Set(("هل ما ماذا كيف متى اين أين من في على عن الى إلى او أو و ان أن هو هي لي لك مع هذا هذه ذلك يوجد فيه ممكن " +
    "اريد أريد ابغى أبغى ابي أبي وين ودي الجمعيه الجمعية جمعيه جمعية تجربه تجربة العميل اجد أجد اعرف أعرف يمكن يمكنني استطيع " +
    "the a an is are do does can i you how what when where who to of in on for and or my me there any it about your this that please")
    .split(" "));
  function words(text) {
    const out = new Set();
    const norm = String(text || "").toLowerCase()
      .replace(/[ً-ٰٟـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي");
    for (let w of norm.split(/[^\p{L}\p{N}]+/u)) {
      if (!w || STOP.has(w)) continue;
      if ((w.startsWith("ال") || w.startsWith("لل")) && w.length > 4) w = w.slice(2);
      if (w.length >= 2 && !STOP.has(w)) out.add(w);
    }
    return out;
  }
  function similarity(a, b) {
    if (!a.size || !b.size) return 0;
    let shared = 0;
    for (const w of a) if (b.has(w)) shared += 1;
    return shared / (a.size + b.size - shared);
  }
  const itemWords = (it) => words(`${it.question_ar || ""} ${it.question_en || ""}`);

  /* ---------- Derived facts about an FAQ entry ---------- */
  const today = () => new Date().toISOString().slice(0, 10);
  function addDays(iso, n) { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  const nextReview = (it) => addDays(it.checked_at, REVIEW_DAYS);
  const isDue = (it) => nextReview(it) <= today();
  const hasAr = (it) => Boolean(it.question_ar && it.answer_ar);
  const hasEn = (it) => Boolean(it.question_en && it.answer_en);
  const isIncomplete = (it) => !hasAr(it) || !hasEn(it);
  const qText = (it) => (I18N.lang === "en" ? (it.question_en || it.question_ar) : (it.question_ar || it.question_en)) || "";
  const FILTER = {
    pending: (it) => it.demo, published: (it) => !it.demo, review: isDue, incomplete: isIncomplete,
  };

  /* ---------- Grouping unanswered questions by shared words ---------- */
  function group(rows) {
    const groups = [];
    const withWords = rows.map((r) => ({ ...r, words: words(r.question) }));
    for (const r of withWords) {  // rows come most-asked first, so each group is led by its most-asked wording
      const g = groups.find((x) => similarity(x.leader.words, r.words) >= 0.5);
      if (g) { g.members.push(r); g.total += r.count; if (r.last_seen > g.last) g.last = r.last_seen; }
      else groups.push({ leader: r, members: [r], total: r.count, last: r.last_seen });
    }
    const threshold = state.stats?.high_frequency_threshold || 10;
    for (const g of groups) {
      const days = (Date.now() - asUtc(g.last)) / 864e5;
      g.priority = g.total >= threshold ? "high" : (g.total >= Math.max(2, Math.ceil(threshold / 3)) || days <= 2) ? "medium" : "low";
      g.faq = bestFaq(g.leader.words);
    }
    return groups;
  }
  function bestFaq(ws, exceptId = null, min = 0.4) {
    let best = null, score = 0;
    for (const it of state.items) {
      if (it.id === exceptId) continue;
      const s = similarity(ws, itemWords(it));
      if (s >= min && s > score) { best = it; score = s; }
    }
    return best;
  }
  const RANK = { high: 0, medium: 1, low: 2 };
  const answers = (n) => (I18N.lang === "en" ? `${I18N.formatNumber(n)} ${n === 1 ? "answer" : "answers"}`
    : n === 1 ? "إجابة واحدة" : n === 2 ? "إجابتان" : n % 100 >= 3 && n % 100 <= 10 ? `${I18N.formatNumber(n)} إجابات` : `${I18N.formatNumber(n)} إجابة`);

  /* ---------- Load and render the hub ---------- */
  const currentKTab = () => { const v = hashParams().get("tab"); return TABS.includes(v) ? v : "new"; };

  async function fetchAll(period) {
    const q = period ? `&${period}` : "";
    const [rows, stats, items, faq] = await Promise.all([
      api(`/api/unanswered?sort=count${q}`), api(`/api/unanswered/stats?${period}`),
      api("/api/staff/faq-items"), fetch("/api/faq").then((r) => r.json()),
    ]);
    state.unanswered = rows; state.stats = stats; state.items = items;
    categories = faq;
    state.groups = group(rows);
  }

  async function load() {
    await fetchAll(periodQuery("knowledge"));
    const chosen = $("kn-category").value;
    $("kn-category").replaceChildren(new Option(t("dash.allSections"), ""), ...categoryOptions(chosen));
    state.selected.clear();
    state.shown = PAGE;
    render();
    updateBadge();
  }

  function updateBadge() {
    const n = state.items.filter((it) => it.demo).length;
    document.querySelectorAll('[data-badge="knowledge"]').forEach((b) => {
      b.hidden = !n; b.textContent = I18N.formatNumber(n);
      b.setAttribute("aria-label", `${t("kn.tab.pending")}: ${I18N.formatNumber(n)}`);
    });
  }

  function setTab(tab) {
    const params = hashParams();
    if (tab === "new") params.delete("tab"); else params.set("tab", tab);
    history.replaceState(null, "", `#knowledge${params.toString() ? `?${params}` : ""}`);
    state.selected.clear(); state.shown = PAGE;
    render();
  }
  document.querySelectorAll("#kn-tabs [data-ktab]").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.ktab)));
  // Arrow keys move between tabs, as in any tab list.
  $("kn-tabs").addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const btns = [...$("kn-tabs").querySelectorAll("[data-ktab]")];
    const i = btns.indexOf(document.activeElement);
    if (i < 0) return;
    const fwd = (e.key === "ArrowLeft") === (document.dir === "rtl");
    const next = e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : (i + (fwd ? 1 : -1) + btns.length) % btns.length;
    e.preventDefault(); btns[next].focus(); setTab(btns[next].dataset.ktab);
  });
  $("kn-search").addEventListener("input", () => { state.shown = PAGE; render(); });
  $("kn-category").addEventListener("change", () => { state.shown = PAGE; render(); });
  $("kn-sort").addEventListener("change", () => { state.shown = PAGE; render(); });
  $("kn-more-btn").addEventListener("click", () => { state.shown += PAGE; render(); });

  const matches = (q, ...texts) => !q || texts.some((v) => (v || "").toLowerCase().includes(q));

  function render() {
    const tab = currentKTab();
    const q = $("kn-search").value.trim().toLowerCase();
    // Tabs, counts and help line
    const counts = { new: state.groups.length };
    for (const k of ["pending", "published", "review", "incomplete"]) counts[k] = state.items.filter(FILTER[k]).length;
    document.querySelectorAll("#kn-tabs [data-ktab]").forEach((b) => {
      const on = b.dataset.ktab === tab;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll("#kn-tabs [data-kcount]").forEach((c) => { c.textContent = I18N.formatNumber(counts[c.dataset.kcount]); });
    $("kn-tab-help").textContent = t(`kn.help.${tab}`);
    // Tools that apply to this tab only
    const isNew = tab === "new";
    $("kn-sort").hidden = !isNew; $("kn-export").hidden = !isNew;
    $("kn-category").hidden = isNew;
    if (isAuthed()) $("period-bar").hidden = !isNew;  // the period filters when questions were asked

    const body = $("knowledge-body");
    let total;
    if (isNew) {
      let groups = state.groups.filter((g) => matches(q, ...g.members.map((m) => m.question)));
      groups = $("kn-sort").value === "recent" ? [...groups].sort((a, b) => (a.last > b.last ? -1 : 1))
        : [...groups].sort((a, b) => RANK[a.priority] - RANK[b.priority] || b.total - a.total || (a.last > b.last ? -1 : 1));
      total = groups.length;
      body.replaceChildren(newTable(groups.slice(0, state.shown)),
        h("p", { class: "caption kn-how" }, t("kn.priorityHow", { n: I18N.formatNumber(state.stats?.high_frequency_threshold || 10) })));
      $("kn-bulk").hidden = true;
      emptyState(total, q ? "kn.empty.search" : periodQuery("knowledge") ? "kn.empty.newPeriod" : "kn.empty.new");
    } else {
      const section = $("kn-category").value;
      const order = Object.fromEntries(categories.map((c, i) => [c.id, i]));
      let items = state.items.filter(FILTER[tab]).filter((it) => !section || it.category_id === section)
        .filter((it) => matches(q, it.question_ar, it.question_en, it.answer_ar, it.answer_en));
      items = tab === "review" ? items.sort((a, b) => (a.checked_at < b.checked_at ? -1 : 1))
        : items.sort((a, b) => (order[a.category_id] ?? 99) - (order[b.category_id] ?? 99));
      total = items.length;
      const bulk = tab === "pending" && total > 0;
      $("kn-bulk").hidden = !bulk;
      for (const id of [...state.selected]) if (!items.some((it) => it.id === id)) state.selected.delete(id);
      state.visible = items.slice(0, state.shown);
      body.replaceChildren(faqTable(state.visible, bulk));
      syncBulk(state.visible);
      emptyState(total, q || section ? "kn.empty.search" : `kn.empty.${tab}`);
    }
    $("kn-more").hidden = total <= state.shown;
    I18N.icons();
  }

  function emptyState(total, key) {
    $("knowledge-body").hidden = total === 0;
    $("knowledge-state").hidden = total > 0;
    $("knowledge-state").textContent = t(key);
  }

  const priorityTag = (p) => h("span", { class: `tag kn-pri kn-pri-${p}` }, t(`kn.priority.${p}`));

  function newTable(groups) {
    return h("table", { class: "data-table kn-table" },
      h("thead", {}, h("tr", {},
        h("th", { scope: "col" }, t("kn.colQuestion")), h("th", { scope: "col" }, t("kn.colTimes")),
        h("th", { scope: "col" }, t("kn.colLast")), h("th", { scope: "col" }, t("kn.colPriority")),
        h("th", { scope: "col" }, t("kn.colAction")))),
      h("tbody", {}, ...groups.map((g) => h("tr", {},
        h("td", { class: "q" },
          h("span", { dir: "auto" }, g.leader.question),
          g.members.length > 1 ? h("details", { class: "kn-variants" },
            h("summary", {}, t("kn.variants", { n: I18N.formatNumber(g.members.length - 1) })),
            h("ul", {}, ...g.members.slice(1).map((m) => h("li", {}, h("span", { dir: "auto" }, m.question), " ",
              h("span", { class: "muted" }, `(${I18N.count(m.count, "time")})`)))),
            h("p", { class: "caption" }, t("kn.variantsHow"))) : null,
          g.faq ? h("p", { class: "kn-similar" }, ic("link", "icon-sm"), h("span", {}, t("kn.similarFaq")), " ",
            h("button", { class: "linklike", type: "button", dir: "auto", onclick: () => open({ item: g.faq }) }, qText(g.faq))) : null),
        h("td", { "data-label": t("kn.colTimes") }, h("span", { class: "num" }, I18N.formatNumber(g.total))),
        h("td", { "data-label": t("kn.colLast"), class: "muted" }, relative(g.last)),
        h("td", { "data-label": t("kn.colPriority") }, priorityTag(g.priority)),
        h("td", { class: "act" }, h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: () => open({ group: g }) },
          ic("pen-line", "icon-sm"), t("kn.answer")))))));
  }

  function statusTags(it) {
    return [
      it.pending_review ? h("span", { class: "tag tag-pending" }, t("kn.status.imported")) :
        it.demo ? h("span", { class: "tag tag-pending" }, t("kn.status.pending")) : h("span", { class: "tag badge-success" }, t("kn.status.published")),
      !hasEn(it) ? h("span", { class: "tag tag-warn" }, t("kn.missing.en")) : null,
      !hasAr(it) ? h("span", { class: "tag tag-warn" }, t("kn.missing.ar")) : null,
      isDue(it) ? h("span", { class: "tag tag-warn" }, t("kn.due")) : null,
    ];
  }

  function faqTable(items, selectable) {
    const titles = Object.fromEntries(categories.map((c) => [c.id, c.title[I18N.lang]]));
    return h("table", { class: "data-table kn-table" },
      h("thead", {}, h("tr", {},
        selectable ? h("th", { scope: "col", class: "kn-sel" }, h("span", { class: "sr-only" }, t("kn.colSelect"))) : null,
        h("th", { scope: "col" }, t("kn.colQuestion")), h("th", { scope: "col" }, t("modal.category")),
        h("th", { scope: "col" }, t("kn.colChecked")), h("th", { scope: "col" }, t("kn.colChange")),
        h("th", { scope: "col" }, t("kn.colAction")))),
      h("tbody", {}, ...items.map((it) => h("tr", {},
        selectable ? h("td", { class: "kn-sel" }, h("input", {
          type: "checkbox", "aria-label": `${t("kn.colSelect")}: ${qText(it)}`, checked: state.selected.has(it.id),
          onchange: (e) => { e.target.checked ? state.selected.add(it.id) : state.selected.delete(it.id); syncBulk(items); } })) : null,
        h("td", { class: "q" }, h("button", { class: "linklike kn-q", type: "button", dir: "auto", onclick: () => open({ item: it }) }, qText(it)),
          h("span", { class: "case-summary tag-row" }, ...statusTags(it))),
        h("td", { "data-label": t("modal.category") }, titles[it.category_id] || it.category_id),
        h("td", { "data-label": t("kn.colChecked") }, h("span", {}, I18N.formatDate(it.checked_at)),
          h("span", { class: "caption kn-next" }, t("kn.nextReview", { date: I18N.formatDate(nextReview(it)) }))),
        h("td", { "data-label": t("kn.colChange") }, lastChange(it)),
        h("td", { class: "act" }, h("span", { class: "row-actions" },
          it.demo ? h("button", { class: "btn btn-sm btn-primary", type: "button", onclick: (e) => approveOne(it, e.currentTarget) }, ic("badge-check", "icon-sm"), t("kn.approve")) : null,
          h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: () => open({ item: it }) }, ic("pencil", "icon-sm"), t("kn.edit")),
          h("button", { class: "btn btn-sm btn-danger-text", type: "button", onclick: () => askDelete(it) }, ic("trash-2", "icon-sm"), t("kn.delete"))))))));
  }

  function lastChange(it) {
    if (!it.last_action) return h("span", { class: "muted" }, "—");
    return h("span", { class: "muted" }, `${t(`action.${it.last_action}`)} ${it.last_actor || t("audit.unknown")} · ${relative(it.last_at)}`);
  }

  /* ---------- Approve: one, or the selected ones ---------- */
  async function approveOne(it, btn) {
    btn.disabled = true;
    try {
      await api(`/api/staff/faq-items/${encodeURIComponent(it.id)}/approve`, { method: "POST" });
      toast(t("kn.approved"));
      await route();
    } catch (err) {
      if (err.message === "auth") return authFailed();
      btn.disabled = false;
      toast(t(isOffline(err) ? "dash.offline" : "kn.approveError"));
    }
  }
  function syncBulk(visible) {
    const n = state.selected.size;
    $("kn-selected").textContent = n ? t("kn.selected", { n: I18N.formatNumber(n) }) : "";
    $("kn-bulk-approve").disabled = n === 0;
    const all = $("kn-select-all");
    all.checked = visible.length > 0 && visible.every((it) => state.selected.has(it.id));
    all.indeterminate = n > 0 && !all.checked;
  }
  // "Select all" covers the rows on screen (after search and section filters).
  $("kn-select-all").addEventListener("change", (e) => {
    for (const it of state.visible) e.target.checked ? state.selected.add(it.id) : state.selected.delete(it.id);
    render();
  });
  $("kn-bulk-approve").addEventListener("click", () => {
    $("ka-body").textContent = t("kn.bulkBody", { n: answers(state.selected.size) });
    $("ka-error").hidden = true;
    $("kn-approve").showModal();
    $("kn-approve").querySelector("[data-close]").focus();
  });
  $("ka-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("ka-confirm");
    btn.disabled = true;
    let ok = 0, fail = 0;
    for (const id of [...state.selected]) {  // one at a time: each approval is logged on its own
      try { await api(`/api/staff/faq-items/${encodeURIComponent(id)}/approve`, { method: "POST" }); ok += 1; state.selected.delete(id); }
      catch (err) { if (err.message === "auth") { btn.disabled = false; return authFailed(); } fail += 1; }
    }
    btn.disabled = false;
    $("kn-approve").close();
    toast(t(fail ? "kn.bulkPartial" : "kn.bulkDone", { ok: I18N.formatNumber(ok), fail: I18N.formatNumber(fail) }));
    await route();
  });

  /* ---------- Delete (the existing confirmation dialog) ---------- */
  let deleting = null;
  function askDelete(it) {
    deleting = it;
    $("faq-delete-q").textContent = qText(it);
    $("d-error").hidden = true;
    $("faq-delete").showModal();
    $("faq-delete").querySelector("[data-close]").focus();  // safe default: Cancel
  }
  $("faq-delete-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("d-confirm");
    btn.disabled = true; btn.textContent = t("faqDelete.deleting");
    try {
      await api(`/api/staff/faq-items/${encodeURIComponent(deleting.id)}`, { method: "DELETE" });
      $("faq-delete").close();
      if ($("kn-editor").open && editor.item?.id === deleting.id) closeEditor();
      toast(t("faqDelete.done"));
      await route();
    } catch (err) {
      if (err.message === "auth") return authFailed();
      formError("d-error", isOffline(err) ? "modal.offline" : "modal.error");
    } finally {
      btn.disabled = false; btn.textContent = t("faqDelete.confirm");
    }
  });

  /* =====================================================================
     Editor (side panel): edit an entry, add one, or answer a visitor's question
     ===================================================================== */
  const F = { qa: "ke-question-ar", aa: "ke-answer-ar", qe: "ke-question-en", ae: "ke-answer-en",
              src: "ke-source", srcEn: "ke-source-en", url: "ke-url", cat: "ke-category" };
  const editor = { mode: null, item: null, group: null, snapshot: "", oneLangOk: false, pendingAction: null };
  const snapshot = () => JSON.stringify(Object.values(F).map((id) => $(id).value));
  const dirty = () => $("kn-editor").open && snapshot() !== editor.snapshot;

  // Formatting buttons (the chat shows **bold**, "- " lists and "1. " lists).
  document.querySelectorAll(".fmt-bar").forEach((bar) => {
    const area = () => $(bar.dataset.for);
    const btn = (key, icon, run) => h("button", { class: "icon-btn fmt-btn", type: "button", "data-i18n-aria": key, "aria-label": t(key), title: t(key),
      onclick: () => { run(area()); area().dispatchEvent(new Event("input", { bubbles: true })); area().focus(); } }, ic(icon, "icon-sm"));
    const lines = (ta, prefix) => {
      const s = ta.value.lastIndexOf("\n", ta.selectionStart - 1) + 1;
      const e = ta.value.indexOf("\n", ta.selectionEnd); const end = e < 0 ? ta.value.length : e;
      const block = ta.value.slice(s, end).split("\n").map((l, i) => `${prefix(i)}${l.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, "")}`).join("\n");
      ta.setRangeText(block, s, end, "select");
    };
    bar.append(
      btn("ke.fmt.bold", "bold", (ta) => {
        const sel = ta.value.slice(ta.selectionStart, ta.selectionEnd) || "";
        ta.setRangeText(`**${sel}**`, ta.selectionStart, ta.selectionEnd, sel ? "select" : "end");
        if (!sel) ta.setSelectionRange(ta.selectionStart - 2, ta.selectionStart - 2);
      }),
      btn("ke.fmt.list", "list", (ta) => lines(ta, () => "- ")),
      btn("ke.fmt.numbered", "list-ordered", (ta) => lines(ta, (i) => `${i + 1}. `)),
      h("span", { class: "caption fmt-hint", "data-i18n": "ke.fmtHint" }, t("ke.fmtHint")));
  });

  function open({ item = null, group = null } = {}) {
    if (dirty()) return askDiscard(() => open({ item, group }));
    editor.mode = item ? "edit" : group ? "promote" : "new";
    editor.item = item; editor.group = group; editor.oneLangOk = false;
    for (const id of Object.values(F)) $(id).value = "";
    $(F.cat).replaceChildren(...categoryOptions(item?.category_id || $("kn-category").value || categories[0]?.id));
    if (item) {
      $(F.qa).value = item.question_ar || ""; $(F.aa).value = item.answer_ar || "";
      $(F.qe).value = item.question_en || ""; $(F.ae).value = item.answer_en || "";
      $(F.src).value = item.source_title || ""; $(F.srcEn).value = item.source_title_en || ""; $(F.url).value = item.source_url || "";
    } else if (group) {
      $(/[؀-ۿ]/.test(group.leader.question) ? F.qa : F.qe).value = group.leader.question;
    }
    editor.snapshot = snapshot();
    $("ke-error").hidden = true; $("ke-discard").hidden = true;
    $("ke-preview").hidden = true; $("ke-preview-toggle").setAttribute("aria-expanded", "false");
    relabel();
    if (!$("kn-editor").open) $("kn-editor").showModal();
    $("kn-editor").querySelector(".drawer-inner").scrollTop = 0;
    (group ? $(/[؀-ۿ]/.test(group.leader.question) ? F.aa : F.ae) : $(I18N.lang === "en" ? F.qe : F.qa)).focus();
    loadHistory();
    // The overview can open this before the hub has loaded the entries used for duplicate warnings.
    if (!state.items.length) api("/api/staff/faq-items").then((items) => { state.items = items; checkDupes(); }).catch(() => {});
  }

  /* Everything in the panel that depends on the language or on what was typed, without touching the fields. */
  function relabel() {
    I18N.apply($("kn-editor"));
    const m = editor.mode;
    $("ke-title").textContent = t(m === "edit" ? "ke.titleEdit" : m === "promote" ? "ke.titlePromote" : "ke.titleNew");
    $("ke-status").replaceChildren(...(m === "edit" ? statusTags(editor.item).filter(Boolean)
      : [h("span", { class: "tag" }, t(m === "promote" ? "kn.status.visitor" : "kn.status.new"))]));
    $("ke-save").textContent = t(m === "promote" ? "ke.save.promote" : m === "new" ? "ke.save.new" : editor.item.demo ? "ke.save.pending" : "ke.save.edit");
    $("ke-delete").hidden = m !== "edit";
    const cat = $(F.cat).value;
    $(F.cat).replaceChildren(...categoryOptions(cat));
    $("ke-preview-toggle").textContent = t($("ke-preview").hidden ? "kn.showPreview" : "kn.hidePreview");
    visitorBlock(); checks(); checkDupes(); renderPreview(); renderHistory();
    I18N.icons();
  }

  function visitorBlock() {
    const g = editor.group;
    if (!g) { $("ke-visitor").replaceChildren(); return; }
    $("ke-visitor").replaceChildren(h("div", { class: "detail-block kn-visitor" },
      h("h3", {}, t("ke.visitor")),
      h("p", { dir: "auto" }, g.leader.question),
      h("p", { class: "caption" }, t("ke.visitorMeta", { times: I18N.count(g.total, "time"), when: relative(g.last) })),
      g.members.length > 1 ? h("details", { class: "kn-variants" },
        h("summary", {}, `${t("ke.variants")} (${I18N.formatNumber(g.members.length - 1)})`),
        h("ul", {}, ...g.members.slice(1).map((mm) => h("li", { dir: "auto" }, mm.question))),
        h("p", { class: "caption" }, t("ke.variantsNote"))) : null));
  }

  /* Readiness: both languages, the source. A half-written language blocks saving; one language needs a confirmation. */
  function langState() {
    const ar = [val(F.qa), val(F.aa)], en = [val(F.qe), val(F.ae)];
    const s = (pair) => (pair[0] && pair[1] ? "full" : pair[0] || pair[1] ? "half" : "empty");
    return { ar: s(ar), en: s(en) };
  }
  function checks() {
    const ls = langState();
    const row = (ok, key, optional) => h("li", { class: ok ? "ok" : optional ? "opt" : "miss" },
      ic(ok ? "circle-check" : optional ? "circle-dashed" : "circle-alert", "icon-sm"), h("span", {}, t(key)));
    const one = ls.ar === "full" && ls.en === "empty" ? "ar" : ls.en === "full" && ls.ar === "empty" ? "en" : null;
    const half = ls.ar === "half" ? "ar" : ls.en === "half" ? "en" : null;
    const langName = (l) => t(`ke.lang.${l}`);
    const box = h("input", { type: "checkbox", id: "ke-onelang", checked: editor.oneLangOk,
      onchange: (e) => { editor.oneLangOk = e.target.checked; } });
    $("ke-checks").replaceChildren(h("div", { class: "detail-block" },
      h("h3", {}, t("ke.checks")),
      h("ul", { class: "ke-checklist" },
        row(ls.ar === "full", "ke.check.ar"), row(ls.en === "full", "ke.check.en"),
        row(Boolean(val(F.src) || val(F.srcEn)), "ke.check.source"), row(Boolean(val(F.url)), "ke.check.url", true)),
      half ? h("p", { class: "ke-warn", role: "status" }, ic("circle-alert", "icon-sm"), h("span", {}, t("ke.half", { lang: langName(half) }))) : null,
      one && !half ? h("div", { class: "ke-warn" }, ic("languages", "icon-sm"),
        h("div", {}, h("p", {}, t("ke.oneLang", { lang: langName(one) })),
          h("label", { class: "check" }, box, h("span", {}, t("ke.oneLangOk", { lang: langName(one) }))))) : null,
      h("p", { class: "caption" }, t("ke.publishNote"))));
    I18N.icons();
  }

  let dupeTimer = null;
  function checkDupes() {
    const ws = words(`${val(F.qa)} ${val(F.qe)}`);
    const found = state.items.filter((it) => it.id !== editor.item?.id)
      .map((it) => [it, similarity(ws, itemWords(it))]).filter(([, s]) => s >= 0.5)
      .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([it]) => it);
    $("ke-dupes").replaceChildren(...(found.length ? [h("div", { class: "ke-warn ke-dupes", role: "status" },
      ic("copy", "icon-sm"),
      h("div", {}, h("p", {}, h("strong", {}, t("ke.dupes"))), h("p", { class: "caption" }, t("ke.dupesHow")),
        h("ul", {}, ...found.map((it) => h("li", {}, h("span", { dir: "auto" }, qText(it)), " ",
          h("button", { class: "btn btn-sm btn-text", type: "button", onclick: () => open({ item: it }) }, t("ke.open")))))))] : []));
    I18N.icons();
  }

  /* ---------- Preview: the same light formatting as the chat ---------- */
  function inline(text) {
    const out = []; const re = /\*\*(.+?)\*\*|(https?:\/\/[^\s<>()]+[^\s<>().,،:;!?])/g;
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
    const nodes = []; let list = null, para = [];
    const flush = () => { if (para.length) nodes.push(h("p", {}, ...para.flatMap((l, i) => (i ? [h("br"), ...inline(l)] : inline(l))))); para = []; };
    for (const raw of String(text || "").replace(/\r/g, "").split("\n")) {
      const line = raw.replace(/^\s*#{1,6}\s+/, "").trim();
      const m = line.match(/^\s*(?:[•\-*]|(\d+)[.)])\s+(.*)$/);
      if (m) { flush(); const tag = m[1] ? "ol" : "ul"; if (!list || list.tagName.toLowerCase() !== tag) { list = h(tag, {}); nodes.push(list); } list.append(h("li", {}, ...inline(m[2]))); }
      else if (!line) { flush(); list = null; } else { list = null; para.push(line); }
    }
    flush();
    return nodes;
  }
  function renderPreview() {
    if ($("ke-preview").hidden) return;
    const one = (lang, q, a, src) => h("div", { class: "kn-bubble", dir: lang === "ar" ? "rtl" : "ltr", lang },
      h("span", { class: "caption" }, t(`ke.lang.${lang}`)),
      q ? h("p", { class: "kn-bubble-q" }, q) : null,
      a ? h("div", { class: "msg-rich" }, ...formatAnswer(a)) : h("p", { class: "muted" }, t("ke.previewEmpty", null, lang)),
      a && src ? h("p", { class: "caption" }, `${t("ke.source", null, lang)} ${src}`) : null);
    $("ke-preview").replaceChildren(
      one("ar", val(F.qa), val(F.aa), val(F.src) || val(F.srcEn)),
      one("en", val(F.qe), val(F.ae), val(F.srcEn) || val(F.src)));
  }
  $("ke-preview-toggle").addEventListener("click", () => {
    const show = $("ke-preview").hidden;
    $("ke-preview").hidden = !show;
    $("ke-preview-toggle").setAttribute("aria-expanded", String(show));
    $("ke-preview-toggle").textContent = t(show ? "kn.hidePreview" : "kn.showPreview");
    renderPreview();
  });

  $("ke-form").addEventListener("input", (e) => {
    if (e.target.id === "ke-onelang") return;
    $("ke-error").hidden = true;
    checks(); renderPreview();
    clearTimeout(dupeTimer); dupeTimer = setTimeout(checkDupes, 250);
  });

  /* ---------- History: from the action log ---------- */
  let log = { id: null, entries: null, error: false };
  async function loadHistory() {
    const id = editor.mode === "edit" ? editor.item.id : null;
    log = { id, entries: null, error: false };
    renderHistory();
    if (!id) return;
    try {
      const entries = await api(`/api/audit-log?target_id=${encodeURIComponent(id)}&limit=50`);
      if (log.id === id) { log.entries = entries; renderHistory(); }
    } catch (err) {
      if (err.message === "auth") return authFailed();
      if (log.id === id) { log.error = true; renderHistory(); }
    }
  }
  function renderHistory() {
    if (editor.mode !== "edit") { $("ke-history").replaceChildren(); return; }
    const it = editor.item;
    const list = log.error ? h("p", { class: "muted" }, t("ke.historyError"))
      : !log.entries ? h("p", { class: "muted" }, t("ke.historyLoading"))
      : !log.entries.length ? h("p", { class: "muted" }, t("ke.historyEmpty"))
      : h("ul", { class: "case-log" }, ...log.entries.map((a) => h("li", {},
          h("span", {}, `${t(`action.${a.action}`)} ${a.actor || t("audit.unknown")}`), h("span", { class: "muted" }, relative(a.at)))));
    $("ke-history").replaceChildren(h("div", { class: "detail-block" },
      h("h3", {}, t("ke.history")),
      h("p", { class: "caption" }, t("ke.dates", { checked: I18N.formatDate(it.checked_at), next: I18N.formatDate(nextReview(it)) })),
      list));
  }

  /* ---------- Closing with unsaved changes ---------- */
  function askDiscard(then) {
    editor.pendingAction = then;
    $("ke-discard").hidden = false;
    $("ke-discard-no").focus();
  }
  function closeEditor() { editor.snapshot = snapshot(); $("ke-discard").hidden = true; $("kn-editor").close(); }
  const tryClose = () => (dirty() ? askDiscard(closeEditor) : closeEditor());
  $("ke-x").addEventListener("click", tryClose);
  $("ke-cancel").addEventListener("click", tryClose);
  $("kn-editor").addEventListener("cancel", (e) => { e.preventDefault(); tryClose(); });  // Escape
  $("ke-discard-no").addEventListener("click", () => { $("ke-discard").hidden = true; editor.pendingAction = null; $(F.qa).focus(); });
  $("ke-discard-yes").addEventListener("click", () => {
    const then = editor.pendingAction; editor.pendingAction = null;
    editor.snapshot = snapshot();  // discarded: nothing left to protect
    $("ke-discard").hidden = true;
    then?.();
  });
  $("ke-delete").addEventListener("click", () => askDelete(editor.item));
  window.addEventListener("beforeunload", (e) => { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- Save ---------- */
  function fail(key) { formError("ke-error", key); $("ke-error").scrollIntoView({ block: "nearest" }); }
  $("ke-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ls = langState();
    if (ls.ar === "half" || ls.en === "half") return fail("ke.need.half");
    if (ls.ar !== "full" && ls.en !== "full") return fail("ke.need.text");
    const source = val(F.src) || val(F.srcEn);
    if (source.length < 2) return fail("ke.need.source");
    if ((ls.ar === "empty" || ls.en === "empty") && !editor.oneLangOk) return fail("ke.need.oneLang");
    const url = val(F.url);
    if (url && !/^https?:\/\/\S+$/i.test(url)) return fail("ke.badUrl");
    const ar = ls.ar === "full", en = ls.en === "full";

    const btn = $("ke-save"); const label = btn.textContent;
    btn.disabled = true; btn.textContent = t("ke.saving");
    try {
      if (editor.mode === "promote") {
        // The main text is Arabic when there is Arabic; English goes in the translation fields.
        await api(`/api/unanswered/${encodeURIComponent(editor.group.leader.id)}/promote`, { method: "POST", body: JSON.stringify({
          category_id: $(F.cat).value, question: ar ? val(F.qa) : val(F.qe), answer: ar ? val(F.aa) : val(F.ae),
          source_title: source, source_url: url || null,
          question_en: ar && en ? val(F.qe) : null, answer_en: ar && en ? val(F.ae) : null,
          source_title_en: ar && en ? (val(F.srcEn) || null) : null }) });
      } else {
        const body = { category_id: $(F.cat).value, demo: false,
          question_ar: ar ? val(F.qa) : null, answer_ar: ar ? val(F.aa) : null,
          question_en: en ? val(F.qe) : null, answer_en: en ? val(F.ae) : null,
          source_title: source, source_title_en: val(F.src) ? (val(F.srcEn) || null) : null, source_url: url || null };
        const id = editor.item?.id;
        await api(id ? `/api/staff/faq-items/${encodeURIComponent(id)}` : "/api/staff/faq-items",
          { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
      }
      closeEditor();
      toast(t("ke.saved"));
      await route();
    } catch (err) {
      if (err.message === "auth") return authFailed();
      fail(isOffline(err) ? "modal.offline" : err.status === 422 ? "ke.e.422" : err.status === 404 ? "ke.e.404" : "modal.error");
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  });
  $("kn-add").addEventListener("click", () => open());

  /* =====================================================================
     Question insights
     ===================================================================== */
  const pct = (m) => (m?.value == null ? null : Math.round(m.value));
  async function loadInsights() {
    const period = periodQuery("insights");
    const [o] = await Promise.all([api(`/api/overview${period ? `?${period}` : ""}`), fetchAll(period)]);
    renderInsights(o);
    updateBadge();
  }

  function delta(now, before, lowerIsBetter = false) {
    if (now == null || before == null) return null;
    const d = now - before;
    const good = lowerIsBetter ? d < 0 : d > 0;
    return h("span", { class: `delta ${d === 0 ? "" : good ? "delta-good" : "delta-bad"}` },
      t(d > 0 ? "ins.delta.up" : d < 0 ? "ins.delta.down" : "ins.delta.same", { n: I18N.formatNumber(Math.abs(d)) }));
  }

  function kpi(label, value, how, extra) {
    return h("div", { class: "kpi" }, h("span", { class: "kpi-label" }, label),
      h("span", { class: "kpi-value" }, value), how ? h("span", { class: "kpi-how" }, how) : null, extra || null);
  }
  const ratio = (m) => t("ins.ofN", { a: I18N.formatNumber(m.numerator), b: I18N.formatNumber(m.denominator) });
  const percent = (m) => (pct(m) == null ? t("ins.noData") : `${I18N.formatNumber(pct(m))}%`);

  function renderInsights(o) {
    const body = $("insights-body");
    const prev = o.previous;
    const groups = [...state.groups].sort((a, b) => b.total - a.total);
    if (!o.questions && !groups.length) {
      $("insights-state").textContent = t("ins.empty"); $("insights-state").hidden = false;
      body.hidden = true; return;
    }
    $("insights-state").hidden = true; body.hidden = false;
    const counts = Object.fromEntries(["pending", "published", "review", "incomplete"].map((k) => [k, state.items.filter(FILTER[k]).length]));
    const goTab = (tab) => () => setHash("knowledge", { tab: tab === "new" ? null : tab });

    // Notes, from fixed rules over this period's numbers.
    const notes = [];
    const top = groups[0];
    const threshold = state.stats?.high_frequency_threshold || 10;
    if (top && top.total >= Math.min(3, threshold)) notes.push([t("ins.note.topGap", { q: top.leader.question, times: I18N.count(top.total, "time") }), t("ins.go.answer"), () => open({ group: top })]);
    const multi = groups.find((g) => g.members.length >= 3);
    if (multi) notes.push([t("ins.note.variants", { n: I18N.formatNumber(multi.members.length), q: multi.leader.question }), t("ins.go.answer"), () => open({ group: multi })]);
    const esc = pct(o.escalated), escBefore = pct(prev?.escalated);
    if (esc != null && escBefore != null && Math.abs(esc - escBefore) >= 5)
      notes.push([t(esc > escBefore ? "ins.note.escUp" : "ins.note.escDown", { from: I18N.formatNumber(escBefore), to: I18N.formatNumber(esc) }),
        esc > escBefore ? t("ins.go.tab") : null, goTab("new")]);
    if (counts.pending) notes.push([t("ins.note.pending", { n: answers(counts.pending) }), t("ins.go.tab"), goTab("pending")]);
    if (counts.review) notes.push([t("ins.note.review", { n: answers(counts.review) }), t("ins.go.tab"), goTab("review")]);
    if (counts.incomplete) notes.push([t("ins.note.incomplete", { n: answers(counts.incomplete) }), t("ins.go.tab"), goTab("incomplete")]);
    const sat = pct(o.satisfaction);
    if (sat != null && o.satisfaction.denominator >= 3 && sat < 70)
      notes.push([t("ins.note.sat", { v: I18N.formatNumber(sat), n: I18N.formatNumber(o.satisfaction.denominator) }), t("ins.go.cases"), () => setHash("cases", { tab: "all" })]);

    const section = (title, how, ...kids) => h("section", { class: "panel" },
      h("div", { class: "panel-head" }, h("div", {}, h("h3", {}, title), how ? h("p", { class: "panel-how" }, how) : null)), ...kids);

    const titles = Object.fromEntries(categories.map((c) => [c.id, c.title[I18N.lang]]));
    const byCat = categories.map((c) => [c.id, state.items.filter((it) => !it.demo && it.category_id === c.id).length]);
    const maxCat = Math.max(1, ...byCat.map(([, n]) => n));

    const rows = [
      ["ins.questions", I18N.formatNumber(o.questions), prev ? I18N.formatNumber(prev.questions) : "—"],
      ["ins.answered", percent(o.answered), prev ? percent(prev.answered) : "—"],
      ["ins.escalated", percent(o.escalated), prev ? percent(prev.escalated) : "—"],
      ["ins.sourced", percent(o.verified_answers), prev ? percent(prev.verified_answers) : "—"],
    ];

    body.replaceChildren(
      h("div", { class: "kpis ins-kpis" },
        kpi(t("ins.questions"), I18N.formatNumber(o.questions)),
        kpi(t("ins.answered"), percent(o.answered), ratio(o.answered), delta(pct(o.answered), pct(prev?.answered))),
        kpi(t("ins.escalated"), percent(o.escalated), ratio(o.escalated), delta(esc, escBefore, true)),
        kpi(t("ins.sourced"), percent(o.verified_answers), ratio(o.verified_answers)),
        kpi(t("ins.gaps"), I18N.formatNumber(groups.length), t("ins.wordings", { n: I18N.formatNumber(state.unanswered.length) })),
        kpi(t("ins.satisfaction"), percent(o.satisfaction), ratio(o.satisfaction))),
      section(t("ins.notes"), t("ins.notesHow"),
        notes.length ? h("ul", { class: "ins-notes" }, ...notes.map(([text, action, run]) => h("li", {},
          ic("lightbulb", "icon-sm"), h("span", { dir: "auto" }, text),
          action ? h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: run }, action) : null)))
          : h("p", { class: "muted" }, t("ins.notesNone"))),
      h("div", { class: "ov-columns" },
        section(t("ins.top"), t("ins.topHow"),
          groups.length ? h("ol", { class: "ov-list ins-top" }, ...groups.slice(0, 5).map((g) => h("li", { class: "ov-item" },
            h("div", {}, h("span", { dir: "auto" }, g.leader.question),
              h("span", { class: "caption" }, g.members.length > 1
                ? t("ins.timesVariants", { times: I18N.count(g.total, "time"), n: I18N.formatNumber(g.members.length) })
                : I18N.count(g.total, "time"))),
            h("span", { class: "row-actions" }, priorityTag(g.priority),
              h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: () => open({ group: g }) }, t("ins.go.answer"))))))
            : h("p", { class: "muted" }, t("ins.topEmpty"))),
        section(t("ins.kb"), t("ins.kbHow"),
          h("div", { class: "ins-kb" }, ...["published", "pending", "review", "incomplete"].map((k) =>
            h("button", { class: "ins-kb-item", type: "button", onclick: goTab(k) },
              h("strong", { class: "num" }, I18N.formatNumber(counts[k])), h("span", {}, t(`kn.tab.${k}`))))),
          h("h4", { class: "ins-sub" }, t("ins.kbByCat")),
          h("ul", { class: "ins-bars" }, ...byCat.map(([id, n]) => h("li", {},
            h("span", {}, titles[id] || id),
            h("span", { class: "ins-bar", "aria-hidden": "true" }, h("span", { style: `width:${Math.round((n / maxCat) * 100)}%` })),
            h("span", { class: "num" }, I18N.formatNumber(n))))))),
      section(t("ins.compare"), prev ? t("ins.compareHow", { from: I18N.formatDate(prev.date_from), to: I18N.formatDate(prev.date_to) }) : t("ins.compareNone"),
        prev ? h("table", { class: "data-table ins-compare" },
          h("thead", {}, h("tr", {}, h("th", { scope: "col" }, t("ins.metric")), h("th", { scope: "col" }, t("ins.now")), h("th", { scope: "col" }, t("ins.before")))),
          h("tbody", {}, ...rows.map(([k, now, before]) => h("tr", {},
            h("th", { scope: "row" }, t(k)), h("td", { "data-label": t("ins.now") }, now), h("td", { "data-label": t("ins.before") }, before))))) : null,
        h("a", { class: "kpi-link", href: `#overview${periodHash() ? `?${periodHash()}` : ""}` }, t("ins.trendLink"))));
    I18N.icons();
  }

  return { load, loadInsights, open, relabel };
})();

/* The overview's "Convert to FAQ" buttons open the same editor, for one visitor question. */
function openPromote(q) {
  Knowledge.open({ group: { leader: q, members: [q], total: q.count, last: q.last_seen } });
}
