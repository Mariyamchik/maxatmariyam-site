/* Runs before the page paints: marks JS support and applies the saved or system colour theme. */
(function () {
  var d = document.documentElement, s = null;
  d.classList.add("js");
  try { s = localStorage.getItem("theme"); } catch (e) { /* storage unavailable */ }
  if (s !== "dark" && s !== "light") { s = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
  d.dataset.theme = s;
})();
