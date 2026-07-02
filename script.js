/* =========================================================
   UBE STUDY PLANNER — app logic
   ========================================================= */

/* ---------- STATE ---------- */
const STORAGE_KEY = "ube-study-tasks";
const THEME_KEY = "ube-study-theme";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;
const SESSIONS_GOAL = 4;

let mode = "study";           // "study" | "break"
let secondsLeft = FOCUS_MINUTES * 60;
let timerId = null;
let running = false;
let sessionsCompleted = 0;

const QUOTES = [
  "Small steps every day add up to big wins. 🌱",
  "You don't have to be perfect, just consistent. ✨",
  "Future you is already proud of this session. 💜",
  "One task at a time — that's all it takes. 🍠",
  "Rest is part of the plan, not a break from it. 🌙",
  "Progress, not perfection. Keep going!",
  "Your focus today is a gift to tomorrow.",
];

/* ---------- DOM ---------- */
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const emptyState = document.getElementById("emptyState");
const progressFill = document.getElementById("progressFill");
const progressPercent = document.getElementById("progressPercent");
const quoteEl = document.getElementById("quote");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

const timerDisplay = document.getElementById("timerDisplay");
const startPauseBtn = document.getElementById("startPauseBtn");
const resetBtn = document.getElementById("resetBtn");
const modePill = document.getElementById("modePill");
const ubeChar = document.getElementById("ubeChar");
const sessionDots = document.getElementById("sessionDots");

/* ---------- TASKS ---------- */
function saveTasks(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks(){
  taskList.innerHTML = "";

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.done ? " done" : "");

    const check = document.createElement("button");
    check.className = "task-check";
    check.setAttribute("aria-label", "Mark task complete");
    check.textContent = task.done ? "✓" : "";
    check.onclick = () => toggleTask(task.id);

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const del = document.createElement("button");
    del.className = "task-del";
    del.setAttribute("aria-label", "Delete task");
    del.textContent = "❌";
    del.onclick = () => deleteTask(task.id);

    li.append(check, text, del);
    taskList.appendChild(li);
  });

  emptyState.classList.toggle("show", tasks.length === 0);
  taskCount.textContent = `${tasks.length} task${tasks.length === 1 ? "" : "s"}`;
  updateProgress();
}

function addTask(){
  const value = taskInput.value.trim();
  if (!value) return;

  tasks.push({ id: Date.now(), text: value, done: false });
  taskInput.value = "";
  saveTasks();
  renderTasks();
  taskInput.focus();
}

function toggleTask(id){
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  saveTasks();
  renderTasks();
}

function deleteTask(id){
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function updateProgress(){
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  progressFill.style.width = pct + "%";
  progressPercent.textContent = pct + "%";
}

addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

/* ---------- QUOTE OF THE MOMENT ---------- */
function showRandomQuote(){
  const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  quoteEl.textContent = q;
}

/* ---------- THEME ---------- */
function applyTheme(theme){
  document.documentElement.setAttribute("data-theme", theme);
  themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, theme);
}

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  applyTheme(current === "dark" ? "light" : "dark");
});

/* ---------- POMODORO TIMER ---------- */
function formatTime(totalSeconds){
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function renderSessionDots(){
  sessionDots.innerHTML = "";
  for (let i = 0; i < SESSIONS_GOAL; i++){
    const dot = document.createElement("span");
    dot.className = "dot" + (i < sessionsCompleted ? " filled" : "");
    sessionDots.appendChild(dot);
  }
}

function updateTimerUI(){
  timerDisplay.textContent = formatTime(secondsLeft);
  modePill.textContent = mode === "study" ? "Study" : "Break";
  ubeChar.classList.toggle("resting", mode === "break");
}

function tick(){
  secondsLeft--;
  if (secondsLeft < 0){
    handleSessionEnd();
    return;
  }
  updateTimerUI();
}

function handleSessionEnd(){
  pauseTimer();
  celebrate();

  if (mode === "study"){
    sessionsCompleted = Math.min(sessionsCompleted + 1, SESSIONS_GOAL);
    renderSessionDots();
    mode = "break";
    secondsLeft = BREAK_MINUTES * 60;
  } else {
    mode = "study";
    secondsLeft = FOCUS_MINUTES * 60;
  }

  updateTimerUI();
}

function celebrate(){
  ubeChar.classList.add("celebrate");
  setTimeout(() => ubeChar.classList.remove("celebrate"), 1000);
}

function startTimer(){
  if (running) return;
  running = true;
  startPauseBtn.textContent = "Pause";
  timerId = setInterval(tick, 1000);
}

function pauseTimer(){
  running = false;
  startPauseBtn.textContent = "Start";
  clearInterval(timerId);
}

function resetTimer(){
  pauseTimer();
  mode = "study";
  secondsLeft = FOCUS_MINUTES * 60;
  updateTimerUI();
}

startPauseBtn.addEventListener("click", () => {
  running ? pauseTimer() : startTimer();
});
resetBtn.addEventListener("click", resetTimer);

/* ---------- INIT ---------- */
(function init(){
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);

  showRandomQuote();
  setInterval(showRandomQuote, 15000);

  renderTasks();
  renderSessionDots();
  updateTimerUI();
})();