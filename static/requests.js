/* Request loop for visitors: the confirmation card shown inside the chat after sending,
   "My requests" (only case numbers and tracking codes are kept, in this browser), and
   "Track your request" from any device with the case number and tracking code.
   Uses the DOM helpers from chat.js (h, ic, stateCard, isOffline) at call time. */
window.Requests = (function () {
  const t = (k, v, l) => I18N.t(k, v, l);

  I18N.add({
    ar: {
      "req.nav": "طلباتي",
      "req.navNew": "طلباتي، يوجد رد جديد",
      "cat.unanswered": "سؤال",
      "req.status.new": "تم الاستلام",
      "req.status.in_progress": "قيد المعالجة",
      "req.status.replied": "تم الرد",
      "req.status.closed": "مغلق",
      "req.received": "تم الاستلام",
      "req.processing": "قيد المعالجة",
      "req.replied": "تم الرد",
      "req.closed": "مغلق",
      "req.replyPending": "رد الفريق",
      "confirm.title": "تم استلام طلبك",
      "confirm.caseNo": "رقم الحالة",
      "confirm.type": "النوع",
      "confirm.status": "الحالة",
      "confirm.code": "رمز المتابعة",
      "confirm.copy": "نسخ رقم الحالة ورمز المتابعة",
      "confirm.copied": "تم النسخ",
      "confirm.codeOnce": "يظهر هذا الرمز مرة واحدة فقط. احتفظ به مع رقم الحالة لمتابعة طلبك من أي جهاز.",
      "confirm.byEmail": "سيصلك بريد عند الرد، فيه زر يفتح طلبك مباشرة من أي جهاز. لا تحتاج لحفظ أي شيء.",
      "confirm.saved": "تجد طلبك وردّ الفريق عليه في «طلباتي» على هذا الجهاز.",
      "confirm.notSaved": "تعذّر حفظ الطلب على هذا الجهاز، فاحتفظ بالرقم والرمز الآن.",
      "confirm.next": "الخطوة التالية",
      "confirm.myRequests": "طلباتي",
      "confirm.another": "رفع طلب آخر",
      "req.title": "طلباتي",
      "req.sub": "طلباتك المرسلة من هذا الجهاز وردود الفريق عليها.",
      "req.loading": "جارٍ تحميل طلباتك…",
      "req.emptyTitle": "لا توجد طلبات بعد",
      "req.empty": "تظهر هنا طلباتك المرسلة من هذا الجهاز وردود الفريق عليها. وإن تركت بريدك يصلك مع الرد زر يفتح طلبك من أي جهاز.",
      "req.storageOff": "المتصفح لا يسمح بالحفظ على هذا الجهاز، لذلك لن تظهر طلباتك هنا. استخدم «تابع طلبك» برقم الحالة ورمز المتابعة.",
      "req.new": "رد جديد",
      "req.teamReply": "رد الفريق",
      "req.due": "الرد المتوقع قبل {date}",
      "req.remove": "إزالة من هذا الجهاز",
      "req.notFound": "لم نعثر على هذا الطلب. ربما تغيّر رمز المتابعة أو حُذف الطلب.",
      "req.loadFailed": "تعذّر تحديث حالة هذا الطلب. حاول لاحقًا.",
      "req.offline": "لا يوجد اتصال بالإنترنت. ستظهر آخر حالة عند عودة الاتصال.",
      "track.title": "تابع طلبك",
      "track.sub": "من أي جهاز: أدخل رقم الحالة ورمز المتابعة اللذين ظهرا لك عند الإرسال.",
      "track.ref": "رقم الحالة",
      "track.code": "رمز المتابعة",
      "track.submit": "متابعة الطلب",
      "track.checking": "جارٍ البحث…",
      "track.need": "أدخل رقم الحالة ورمز المتابعة.",
      "track.notFound": "لم نجد طلبًا بهذا الرقم والرمز. تحقق منهما وأعد المحاولة.",
      "track.tooMany": "محاولات كثيرة غير صحيحة. أعد المحاولة بعد {wait}.",
      "track.failed": "تعذّر البحث الآن. حاول مرة أخرى.",
      "track.offline": "لا يوجد اتصال بالإنترنت.",
      "track.added": "أُضيف الطلب إلى «طلباتي».",
      "track.linkExpired": "انتهت صلاحية الرابط في هذه الرسالة. افتح أحدث رسالة وصلتك منا، أو أدخل رمز المتابعة.",
      "track.opened": "فتحنا طلبك {ref}.",
      "confirm.copyFailed": "لم يسمح المتصفح بالنسخ. حدّدنا الرمز لك، انسخه يدويًا.",
      "req.updated": "آخر تحديث: {date}",
      "req.line.waiting": "قيد المراجعة · الرد المتوقع قبل {date}",
      "req.line.followUp": "وصلت متابعتك · الرد المتوقع قبل {date}",
      "req.line.replied": "تم الرد · {date}",
      "req.closedBy.helpful": "أُغلق: أفادك الرد · {date}",
      "req.closedBy.auto": "أُغلق تلقائيًا · {date}",
      "req.closedBy.staff": "أغلقه الفريق · {date}",
      "req.closedBy.legacy": "مغلق · {date}",
      "req.closedBy.self_service": "أُغلق: وجدت إجابتك · {date}",
      "req.late.title": "تأخرنا عليك، ونعتذر",
      "req.late.body": "طلبك ما زال عند الفريق. وأنت تنتظر، هذه إجابات معتمدة قريبة من سؤالك:",
      "req.late.none": "طلبك ما زال عند الفريق، ولم نجد إجابة معتمدة قريبة من سؤالك. إن كان عندك تفاصيل تساعدهم، أضفها لطلبك.",
      "req.late.source": "المصدر:",
      "req.late.yes": "هذا أجاب سؤالي، أغلق الطلب",
      "req.late.closed": "سعدنا أنك وجدت إجابتك! أغلقنا الطلب، وتجده في «طلبات مغلقة» إن احتجته.",
      "req.followUp.reopen": "عندي متابعة",
      "req.followUp.more": "أضف تفاصيل لطلبك",
      "req.yourRequest": "طلبك",
      "req.show": "عرض التفاصيل",
      "req.rate.closing": "شكرًا لك! أغلقنا الطلب، وتجده في «طلبات مغلقة» إن احتجته.",
      "req.next.new": "وصل طلبك إلى الفريق وسيُراجَع قريبًا.",
      "req.next.in_progress": "يعمل الفريق على طلبك الآن.",
      "req.next.replied": "اقرأ رد الفريق أعلاه. إن بقي عندك سؤال عن الطلب نفسه، أضف متابعة.",
      "req.next.closed": "أُغلق هذا الطلب. يمكنك إضافة متابعة عليه، أو إرسال طلب جديد لموضوع آخر.",
      "req.next.followUp": "وصلت متابعتك إلى الفريق، وسيرد عليها في الطلب نفسه.",
      "req.youWrote": "متابعتك",
      "req.rate.ask": "هل أفادك الرد؟",
      "req.rate.helpful": "أفادني",
      "req.rate.not_helpful": "لم يفدني",
      "req.rate.thanks": "شكرًا، وصل تقييمك للفريق.",
      "req.rate.sorry": "نأسف لذلك. أخبر الفريق بما ينقص في متابعة، وسيرد عليك في الطلب نفسه.",
      "req.followUp.add": "إضافة متابعة",
      "req.followUp.label": "متابعتك على هذا الطلب",
      "req.followUp.help": "لا تكتب بيانات شخصية. تُحذف أرقام الجوال والبريد من النص تلقائيًا.",
      "req.followUp.send": "إرسال المتابعة",
      "req.followUp.sending": "جارٍ الإرسال…",
      "req.followUp.cancel": "إلغاء",
      "req.followUp.short": "اكتب متابعتك (حرفان على الأقل).",
      "req.followUp.sent": "أُرسلت متابعتك.",
      "req.followUp.waiting": "الفريق لم يرد على متابعتك السابقة بعد. يمكنك الكتابة مجددًا بعد رده.",
      "req.followUp.tooMany": "وصل هذا الطلب للحد الأقصى من المتابعات. أرسل طلبًا جديدًا إن احتجت.",
      "req.actionFailed": "تعذّر الإرسال. أعد المحاولة.",
      "req.closedGroup": "طلبات مغلقة ({n})",
      "req.removeAsk": "إزالة هذا الطلب من هذا الجهاز؟ لن يُحذف من نظام الجمعية.",
      "req.removeYes": "إزالة",
      "req.removeNo": "إلغاء",
      "req.refreshing": "جارٍ تحديث الحالة…",
    },
    en: {
      "req.nav": "My requests",
      "req.navNew": "My requests, new reply",
      "cat.unanswered": "Question",
      "req.status.new": "Received",
      "req.status.in_progress": "In progress",
      "req.status.replied": "Replied",
      "req.status.closed": "Closed",
      "req.received": "Received",
      "req.processing": "In progress",
      "req.replied": "Replied",
      "req.closed": "Closed",
      "req.replyPending": "Team reply",
      "confirm.title": "We received your request",
      "confirm.caseNo": "Case no.",
      "confirm.type": "Type",
      "confirm.status": "Status",
      "confirm.code": "Tracking code",
      "confirm.copy": "Copy the case number and tracking code",
      "confirm.copied": "Copied",
      "confirm.codeOnce": "This code is shown only once. Keep it with your case number to track your request from any device.",
      "confirm.byEmail": "You'll get an email when the team replies, with a button that opens your request on any device. There's nothing to save.",
      "confirm.saved": "You'll find your request and the team's reply in My requests on this device.",
      "confirm.notSaved": "We couldn't save this request on this device, so please keep the number and code now.",
      "confirm.next": "Next step",
      "confirm.myRequests": "My requests",
      "confirm.another": "Submit another request",
      "req.title": "My requests",
      "req.sub": "Requests sent from this device and the team's replies.",
      "req.loading": "Loading your requests…",
      "req.emptyTitle": "No requests yet",
      "req.empty": "Requests you send from this device and the team's replies appear here. If you left your email, the reply comes with a button that opens your request on any device.",
      "req.storageOff": "This browser doesn't allow saving on this device, so your requests won't be listed here. Use Track your request with the case number and tracking code.",
      "req.new": "New reply",
      "req.teamReply": "Team reply",
      "req.due": "Reply expected by {date}",
      "req.remove": "Remove from this device",
      "req.notFound": "We couldn't find this request. The tracking code may have changed or the request was removed.",
      "req.loadFailed": "Couldn't update this request's status. Please try later.",
      "req.offline": "No internet connection. The latest status will show once you're back online.",
      "track.title": "Track your request",
      "track.sub": "From any device: enter the case number and tracking code shown when you sent it.",
      "track.ref": "Case number",
      "track.code": "Tracking code",
      "track.submit": "Track request",
      "track.checking": "Searching…",
      "track.need": "Enter the case number and tracking code.",
      "track.notFound": "No request matches this number and code. Check them and try again.",
      "track.tooMany": "Too many incorrect attempts. Try again in {wait}.",
      "track.failed": "Couldn't search right now. Please try again.",
      "track.offline": "No internet connection.",
      "track.added": "Added to My requests.",
      "track.linkExpired": "The link in this email has expired. Open the latest email from us, or enter your tracking code.",
      "track.opened": "Opened your request {ref}.",
      "confirm.copyFailed": "Your browser blocked copying. The code is selected; copy it by hand.",
      "req.updated": "Last update: {date}",
      "req.line.waiting": "Under review · reply expected by {date}",
      "req.line.followUp": "Your follow-up arrived · reply expected by {date}",
      "req.line.replied": "Replied · {date}",
      "req.closedBy.helpful": "Closed: the reply helped · {date}",
      "req.closedBy.auto": "Closed automatically · {date}",
      "req.closedBy.staff": "Closed by the team · {date}",
      "req.closedBy.legacy": "Closed · {date}",
      "req.closedBy.self_service": "Closed: you found your answer · {date}",
      "req.late.title": "Sorry for the wait",
      "req.late.body": "Your request is still with the team. While you wait, here are approved answers close to your question:",
      "req.late.none": "Your request is still with the team, and we found no approved answer close to your question. If you have details that would help them, add them to your request.",
      "req.late.source": "Source:",
      "req.late.yes": "This answered my question, close the request",
      "req.late.closed": "Glad you found your answer! We closed the request; you'll find it under “Closed requests” if you need it.",
      "req.followUp.reopen": "I have a follow-up",
      "req.followUp.more": "Add details to your request",
      "req.yourRequest": "Your request",
      "req.show": "Show details",
      "req.rate.closing": "Thank you! We closed the request; you'll find it under “Closed requests” if you need it.",
      "req.next.new": "Your request reached the team and will be reviewed soon.",
      "req.next.in_progress": "The team is working on your request.",
      "req.next.replied": "Read the team's reply above. If you still have a question about this request, add a follow-up.",
      "req.next.closed": "This request is closed. You can add a follow-up to it, or send a new request for something else.",
      "req.next.followUp": "Your follow-up reached the team. They will answer on this same request.",
      "req.youWrote": "Your follow-up",
      "req.rate.ask": "Was this reply helpful?",
      "req.rate.helpful": "Helpful",
      "req.rate.not_helpful": "Not helpful",
      "req.rate.thanks": "Thank you, the team has your rating.",
      "req.rate.sorry": "Sorry about that. Tell the team what's missing in a follow-up, and they'll answer on this request.",
      "req.followUp.add": "Add a follow-up",
      "req.followUp.label": "Your follow-up on this request",
      "req.followUp.help": "Don't include personal details. Phone numbers and emails are removed from the text automatically.",
      "req.followUp.send": "Send follow-up",
      "req.followUp.sending": "Sending…",
      "req.followUp.cancel": "Cancel",
      "req.followUp.short": "Write your follow-up (at least 2 characters).",
      "req.followUp.sent": "Your follow-up was sent.",
      "req.followUp.waiting": "The team hasn't answered your last follow-up yet. You can write again after they reply.",
      "req.followUp.tooMany": "This request has reached the follow-up limit. Send a new request if you need to.",
      "req.actionFailed": "Couldn't send. Please try again.",
      "req.closedGroup": "Closed requests ({n})",
      "req.removeAsk": "Remove this request from this device? It won't be deleted from the association's system.",
      "req.removeYes": "Remove",
      "req.removeNo": "Cancel",
      "req.refreshing": "Updating status…",
    },
  });

  /* ---------- Storage: case number + tracking code (+ which reply was seen) only ---------- */
  const KEY = "supercx.requests";
  let storageOk = true;
  function load() {
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(list) ? list.filter((x) => x && typeof x.ref === "string" && typeof x.code === "string") : [];
    } catch { storageOk = false; return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); storageOk = true; return true; } catch { storageOk = false; return false; }
  }
  function remember(ref, code, seen = null) {
    const list = load().filter((x) => x.ref !== ref);
    list.unshift({ ref, code, seen });
    return save(list.slice(0, 30));
  }
  function forget(ref) { save(load().filter((x) => x.ref !== ref)); delete cache[ref]; updateDot(); }

  /* ---------- Server ---------- */
  let cache = {};  // ref -> tracking response, or { error }
  async function track(reference, code) {
    if (!navigator.onLine) throw new TypeError("offline");
    const res = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, code }) });
    if (res.status === 404) return { error: "notFound" };
    if (res.status === 429) {
      let wait = Number(res.headers.get("Retry-After")) || 900;
      return { error: "tooMany", wait };
    }
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }
  // Rate the reply or write a follow-up: same case number + tracking code as tracking.
  async function post(path, it, extra) {
    if (!navigator.onLine) throw new TypeError("offline");
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference: it.ref, code: it.code, ...extra }) });
    if (res.ok) return { data: await res.json() };
    let code = null;
    try { code = (await res.json()).detail?.code; } catch { /* no body */ }
    return { error: res.status === 429 ? "tooMany" : code || "failed" };
  }

  async function refresh() {
    const list = load();
    const results = await Promise.all(list.map(async (it) => {
      try { return [it.ref, await track(it.ref, it.code)]; } catch (e) { return [it.ref, { error: isOffline(e) ? "offline" : "failed" }]; }
    }));
    cache = Object.fromEntries(results);
    updateDot();
    return list;
  }

  const hasNew = (it) => { const r = cache[it.ref]; return Boolean(r && r.replied_at && r.replied_at !== it.seen); };
  function updateDot() {
    const btn = document.getElementById("requests-btn");
    if (!btn) return;
    const any = load().some(hasNew);
    btn.querySelector(".dot-badge").hidden = !any;
    btn.setAttribute("aria-label", t(any ? "req.navNew" : "req.nav"));
    // Laptop nav link "My requests" carries the same dot.
    const link = document.querySelector('.nav-links [data-nav="requests"]');
    if (link) {
      link.querySelector(".dot-badge").hidden = !any;
      link.setAttribute("aria-label", t(any ? "req.navNew" : "req.nav"));
    }
  }
  function markSeen() {
    save(load().map((it) => { const r = cache[it.ref]; return r && r.replied_at ? { ...it, seen: r.replied_at } : it; }));
    updateDot();
  }

  /* ---------- Shared pieces ---------- */
  const shortDate = (iso, l) => new Intl.DateTimeFormat(l === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB",
    { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" }).format(new Date(iso));
  const statusTag = (s, l) => h("span", { class: `tag req-status req-${s}` }, t(`req.status.${s}`, null, l));

  /* ---------- 05 Confirmation, inside the chat ---------- */
  function confirmCard(data, l, saved, byEmail = false) {
    const copyBtn = h("button", { class: "icon-btn", type: "button", "aria-label": t("confirm.copy", null, l), title: t("confirm.copy", null, l) }, ic("copy"));
    const copyNote = h("span", { class: "copy-note", role: "status", "aria-live": "polite" });
    const codeEl = h("strong", { class: "tracking-code", dir: "ltr" }, data.tracking_code);
    let revert = null;
    copyBtn.addEventListener("click", async () => {
      clearTimeout(revert);
      try {
        await navigator.clipboard.writeText(`${data.reference} · ${data.tracking_code}`);
        copyBtn.replaceChildren(ic("check")); copyBtn.classList.add("is-done");
        copyNote.classList.remove("is-failed"); copyNote.textContent = t("confirm.copied", null, l);
        I18N.icons();
        revert = setTimeout(() => {
          copyBtn.replaceChildren(ic("copy")); copyBtn.classList.remove("is-done"); copyNote.textContent = ""; I18N.icons();
        }, 2500);
      } catch {
        // Clipboard blocked: select the code so it can be copied by hand.
        const range = document.createRange(); range.selectNodeContents(codeEl);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
        copyNote.classList.add("is-failed"); copyNote.textContent = t("confirm.copyFailed", null, l);
      }
    });
    const fact = (label, value, attrs = {}) => h("div", {}, h("dt", { class: "caption" }, label), h("dd", attrs, value));
    const el = h("section", { class: "card card-white confirm confirm-inline", dir: l === "ar" ? "rtl" : "ltr", role: "status" },
      h("div", { class: "confirm-head" },
        h("div", { class: "check-circle" }, ic("check")),
        h("h2", {}, t("confirm.title", null, l))),
      h("dl", { class: "case-facts" },
        fact(t("confirm.caseNo", null, l), data.reference, { class: "case-number", dir: "ltr" }),
        fact(t("confirm.type", null, l), t(`cat.${data.category}`, null, l)),
        fact(t("confirm.status", null, l), statusTag("new", l))),
      // No code to keep: the request is saved in My requests on this device, and with an email
      // the reply email opens it on any device. The code shows only if this device can't save.
      saved
        ? h("div", { class: "tracking tracking-saved" },
          h("p", { class: "by-email" }, ic(byEmail ? "mail" : "inbox", "icon-sm"),
            h("span", {}, t(byEmail ? "confirm.byEmail" : "confirm.saved", null, l))))
        : h("div", { class: "tracking" },
          h("div", { class: "tracking-row" },
            h("div", {}, h("span", { class: "caption" }, t("confirm.code", null, l)), codeEl),
            copyBtn),
          copyNote,
          h("p", { class: "help" }, t("confirm.codeOnce", null, l), " ", t(saved ? "confirm.saved" : "confirm.notSaved", null, l))),
      h("div", { class: "next-step" }, h("span", { class: "caption" }, t("confirm.next", null, l)),
        h("p", {}, data.next_step[l] || data.next_step.ar)),
      h("div", { class: "confirm-actions" },
        h("a", { class: "btn btn-secondary", href: "#requests" }, ic("inbox", "icon-sm"), t("confirm.myRequests", null, l)),
        h("a", { class: "btn btn-text", href: "#contact" }, ic("plus", "icon-sm"), t("confirm.another", null, l))));
    return el;
  }

  /* ---------- My requests (#requests) ---------- */
  function itemCard(it) {
    const l = I18N.lang;
    const r = cache[it.ref];
    // Removing only forgets the request on this device, but it can't be undone here: ask first, inline.
    const remove = h("div", { class: "remove-row" });
    const askRemove = () => {
      const yes = h("button", { class: "btn btn-sm btn-danger-text", type: "button", onclick: () => { forget(it.ref); render(false); } }, t("req.removeYes"));
      const no = h("button", { class: "btn btn-sm btn-text", type: "button", onclick: () => { showRemove(); remove.querySelector("button")?.focus(); } }, t("req.removeNo"));
      remove.replaceChildren(h("p", { class: "help", role: "status" }, t("req.removeAsk")), h("span", { class: "row-actions" }, yes, no));
      no.focus();
    };
    const showRemove = () => {
      remove.replaceChildren(h("button", { class: "btn btn-sm btn-text", type: "button", onclick: askRemove }, ic("trash-2", "icon-sm"), t("req.remove")));
      I18N.icons();
    };
    showRemove();
    if (!r || r.error) {
      const key = r?.error === "notFound" ? "req.notFound" : r?.error === "offline" ? "req.offline" : "req.loadFailed";
      return h("li", { class: "card card-white request-item" },
        h("div", { class: "request-head" }, h("strong", { class: "case-number", dir: "ltr" }, it.ref)),
        h("p", { class: "help" }, t(key)), remove);
    }
    const msgs = r.messages || [];
    const lastMine = msgs.length && msgs[msgs.length - 1].author === "member" &&
      (!r.replied_at || msgs[msgs.length - 1].created_at > r.replied_at);
    const closed = r.status === "closed";
    const state = note(it.ref);
    // Compact by default: only a request with a new reply (or one the visitor is acting on) is open.
    if (state.expanded === undefined) state.expanded = hasNew(it) || load().length === 1 && !closed;
    const li = h("li", { class: `card card-white request-item${hasNew(it) ? " has-new" : ""}${closed ? " is-closed" : ""}` });
    const redraw = () => { li.replaceWith(itemCard(it)); I18N.icons(); };
    const items = threadItems(r);
    const latest = items[items.length - 1];
    const line = closed ? t(`req.closedBy.${r.closed_reason || "legacy"}`, { date: shortDate(r.closed_at || r.updated_at, l) })
      : r.status === "replied" ? t("req.line.replied", { date: shortDate(r.replied_at || r.updated_at, l) })
      : t(lastMine ? "req.line.followUp" : "req.line.waiting", { date: shortDate(r.due_at, l) });
    const bodyId = `req-body-${it.ref}`;
    const summary = h("button", { class: "request-summary", type: "button", "aria-expanded": String(state.expanded), "aria-controls": bodyId,
      onclick: () => { state.expanded = !state.expanded; redraw(); } },
      h("span", { class: "request-head" },
        h("span", { class: "request-title" }, h("strong", { class: "case-number", dir: "ltr" }, r.reference),
          h("span", { class: "caption" }, t(`cat.${r.category}`))),
        h("span", { class: "tag-row" }, hasNew(it) ? h("span", { class: "tag tag-new" }, t("req.new")) : statusTag(r.status, l),
          ic(state.expanded ? "chevron-up" : "chevron-down", "icon-sm chevron"))),
      h("span", { class: "request-line caption" }, line),
      !state.expanded && latest ? h("span", { class: "request-preview", dir: "auto" }, latest.text) : null);
    const body = h("div", { class: "request-body", id: bodyId, hidden: !state.expanded },
      ...[...thread(r, l),
        r.reply && !lastMine && !closed ? rating(it, r, redraw) : null,
        late(it, r, redraw),
        state.rateMsg && closed ? h("p", { class: "help", role: "status" }, t(state.rateMsg)) : null,
        r.can_follow_up ? followUp(it, redraw, closed ? "reopen" : r.reply ? "add" : "more") : null,
        remove].filter(Boolean));
    li.append(summary, body);
    return li;
  }

  function threadItems(r) {
    const items = (r.messages || []).map((m) => ({ ...m }));
    // What the visitor sent first (phone numbers and emails already removed by the server).
    if (r.question) items.push({ author: "member", first: true, text: r.question, created_at: r.created_at });
    if (r.reply) items.push({ author: "team", text: r.reply, created_at: r.replied_at || r.updated_at });
    return items.sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0));
  }

  /* The team's replies and the visitor's follow-ups, oldest first. The current reply is r.reply;
     earlier replies and follow-ups come in r.messages. */
  function thread(r, l) {
    return threadItems(r).map((m) => h("div", { class: m.author === "team" ? "team-reply" : "member-note" },
      h("span", { class: "caption" }, t(m.author === "team" ? "req.teamReply" : m.first ? "req.yourRequest" : "req.youWrote"),
        m.created_at ? ` · ${shortDate(m.created_at, l)}` : ""),
      h("p", { dir: "auto" }, m.text)));
  }

  // UI state that survives a redraw of one card (not stored).
  const ui = {};
  const note = (ref) => (ui[ref] ||= {});

  /* The reply is late: an apology, and approved answers close to the question (loaded once per
     card). If one answers it, the visitor closes the request themselves. */
  function late(it, r, redraw) {
    const waiting = r.status === "new" || r.status === "in_progress";
    if (!waiting || !r.due_at || new Date(r.due_at) > new Date()) return null;
    const state = note(it.ref);
    if (state.suggestions === undefined) {
      state.suggestions = null;  // loading
      post("/api/track/suggestions", it).then((res) => { state.suggestions = res.data?.items || []; redraw(); })
        .catch(() => { state.suggestions = []; redraw(); });
      return null;
    }
    if (state.suggestions === null) return null;
    const close = async (btn) => {
      if (state.busy) return;
      state.busy = true; btn.disabled = true;
      let result;
      try { result = await post("/api/track/resolve", it); } catch (e) { result = { error: isOffline(e) ? "offline" : "failed" }; }
      state.busy = false;
      if (result.data) {
        cache[it.ref] = result.data;
        state.rateMsg = "req.late.closed";
        setTimeout(() => { state.rateMsg = null; state.expanded = false; render(false); }, 3500);
      } else { state.lateMsg = result.error === "offline" ? "req.offline" : "req.actionFailed"; btn.disabled = false; }
      redraw();
    };
    const found = state.suggestions;
    return h("section", { class: "late-help" },
      h("p", { class: "late-title" }, ic("clock-alert", "icon-sm"), h("strong", {}, t("req.late.title"))),
      h("p", { class: "help" }, t(found.length ? "req.late.body" : "req.late.none")),
      found.length ? h("ul", { class: "late-list" }, ...found.map((s) => h("li", {},
        h("details", {},
          h("summary", { dir: "auto" }, s.question),
          h("p", { dir: "auto" }, s.answer),
          h("p", { class: "caption" }, t("req.late.source"), " ",
            s.source_url ? h("a", { href: s.source_url, target: "_blank", rel: "noopener" }, s.source_title) : s.source_title),
          h("button", { class: "btn btn-sm btn-secondary", type: "button", onclick: (e) => close(e.currentTarget) },
            ic("check", "icon-sm"), t("req.late.yes")))))) : null,
      state.lateMsg ? h("p", { class: "help", role: "status" }, t(state.lateMsg)) : null);
  }

  function rating(it, r, redraw) {
    const state = note(it.ref);
    const button = (value, glyph) => h("button", {
      class: "btn btn-sm btn-secondary rate-btn", type: "button", "aria-pressed": String(r.rating === value),
      onclick: async () => {
        if (state.busy) return;
        state.busy = true; state.rateMsg = null;
        let result;
        try { result = await post("/api/track/rate", it, { rating: value }); }
        catch (e) { result = { error: isOffline(e) ? "offline" : "failed" }; }
        state.busy = false;
        if (result.data) {
          cache[it.ref] = result.data;
          state.rateMsg = result.data.status === "closed" ? "req.rate.closing" : value === "helpful" ? "req.rate.thanks" : "req.rate.sorry";
          if (result.data.status === "closed") {
            setTimeout(() => { state.rateMsg = null; state.expanded = false; render(false); }, 3500);
          }
          if (value === "not_helpful" && result.data.can_follow_up) state.open = true;
        } else state.rateMsg = result.error === "offline" ? "req.offline" : "req.actionFailed";
        redraw();
      } }, ic(glyph, "icon-sm"), t(`req.rate.${value}`));
    return h("div", { class: "rate-row" },
      h("span", { class: "caption", id: `rate-${it.ref}` }, t("req.rate.ask")),
      h("div", { class: "row-actions", role: "group", "aria-labelledby": `rate-${it.ref}` },
        button("helpful", "thumbs-up"), button("not_helpful", "thumbs-down")),
      state.rateMsg ? h("p", { class: "help", role: "status" }, t(state.rateMsg)) : null);
  }

  function followUp(it, redraw, mode = "add") {
    const state = note(it.ref);
    if (!state.open) {
      return h("div", {},
        state.sent ? h("p", { class: "help", role: "status" }, t("req.followUp.sent")) : null,
        h("button", { class: "btn btn-sm btn-text", type: "button",
          onclick: () => { state.open = true; state.sent = false; redraw(); } },
          ic("message-square-plus", "icon-sm"), t(`req.followUp.${mode}`)));
    }
    const id = `fu-${it.ref}`;
    const box = h("textarea", { class: "input", id, rows: "3", maxlength: "2000", dir: "auto",
      "aria-describedby": `${id}-help` });
    box.value = state.draft || "";
    box.addEventListener("input", () => { state.draft = box.value; });
    const error = h("p", { class: "form-error", role: "alert", hidden: !state.error }, state.error ? t(state.error) : "");
    const send = h("button", { class: "btn btn-sm btn-primary", type: "submit" }, t("req.followUp.send"));
    const form = h("form", { class: "follow-up", novalidate: true },
      h("label", { class: "label", for: id }, t("req.followUp.label")),
      box,
      h("p", { class: "help", id: `${id}-help` }, t("req.followUp.help")),
      error,
      h("div", { class: "row-actions" }, send,
        h("button", { class: "btn btn-sm btn-text", type: "button",
          onclick: () => { state.open = false; state.error = null; redraw(); } }, t("req.followUp.cancel"))));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = box.value.trim();
      if (text.length < 2) { state.error = "req.followUp.short"; error.textContent = t(state.error); error.hidden = false; box.focus(); return; }
      send.disabled = true; send.textContent = t("req.followUp.sending");
      let result;
      try { result = await post("/api/track/follow-up", it, { text }); }
      catch (err) { result = { error: isOffline(err) ? "offline" : "failed" }; }
      if (result.data) {
        cache[it.ref] = result.data;
        Object.assign(state, { open: false, draft: "", error: null, sent: true, rateMsg: null });
        redraw();
        return;
      }
      state.error = { waiting_for_reply: "req.followUp.waiting", too_many_follow_ups: "req.followUp.tooMany",
        offline: "req.offline" }[result.error] || "req.actionFailed";
      send.disabled = false; send.textContent = t("req.followUp.send");
      error.textContent = t(state.error); error.hidden = false;
    });
    if (state.open && !state.error) setTimeout(() => box.focus(), 0);
    return form;
  }

  /* Most useful first: a new reply, then requests still open, then answered ones; closed ones
     are folded away so they don't crowd the list. Within a group, the newest first (stored order). */
  const rank = (it) => { const r = cache[it.ref]; if (!r || r.error) return 2; if (hasNew(it)) return 0;
    return { new: 1, in_progress: 1, replied: 2, closed: 3 }[r.status] ?? 2; };

  let rendering = 0;
  async function render(fetchFirst = true) {
    const body = document.getElementById("requests-body");
    const run = ++rendering;
    const cached = load().length > 0 && load().every((it) => cache[it.ref]);
    if (fetchFirst) {
      // Show what we already know at once; only an empty cache gets a loading card.
      if (cached) draw(body, true);
      else body.replaceChildren(stateCard("info", t("req.loading"), null));
      await refresh();
      if (run !== rendering) return;
    }
    draw(body, false);
    markSeen();  // the "new reply" tags stay until the next visit
  }

  function draw(body, refreshing) {
    const list = load().map((it, i) => ({ it, i })).sort((a, b) => rank(a.it) - rank(b.it) || a.i - b.i).map((x) => x.it);
    const open = list.filter((it) => rank(it) < 3), closed = list.filter((it) => rank(it) === 3);
    document.getElementById("track-form").hidden = storageOk;  // only needed when nothing is kept here
    const note = !storageOk ? h("p", { class: "help" }, t("req.storageOff"))
      : list.length === 0 ? emptyState("inbox", t("req.emptyTitle"), t("req.empty")) : null;
    body.replaceChildren(...[
      note,
      refreshing ? h("p", { class: "caption req-refreshing", role: "status" }, t("req.refreshing")) : null,
      open.length ? h("ul", { class: "request-list" }, ...open.map(itemCard)) : null,
      closed.length ? h("details", { class: "closed-group" },
        h("summary", {}, t("req.closedGroup", { n: I18N.formatNumber(closed.length) })),
        h("ul", { class: "request-list" }, ...closed.map(itemCard))) : null,
    ].filter(Boolean));
    I18N.icons();
  }

  /* ---------- Track your request ---------- */
  function wireTrackForm() {
    const form = document.getElementById("track-form");
    const refInput = document.getElementById("track-ref");
    const codeInput = document.getElementById("track-code");
    const error = document.getElementById("track-error");
    const button = document.getElementById("track-submit");
    const say = (text) => { error.textContent = text || ""; error.hidden = !text; };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      say("");
      const reference = refInput.value.trim(), code = codeInput.value.trim();
      if (!reference || !code) { say(t("track.need")); (reference ? codeInput : refInput).focus(); return; }
      button.disabled = true; button.textContent = t("track.checking");
      try {
        const r = await track(reference, code);
        if (r.error === "notFound") { say(t("track.notFound")); codeInput.focus(); return; }
        if (r.error === "tooMany") { say(t("track.tooMany", { wait: I18N.count(Math.max(1, Math.ceil(r.wait / 60)), "minute") })); return; }
        const clean = code.toUpperCase().replace(/[\s-]/g, "");
        remember(r.reference, clean.length === 8 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean);
        cache[r.reference] = r;
        form.reset();
        await render(false);
        say("");
        document.getElementById("track-status").textContent = t("track.added");
      } catch (err) {
        say(t(isOffline(err) ? "track.offline" : "track.failed"));
      } finally {
        button.disabled = false; button.textContent = t("track.submit");
      }
    });
  }

  /* The button in a reply email is /?track=CX-XXXXXX#requests?key=…: the key opens the request
     directly (no tracking code) and is kept in "My requests" on this device. Older emails have no
     key: the case number is filled in and only the tracking code is asked for. */
  async function openFromLink() {
    let ref = null, key = null;
    try {
      ref = new URLSearchParams(location.search).get("track");
      key = new URLSearchParams(location.hash.split("?")[1] || "").get("key");
    } catch { /* old browser */ }
    if (!ref || !/^CX-[A-Z0-9]{4,12}$/i.test(ref)) return;
    ref = ref.toUpperCase();
    window.history.replaceState(null, "", `${location.pathname}#requests`);  // chat.js has its own `history`; the key leaves the address bar
    const askCode = (message) => {
      const refInput = document.getElementById("track-ref");
      const codeInput = document.getElementById("track-code");
      const error = document.getElementById("track-error");
      refInput.value = ref;
      if (message) { error.textContent = message; error.hidden = false; }
      setTimeout(() => { codeInput.scrollIntoView({ block: "center" }); codeInput.focus({ preventScroll: true }); }, 200);
    };
    if (!key || !/^[A-Z0-9]{16}$/i.test(key)) { askCode(null); return; }
    // Already here with its tracking code: that never expires, so keep it.
    if (load().some((x) => x.ref === ref && /^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(x.code))) return;
    try {
      const r = await track(ref, key);
      if (r.error) { askCode(t(r.error === "tooMany" ? "track.failed" : "track.linkExpired")); return; }
      remember(r.reference, key.toUpperCase());
      cache[r.reference] = r;
      document.getElementById("track-status").textContent = t("track.opened", { ref: r.reference });
      if (!document.getElementById("view-requests").hidden) await render(false);
    } catch (err) {
      askCode(t(isOffline(err) ? "track.offline" : "track.failed"));
    }
  }

  function init() {
    wireTrackForm();
    openFromLink();
    load();
    if (!storageOk) return;
    refresh().catch(() => {});
    setInterval(() => { if (document.visibilityState === "visible") refresh().catch(() => {}); }, 60000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") refresh().catch(() => {}); });
    document.addEventListener("langchange", updateDot);
  }

  return { remember, confirmCard, render, init, updateDot };
})();
