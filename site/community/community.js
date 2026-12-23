"use strict";

const statusMessage = document.querySelector("#status");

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
    button.textContent = copied ? "已复制" : "未能复制";
    statusMessage.textContent = copied ? `已复制群号 ${number}，可前往 QQ 搜索加入。` : `请手动复制群号：${number}`;
  });
}

for (const link of document.querySelectorAll('.join[href^="mqqapi:"]')) {
  link.addEventListener("click", () => {
    statusMessage.textContent = "正在尝试打开 QQ；若没有跳转，请使用旁边的复制群号按钮。";
  });
}

