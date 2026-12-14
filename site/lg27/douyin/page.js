"use strict";
(() => {
  const select = document.getElementById("language");
  const languages = ["zh-Hans", "zh-Hant", "en"];
  function apply(language) {
    document.documentElement.dataset.language = language;
    document.documentElement.lang = {"zh-Hans":"zh-CN", "zh-Hant":"zh-TW", en:"en"}[language];
    select.value = language;
  }
  let chosen;
  try { chosen = localStorage.getItem("lg27-download-language"); } catch (_) {}
  if (!languages.includes(chosen)) {
    const preferred = (navigator.language || "en").toLowerCase();
    chosen = /zh-(tw|hk|mo|hant)/.test(preferred) ? "zh-Hant" : preferred.startsWith("zh") ? "zh-Hans" : "en";
  }
  apply(chosen);
  select.addEventListener("change", () => {
    apply(select.value);
    try { localStorage.setItem("lg27-download-language", select.value); } catch (_) {}
  });
})();
