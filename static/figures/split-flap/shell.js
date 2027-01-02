// Follows the page's theme and tells the page how tall the figure is.
const root = document.documentElement;
const paint = () => { const dark = root.dataset.theme ? root.dataset.theme === "dark" : false; document.body.dataset.theme = dark ? "dark" : "light"; };
try { if (!root.dataset.theme) root.dataset.theme = parent.document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  new MutationObserver(() => { root.dataset.theme = parent.document.documentElement.dataset.theme === "dark" ? "dark" : "light"; }).observe(parent.document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); } catch {}
new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ["data-theme"] }); paint();
const size = () => { if (window.frameElement) window.frameElement.style.height = document.querySelector("main").offsetHeight + "px"; };
new ResizeObserver(size).observe(document.querySelector("main")); size();
