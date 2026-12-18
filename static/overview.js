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
      "ov.overdueHow": "طلبات جديدة مضى عليها أكثر من يومي عمل بلا رد.",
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
      "ov.topTitle": "أكثر الأسئلة غير المجابة تكرارًا",
      "ov.topHow": "أسئلة لم يجد لها المساعد إجابة، ظهرت في الفترة، مرتبة بعدد مرات التكرار.",
      "ov.topEmpty": "لا توجد أسئلة غير مجابة في هذه الفترة.",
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
      "ov.compare": "المقارنة مع الفترة السابقة: {range}",
      "ov.d.points": "{sign}{n} نقطة",
      "ov.d.pct": "{sign}{n}٪",
      "ov.d.same": "بلا تغيير",
      "ov.d.none": "لا بيانات للمقارنة",
      "ov.d.vs": "عن الفترة السابقة ({v})",
      "ov.compareNone": "لا توجد بيانات في الفترة السابقة ({range}) للمقارنة بها.",

      "ov.how": "كيف يُحسب؟",
      "ov.attention": "يحتاج انتباهك الآن",
      "ov.attentionHow": "الآن، بغض النظر عن الفترة المختارة.",
      "ov.allClear": "لا شيء يحتاج انتباهك الآن: لا طلبات متأخرة، ولا أسئلة متكررة بلا إجابة، والمحتوى معتمد.",
      "ov.att.overdue": "طلبات متأخرة عن موعد الرد",
      "ov.att.overdueGo": "عرض المتأخرة",
      "ov.att.needs": "طلبات بحاجة لرد",
      "ov.att.needsGo": "عرض الطلبات",
      "ov.att.pending": "إجابات يستخدمها المساعد ولم تُعتمد",
      "ov.att.pendingGo": "مراجعتها",
      "ov.performance": "الأداء في الفترة",
      "ov.ofN": "{a} من {b}",
      "ov.trend": "آخر 14 يومًا",
      "ov.sparkLabel": "{name} يوميًا خلال آخر 14 يومًا، من {first} إلى {last}.",
      "ov.sparkPoint": "{date}: {v}",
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
    },
    en: {
      "ov.title": "Overview",
      "ov.sub": "How the assistant and support requests performed in the selected period. Every number is counted from the database.",
      "ov.answered": "Answered by the assistant",
      "ov.answeredHow": "{a} of {b} messages got an answer or a recommendation.",
      "ov.escalated": "Passed to the team",
      "ov.escalatedHow": "{a} of {b} messages had no approved answer, or were a request.",
      "ov.overdueHow": "New requests with no reply after more than two business days.",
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
      "ov.topTitle": "Most frequent unanswered questions",
      "ov.topHow": "Questions the assistant couldn't answer, seen in the period, by times asked.",
      "ov.topEmpty": "No unanswered questions in this period.",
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
      "ov.compare": "Compared with the previous period: {range}",
      "ov.d.points": "{sign}{n} pts",
      "ov.d.pct": "{sign}{n}%",
      "ov.d.same": "No change",
      "ov.d.none": "Nothing to compare with",
      "ov.d.vs": "vs the previous period ({v})",
      "ov.compareNone": "The previous period ({range}) has no data to compare with.",

      "ov.how": "How is this counted?",
      "ov.attention": "Needs your attention now",
      "ov.attentionHow": "Right now, whatever the selected period.",
      "ov.allClear": "Nothing needs your attention right now: no overdue requests, no repeated unanswered questions, and the content is approved.",
      "ov.att.overdue": "Requests past their reply time",
      "ov.att.overdueGo": "View overdue",
      "ov.att.needs": "Requests that need a reply",
      "ov.att.needsGo": "View requests",
      "ov.att.pending": "Answers the assistant uses that aren't approved",
      "ov.att.pendingGo": "Review them",
      "ov.performance": "Performance in the period",
      "ov.ofN": "{a} of {b}",
      "ov.trend": "Last 14 days",
      "ov.sparkLabel": "{name} per day over the last 14 days, from {first} to {last}.",
      "ov.sparkPoint": "{date}: {v}",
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

  /* A sparkline: days before the period in grey, days inside it in the accent; no line across days
     without questions. Each day keeps its value in a tooltip; the whole line has a spoken summary. */
  function spark(daily, valueOf, { from, name, format, max }) {
    const W = 140, H = 36, n = daily.length;
    const vals = daily.map(valueOf);
    const top = max ?? Math.max(1, ...vals.filter((v) => v != null));
    const x = (i) => (n === 1 ? W / 2 : (i * W) / (n - 1));
    const y = (v) => H - 3 - (v / top) * (H - 6);
    const runs = [];  // consecutive known points, split where the period starts
    let run = null;
    vals.forEach((v, i) => {
      const inPeriod = !from || daily[i].date >= from;
      if (v == null) { run = null; return; }
      if (!run || run.inPeriod !== inPeriod) {
        const prev = run && run.points[run.points.length - 1];
        run = { inPeriod, points: prev ? [prev] : [] };
        runs.push(run);
      }
      run.points.push([x(i), y(v)]);
    });
    const ns = "http://www.w3.org/2000/svg";
    const el = (tag, attrs) => { const e = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
    const known = vals.map((v, i) => [v, i]).filter(([v]) => v != null);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "spark", role: "img", preserveAspectRatio: "none",
      "aria-label": known.length ? t("ov.sparkLabel", { name, first: format(known[0][0]), last: format(known[known.length - 1][0]) }) : name });
    for (const r of runs) {
      if (r.points.length < 2) continue;
      svg.append(el("polyline", { points: r.points.map((p) => p.join(",")).join(" "), class: r.inPeriod ? "spark-now" : "spark-before" }));
    }
    if (known.length) {
      const [v, i] = known[known.length - 1];
      svg.append(el("circle", { cx: x(i), cy: y(v), r: 3, class: "spark-dot" }));
    }
    vals.forEach((v, i) => {  // hover targets wider than the line
      const hit = el("rect", { x: x(i) - W / (2 * Math.max(1, n - 1)), y: 0, width: W / Math.max(1, n - 1), height: H, class: "spark-hit" });
      const title = el("title", {});
      title.textContent = t("ov.sparkPoint", { date: dayLabel(daily[i].date, { day: "numeric", month: "long" }), v: v == null ? "—" : format(v) });
      hit.append(title); svg.append(hit);
    });
    return h("div", { class: "spark-wrap" }, svg, h("span", { class: "caption" }, t("ov.trend")));
  }

  /* A 0-100% meter for rates without a daily series. */
  const meter = (m, label) => h("div", { class: "ov-meter", role: "img", "aria-label": `${label}: ${pct(m)}` },
    h("span", { style: `width:${m.value == null ? 0 : Math.min(100, m.value)}%` }));

  /* A headline measure: label, value, change, trend, how it's counted. */
  function tile({ label, value, change, trend, foot, howText }) {
    return h("article", { class: "ov-tile" },
      h("div", { class: "ov-tile-head" }, h("h4", { class: "kpi-label" }, label), how(howText)),
      h("strong", { class: "ov-tile-value" }, value),
      change || null,
      trend || null,
      foot ? h("span", { class: "caption" }, foot) : null);
  }

  /* What needs someone now. Alerts from /api/alerts are shown here rather than above the page. */
  function attention(o, alerts, pending, qs) {
    const items = [];
    const add = (tone, icon, count, label, action, go) => items.push(h("li", { class: `ov-att ov-att-${tone}` },
      h("span", { class: "ov-att-icon" }, ic(icon, "icon-sm")),
      h("strong", { class: "ov-att-count" }, num(count)),
      h("span", { class: "ov-att-label" }, label),
      h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: go }, action)));
    if (o.overdue_cases) add("danger", "clock-alert", o.overdue_cases, t("ov.att.overdue"), t("ov.att.overdueGo"),
      () => { location.hash = "#cases?status=new"; });  // counted now, whatever the period: no period filter
    if (o.open_cases) add("info", "inbox", o.open_cases, t("ov.att.needs"), t("ov.att.needsGo"),
      () => { location.hash = "#cases"; });
    for (const a of alerts) {
      const [actionKey, go] = ALERT_ACTION[a.kind] || [];
      if (!go) continue;
      items.push(h("li", { class: "ov-att ov-att-warn" },
        h("span", { class: "ov-att-icon" }, ic("triangle-alert", "icon-sm")),
        h("span", { class: "ov-att-label ov-att-wide" },
          t(`alert.${a.kind}`, { count: num(a.count), threshold: num(a.threshold) })),
        h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: go }, t(actionKey))));
    }
    if (pending) add("warn", "badge-check", pending, t("ov.att.pending"), t("ov.att.pendingGo"),
      () => setHash("knowledge", { tab: "pending" }));
    return items.length
      ? h("ul", { class: "ov-attention", role: "list" }, ...items)
      : h("p", { class: "ov-allclear" }, ic("circle-check", "icon-sm"), h("span", {}, t("ov.allClear")));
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
  function chart(daily) {
    const max = Math.max(1, ...daily.map((d) => d.total));
    const step = Math.max(1, Math.ceil(max / 4));
    const top = step * Math.ceil(max / step);
    const empty = daily.every((d) => d.total === 0);
    const cols = daily.map((d) => {
      const full = dayLabel(d.date, { day: "numeric", month: "long" });
      const tip = t("ov.tip", { date: full, total: num(d.total), res: num(d.answered), esc: num(d.escalated) });
      return h("div", { class: "bar-col", tabindex: "0", role: "img", "aria-label": tip },
        h("div", { class: "bar-pair" },
          h("span", { class: "bar bar-total", style: `height:${(100 * d.total) / top}%` }),
          h("span", { class: "bar bar-resolved", style: `height:${(100 * d.answered) / top}%` })),
        h("span", { class: "bar-label" }, dayLabel(d.date, { day: "numeric" })),
        h("span", { class: "bar-tip", role: "presentation" }, tip));
    });
    const plot = h("div", { class: "chart", "data-empty": empty ? "true" : null },
      h("div", { class: "chart-grid", "aria-hidden": "true" },
        ...[top, top / 2, 0].map((v) => h("span", {}, h("em", {}, num(Math.round(v)))))),
      h("div", { class: "chart-bars" }, ...cols),
      empty ? h("p", { class: "chart-empty" }, t("ov.chartEmpty")) : null);
    const table = h("table", { class: "data-table chart-table", hidden: true },
      h("thead", {}, h("tr", {}, h("th", { scope: "col" }, t("ov.colDay")), h("th", { scope: "col" }, t("ov.total")),
        h("th", { scope: "col" }, t("ov.resolvedSeries")), h("th", { scope: "col" }, t("ov.escalatedSeries")))),
      h("tbody", {}, ...daily.map((d) => h("tr", {},
        h("td", { class: "q" }, dayLabel(d.date, { day: "numeric", month: "long" })),
        h("td", { "data-label": t("ov.total") }, num(d.total)),
        h("td", { "data-label": t("ov.resolvedSeries") }, num(d.answered)),
        h("td", { "data-label": t("ov.escalatedSeries") }, num(d.escalated))))));
    const toggle = h("button", { class: "btn btn-sm btn-text", type: "button" }, ic("table", "icon-sm"), t("ov.showTable"));
    toggle.addEventListener("click", () => {
      const showTable = table.hidden;
      table.hidden = !showTable; plot.hidden = showTable;
      toggle.replaceChildren(ic(showTable ? "chart-column" : "table", "icon-sm"), t(showTable ? "ov.showChart" : "ov.showTable"));
      I18N.icons();
    });
    return h("section", { class: "panel" },
      h("div", { class: "panel-head" },
        h("div", {}, h("h3", {}, t("ov.chartTitle")), h("p", { class: "panel-how" }, t("ov.chartHow"))),
        toggle),
      h("div", { class: "legend" },
        h("span", {}, h("i", { class: "swatch swatch-total" }), t("ov.total")),
        h("span", {}, h("i", { class: "swatch swatch-resolved" }), t("ov.resolvedSeries"))),
      plot, table);
  }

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
      (by.legacy ? t("ov.closedLegacy", { n: num(by.legacy) }) : "");
  }

  let lastQuery = "";
  function render(o, query, d, alerts, pending) {
    const qs = query ? `?${query}` : "";
    const p = o.previous;
    const from = o.date_from;
    const top = o.top_unanswered.map((q) => h("li", {},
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

    const range = (a, b) => (a === b ? dayLabel(a, { day: "numeric", month: "long", year: "numeric" })
      : t("period.range", { from: dayLabel(a, { day: "numeric", month: "long" }), to: dayLabel(b, { day: "numeric", month: "long", year: "numeric" }) }));
    const section = (id, icon, title, sub, ...content) => h("section", { class: "ov-section", id, "aria-labelledby": `${id}-h` },
      h("div", { class: "ov-section-head" },
        h("h3", { class: "kpi-group", id: `${id}-h` }, ic(icon, "icon-sm"), title),
        sub ? h("p", { class: "panel-how" }, sub) : null),
      ...content);
    const rate = (d) => (d.total ? (100 * d.answered) / d.total : null);
    const fmtPct = (v) => share(v, 100);
    const digest = digestPanel(d);
    const anyComparable = Boolean(p) && (comparable(o.questions, p.questions, false) || comparable(o.answered, p.answered) ||
      comparable(o.on_time, p.on_time) || comparable(o.satisfaction, p.satisfaction));

    const body = [
      section("ov-attention", "bell", t("ov.attention"), t("ov.attentionHow"), attention(o, alerts, pending, qs)),
      section("ov-performance", "gauge", t("ov.performance"),
        !p ? null : t(anyComparable ? "ov.compare" : "ov.compareNone", { range: range(p.date_from, p.date_to) }),
        h("div", { class: "ov-tiles" },
          tile({ label: t("ov.periodQuestions"), value: num(o.questions),
            change: p && comparable(o.questions, p.questions, false) ? delta(o.questions, p.questions, { rate: false, better: "none" }) : null,
            trend: spark(o.daily, (x) => x.total, { from, name: t("ov.periodQuestions"), format: num }),
            howText: t("ov.periodQuestionsHow", { n: num(o.questions_today) }) }),
          tile({ label: t("ov.answered"), value: pct(o.answered),
            change: p && comparable(o.answered, p.answered) ? delta(o.answered, p.answered) : null,
            trend: spark(o.daily, rate, { from, name: t("ov.answered"), format: fmtPct, max: 100 }),
            howText: t("ov.answeredHow", { a: num(o.answered.numerator), b: num(o.answered.denominator) }) }),
          tile({ label: t("ov.onTime"), value: pct(o.on_time),
            change: p && comparable(o.on_time, p.on_time) ? delta(o.on_time, p.on_time) : null,
            trend: meter(o.on_time, t("ov.onTime")), foot: ratio(o.on_time),
            howText: t("ov.onTimeHow", { a: num(o.on_time.numerator), b: num(o.on_time.denominator) }) }),
          tile({ label: t("ov.satisfaction"), value: pct(o.satisfaction),
            change: p && comparable(o.satisfaction, p.satisfaction) ? delta(o.satisfaction, p.satisfaction) : null,
            trend: meter(o.satisfaction, t("ov.satisfaction")), foot: ratio(o.satisfaction),
            howText: t("ov.satisfactionHow", { a: num(o.satisfaction.numerator), b: num(o.satisfaction.denominator) }) }))),
      section("ov-journey", "route", t("ov.journey"), t("ov.journeyHow"), ...journey(o)),
      section("ov-activity", "chart-column", t("ov.activity"), null,
        chart(o.daily),
        h("div", { class: "ov-columns" },
          listPanel(t("ov.topTitle"), t("ov.topHow"), top, t("ov.topEmpty"), [`#knowledge${qs}`, t("ov.allUnanswered")]),
          listPanel(t("ov.recentTitle"), t("ov.recentHow"), recent, t("ov.recentEmpty"), [`#cases${qs}`, t("ov.allCases")]))),
      section("ov-more", "list", t("ov.more"), null,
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
      digest,
    ].filter(Boolean);
    $("overview-body").replaceChildren(...body);
    I18N.icons();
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
