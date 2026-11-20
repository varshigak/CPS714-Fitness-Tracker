const currentUser = localStorage.getItem("currentUser");

if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
  window.location.href = "login.html";
}

const workouts = JSON.parse(
  localStorage.getItem(currentUser + "_Workouts") || "[]",
);
const goalKey = currentUser + "_WeeklyWorkoutGoal";
let weeklyGoal = Number(localStorage.getItem(goalKey)) || 3;

function dateKey(date) {
  return (
    date.getFullYear() +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0")
  );
}

function parseWorkoutDate(workout) {
  // Existing workout.js saves dates in the browser's local date format.
  const parts = String(workout.date || "").split("/");
  if (parts.length === 3) {
    const month = Number(parts[0]);
    const day = Number(parts[1]);
    const year = Number(parts[2]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 2000) {
      const parsed = new Date(year, month - 1, day);
      if (parsed.getMonth() === month - 1 && parsed.getDate() === day)
        return parsed;
    }
  }
  const parsed = new Date(workout.date);
  return isNaN(parsed.getTime()) ? null : parsed;
}

const today = new Date();
const weekStart = new Date(
  today.getFullYear(),
  today.getMonth(),
  today.getDate(),
);
weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));

const nextWeek = new Date(weekStart);
nextWeek.setDate(nextWeek.getDate() + 7);

const datedWorkouts = workouts.map((workout) => ({
  ...workout,
  parsedDate: parseWorkoutDate(workout),
}));

const weekly = datedWorkouts.filter(
  (workout) =>
    workout.parsedDate &&
    workout.parsedDate >= weekStart &&
    workout.parsedDate < nextWeek,
);

const activeDays = new Set(
  datedWorkouts
    .filter((workout) => workout.parsedDate)
    .map((workout) => dateKey(workout.parsedDate)),
).size;

// Calculate Current & Longest Workout Streaks (R15)
function calculateStreaks(datedList) {
  const uniqueKeys = [
    ...new Set(
      datedList
        .filter((w) => w.parsedDate)
        .map((w) => dateKey(w.parsedDate)),
    ),
  ].sort(); // Ascending YYYY-MM-DD

  if (uniqueKeys.length === 0) {
    return { current: 0, longest: 0 };
  }

  // Calculate longest streak across all logged dates
  let longest = 1;
  let running = 1;

  for (let i = 1; i < uniqueKeys.length; i++) {
    const prev = new Date(uniqueKeys[i - 1] + "T00:00:00");
    const curr = new Date(uniqueKeys[i] + "T00:00:00");
    const diffDays = Math.round((curr - prev) / 86400000);

    if (diffDays === 1) {
      running++;
      if (running > longest) longest = running;
    } else {
      running = 1;
    }
  }

  // Calculate current active streak (counts if user worked out today or yesterday)
  const todayKey = dateKey(today);
  const yesterdayDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 1,
  );
  const yesterdayKey = dateKey(yesterdayDate);

  let current = 0;
  let cursor = null;

  if (uniqueKeys.includes(todayKey)) {
    cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  } else if (uniqueKeys.includes(yesterdayKey)) {
    cursor = yesterdayDate;
  }

  if (cursor) {
    const keySet = new Set(uniqueKeys);
    while (keySet.has(dateKey(cursor))) {
      current++;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  return { current, longest };
}

const streaks = calculateStreaks(datedWorkouts);
document.getElementById("currentStreak").innerHTML =
  streaks.current + (streaks.current === 1 ? " <small>day</small>" : " <small>days</small>");
document.getElementById("longestStreakLabel").textContent =
  "Best: " + streaks.longest + (streaks.longest === 1 ? " day" : " days");

const minutes = workouts.reduce(
  (sum, workout) => sum + (Number(workout.duration) || 0),
  0,
);

document.getElementById("totalWorkouts").textContent = workouts.length;
document.getElementById("activeDays").textContent = activeDays;
document.getElementById("totalMinutes").innerHTML =
  minutes.toLocaleString() + " <small>min</small>";
document.getElementById("weeklyWorkouts").textContent = weekly.length;
document.getElementById("weeklyCount").textContent = weekly.length;
document.getElementById("weeklyGoal").value = weeklyGoal;

function updateGoal() {
  document.getElementById("weeklyGoalDisplay").textContent = weeklyGoal;

  document.getElementById("goalProgress").style.width =
    Math.min(100, (weekly.length / weeklyGoal) * 100) + "%";

  document.getElementById("goalMessage").textContent =
    weekly.length >= weeklyGoal
      ? "You reached your weekly goal!"
      : weeklyGoal -
        weekly.length +
        " more workout(s) to reach your goal this week.";
}

document.getElementById("goalForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const value = Number(document.getElementById("weeklyGoal").value);

  if (!Number.isInteger(value) || value < 1 || value > 21) return;

  weeklyGoal = value;
  localStorage.setItem(goalKey, String(value));

  document.getElementById("saveMessage").textContent = "Goal saved!";
  updateGoal();
});

