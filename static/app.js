const chat = document.querySelector("#chat");
const form = document.querySelector("#form");
const input = document.querySelector("#input");
const sendBtn = document.querySelector("#sendBtn");
const clearBtn = document.querySelector("#clearBtn");
const splash = document.querySelector("#splash");
const installBox = document.querySelector("#installBox");
const installBtn = document.querySelector("#installBtn");
const dismissBtn = document.querySelector("#dismissBtn");
const iosHelp = document.querySelector("#iosHelp");
const closeIos = document.querySelector("#closeIos");
let deferredPrompt = null;

function addMsg(kind, text){
  const el = document.createElement("div");
  el.className = `msg ${kind}`;
  el.textContent = text;
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;
}

window.addEventListener("load", () => setTimeout(() => splash.classList.add("hide"), 450));

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/service-worker.js"));
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBox.classList.remove("hidden");
});

const isiOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
if (isiOS && !standalone && !localStorage.getItem("iosHelpDismissed")) {
  setTimeout(() => installBox.classList.remove("hidden"), 1200);
}

installBtn.addEventListener("click", async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBox.classList.add("hidden");
  } else if (isiOS) {
    iosHelp.showModal();
  }
});

dismissBtn.addEventListener("click", () => {
  installBox.classList.add("hidden");
  if (isiOS) localStorage.setItem("iosHelpDismissed", "1");
});
closeIos.addEventListener("click", () => iosHelp.close());

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 140) + "px";
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message) return;
  addMsg("user", message);
  input.value = "";
  input.style.height = "auto";
  sendBtn.disabled = true;
  input.disabled = true;

  try {
    const res = await fetch("/api/chat", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message})
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    addMsg("bot", data.reply);
  } catch (err) {
    addMsg("bot", navigator.onLine
      ? "通信でコケたぞ。サーバー側を確認しろ、コラ。"
      : "オフラインだ。ネットにつなげてから来い。");
  } finally {
    sendBtn.disabled = false;
    input.disabled = false;
    input.focus();
  }
});

clearBtn.addEventListener("click", async () => {
  await fetch("/api/clear", {method:"POST"}).catch(()=>{});
  chat.innerHTML = "";
  addMsg("bot", "履歴ぶっ飛ばしたぞ。新品だ、コラ。");
});
