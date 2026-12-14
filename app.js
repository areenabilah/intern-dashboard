// 1. Dynamic Greeting & Date
function updateHeader() {
  const now = new Date();
  const hour = now.getHours();
  let greetingText = "Good Morning.";
  if (hour >= 12 && hour < 18) greetingText = "Good Afternoon.";
  else if (hour >= 18) greetingText = "Good Evening.";

  document.getElementById("greeting").innerText = greetingText;

  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById("current-date").innerText = now.toLocaleDateString('en-MY', options);

  // Live Clock di Navbar
  const clockEl = document.getElementById("live-clock");
  if (clockEl) {
    clockEl.innerText = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }
}
setInterval(updateHeader, 1000);


// 2. Fetch Live Weather in Kuala Lumpur (Open-Meteo API)
async function fetchKLWeather() {
  try {
    const base = "https://" + "api." + "open-" + "meteo" + ".com";
    const query = "/v1/forecast?latitude=3.139&longitude=101.6869&current_weather=true";
    const res = await fetch(base + query);
    const data = await res.json();
    const temp = Math.round(data.current_weather.temperature);
    const wind = data.current_weather.windspeed;
    document.getElementById("weather-temp").innerText = `${temp}°C`;
    document.getElementById("weather-desc").innerText = `Kuala Lumpur • Wind ${wind} km/h`;
  } catch (err) {
    document.getElementById("weather-desc").innerText = "Kuala Lumpur • Offline mode";
  }
}

// 3. Task Checklist with LocalStorage & Progress Bar
let tasks = JSON.parse(localStorage.getItem("internTasks")) || [
  { text: "Review Chargeback Excel records (Cost Center & RJO)", done: false },
  { text: "Attend project alignment meeting", done: false },
  { text: "Draft daily internship logbook entry", done: false }
];

const taskList = document.getElementById("task-list");
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");

function renderTasks() {
  taskList.innerHTML = "";
  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.done ? "done" : ""}`;
    li.innerHTML = `
      <label class="task-left">
        <input type="checkbox" ${task.done ? "checked" : ""} onchange="toggleTask(${index})" />
        <span>${task.text}</span>
      </label>
      <button class="delete-btn" onclick="deleteTask(${index})" title="Remove">✕</button>
    `;
    taskList.appendChild(li);
  });

  // Update Progress Bar
  const completed = tasks.filter(t => t.done).length;
  const percent = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);
  document.getElementById("progress-fill").style.width = `${percent}%`;
  document.getElementById("progress-text").innerText = `${percent}% Completed`;

  localStorage.setItem("internTasks", JSON.stringify(tasks));
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = taskInput.value.trim();
  if (!val) return;
  tasks.push({ text: val, done: false });
  taskInput.value = "";
  renderTasks();
});

function toggleTask(index) {
  tasks[index].done = !tasks[index].done;
  renderTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  renderTasks();
}

// 4. Auto-Saving Logbook Jotter
const notesArea = document.getElementById("logbook-notes");
const saveStatus = document.getElementById("save-status");

notesArea.value = localStorage.getItem("internLogNotes") || "";

notesArea.addEventListener("input", () => {
  saveStatus.innerText = "Saving...";
  localStorage.setItem("internLogNotes", notesArea.value);
  setTimeout(() => {
    saveStatus.innerText = "Auto-saved";
  }, 400);
});

document.getElementById("copy-notes-btn").addEventListener("click", () => {
  navigator.clipboard.writeText(notesArea.value);
  alert("Logbook notes copied to clipboard!");
});

document.getElementById("clear-notes-btn").addEventListener("click", () => {
  if (confirm("Clear all notes in the jotter?")) {
    notesArea.value = "";
    localStorage.removeItem("internLogNotes");
  }
});

// 5. Enterprise AI Prompt Templates
const prompts = {
  meeting: "Summarize these raw meeting notes into concise bullet points categorized by: Key Updates, Decisions Made, and Action Items with PICs:\n\n[Paste notes here]",
  logbook: "Convert these daily internship activities into a formal Polytechnic logbook entry structured strictly into Title, Activity (bullet points), and Conclusion (bullet points):\n\n[Paste activities here]",
  excel: "Extract the Cost Center, RJO Number, and Release Status from the following email text and format it as a clean table ready to paste into Excel:\n\n[Paste email here]"
};

function copyPrompt(type) {
  navigator.clipboard.writeText(prompts[type]);
  const toast = document.getElementById("toast");
  toast.style.display = "block";
  setTimeout(() => {
    toast.style.display = "none";
  }, 2500);
}

// 6. Dark Mode Toggle with Persistence
const themeBtn = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("internDashboardTheme");

if (savedTheme === "dark") {
  document.body.classList.add("dark-mode");
  themeBtn.innerText = "☀️";
}

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  themeBtn.innerText = isDark ? "☀️" : "🌙";
  localStorage.setItem("internDashboardTheme", isDark ? "dark" : "light");
});

// 7. Internship Countdown Tracker
function updateInternshipCountdown() {
  // Tukar tarikh mula & tamat intern awak di sini (Format: YYYY-MM-DD)
  const startDate = new Date("2026-11-30T00:00:00");
  const endDate = new Date("2027-04-16T23:59:59");
  const today = new Date();

  const totalDuration = endDate - startDate;
  const elapsed = today - startDate;
  const remainingMs = endDate - today;

  // Kira baki hari & peratus siap
  const daysLeft = Math.max(0, Math.ceil(remainingMs / (1000 * 60 * 60 * 24)));
  let percentDone = Math.round((elapsed / totalDuration) * 100);
  percentDone = Math.min(100, Math.max(0, percentDone));

  document.getElementById("intern-days-left").innerText = `${daysLeft} Days Left`;
  document.getElementById("intern-progress-meta").innerText = `${percentDone}% Completed • Ends 16 Apr 2027`;
  document.getElementById("intern-progress-fill").style.width = `${percentDone}%`;
}

// Initialize Dashboard
updateHeader();
fetchKLWeather();
renderTasks();
updateInternshipCountdown();
