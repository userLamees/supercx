/* Adds the assistant to any page of the association's website as a floating chat button.

   <script src="https://<service>/static/embed.js" defer></script>

   Options on the same tag:
     data-lang="en"        open in English (default: Arabic)
     data-position="left"  put the button on the left (default: right)

   The assistant runs in an iframe from its own address, so the host page shares no data
   with it and needs nothing else. */
(function () {
  "use strict";
  var script = document.currentScript;
  if (!script || window.__supercxEmbed) return;
  window.__supercxEmbed = true;

  var base = new URL(script.src, location.href).origin;
  var lang = script.getAttribute("data-lang") === "en" ? "en" : "ar";
  var side = script.getAttribute("data-position") === "left" ? "left" : "right";
  var label = lang === "en"
    ? { open: "Chat with the association's assistant", close: "Close the chat" }
    : { open: "تحدّث مع مساعد الجمعية", close: "إغلاق المحادثة" };
  var ID = "supercx-embed";
  var COLOR = "#3D3D96"; /* CXA indigo, tokens.css --c-blue */

  var style = document.createElement("style");
  style.textContent =
    "#" + ID + "-btn{position:fixed;bottom:20px;" + side + ":20px;z-index:2147483000;width:60px;height:60px;" +
    "border:0;border-radius:50%;background:" + COLOR + ";color:#fff;cursor:pointer;display:grid;place-items:center;" +
    "box-shadow:0 6px 20px rgba(20,20,60,.28);transition:transform .15s}" +
    "#" + ID + "-btn:hover{transform:scale(1.05)}" +
    "#" + ID + "-btn:focus-visible{outline:3px solid #fff;outline-offset:-6px}" +
    "#" + ID + "-btn svg{width:28px;height:28px}" +
    "#" + ID + "-frame{position:fixed;bottom:92px;" + side + ":20px;z-index:2147483000;width:400px;height:640px;" +
    "max-width:calc(100vw - 40px);max-height:calc(100vh - 112px);border:0;border-radius:16px;background:#fff;" +
    "box-shadow:0 12px 40px rgba(20,20,60,.25);display:none}" +
    "#" + ID + "-frame.open{display:block}" +
    "@media (max-width:480px){#" + ID + "-frame{inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;border-radius:0}" +
    "#" + ID + "-frame.open~#" + ID + "-btn{bottom:auto;top:12px;width:44px;height:44px}}" +
    "@media (prefers-reduced-motion:reduce){#" + ID + "-btn{transition:none}}";
  document.head.appendChild(style);

  var CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
  var CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  var frame = document.createElement("iframe");
  frame.id = ID + "-frame";
  frame.title = label.open;
  frame.setAttribute("allow", "microphone; clipboard-write");
  frame.setAttribute("loading", "lazy");

  var btn = document.createElement("button");
  btn.id = ID + "-btn";
  btn.type = "button";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", frame.id);

  function set(open) {
    if (open && !frame.src) frame.src = base + "/?lang=" + lang + "#chat";
    frame.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? label.close : label.open);
    btn.innerHTML = open ? CLOSE : CHAT;
  }
  btn.addEventListener("click", function () { set(!frame.classList.contains("open")); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && frame.classList.contains("open")) { set(false); btn.focus(); }
  });

  function mount() {
    document.body.appendChild(frame);
    document.body.appendChild(btn);
    set(false);
  }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
