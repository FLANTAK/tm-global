// core.js — GLOBAL CORE (robusto + QA-safe)

// evita duplicação global
if (window.__CORE__) return;
window.__CORE__ = true;

console.log("[CORE] INIT");

// ==========================
// CONFIG GLOBAL
// ==========================
window.__CONFIG__ = {
  debug: true,
  ui: true
};

// ==========================
// LOGGER
// ==========================
window.__LOG__ = (...args) => {
  if (!window.__CONFIG__.debug) return;
  console.log("[SYS]", ...args);
};

// ==========================
// SAFE EXECUTOR (QA)
// ==========================
window.__LOAD__ = (fn, name) => {
  try {
    if (window[name]) return;
    window[name] = true;

    fn();

    window.__LOG__("OK:", name);
  } catch (e) {
    console.error("ERR:", name, e);
  }
};

// ==========================
// WAIT ELEMENT (SPA SAFE)
// ==========================
window.__WAIT__ = (selector, timeout = 10000) => {
  return new Promise((resolve, reject) => {
    const el = document.querySelector(selector);
    if (el) return resolve(el);

    const obs = new MutationObserver(() => {
      const el = document.querySelector(selector);
      if (el) {
        obs.disconnect();
        resolve(el);
      }
    });

    obs.observe(document, { childList: true, subtree: true });

    setTimeout(() => {
      obs.disconnect();
      reject("Timeout: " + selector);
    }, timeout);
  });
};

// ==========================
// UI GLOBAL (toggle)
// ==========================
(function () {
  if (!window.__CONFIG__.ui) return;

  const box = document.createElement("div");
  box.id = "__core_ui__";
  box.innerHTML = `
    <div style="font-weight:bold">SYS</div>
    <button id="__toggle_debug__">DEBUG</button>
  `;

  box.style = `
    position:fixed;
    top:10px;
    right:10px;
    z-index:999999;
    background:#111;
    color:#0f0;
    padding:8px;
    font-size:12px;
    border:1px solid #0f0;
    border-radius:4px;
  `;

  document.body.appendChild(box);

  document.getElementById("__toggle_debug__").onclick = () => {
    window.__CONFIG__.debug = !window.__CONFIG__.debug;
    alert("DEBUG: " + window.__CONFIG__.debug);
  };
})();

// ==========================
// UTILS
// ==========================
window.__UTILS__ = {

  sleep: (ms) => new Promise(r => setTimeout(r, ms)),

  click: (el) => {
    if (!el) return;
    el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  },

  type: (el, text) => {
    if (!el) return;
    el.focus();
    el.value = text;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

};

// ==========================
// DOM READY GUARANTEE
// ==========================
(function waitDOM() {
  if (document.body) return;
  setTimeout(waitDOM, 50);
})();

// ==========================
// HEARTBEAT (debug)
// ==========================
setInterval(() => {
  window.__LOG__("alive:", location.hostname);
}, 15000);
