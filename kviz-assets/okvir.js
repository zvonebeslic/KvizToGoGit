// The existing language switch on each page updates <html lang>.
(() => {
  const year = document.querySelector(".kt-footer #year");
  if (year) year.textContent = new Date().getFullYear();

  function translate() {
    const english = document.documentElement.lang === "en";
    for (const node of document.querySelectorAll("[data-kt-en]")) {
      node.dataset.ktHr ??= node.textContent;
      node.textContent = english ? node.dataset.ktEn : node.dataset.ktHr;
    }
    for (const node of document.querySelectorAll("[data-aria-en]")) {
      node.dataset.ariaHr ??= node.getAttribute("aria-label");
      node.setAttribute("aria-label", english ? node.dataset.ariaEn : node.dataset.ariaHr);
    }
    const logo = document.querySelector(".kt-header .brand-logo");
    if (logo) logo.setAttribute("aria-label", english ? "KvizToGo home" : "KvizToGo početna");
    const account = document.querySelector(".kt-header .login-btn");
    if (account) {
      const home = account.hasAttribute("data-home");
      account.setAttribute("aria-label", home ? (english ? "Home" : "Početna") : (english ? "My profile" : "Moj profil"));
    }
  }

  translate();
  new MutationObserver(translate).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});
})();
