/* Staff overview: what needs attention now, four headline measures, the questions' journey,
   the 14-day chart, the latest lists, and the detailed measures.
   Every number comes from the API (/api/overview, /api/alerts, /api/staff/faq-items, /api/staff/digest);
   each one says how it is counted. Uses helpers from support.js and knowledge.js at call time
   (api, h, ic, relative, openPromote, openCase, setHash, ALERT_ACTION). */
window.Overview = (function () {
  const t = (k, v) => I18N.t(k, v);

  I18N.add({
    ar: {
      "ov.title": "نظرة عامة",
      "ov.sub": "ملخص أداء المساعد وطلبات الدعم في الفترة المختارة. كل رقم محسوب من قاعدة البيانات.",
      "ov.answered": "أجاب عنها المساعد",
      "ov.answeredHow": "{a} من {b} رسالة كانت إجابة أو توصية.",
      "ov.escalated": "حُوّلت للفريق",
      "ov.escalatedHow": "{a} من {b} رسالة لم يجد لها المساعد إجابة معتمدة، أو كانت طلبًا.",
      "ov.chartTitle": "الأسئلة خلال آخر 14 يومًا",
      "ov.chartHow": "عدد رسائل المحادثة يوميًا، ومنها ما أجاب عنه المساعد. تنتهي الأيام بآخر يوم في الفترة.",
      "ov.total": "إجمالي الأسئلة",
      "ov.resolvedSeries": "أجاب عنها المساعد",
      "ov.escalatedSeries": "المحوّلة للفريق",
      "ov.showTable": "عرض كجدول",
      "ov.showChart": "عرض كرسم",
      "ov.colDay": "اليوم",
      "ov.tip": "{date}: {total} · أجاب عنها {res} · المحوّلة {esc}",
      "ov.chartEmpty": "لا توجد محادثات في هذه الأيام. اختر فترة أخرى من أعلى الصفحة.",
      "ov.times": "تكرر {n}",
      "ov.promote": "إضافة إجابة",
      "ov.recentTitle": "أحدث الطلبات",
      "ov.recentHow": "آخر خمسة طلبات وصلت في الفترة.",
      "ov.recentEmpty": "لا توجد طلبات في هذه الفترة.",
      "ov.details": "التفاصيل",
      "ov.allCases": "كل الطلبات",
      "ov.allUnanswered": "قاعدة المعرفة",
      "ov.satisfaction": "رضا أصحاب الطلبات",
      "ov.satisfactionHow": "ردود قيّمها صاحب الطلب «أفادني» ÷ كل الردود المقيّمة ({a} من {b}).",
      "digest.title": "التنبيه اليومي بالطلبات المتأخرة",
      "digest.on": "يُرسل كل يوم عمل الساعة {hour} صباحًا (بتوقيت الرياض) إلى {to}، فقط إذا وُجدت طلبات تجاوزت موعد الرد.",
      "digest.off": "التنبيه متوقف (OVERDUE_DIGEST=false).",
      "digest.noRecipient": "لم يُحدَّد بريد الفريق بعد. أضف TEAM_ALERT_EMAIL (أو CASE_EMAIL_TO) في الإعدادات.",
      "digest.noEmail": "خدمة البريد غير مضبوطة، فلا يمكن إرسال التنبيه.",
      "digest.overdueNow": "متأخر الآن: {n}",
      "digest.last": "آخر تنبيه: {status} · {when}",
      "digest.never": "لم يُرسل أي تنبيه بعد.",
      "digest.s.sent": "أُرسل ({n})",
      "digest.s.nothing": "لا طلبات متأخرة",
      "digest.s.failed": "تعذّر الإرسال",
      "digest.s.sending": "جارٍ الإرسال",
      "digest.sendNow": "أرسل التنبيه الآن",
      "digest.sentNow": "أُرسل التنبيه إلى بريد الفريق.",
      "digest.nothingNow": "لا توجد طلبات متأخرة الآن، فلم يُرسل شيء.",
      "digest.failedNow": "تعذّر إرسال التنبيه. راجع إعدادات البريد.",
      "ov.verified": "إجابات بمصدر معتمد",
      "ov.verifiedHow": "رسائل أُجيب عنها مع مصدر معتمد ÷ كل الرسائل ({a} من {b}).",
      "ov.handoff": "تحويلات وصلت للفريق",
      "ov.handoffHow": "تحويلات أرسلها الزائر طلبًا إلى الفريق ÷ كل التحويلات ({a} من {b}).",
      "ov.register": "انتقل للتسجيل بعد التوصية",
      "ov.registerHow": "توصيات ضغط بعدها الزائر «انتقل لصفحة التسجيل» ÷ كل التوصيات ({a} من {b}).",
      "ov.noData": "لا بيانات",
      "ov.awaiting": "بانتظار صاحب الطلب",
      "ov.awaitingHow": "رددنا عليها ولم تُغلق بعد. تُغلق عند «أفادني» أو بعد {days} أيام بلا رد منه. الآن، بغض النظر عن الفترة.",
      "ov.closed": "أُغلقت في الفترة",
      "ov.closedHow": "أفادني: {helpful} · تلقائيًا: {auto} · الفريق: {staff}",
      "ov.closedLegacy": " · سابقة: {n}",
      "ov.closedSelf": " · وجد إجابته وهو ينتظر: {n}",
      "ov.firstReply": "متوسط وقت أول رد",
      "ov.firstReplyHow": "من وصول الطلب إلى أول رد من الفريق، للطلبات التي رُدّ عليها في الفترة. الأقل أفضل.",
      "ov.hours": "{n} ساعة",
      "ov.days": "{n} يوم",
      "ov.fcr": "حُلّت من أول رد",
      "ov.fcrHow": "أغلقها صاحبها بـ«أفادني» دون أي متابعة ÷ كل الطلبات المغلقة ({a} من {b}).",
      "ov.onTime": "الرد في الموعد",
      "ov.onTimeHow": "طلبات جاءها أول رد خلال يومي عمل ÷ كل الطلبات التي رُدّ عليها ({a} من {b}).",
      "ov.reopened": "أُعيد فتحها",
      "ov.reopenedHow": "طلبات مغلقة أعادها صاحبها بمتابعة ÷ كل الإغلاقات ({a} من {b}). الأقل أفضل.",
      "ov.rated": "طلبات قيّمها أصحابها",
      "ov.ratedHow": "طلبات رُدّ عليها في الفترة وقيّمها صاحبها ÷ كل الطلبات التي رُدّ عليها ({a} من {b}).",
      "ov.periodQuestions": "أسئلة الزوار",
      "ov.periodQuestionsHow": "رسائل المحادثة في الفترة المختارة. اليوم: {n}.",
      "ov.d.points": "{sign}{n} نقطة",
      "ov.d.pct": "{sign}{n}٪",
      "ov.d.same": "بلا تغيير",
      "ov.d.none": "لا بيانات للمقارنة",
      "ov.d.vs": "عن الفترة السابقة ({v})",

      "ov.how": "كيف يُحسب؟",
      "ov.ofN": "{a} من {b}",
      "ov.journey": "رحلة الأسئلة",
      "ov.journeyHow": "ما حدث لأسئلة الزوار في الفترة، من السؤال حتى إغلاق الطلب.",
      "ov.split": "أسئلة الزوار في الفترة: {n}",
      "ov.splitAnswered": "أجاب عنها المساعد",
      "ov.splitEscalated": "حُوّلت للفريق",
      "ov.splitVerify": "أسئلة شخصية طلبت التحقق",
      "ov.splitEmpty": "لا توجد أسئلة في هذه الفترة.",
      "ov.stepHandoff": "وصلت للفريق كطلب",
      "ov.stepHandoffOf": "{p} من المحوّلة",
      "ov.stepOnTime": "رُدّ عليها في الموعد",
      "ov.stepOnTimeOf": "{a} من {b} رُدّ عليها",
      "ov.stepHelpful": "أُغلقت بـ«أفادني»",
      "ov.stepHelpfulOf": "{a} من {b} أُغلقت",
      "ov.journeyNote": "كل خطوة تعدّ ما حدث في الفترة نفسها، فطلب وصل في آخر الفترة قد يُرد عليه في الفترة التالية.",
      "ov.activity": "النشاط",
      "ov.more": "مؤشرات تفصيلية",
      "ov.moreAssistant": "المساعد",
      "ov.moreTeam": "الفريق",
      "ov.today": "أسئلة اليوم",
      "ov.todayHow": "رسائل المحادثة منذ بداية اليوم بتوقيت الرياض.",
      "ov.improve": "أكثر الأسئلة بلا إجابة",
      "ov.improveHow": "أكثر الأسئلة التي لم يجد لها المساعد إجابة في الفترة. أضف لها إجابة في قاعدة المعرفة.",
      "ov.improveEmpty": "المساعد أجاب عن كل أسئلة الفترة.",
      "ov.m.questions": "أسئلة الزوار",
      "ov.m.answered": "حلّها المساعد",
      "ov.m.onTime": "الرد في الموعد",
      "ov.m.satisfaction": "رضا أصحاب الطلبات",
      "ov.m.pick": "اختر مؤشرًا لعرضه في الرسم",
      "ov.m.daily": "{name} يوميًا، آخر 14 يومًا",
      "ov.m.questionsHow": "عدد رسائل المحادثة في كل يوم. تنتهي الأيام بآخر يوم في الفترة المختارة.",
      "ov.m.answeredHow": "نسبة الرسائل التي أجاب عنها المساعد في كل يوم. الأيام بلا أسئلة تظهر فارغة.",
      "ov.m.compare": "{name}: الفترة المختارة مقابل السابقة",
      "ov.m.noDaily": "هذا المؤشر يُحسب للفترة كاملة، وليس له تفصيل يومي.",
      "ov.m.now": "الفترة المختارة",
      "ov.m.prev": "الفترة السابقة",
      "ov.m.inPeriod": "أيام الفترة المختارة",
      "ov.m.before": "أيام قبلها",
      "ov.m.tip": "{date}: {v}",
      "ov.m.colValue": "القيمة",
      "ov.noQuestions": "لا توجد محادثات في الفترة المختارة.",
      "ov.all": "كل المؤشرات",
      "ov.allHow": "رحلة الأسئلة، والمؤشرات التفصيلية للمساعد والفريق، والتنبيه اليومي.",
    },
    en: {
      "ov.title": "Overview",
      "ov.sub": "How the assistant and support requests performed in the selected period. Every number is counted from the database.",
      "ov.answered": "Answered by the assistant",
      "ov.answeredHow": "{a} of {b} messages got an answer or a recommendation.",
      "ov.escalated": "Passed to the team",
      "ov.escalatedHow": "{a} of {b} messages had no approved answer, or were a request.",
      "ov.chartTitle": "Questions over the last 14 days",
      "ov.chartHow": "Chat messages per day, and how many the assistant answered. The days end on the last day of the period.",
      "ov.total": "All questions",
      "ov.resolvedSeries": "Answered by the assistant",
      "ov.escalatedSeries": "Passed to the team",
      "ov.showTable": "Show as table",
      "ov.showChart": "Show as chart",
      "ov.colDay": "Day",
      "ov.tip": "{date}: {total} · answered {res} · passed on {esc}",
      "ov.chartEmpty": "No conversations on these days. Choose another period at the top of the page.",
      "ov.times": "Asked {n}",
      "ov.promote": "Add answer",
      "ov.recentTitle": "Latest requests",
      "ov.recentHow": "The five most recent requests received in the period.",
      "ov.recentEmpty": "No requests in this period.",
      "ov.details": "Details",
      "ov.allCases": "All requests",
      "ov.allUnanswered": "Knowledge base",
      "ov.satisfaction": "Requester satisfaction",
      "ov.satisfactionHow": "Replies the requester rated “Helpful” ÷ all rated replies ({a} of {b}).",
      "digest.title": "Daily overdue-requests alert",
      "digest.on": "Sent every business day at {hour}:00 (Riyadh time) to {to}, only when requests are past their reply time.",
      "digest.off": "The alert is off (OVERDUE_DIGEST=false).",
      "digest.noRecipient": "No team email yet. Set TEAM_ALERT_EMAIL (or CASE_EMAIL_TO) in the settings.",
      "digest.noEmail": "Email isn't configured, so the alert can't be sent.",
      "digest.overdueNow": "Overdue now: {n}",
      "digest.last": "Last alert: {status} · {when}",
      "digest.never": "No alert sent yet.",
      "digest.s.sent": "sent ({n})",
      "digest.s.nothing": "nothing overdue",
      "digest.s.failed": "failed",
      "digest.s.sending": "sending",
      "digest.sendNow": "Send the alert now",
      "digest.sentNow": "The alert was sent to the team's email.",
      "digest.nothingNow": "Nothing is overdue right now, so nothing was sent.",
      "digest.failedNow": "Couldn't send the alert. Check the email settings.",
      "ov.verified": "Answers with an approved source",
      "ov.verifiedHow": "Messages answered with an approved source ÷ all messages ({a} of {b}).",
      "ov.handoff": "Hand-offs that reached the team",
      "ov.handoffHow": "Escalations the visitor sent on to the team ÷ all escalations ({a} of {b}).",
      "ov.register": "Went to register after a recommendation",
      "ov.registerHow": "Recommendations followed by a “Go to the registration page” click ÷ all recommendations ({a} of {b}).",
      "ov.noData": "No data",
      "ov.awaiting": "Waiting for the requester",
      "ov.awaitingHow": "Replied, not closed yet. They close on “Helpful” or after {days} days with no answer. Right now, whatever the period.",
      "ov.closed": "Closed in the period",
      "ov.closedHow": "Helpful: {helpful} · Automatically: {auto} · Team: {staff}",
      "ov.closedLegacy": " · Earlier: {n}",
      "ov.closedSelf": " · Found the answer while waiting: {n}",
      "ov.firstReply": "Average time to first reply",
      "ov.firstReplyHow": "From the request arriving to the team's first reply, for requests first answered in the period. Lower is better.",
      "ov.hours": "{n} h",
      "ov.days": "{n} days",
      "ov.fcr": "Solved by the first reply",
      "ov.fcrHow": "Closed by the requester with “Helpful” and no follow-up ÷ all closed requests ({a} of {b}).",
      "ov.onTime": "Replied on time",
      "ov.onTimeHow": "Requests whose first reply came within two business days ÷ all replied requests ({a} of {b}).",
      "ov.reopened": "Reopened",
      "ov.reopenedHow": "Closed requests the requester brought back with a follow-up ÷ all closings ({a} of {b}). Lower is better.",
      "ov.rated": "Requests rated by the requester",
      "ov.ratedHow": "Requests answered in the period that the requester rated ÷ all answered requests ({a} of {b}).",
      "ov.periodQuestions": "Visitor questions",
      "ov.periodQuestionsHow": "Chat messages in the selected period. Today: {n}.",
      "ov.d.points": "{sign}{n} pts",
      "ov.d.pct": "{sign}{n}%",
      "ov.d.same": "No change",
      "ov.d.none": "Nothing to compare with",
      "ov.d.vs": "vs the previous period ({v})",

      "ov.how": "How is this counted?",
      "ov.ofN": "{a} of {b}",
      "ov.journey": "The questions' journey",
      "ov.journeyHow": "What happened to visitors' questions in the period, from the question to closing the request.",
      "ov.split": "Visitor questions in the period: {n}",
      "ov.splitAnswered": "Answered by the assistant",
      "ov.splitEscalated": "Passed to the team",
      "ov.splitVerify": "Personal questions that asked to verify",
      "ov.splitEmpty": "No questions in this period.",
      "ov.stepHandoff": "Reached the team as a request",
      "ov.stepHandoffOf": "{p} of those passed on",
      "ov.stepOnTime": "Replied on time",
      "ov.stepOnTimeOf": "{a} of {b} replied",
      "ov.stepHelpful": "Closed as “Helpful”",
      "ov.stepHelpfulOf": "{a} of {b} closed",
      "ov.journeyNote": "Each step counts what happened in the same period, so a request that arrived at the end of the period may be answered in the next.",
      "ov.activity": "Activity",
      "ov.more": "Detailed measures",
      "ov.moreAssistant": "Assistant",
      "ov.moreTeam": "Team",
      "ov.today": "Questions today",
      "ov.todayHow": "Chat messages since the start of today, Riyadh time.",
      "ov.improve": "Most frequent unanswered questions",
      "ov.improveHow": "The period's most frequent questions the assistant couldn't answer. Add an answer in the knowledge base.",
      "ov.improveEmpty": "The assistant answered every question in the period.",
      "ov.m.questions": "Visitor questions",
      "ov.m.answered": "Resolved by the assistant",
      "ov.m.onTime": "Replied on time",
      "ov.m.satisfaction": "Requester satisfaction",
      "ov.m.pick": "Choose a measure to chart",
      "ov.m.daily": "{name} per day, last 14 days",
      "ov.m.questionsHow": "Chat messages each day. The days end on the last day of the selected period.",
      "ov.m.answeredHow": "The share of messages the assistant answered each day. Days without questions stay empty.",
      "ov.m.compare": "{name}: the selected period against the previous one",
      "ov.m.noDaily": "This measure is counted for the whole period; it has no daily breakdown.",
      "ov.m.now": "Selected period",
      "ov.m.prev": "Previous period",
      "ov.m.inPeriod": "Days in the selected period",
      "ov.m.before": "Days before it",
      "ov.m.tip": "{date}: {v}",
      "ov.m.colValue": "Value",
      "ov.noQuestions": "No conversations in the selected period.",
      "ov.all": "All measures",
      "ov.allHow": "The questions' journey, the detailed assistant and team measures, and the daily alert.",
    },
  });

  const num = (n) => I18N.formatNumber(n);
  const pct = (m) => (m.value == null ? "—" : new Intl.NumberFormat(I18N.lang === "ar" ? "ar-u-nu-latn" : "en-US",
    { style: "percent", maximumFractionDigits: 1 }).format(m.value / 100));
  const share = (a, b) => (b ? new Intl.NumberFormat(I18N.lang === "ar" ? "ar-u-nu-latn" : "en-US",
    { style: "percent", maximumFractionDigits: 0 }).format(a / b) : "—");
  const dayLabel = (iso, opts) => new Intl.DateTimeFormat(I18N.lang === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB",
    { timeZone: "UTC", ...opts }).format(new Date(`${iso}T00:00:00Z`));
  const ratio = (m) => t("ov.ofN", { a: num(m.numerator), b: num(m.denominator) });

  /* The change from the previous period. Rates change by percentage points, counts by percent.
     `better` says which direction is good ("up", "down", or "none" for a plain count) so the colour
     means the same everywhere. `compact` leaves the earlier value to the tooltip. */
  const comparable = (now, before, rate = true) => {
    const a = rate ? now.value : now, b = rate ? before?.value : before;
    return a != null && b != null && (rate || b !== 0);
  };
  function delta(now, before, { rate = true, better = "up", compact = false } = {}) {
    const a = rate ? now.value : now, b = rate ? before.value : before;
    if (!comparable(now, before, rate)) return compact ? null : h("span", { class: "delta delta-none" }, t("ov.d.none"));
    const diff = rate ? Math.round((a - b) * 10) / 10 : Math.round((100 * (a - b)) / b);
    const was = rate ? pct(before) : num(before);
    const vs = t("ov.d.vs", { v: was });
    if (diff === 0) return h("span", { class: "delta delta-same", title: compact ? vs : null }, compact ? t("ov.d.same") : `${t("ov.d.same")} · ${vs}`);
    const up = diff > 0;
    const tone = better === "none" ? "delta-neutral" : up === (better === "up") ? "delta-good" : "delta-bad";
    const n = new Intl.NumberFormat(I18N.lang === "ar" ? "ar-u-nu-latn" : "en-US", { maximumFractionDigits: 1 }).format(Math.abs(diff));
    const text = t(rate ? "ov.d.points" : "ov.d.pct", { sign: up ? "+" : "−", n });
    return h("span", { class: `delta ${tone}`, title: compact ? vs : null },
      ic(up ? "trending-up" : "trending-down", "icon-sm"),
      h("bdi", { dir: "ltr" }, text), compact ? h("span", { class: "sr-only" }, ` ${vs}`) : ` ${vs}`);
  }

  /* "How is this counted?": a small disclosure, so the numbers stay readable. */
  const how = (text) => h("details", { class: "ov-how" },
    h("summary", { "aria-label": t("ov.how"), title: t("ov.how") }, ic("info", "icon-sm")),
    h("p", {}, text));

  /* The measures at the top. Each one is a tab; the chart under them shows the one picked. Questions
     and the assistant's share have a daily series; on-time and satisfaction are counted for the whole
     period only, so their chart compares the period with the previous one instead. */
  const METRICS = {
    questions: { name: "ov.m.questions", icon: "messages-square", value: (o) => num(o.questions), daily: (d) => d.total, percent: false,
      change: (o, p) => delta(o.questions, p.questions, { rate: false, better: "none", compact: true }),
      how: "ov.m.questionsHow" },
    answered: { name: "ov.m.answered", icon: "bot", value: (o) => pct(o.answered), daily: (d) => (d.total ? (100 * d.answered) / d.total : null),
      percent: true, change: (o, p) => delta(o.answered, p.answered, { compact: true }), how: "ov.m.answeredHow" },
    on_time: { name: "ov.m.onTime", icon: "clock", value: (o) => pct(o.on_time), field: "on_time",
      change: (o, p) => delta(o.on_time, p.on_time, { compact: true }) },
    satisfaction: { name: "ov.m.satisfaction", icon: "heart-handshake", value: (o) => pct(o.satisfaction), field: "satisfaction",
      change: (o, p) => delta(o.satisfaction, p.satisfaction, { compact: true }) },
  };
  let metric = "questions";  // the picked tab, kept across refreshes

  function metricTabs(o, onPick) {
    const p = o.previous;
    return h("div", { class: "ov-metrics", role: "tablist", "aria-label": t("ov.m.pick") },
      ...Object.entries(METRICS).map(([key, m]) => {
        const change = p ? m.change(o, p) : null;
        return h("button", { class: "ov-metric", type: "button", role: "tab", id: `ov-tab-${key}`, style: `--m: var(--c-m-${key})`,
          "aria-selected": String(key === metric), "aria-controls": "ov-chart", tabindex: key === metric ? "0" : "-1",
          onclick: () => onPick(key),
          onkeydown: (e) => {  // arrow keys move between the tabs, following the reading direction
            const forward = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
            const back = forward === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
            if (e.key !== forward && e.key !== back) return;
            e.preventDefault();
            const keys = Object.keys(METRICS);
            onPick(keys[(keys.indexOf(key) + (e.key === forward ? 1 : keys.length - 1)) % keys.length], true);
          } },
          h("span", { class: "ov-metric-name" }, h("span", { class: "ov-metric-icon" }, ic(m.icon, "icon-sm")), t(m.name)),
          h("strong", { class: "ov-metric-value" }, m.value(o)),
          change || h("span", { class: "delta delta-none", "aria-hidden": "true" }, "\u00a0"));  // nothing to compare: keep the height
      }));
  }

  /* Daily bars for the picked measure: days inside the period in the accent, days before it muted. */
  function dailyChart(o, m) {
    const vals = o.daily.map(m.daily);
    const known = vals.filter((v) => v != null);
    const max = m.percent ? 100 : Math.max(1, ...known);
    const step = m.percent ? 50 : Math.max(1, Math.ceil(max / 4));
    const top = m.percent ? 100 : step * Math.ceil(max / step);
    const fmt = (v) => (v == null ? "—" : m.percent ? share(v, 100) : num(v));
    const empty = o.daily.every((d) => d.total === 0);
    const cols = o.daily.map((d, i) => {
      const v = vals[i];
      const tip = t("ov.m.tip", { date: dayLabel(d.date, { day: "numeric", month: "long" }), v: fmt(v) });
      return h("div", { class: "bar-col", tabindex: "0", role: "img", "aria-label": tip },
        h("div", { class: "bar-pair" },
          h("span", { class: `bar ${d.date >= o.date_from ? "bar-now" : "bar-before"}`, style: `height:${v == null ? 0 : (100 * v) / top}%` })),
        h("span", { class: "bar-label" }, dayLabel(d.date, { day: "numeric" })),
        h("span", { class: "bar-tip", role: "presentation" }, tip));
    });
    const plot = h("div", { class: "chart", "data-empty": empty ? "true" : null },
      h("div", { class: "chart-grid", "aria-hidden": "true" },
        ...[top, top / 2, 0].map((v) => h("span", {}, h("em", {}, m.percent ? share(v, 100) : num(Math.round(v)))))),
      h("div", { class: "chart-bars" }, ...cols),
      empty ? h("p", { class: "chart-empty" }, t("ov.chartEmpty")) : null);
    const table = h("table", { class: "data-table chart-table", hidden: true },
      h("thead", {}, h("tr", {}, h("th", { scope: "col" }, t("ov.colDay")), h("th", { scope: "col" }, t("ov.m.colValue")))),
      h("tbody", {}, ...o.daily.map((d, i) => h("tr", {},
        h("td", { class: "q" }, dayLabel(d.date, { day: "numeric", month: "long" })),
        h("td", { "data-label": t("ov.m.colValue") }, fmt(vals[i]))))));
    const toggle = h("button", { class: "btn btn-sm btn-text", type: "button" }, ic("table", "icon-sm"), t("ov.showTable"));
    toggle.addEventListener("click", () => {
      const showTable = table.hidden;
      table.hidden = !showTable; plot.hidden = showTable;
      toggle.replaceChildren(ic(showTable ? "chart-column" : "table", "icon-sm"), t(showTable ? "ov.showChart" : "ov.showTable"));
      I18N.icons();
    });
    return [h("div", { class: "panel-head" },
        h("div", {}, h("h3", {}, t("ov.m.daily", { name: t(m.name) })), h("p", { class: "panel-how" }, t(m.how))),
        toggle),
      h("div", { class: "legend" },
        h("span", {}, h("i", { class: "swatch bar-now" }), t("ov.m.inPeriod")),
        h("span", {}, h("i", { class: "swatch bar-before" }), t("ov.m.before"))),
      plot, table];
  }

  /* For a measure without a daily series: this period against the previous one, with the counts. */
  function compareChart(o, m) {
    const now = o[m.field], before = o.previous?.[m.field];
    const line = (label, x, cls) => h("li", { class: "ov-cmp" },
      h("span", { class: "ov-cmp-label" }, label),
      h("span", { class: "ov-cmp-track" }, h("span", { class: `ov-cmp-bar ${cls}`, style: `width:${x?.value == null ? 0 : Math.min(100, x.value)}%` })),
      h("strong", { class: "ov-cmp-value" }, x ? pct(x) : "—"),
      h("span", { class: "caption" }, x?.denominator ? ratio(x) : t("ov.noData")));
    return [h("div", { class: "panel-head" },
        h("div", {}, h("h3", {}, t("ov.m.compare", { name: t(m.name) })), h("p", { class: "panel-how" }, t("ov.m.noDaily")))),
      h("ul", { class: "ov-cmps", role: "list" }, line(t("ov.m.now"), now, "bar-now"), line(t("ov.m.prev"), before, "bar-before"))];
  }

  /* The questions' journey: how the period's questions split, then what happened to the requests. */
  function journey(o) {
    const total = o.questions;
    const answered = o.answered.numerator, escalated = o.escalated.numerator;
    const verify = Math.max(0, total - answered - escalated);
    const parts = [["answered", t("ov.splitAnswered"), answered], ["escalated", t("ov.splitEscalated"), escalated],
                   ["verify", t("ov.splitVerify"), verify]];
    const bar = total ? h("div", { class: "ov-split", role: "img",
      "aria-label": `${t("ov.split", { n: num(total) })}. ${parts.map(([, name, v]) => `${name}: ${num(v)} (${share(v, total)})`).join("، ")}` },
      ...parts.filter(([, , v]) => v > 0).map(([key, name, v]) => h("span", {
        class: `ov-seg ov-seg-${key}`, style: `flex-grow:${v}`, title: `${name}: ${num(v)} (${share(v, total)})` },
        v / total >= 0.12 ? share(v, total) : ""))) : h("p", { class: "empty-hint" }, t("ov.splitEmpty"));
    const legend = total ? h("ul", { class: "ov-legend", role: "list" }, ...parts.map(([key, name, v]) => h("li", {},
      h("i", { class: `swatch ov-seg-${key}` }), h("span", {}, name), h("strong", {}, num(v))))) : null;
    const step = (label, value, of) => h("li", { class: "ov-step" },
      h("span", { class: "kpi-label" }, label), h("strong", {}, value), h("span", { class: "caption" }, of));
    const closedNow = Object.entries(o.closed_by || {}).filter(([k]) => k !== "legacy").reduce((s, [, v]) => s + v, 0);
    const helpful = (o.closed_by || {}).helpful || 0;
    return [
      h("div", { class: "panel ov-journey" },
        h("p", { class: "ov-split-title" }, t("ov.split", { n: num(total) })),
        bar, legend,
        h("ol", { class: "ov-steps" },
          step(t("ov.stepHandoff"), num(o.handoff_success.numerator),
            t("ov.stepHandoffOf", { p: o.handoff_success.denominator ? pct(o.handoff_success) : "—" })),
          step(t("ov.stepOnTime"), num(o.on_time.numerator), t("ov.stepOnTimeOf", { a: num(o.on_time.numerator), b: num(o.on_time.denominator) })),
          step(t("ov.stepHelpful"), num(helpful), t("ov.stepHelpfulOf", { a: num(helpful), b: num(closedNow) }))),
        h("p", { class: "caption" }, t("ov.journeyNote"))),
    ];
  }

  /* One detailed measure: name (with how it's counted), value, change. */
  function row(label, value, howText, change) {
    return h("li", { class: "ov-row" },
      h("div", { class: "ov-row-name" }, h("span", {}, label), how(howText)),
      h("strong", { class: "ov-row-value" }, value),
      change || h("span", {}));
  }

  /* Grouped bars: total vs passed to support, one axis, hover/focus tooltip, table view. */
  function listPanel(title, howText, items, emptyText, link) {
    return h("section", { class: "panel" },
      h("div", { class: "panel-head" },
        h("div", {}, h("h3", {}, title), h("p", { class: "panel-how" }, howText)),
        h("a", { class: "btn btn-sm btn-text", href: link[0] }, link[1])),
      items.length ? h("ol", { class: "ov-list" }, ...items) : h("p", { class: "empty-hint" }, emptyText));
  }

  /* The daily overdue email: where it goes, the last run, and "send now" for admins. */
  function digestPanel(d) {
    if (!d) return null;
    const reason = !d.enabled ? "digest.off" : !d.recipient ? "digest.noRecipient" : !d.ready ? "digest.noEmail" : null;
    const last = d.recent[0];
    const lastLine = last ? t("digest.last", { status: t(`digest.s.${last.status}`, { n: num(last.cases) }), when: relative(last.created_at) })
      : t("digest.never");
    const admin = typeof me !== "undefined" && me && me.role === "admin";
    const send = admin && d.recipient ? h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        const run = await api("/api/staff/digest/send", { method: "POST" });
        toast(t(run.status === "sent" ? "digest.sentNow" : run.status === "nothing" ? "digest.nothingNow" : "digest.failedNow"));
        Overview.load(lastQuery).catch(() => {});
      } catch (err) {
        if (err.message === "auth") return authFailed();
        toast(t("digest.failedNow"));
      } finally { btn.disabled = false; }
    } }, ic("send", "icon-sm"), t("digest.sendNow")) : null;
    return h("section", { class: "panel digest-panel" },
      h("div", { class: "panel-head" }, h("div", {}, h("h3", {}, t("digest.title")),
        h("p", { class: "panel-how" }, reason ? t(reason) : t("digest.on", { hour: num(d.hour), to: d.recipient })))),
      h("p", { class: "caption" }, `${t("digest.overdueNow", { n: num(d.overdue_now) })} · ${lastLine}`),
      send);
  }

  /* Hours under two days, days after that. */
  function duration(hoursValue) {
    if (hoursValue == null) return "—";
    const f = (n) => new Intl.NumberFormat(I18N.lang === "ar" ? "ar-u-nu-latn" : "en-US", { maximumFractionDigits: 1 }).format(n);
    return hoursValue < 48 ? t("ov.hours", { n: f(hoursValue) }) : t("ov.days", { n: f(hoursValue / 24) });
  }
  function closedHow(o) {
    const by = o.closed_by || {};
    return t("ov.closedHow", { helpful: num(by.helpful || 0), auto: num(by.auto || 0), staff: num(by.staff || 0) }) +
      (by.self_service ? t("ov.closedSelf", { n: num(by.self_service) }) : "") +
      (by.legacy ? t("ov.closedLegacy", { n: num(by.legacy) }) : "");
  }

  let lastQuery = "";
  let allOpen = false;  // "All measures" stays open across refreshes
  function render(o, query, d, alerts, pending) {
    const qs = query ? `?${query}` : "";
    const p = o.previous;
    const top = o.top_unanswered.slice(0, 5).map((q) => h("li", {},
      h("div", { class: "ov-item" }, h("span", { dir: "auto" }, q.question),
        h("span", { class: "caption" }, `${t("ov.times", { n: I18N.count(q.count, "time") })} · ${relative(q.last_seen)}`)),
      h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: () => openPromote(q) }, t("ov.promote"))));
    const recent = o.recent_cases.map((c) => h("li", {},
      h("div", { class: "ov-item" },
        h("span", { class: "tag-row" }, h("strong", { dir: "ltr" }, c.reference),
          h("span", { class: `tag cat-${c.category}` }, t(`cat.${c.category}`)),
          c.overdue ? h("span", { class: "tag tag-overdue" }, t("dash.overdue")) : null),
        h("span", { class: "caption" }, `${t(`status.${c.status}`)} · ${relative(c.created_at)}`)),
      h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: () => openCase(c.id) }, t("ov.details"))));
    const section = (id, title, sub, ...content) => h("section", { class: "ov-section", id, "aria-labelledby": `${id}-h` },
      h("div", { class: "ov-section-head" },
        h("h3", { class: "kpi-group", id: `${id}-h` }, title),
        sub ? h("p", { class: "panel-how" }, sub) : null),
      ...content);

    /* Rare, time-limited signals (a complaints spike, a question asked again and again) stay one line each. */
    const notices = alerts.map((a) => {
      const [actionKey, go] = ALERT_ACTION[a.kind] || [];
      return go ? h("div", { class: "alert", role: "status" }, ic("triangle-alert"),
        h("p", {}, t(`alert.${a.kind}`, { count: num(a.count), threshold: num(a.threshold) })),
        h("button", { class: "btn btn-sm btn-text", type: "button", onclick: go }, t(actionKey))) : null;
    }).filter(Boolean);

    const chartPanel = h("section", { class: "panel ov-chart", id: "ov-chart", role: "tabpanel", "aria-labelledby": `ov-tab-${metric}` });
    const tabsHolder = h("div", {});
    const pick = (key, focus) => {
      metric = key;
      tabsHolder.replaceChildren(metricTabs(o, pick));
      const m = METRICS[key];
      chartPanel.setAttribute("aria-labelledby", `ov-tab-${key}`);
      chartPanel.style.setProperty("--m", `var(--c-m-${key})`);  // the chart wears the picked measure's colour
      chartPanel.replaceChildren(...(m.daily ? dailyChart(o, m) : compareChart(o, m)));
      I18N.icons();
      if (focus) $(`ov-tab-${key}`).focus();
    };

    const digest = digestPanel(d);
    const all = h("details", { class: "ov-all", open: allOpen, ontoggle: (e) => { allOpen = e.currentTarget.open; } },
      h("summary", {}, ic("chevron-down", "icon-sm ov-all-chev"),
        h("span", {}, h("strong", {}, t("ov.all")), h("span", { class: "caption" }, t("ov.allHow")))),
      h("div", { class: "ov-all-body" },
        section("ov-journey", t("ov.journey"), t("ov.journeyHow"), ...journey(o)),
        section("ov-more", t("ov.more"), null,
          h("div", { class: "ov-columns" },
            h("section", { class: "panel" }, h("h4", { class: "ov-more-title" }, t("ov.moreAssistant")),
              h("ul", { class: "ov-rows", role: "list" },
                row(t("ov.today"), num(o.questions_today), t("ov.todayHow")),
                row(t("ov.escalated"), pct(o.escalated), t("ov.escalatedHow", { a: num(o.escalated.numerator), b: num(o.escalated.denominator) }),
                  p ? delta(o.escalated, p.escalated, { better: "down", compact: true }) : null),
                row(t("ov.verified"), pct(o.verified_answers), t("ov.verifiedHow", { a: num(o.verified_answers.numerator), b: num(o.verified_answers.denominator) }),
                  p ? delta(o.verified_answers, p.verified_answers, { compact: true }) : null),
                row(t("ov.handoff"), pct(o.handoff_success), t("ov.handoffHow", { a: num(o.handoff_success.numerator), b: num(o.handoff_success.denominator) }),
                  p ? delta(o.handoff_success, p.handoff_success, { compact: true }) : null),
                row(t("ov.register"), pct(o.register_after_recommend), t("ov.registerHow", { a: num(o.register_after_recommend.numerator), b: num(o.register_after_recommend.denominator) }),
                  p ? delta(o.register_after_recommend, p.register_after_recommend, { compact: true }) : null))),
            h("section", { class: "panel" }, h("h4", { class: "ov-more-title" }, t("ov.moreTeam")),
              h("ul", { class: "ov-rows", role: "list" },
                row(t("ov.firstReply"), duration(o.first_reply_hours), t("ov.firstReplyHow"),
                  p ? delta(o.first_reply_hours, p.first_reply_hours, { rate: false, better: "down", compact: true }) : null),
                row(t("ov.awaiting"), num(o.awaiting_requester), t("ov.awaitingHow", { days: num(o.auto_close_days || 7) })),
                row(t("ov.closed"), num(o.closed), closedHow(o),
                  p ? delta(o.closed, p.closed, { rate: false, better: "none", compact: true }) : null),
                row(t("ov.fcr"), pct(o.first_contact_resolution), t("ov.fcrHow", { a: num(o.first_contact_resolution.numerator), b: num(o.first_contact_resolution.denominator) }),
                  p ? delta(o.first_contact_resolution, p.first_contact_resolution, { compact: true }) : null),
                row(t("ov.reopened"), pct(o.reopened), t("ov.reopenedHow", { a: num(o.reopened.numerator), b: num(o.reopened.denominator) }),
                  p ? delta(o.reopened, p.reopened, { better: "down", compact: true }) : null),
                row(t("ov.rated"), pct(o.rated_share), t("ov.ratedHow", { a: num(o.rated_share.numerator), b: num(o.rated_share.denominator) }),
                  p ? delta(o.rated_share, p.rated_share, { compact: true }) : null))))),
        digest));

    $("overview-body").replaceChildren(
      ...notices,
      tabsHolder, chartPanel,
      h("div", { class: "ov-columns ov-lists" },
        listPanel(t("ov.improve"), t("ov.improveHow"), top, t(o.questions ? "ov.improveEmpty" : "ov.noQuestions"), ["#knowledge", t("ov.allUnanswered")]),
        listPanel(t("ov.recentTitle"), t("ov.recentHow"), recent, t("ov.recentEmpty"), [`#cases${qs}`, t("ov.allCases")])),
      all);
    pick(metric);

    // The sidebar shows the work to do: answers waiting for approval next to "Knowledge base".
    document.querySelectorAll('[data-badge="knowledge"]').forEach((b) => {
      b.hidden = !pending; b.textContent = num(pending);
      b.setAttribute("aria-label", `${t("kn.tab.pending")}: ${num(pending)}`);
    });
  }

  async function load(query) {
    lastQuery = query;
    const [o, faq, d, alerts, items] = await Promise.all([
      api(`/api/overview${query ? `?${query}` : ""}`), fetch("/api/faq").then((r) => r.json()),
      api("/api/staff/digest").catch((err) => { if (err.message === "auth") throw err; return null; }),
      api("/api/alerts").catch((err) => { if (err.message === "auth") throw err; return []; }),
      api("/api/staff/faq-items").catch((err) => { if (err.message === "auth") throw err; return []; })]);
    categories = faq;  // used by the "Add answer" editor
    render(o, query, d, alerts, items.filter((it) => it.demo).length);
    return o;
  }

  return { load };
})();
