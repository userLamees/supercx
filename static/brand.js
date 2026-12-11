/* SuperCX brand pieces, each in one place:
   - logo(): the official CXA logo (static/brand/cxa-logo-indigo.svg). Every element with
     [data-brand-logo] gets it on load, so pages only hold a placeholder.
   - avatar(size): the assistant's photo (static/img/mishari.png) in a soft indigo circle. */
(function () {
  const AVATAR_SRC = "/static/img/mishari.png";
  const LOGO_SRC = "/static/brand/cxa-logo-indigo.svg";

  function logo() {
    const img = document.createElement("img");
    img.className = "logo";
    img.src = LOGO_SRC;
    img.alt = "";   /* the link around it carries the name */
    img.width = 2465;
    img.height = 531;
    img.decoding = "async";
    return img;
  }

  /* size "sm" (32px on phones, 40px on laptops, beside messages) or "lg" (96px, start screen). */
  function avatar(size = "sm") {
    const span = document.createElement("span");
    span.className = `avatar${size === "lg" ? " avatar-lg" : ""}`;
    const img = document.createElement("img");
    img.src = AVATAR_SRC;
    img.alt = "";
    img.decoding = "async";
    img.width = img.height = size === "lg" ? 96 : 40;
    span.append(img);
    return span;
  }

  document.querySelectorAll("[data-brand-logo]").forEach((el) => el.replaceChildren(logo()));

  window.Brand = { logo, avatar };
})();
