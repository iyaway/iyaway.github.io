"use strict";

const statusMessage = document.querySelector("#status");
const languageKey = "banana-language";
const translations = {
  "zh-Hans": {
    title: "加入社群 · Banana", eyebrow: "交流 · 反馈 · 更新", heading: "加入社群",
    intro: "与大家聊聊插件体验，获取更新消息。", groupOne: "Banana 1 群", groupTwo: "Banana 2 群",
    groupBadge: "交流群", joinQQ: "打开 QQ 加群", copy: "复制群号", discordTitle: "Discord 社群",
    hint: "QQ 入口直接打开官方群邀请，Discord 入口打开服务器邀请。若未能打开 QQ，可复制群号搜索；加入以平台内确认及社群设置为准。",
    viewOnly: "这里是社区网页，无需安装「Banana 社区」说明条目。", footer: "Banana · 一起交流，让体验更好。",
    copied: "已复制", copyFailed: "未能复制",
    copiedStatus: number => `已复制群号 ${number}，可前往 QQ 搜索加入。`,
    copyFailedStatus: number => `请手动复制群号：${number}`,
    openingQQ: "正在打开 QQ 官方群邀请；若没有跳转，可复制群号搜索。"
  },
  en: {
    title: "Join the Community · Banana", eyebrow: "DISCUSS · SHARE FEEDBACK · GET UPDATES", heading: "Join the Community",
    intro: "Share your tweak experience and get the latest updates.", groupOne: "Banana Group 1", groupTwo: "Banana Group 2",
    groupBadge: "QQ Group", joinQQ: "Join QQ Group", copy: "Copy number", discordTitle: "Discord Community",
    hint: "QQ buttons open official group invites, and Discord opens the server invite. If QQ does not open, copy a group number and search for it. Membership is subject to platform confirmation and community settings.",
    viewOnly: "This is the community web page. There is no need to install the Banana Community listing.", footer: "Banana · Share ideas for a better experience.",
    copied: "Copied", copyFailed: "Copy failed",
    copiedStatus: number => `Copied group number ${number}. Search for it in QQ to join.`,
    copyFailedStatus: number => `Please copy the group number manually: ${number}`,
    openingQQ: "Opening the official QQ group invite. If it does not open, copy the group number and search in QQ."
  }
};
const requestedLanguage = new URLSearchParams(location.search).get("lang");
const savedLanguage = localStorage.getItem(languageKey);
let language = ["zh-Hans", "en"].includes(requestedLanguage) ? requestedLanguage
  : ["zh-Hans", "en"].includes(savedLanguage) ? savedLanguage
  : navigator.language.toLowerCase().startsWith("zh") ? "zh-Hans" : "en";

function applyLanguage(selected) {
  language = selected === "en" ? "en" : "zh-Hans";
  localStorage.setItem(languageKey, language);
  document.documentElement.lang = language === "en" ? "en" : "zh-CN";
  document.title = translations[language].title;
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = translations[language][element.dataset.i18n];
  }
  for (const button of document.querySelectorAll("[data-language-button]")) {
    button.setAttribute("aria-pressed", String(button.dataset.languageButton === language));
  }
  statusMessage.textContent = "";
}

for (const button of document.querySelectorAll("[data-language-button]")) {
  button.addEventListener("click", () => applyLanguage(button.dataset.languageButton));
}
applyLanguage(language);

async function copyGroupNumber(number) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(number);
      return true;
    } catch (_) {}
  }
  const input = document.createElement("textarea");
  input.value = number;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.append(input);
  input.select();
  input.setSelectionRange(0, number.length);
  let copied = false;
  try { copied = document.execCommand("copy"); } catch (_) {}
  input.remove();
  return copied;
}

for (const button of document.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", async () => {
    const number = button.dataset.copy;
    const copied = await copyGroupNumber(number);
    const text = translations[language];
    button.textContent = copied ? text.copied : text.copyFailed;
    statusMessage.textContent = copied ? text.copiedStatus(number) : text.copyFailedStatus(number);
  });
}

for (const link of document.querySelectorAll('.join[data-qq]')) {
  link.addEventListener("click", () => {
    statusMessage.textContent = translations[language].openingQQ;
  });
}


