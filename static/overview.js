/* Staff overview: KPI cards, 14-day chart, top unanswered, latest requests, impact metrics.
   Every number comes from GET /api/overview; each card says how it is counted.
   Uses helpers from support.js (api, h, ic, relative, openPromote, openCase) at call time. */
window.Overview = (function () {
  const t = (k, v) => I18N.t(k, v);

  I18N.add({
    ar: {
      "ov.title": "نظرة عامة",
      "ov.sub": "ملخص أداء المساعد وطلبات الدعم في الفترة المختارة. كل رقم محسوب من قاعدة البيانات.",
      "ov.today": "أسئلة اليوم",
      "ov.todayHow": "رسائل المحادثة منذ بداية اليوم بتوقيت الرياض. في الفترة المختارة: {n}.",
      "ov.answered": "أجاب عنها المساعد",
      "ov.answeredHow": "{a} من {b} رسالة كانت إجابة أو توصية.",
      "ov.escalated": "حُوّلت للدعم",
      "ov.escalatedHow": "{a} من {b} رسالة لم يجد لها المساعد إجابة معتمدة، أو كانت طلبًا.",
      "ov.open": "طلبات مفتوحة",
      "ov.openHow": "الطلبات الجديدة وقيد المعالجة الآن، بغض النظر عن الفترة.",
      "ov.overdue": "طلبات متأخرة",
      "ov.overdueHow": "طلبات جديدة مضى عليها أكثر من يومي عمل بلا رد.",
      "ov.overdueAction": "عرض الطلبات الجديدة",
      "ov.chartTitle": "الأسئلة خلال آخر 14 يومًا",
      "ov.chartHow": "عدد رسائل المحادثة يوميًا، ومنها ما أجاب عنه المساعد. تنتهي الأيام بآخر يوم في الفترة.",
      "ov.total": "إجمالي الأسئلة",
      "ov.resolvedSeries": "أجاب عنها المساعد",
      "ov.escalatedSeries": "المحوّلة للدعم",
      "ov.showTable": "عرض كجدول",
      "ov.showChart": "عرض كرسم",
      "ov.colDay": "اليوم",
      "ov.tip": "{date}: {total} · أجاب عنها {res} · المحوّلة {esc}",
      "ov.chartEmpty": "لا توجد محادثات في هذه الأيام. اختر فترة أخرى من أعلى الصفحة.",
      "ov.topTitle": "أكثر الأسئلة غير المجابة تكرارًا",
      "ov.topHow": "أسئلة لم يجد لها المساعد إجابة، ظهرت في الفترة، مرتبة بعدد مرات التكرار.",
      "ov.topEmpty": "لا توجد أسئلة غير مجابة في هذه الفترة. حين يعجز المساعد عن الإجابة يظهر السؤال هنا لتحويله إلى سؤال شائع.",
      "ov.times": "تكرر {n}",
      "ov.promote": "حوّل إلى سؤال شائع",
      "ov.recentTitle": "أحدث الطلبات",
      "ov.recentHow": "آخر خمسة طلبات وصلت في الفترة.",
      "ov.recentEmpty": "لا توجد طلبات في هذه الفترة. ستظهر هنا الطلبات التي يرسلها المستخدمون من المساعد أو صفحة التواصل.",
      "ov.details": "التفاصيل",
      "ov.allCases": "كل الطلبات",
      "ov.allUnanswered": "كل الأسئلة",
      "ov.impactTitle": "مؤشرات الأثر",
      "ov.impactSub": "مؤشرات نموذج الورشة ورضا أصحاب الطلبات، للفترة المختارة.",
      "ov.satisfaction": "رضا أصحاب الطلبات عن الرد",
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
      "ov.verified": "نسبة الإجابة الموثّقة",
      "ov.verifiedHow": "رسائل أُجيب عنها مع مصدر معتمد ÷ كل الرسائل ({a} من {b}).",
      "ov.handoff": "نسبة التحويل الناجح للدعم",
      "ov.handoffHow": "تحويلات أرسلها المستخدم طلبًا إلى الفريق ÷ كل التحويلات ({a} من {b}).",
      "ov.register": "الانتقال للتسجيل بعد التوصية",
      "ov.registerHow": "توصيات ضغط بعدها المستخدم «انتقل لصفحة التسجيل» ÷ كل التوصيات ({a} من {b}).",
      "ov.noData": "لا بيانات",
      "ov.groupAssistant": "المساعد",
      "ov.groupTeam": "الفريق",
      "ov.navLabel": "أقسام الصفحة",
      "ov.groupActivity": "النشاط",
      "ov.navDigest": "التنبيه اليومي",
      "ov.needsReply": "بحاجة لرد",
      "ov.needsReplyHow": "طلبات جديدة أو قيد المعالجة أو عادت بمتابعة، الآن.",
      "ov.awaiting": "بانتظار صاحب الطلب",
      "ov.awaitingHow": "رددنا عليها ولم تُغلق بعد. تُغلق عند «أفادني» أو بعد {days} أيام بلا رد منه.",
      "ov.closed": "أُغلقت في الفترة",
      "ov.closedHow": "أفادني: {helpful} · تلقائيًا: {auto} · الفريق: {staff}",
      "ov.closedLegacy": " · سابقة: {n}",
      "ov.firstReply": "متوسط وقت أول رد",
      "ov.firstReplyHow": "من وصول الطلب إلى أول رد من الفريق، للطلبات التي رُدّ عليها في الفترة.",
      "ov.hours": "{n} ساعة",
      "ov.days": "{n} يوم",
      "ov.fcr": "حُلّت من أول رد",
      "ov.fcrHow": "أغلقها صاحبها بـ«أفادني» دون أي متابعة ÷ كل الطلبات المغلقة ({a} من {b}).",
      "ov.onTime": "الرد في الموعد",
      "ov.onTimeHow": "طلبات جاءها أول رد خلال يومي عمل ÷ كل الطلبات التي رُدّ عليها ({a} من {b}).",
      "ov.reopened": "إعادة الفتح",
      "ov.reopenedHow": "طلبات مغلقة أعادها صاحبها بمتابعة ÷ كل الإغلاقات ({a} من {b}). الأقل أفضل.",
      "ov.ratedShare": "قيّم {a} من {b} طلبًا رُدّ عليه في الفترة ({p}).",
      "ov.periodQuestions": "أسئلة الفترة",
      "ov.periodQuestionsHow": "رسائل المحادثة في الفترة المختارة. اليوم: {n}.",
      "ov.compare": "المقارنة مع الفترة السابقة: {range}",
      "ov.d.points": "{sign}{n} نقطة",
      "ov.d.pct": "{sign}{n}٪",
      "ov.d.same": "بلا تغيير",
      "ov.d.none": "لا بيانات للمقارنة",
      "ov.d.vs": "عن الفترة السابقة ({v})",
    },
    en: {
      "ov.title": "Overview",
      "ov.sub": "How the assistant and support requests performed in the selected period. Every number is counted from the database.",
      "ov.today": "Questions today",
      "ov.todayHow": "Chat messages since the start of today, Riyadh time. In the selected period: {n}.",
      "ov.answered": "Answered by the assistant",
      "ov.answeredHow": "{a} of {b} messages got an answer or a recommendation.",
      "ov.escalated": "Passed to support",
      "ov.escalatedHow": "{a} of {b} messages had no approved answer, or were a request.",
      "ov.open": "Open requests",
      "ov.openHow": "New and in-progress requests right now, regardless of the period.",
      "ov.overdue": "Overdue requests",
      "ov.overdueHow": "New requests with no reply after more than two business days.",
      "ov.overdueAction": "View new requests",
      "ov.chartTitle": "Questions over the last 14 days",
      "ov.chartHow": "Chat messages per day, and how many the assistant answered. The days end on the last day of the period.",
      "ov.total": "All questions",
      "ov.resolvedSeries": "Answered by the assistant",
      "ov.escalatedSeries": "Passed to support",
      "ov.showTable": "Show as table",
      "ov.showChart": "Show as chart",
      "ov.colDay": "Day",
      "ov.tip": "{date}: {total} · answered {res} · passed on {esc}",
      "ov.chartEmpty": "No conversations on these days. Choose another period at the top of the page.",
      "ov.topTitle": "Most frequent unanswered questions",
      "ov.topHow": "Questions the assistant couldn't answer, seen in the period, by times asked.",
      "ov.topEmpty": "No unanswered questions in this period. When the assistant can't answer, the question appears here so you can turn it into an FAQ.",
      "ov.times": "Asked {n}",
      "ov.promote": "Convert to FAQ",
      "ov.recentTitle": "Latest requests",
      "ov.recentHow": "The five most recent requests received in the period.",
      "ov.recentEmpty": "No requests in this period. Requests users send from the assistant or the contact page appear here.",
      "ov.details": "Details",
      "ov.allCases": "All requests",
      "ov.allUnanswered": "All questions",
      "ov.impactTitle": "Impact metrics",
      "ov.impactSub": "The workshop metrics and requesters' satisfaction, for the selected period.",
      "ov.satisfaction": "Requester satisfaction with replies",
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
      "ov.verified": "Verified answer rate",
      "ov.verifiedHow": "Messages answered with an approved source ÷ all messages ({a} of {b}).",
      "ov.handoff": "Successful handoff rate",
      "ov.handoffHow": "Escalations the user sent on to the team ÷ all escalations ({a} of {b}).",
      "ov.register": "Registration after a recommendation",
      "ov.registerHow": "Recommendations followed by a “Go to the registration page” click ÷ all recommendations ({a} of {b}).",
      "ov.noData": "No data",
      "ov.groupAssistant": "Assistant",
      "ov.groupTeam": "Team",
      "ov.navLabel": "Page sections",
      "ov.groupActivity": "Activity",
      "ov.navDigest": "Daily alert",
      "ov.needsReply": "Need a reply",
      "ov.needsReplyHow": "New, in progress, or back with a follow-up, right now.",
      "ov.awaiting": "Waiting for the requester",
      "ov.awaitingHow": "Replied, not closed yet. They close on “Helpful” or after {days} days with no answer.",
      "ov.closed": "Closed in the period",
      "ov.closedHow": "Helpful: {helpful} · Automatically: {auto} · Team: {staff}",
      "ov.closedLegacy": " · Earlier: {n}",
      "ov.firstReply": "Average time to first reply",
      "ov.firstReplyHow": "From the request arriving to the team's first reply, for requests first answered in the period.",
      "ov.hours": "{n} h",
      "ov.days": "{n} days",
      "ov.fcr": "Solved by the first reply",
      "ov.fcrHow": "Closed by the requester with “Helpful” and no follow-up ÷ all closed requests ({a} of {b}).",
      "ov.onTime": "Replied on time",
      "ov.onTimeHow": "Requests whose first reply came within two business days ÷ all replied requests ({a} of {b}).",
      "ov.reopened": "Reopened",
      "ov.reopenedHow": "Closed requests the requester brought back with a follow-up ÷ all closings ({a} of {b}). Lower is better.",
      "ov.ratedShare": "{a} of {b} requests answered in the period were rated ({p}).",
      "ov.periodQuestions": "Questions in the period",
      "ov.periodQuestionsHow": "Chat messages in the selected period. Today: {n}.",
      "ov.compare": "Compared with the previous period: {range}",
      "ov.d.points": "{sign}{n} pts",
      "ov.d.pct": "{sign}{n}%",
      "ov.d.same": "No change",
      "ov.d.none": "Nothing to compare with",
      "ov.d.vs": "vs the previous period ({v})",
    },
  });

  const num = (n) => I18N.formatNumber(n);
  const pct = (m) => (m.value == null ? "—" : new Intl.NumberFormat(I18N.lang === "ar" ? "ar-u-nu-latn" : "en-US",
    { style: "percent", maximumFractionDigits: 1 }).format(m.value / 100));
  const dayLabel = (iso, opts) => new Intl.DateTimeFormat(I18N.lang === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB",
    { timeZone: "UTC", ...opts }).format(new Date(`${iso}T00:00:00Z`));

  /* The change from the previous period. Rates change by percentage points, counts by percent.
     `better` says which direction is good ("up", "down", or "none" for a plain count) so the colour
     means the same everywhere. */
  function delta(now, before, { rate = true, better = "up" } = {}) {
    const a = rate ? now.value : now, b = rate ? before.value : before;
    if (a == null || b == null || (!rate && b === 0)) {
      return h("span", { class: "delta delta-none" }, t("ov.d.none"));
    }
    const diff = rate ? Math.round((a - b) * 10) / 10 : Math.round((100 * (a - b)) / b);
    const was = rate ? pct(before) : num(before);
    if (diff === 0) return h("span", { class: "delta delta-same" }, `${t("ov.d.same")} · ${t("ov.d.vs", { v: was })}`);
    const up = diff > 0;
    const tone = better === "none" ? "delta-neutral" : up === (better === "up") ? "delta-good" : "delta-bad";
    const n = new Intl.NumberFormat(I18N.lang === "ar" ? "ar-u-nu-latn" : "en-US", { maximumFractionDigits: 1 }).format(Math.abs(diff));
    const text = t(rate ? "ov.d.points" : "ov.d.pct", { sign: up ? "+" : "−", n });
    return h("span", { class: `delta ${tone}` },
      ic(up ? "trending-up" : "trending-down", "icon-sm"),
      h("bdi", { dir: "ltr" }, text), ` ${t("ov.d.vs", { v: was })}`);
  }

  function kpi(label, value, how, extra = {}) {
    return h("div", { class: `kpi${extra.tone ? ` kpi-${extra.tone}` : ""}` },
      h("span", { class: "kpi-label" }, label),
      h("strong", { class: "kpi-value" }, value),
      extra.delta || null,
      h("span", { class: "kpi-how" }, how),
      extra.action || null);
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

  function listPanel(title, how, items, emptyText, link) {
    return h("section", { class: "panel" },
      h("div", { class: "panel-head" },
        h("div", {}, h("h3", {}, title), h("p", { class: "panel-how" }, how)),
        h("a", { class: "btn btn-sm btn-text", href: link[0] }, link[1])),
      items.length ? h("ol", { class: "ov-list" }, ...items) : h("p", { class: "empty-hint" }, emptyText));
  }

  function impact(label, metric, howKey, before, { better = "up", extra = null } = {}) {
    const width = metric.value == null ? 0 : Math.min(100, metric.value);
    return h("div", { class: "impact" },
      h("div", { class: "impact-head" }, h("span", {}, label),
        h("strong", {}, metric.value == null ? t("ov.noData") : pct(metric))),
      h("div", { class: "progress", role: "progressbar", "aria-label": label, "aria-valuemin": "0", "aria-valuemax": "100",
        "aria-valuenow": String(Math.round(width)) }, h("span", { style: `width:${width}%` })),
      before ? delta(metric, before, { better }) : null,
      extra,
      h("span", { class: "kpi-how" }, t(howKey, { a: num(metric.numerator), b: num(metric.denominator) })));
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
  function render(o, query, d) {
    const qs = query ? `?${query}` : "";
    const overdueAction = o.overdue_cases ? h("a", { class: "kpi-link", href: `#cases${qs ? `${qs}&` : "?"}status=new` }, t("ov.overdueAction")) : null;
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

    const p = o.previous;
    const range = (a, b) => (a === b ? dayLabel(a, { day: "numeric", month: "long", year: "numeric" })
      : t("period.range", { from: dayLabel(a, { day: "numeric", month: "long" }), to: dayLabel(b, { day: "numeric", month: "long", year: "numeric" }) }));
    // Sections with headings, and a row of links at the top so every section is easy to find.
    const sections = [];
    const section = (id, icon, title, sub, ...content) => {
      sections.push([id, title]);
      return h("section", { class: "ov-section", id, "aria-labelledby": `${id}-h` },
        h("div", { class: "ov-section-head" },
          h("h3", { class: "kpi-group", id: `${id}-h` }, ic(icon, "icon-sm"), title),
          sub ? h("p", { class: "panel-how" }, sub) : null),
        ...content);
    };
    const digest = digestPanel(d);
    const body = [
      section("ov-assistant", "bot", t("ov.groupAssistant"), null,
        h("div", { class: "kpis kpis-3" },
          kpi(t("ov.periodQuestions"), num(o.questions), t("ov.periodQuestionsHow", { n: num(o.questions_today) }),
            { delta: p ? delta(o.questions, p.questions, { rate: false, better: "none" }) : null }),
          kpi(t("ov.answered"), pct(o.answered), t("ov.answeredHow", { a: num(o.answered.numerator), b: num(o.answered.denominator) }),
            { delta: p ? delta(o.answered, p.answered) : null }),
          kpi(t("ov.escalated"), pct(o.escalated), t("ov.escalatedHow", { a: num(o.escalated.numerator), b: num(o.escalated.denominator) }),
            { delta: p ? delta(o.escalated, p.escalated, { better: "down" }) : null }))),
      section("ov-team", "users", t("ov.groupTeam"), null,
        h("div", { class: "kpis" },
          kpi(t("ov.needsReply"), num(o.open_cases), t("ov.needsReplyHow"), { action: o.open_cases ? h("a", { class: "kpi-link", href: "#cases?tab=needs" }, t("dash.tab.needs")) : null }),
          kpi(t("ov.overdue"), num(o.overdue_cases), t("ov.overdueHow"), { tone: o.overdue_cases ? "danger" : null, action: overdueAction }),
          kpi(t("ov.awaiting"), num(o.awaiting_requester), t("ov.awaitingHow", { days: num(o.auto_close_days || 7) })),
          kpi(t("ov.closed"), num(o.closed), closedHow(o),
            { delta: p ? delta(o.closed, p.closed, { rate: false, better: "none" }) : null }),
          kpi(t("ov.firstReply"), duration(o.first_reply_hours), t("ov.firstReplyHow"),
            { delta: p ? delta(o.first_reply_hours, p.first_reply_hours, { rate: false, better: "down" }) : null }))),
      section("ov-impact", "target", t("ov.impactTitle"), t("ov.impactSub"),
        h("div", { class: "panel" }, h("div", { class: "impacts" },
          impact(t("ov.verified"), o.verified_answers, "ov.verifiedHow", p && p.verified_answers),
          impact(t("ov.handoff"), o.handoff_success, "ov.handoffHow", p && p.handoff_success),
          impact(t("ov.register"), o.register_after_recommend, "ov.registerHow", p && p.register_after_recommend),
          impact(t("ov.satisfaction"), o.satisfaction, "ov.satisfactionHow", p && p.satisfaction,
            { extra: o.rated_share.denominator ? h("span", { class: "kpi-how" }, t("ov.ratedShare",
              { a: num(o.rated_share.numerator), b: num(o.rated_share.denominator), p: pct(o.rated_share) })) : null }),
          impact(t("ov.fcr"), o.first_contact_resolution, "ov.fcrHow", p && p.first_contact_resolution),
          impact(t("ov.onTime"), o.on_time, "ov.onTimeHow", p && p.on_time),
          impact(t("ov.reopened"), o.reopened, "ov.reopenedHow", p && p.reopened, { better: "down" })))),
      section("ov-activity", "chart-column", t("ov.groupActivity"), null,
        chart(o.daily),
        h("div", { class: "ov-columns" },
          listPanel(t("ov.topTitle"), t("ov.topHow"), top, t("ov.topEmpty"), [`#unanswered${qs}`, t("ov.allUnanswered")]),
          listPanel(t("ov.recentTitle"), t("ov.recentHow"), recent, t("ov.recentEmpty"), [`#cases${qs}`, t("ov.allCases")]))),
      digest ? section("ov-digest", "mail", t("ov.navDigest"), null, digest) : null,
    ].filter(Boolean);
    const nav = h("nav", { class: "ov-nav", "aria-label": t("ov.navLabel") },
      ...sections.map(([id, title]) => h("button", { class: "chip", type: "button",
        onclick: () => document.getElementById(id).scrollIntoView({ behavior: "smooth", block: "start" }) }, title)));
    $("overview-body").replaceChildren(
      p ? h("p", { class: "compare-note caption" }, ic("git-compare", "icon-sm"), t("ov.compare", { range: range(p.date_from, p.date_to) })) : "",
      nav, ...body);
    I18N.icons();
  }

  async function load(query) {
    lastQuery = query;
    const [o, faq, d] = await Promise.all([api(`/api/overview${query ? `?${query}` : ""}`), fetch("/api/faq").then((r) => r.json()),
      api("/api/staff/digest").catch((err) => { if (err.message === "auth") throw err; return null; })]);
    categories = faq;  // used by the "Convert to FAQ" dialog
    render(o, query, d);
    return o;
  }

  return { load };
})();