const chart = document.getElementById("weeklyChart");
const days = [];

for (let offset = 6; offset >= 0; offset--) {
  const date = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - offset,
  );

  const count = datedWorkouts.filter(
    (workout) =>
      workout.parsedDate && dateKey(workout.parsedDate) === dateKey(date),
  ).length;

  days.push({ date, count });
}

const maxCount = Math.max(1, ...days.map((day) => day.count));

days.forEach((day) => {
  const col = document.createElement("div");
  col.className = "chart-col";

  const count = document.createElement("strong");
  count.textContent = day.count;

  const area = document.createElement("div");
  area.className = "bar-area";

  const bar = document.createElement("div");
  bar.className = "bar";
  bar.style.height = (day.count / maxCount) * 100 + "%";

  area.appendChild(bar);

  const label = document.createElement("span");
  label.textContent = day.date.toLocaleDateString(undefined, {
    weekday: "short",
  });

  col.append(count, area, label);
  chart.appendChild(col);
});

const recent = document.getElementById("recentWorkouts");
recent.replaceChildren();

const recentItems = datedWorkouts.slice().reverse().slice(0, 5);

if (!recentItems.length) {
  const empty = document.createElement("p");
  empty.className = "muted";
  empty.textContent = "No workouts recorded yet. Log one to see your progress.";
  recent.appendChild(empty);
}

recentItems.forEach((workout) => {
  const row = document.createElement("div");
  row.className = "workout-row";

  const info = document.createElement("div");

  const name = document.createElement("div");
  name.className = "workout-name";
  name.textContent = workout.exerciseType || "Workout";

  const meta = document.createElement("div");
  meta.className = "workout-meta";
  meta.textContent =
    (workout.date || "Unknown date") + " · " + (workout.duration || 0) + " min";

  info.append(name, meta);
  row.appendChild(info);
  recent.appendChild(row);
});

// Weekly activity goal
const activityKey = currentUser + "_WeeklyActivityGoal";
let activityGoal = Number(localStorage.getItem(activityKey)) || 0;

// Calculate total workout minutes completed this week
let weeklyMinutes = 0;
for (const workout of weekly) {
  weeklyMinutes += Number(workout.duration) || 0;
}

// Display the weekly minutes of activity completed and the activity goal
document.getElementById("weeklyMinutes").textContent = weeklyMinutes;
document.getElementById("activityGoal").value = activityGoal || "";

function updateActivityGoal() {
  document.getElementById("activityGoalDisplay").textContent = activityGoal;

  // Calculate how much of the goal has been completed
  let progress = 0;

  if (activityGoal > 0) {
    progress = (weeklyMinutes / activityGoal) * 100;
  }

  // Update the progress bar
  document.getElementById("activityProgress").style.width =
    Math.min(progress, 100) + "%";
}

// Save the weekly activity goal when the form is submitted
document.getElementById("activityForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const value = Number(document.getElementById("activityGoal").value);

  // Make sure the goal is a positive number
  if (!Number.isInteger(value) || value < 1) {
    alert("Enter a valid number of minutes.");
    return;
  }

  activityGoal = value;
  localStorage.setItem(activityKey, String(value));
  updateActivityGoal();
});

// Retrieve the users personal goal and its status of completion
const personalKey = currentUser + "_PersonalFitnessGoal";
const completedKey = currentUser + "_PersonalGoalCompleted";

let personalGoal = localStorage.getItem(personalKey) || "";
let completed = localStorage.getItem(completedKey) === "true";

document.getElementById("personalGoal").value = personalGoal;

// Display the users personal goal and its status of completion
function updatePersonalGoal() {
  if (personalGoal) {
    document.getElementById("personalGoalDisplay").textContent =
      personalGoal + (completed ? ": Completed" : ": In Progress");
  } else {
    document.getElementById("personalGoalDisplay").textContent = "No goal set.";
  }
  document.getElementById("personalGoalCompleted").checked = completed;
}

// Save the personal goal when form is submitted
document.getElementById("personalForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const value = document.getElementById("personalGoal").value.trim();

  if (!value) return;

  // Reset completion status if user enters a different goal
  if (value !== personalGoal) {
    completed = false;
    localStorage.setItem(completedKey, "false");
  }

  personalGoal = value;
  localStorage.setItem(personalKey, value);
  updatePersonalGoal();
});

// Save the completion status when the user uses the checkbox
document.getElementById("personalGoalCompleted").addEventListener("change", (event) => {
  completed = event.target.checked;
  localStorage.setItem(completedKey, String(completed));
  updatePersonalGoal();
});

function toggleMenu() {
  document.getElementById("dropdownContent").classList.toggle("show");
}

function signOut() {
  localStorage.setItem("isLoggedIn", "false");
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

document.addEventListener("click", (event) => {
  if (!event.target.closest(".menu-dropdown")) {
    document.getElementById("dropdownContent").classList.remove("show");
  }
});

updateGoal();
updateActivityGoal();
updatePersonalGoal();
