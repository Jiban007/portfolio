/* ===================== CLOCK ===================== */
const clockEl = document.getElementById("clock");
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  clockEl.textContent = `${h}:${m}`;
}
setInterval(updateClock, 1000);
updateClock();

/* ===================== START MENU ===================== */
const startBtn = document.getElementById("start-btn");
const startMenu = document.getElementById("start-menu");

startBtn.addEventListener("click", () => {
  startMenu.classList.toggle("hidden");
});

/* Close start menu on click outside */
document.addEventListener("click", (e) => {
  const clickedInside = startMenu.contains(e.target) || startBtn.contains(e.target);
  if (!clickedInside) startMenu.classList.add("hidden");
});

/* ===================== WINDOW SYSTEM ===================== */
const windows = document.querySelectorAll(".window");
const taskbarApps = document.getElementById("taskbar-apps");

let zIndexTop = 10;
function bringToFront(win) {
  zIndexTop++;
  win.style.zIndex = zIndexTop;
}

/* Open window */
function openWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;

  win.classList.remove("hidden");
  bringToFront(win);
  createTaskButton(win);
}

/* Close window */
function closeWindow(win) {
  win.classList.add("hidden");
  removeTaskButton(win.id);
}

/* Minimize window */
function minimizeWindow(win) {
  win.classList.add("hidden");
  setTaskActive(win.id, false);
}

/* Task buttons */
function createTaskButton(win) {
  const id = win.id;

  // already exists
  if (document.querySelector(`.task-btn[data-win="${id}"]`)) {
    setTaskActive(id, true);
    return;
  }

  const title = win.querySelector(".title")?.textContent || id;
  const icon = win.querySelector(".win-icon")?.textContent || "🗔";

  const btn = document.createElement("button");
  btn.className = "task-btn active";
  btn.dataset.win = id;
  btn.innerHTML = `<span>${icon}</span><span>${title}</span>`;

  btn.addEventListener("click", () => {
    const target = document.getElementById(id);
    if (target.classList.contains("hidden")) {
      target.classList.remove("hidden");
      bringToFront(target);
      setTaskActive(id, true);
    } else {
      minimizeWindow(target);
    }
  });

  taskbarApps.appendChild(btn);
}

function removeTaskButton(id) {
  const btn = document.querySelector(`.task-btn[data-win="${id}"]`);
  if (btn) btn.remove();
}

function setTaskActive(id, active) {
  const btn = document.querySelector(`.task-btn[data-win="${id}"]`);
  if (btn) btn.classList.toggle("active", active);
}

/* ===================== DRAG WINDOWS ===================== */
windows.forEach((win) => {
  const titlebar = win.querySelector(".titlebar");

  // buttons
  const closeBtn = win.querySelector(".win-btn.close");
  const minBtn = win.querySelector(".win-btn.min");
  const maxBtn = win.querySelector(".win-btn.max");

  closeBtn?.addEventListener("click", () => closeWindow(win));
  minBtn?.addEventListener("click", () => minimizeWindow(win));

  maxBtn?.addEventListener("click", () => {
    bringToFront(win);
    win.classList.toggle("maximized");
    if (win.classList.contains("maximized")) {
      win.dataset.prevTop = win.style.top;
      win.dataset.prevLeft = win.style.left;
      win.dataset.prevWidth = win.style.width;
      win.dataset.prevHeight = win.style.height;

      win.style.top = "20px";
      win.style.left = "20px";
      win.style.width = "calc(100% - 40px)";
      win.style.height = "calc(100% - 90px)";
    } else {
      win.style.top = win.dataset.prevTop || "120px";
      win.style.left = win.dataset.prevLeft || "120px";
      win.style.width = win.dataset.prevWidth || "520px";
      win.style.height = win.dataset.prevHeight || "";
    }
  });

  win.addEventListener("mousedown", () => bringToFront(win));

  let dragging = false;
  let offsetX = 0, offsetY = 0;

  titlebar.addEventListener("mousedown", (e) => {
    dragging = true;
    bringToFront(win);

    offsetX = e.clientX - win.offsetLeft;
    offsetY = e.clientY - win.offsetTop;

    titlebar.style.cursor = "grabbing";
  });

  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    win.style.left = `${e.clientX - offsetX}px`;
    win.style.top = `${e.clientY - offsetY}px`;
  });

  document.addEventListener("mouseup", () => {
    dragging = false;
    titlebar.style.cursor = "grab";
  });
});

/* ===================== ICONS + START ITEMS ===================== */
document.querySelectorAll("[data-open]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.getAttribute("data-open");
    openWindow(id);
    startMenu.classList.add("hidden");
  });
});

/* Open About at start */
openWindow("aboutWin");
openWindow("projectsWin");
