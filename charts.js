(() => {
  "use strict";

  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
    return;
  }

  const numberFromStorage = (key, fallback = 0) => {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : fallback;
  };

  const readArray = (key) => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value.filter((item) => item && typeof item === "object") : [];
    } catch {
      return [];
    }
  };

  const parseDate = (value) => {
    if (typeof value !== "string" && typeof value !== "number") return null;
    const text = String(value).trim();
    let match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (match) {
      const date = new Date(Number(match[3]), Number(match[1]) - 1, Number(match[2]));
      return date.getFullYear() === Number(match[3]) &&
        date.getMonth() === Number(match[1]) - 1 &&
        date.getDate() === Number(match[2]) ? date : null;
    }
    match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      return date.getFullYear() === Number(match[1]) &&
        date.getMonth() === Number(match[2]) - 1 &&
        date.getDate() === Number(match[3]) ? date : null;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? null
      : new Date(date.getFullYear(), date.getMonth(), date.getDate());
  };

  const dayKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const dateFromKey = (key) => {
    return parseDate(key);
  };

  let todayLocal;
  let workouts;
  let totalMinutes;
  let weeklyGoal;
  let activityGoal;
  let personalGoal;
  let personalCompleted;
  let waterGoal;

  const loadStoredData = () => {
    const now = new Date();
    todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    workouts = readArray(`${currentUser}_Workouts`).map((workout) => ({
      date: parseDate(workout.date),
      duration: Number.isFinite(Number(workout.duration)) && Number(workout.duration) >= 0
        ? Number(workout.duration)
        : 0,
    }));
    totalMinutes = workouts.reduce((sum, workout) => sum + workout.duration, 0);
    weeklyGoal = numberFromStorage(`${currentUser}_WeeklyWorkoutGoal`, 3);
    activityGoal = numberFromStorage(`${currentUser}_WeeklyActivityGoal`);
    personalGoal = localStorage.getItem(`${currentUser}_PersonalFitnessGoal`) || "";
    personalCompleted = localStorage.getItem(`${currentUser}_PersonalGoalCompleted`) === "true";
    waterGoal = numberFromStorage(`${currentUser}_WaterGoal`, 2000);
  };

  const readWater = () => {
    const prefix = `${currentUser}_Water_`;
    const waterByDay = new Map();
    let hasWaterEntries = false;
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith(prefix)) continue;
      const date = dateFromKey(key.slice(prefix.length));
      if (!date) continue;
      const entries = readArray(key);
      const total = entries.reduce((sum, entry) => {
        const amount = Number(entry.amount);
        return sum + (Number.isFinite(amount) && amount > 0 ? amount : 0);
      }, 0);
      if (total <= 0) continue;
      hasWaterEntries = true;
      waterByDay.set(dayKey(date), total);
    }
    return { waterByDay, hasWaterEntries };
  };

  const createSvg = (width, height) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    return svg;
  };

  const addSvgElement = (svg, name, attributes, text) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    if (text !== undefined) element.textContent = text;
    svg.appendChild(element);
    return element;
  };

  const addGradient = (svg, id, first, last) => {
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    const gradient = document.createElementNS("http://www.w3.org/2000/svg", "linearGradient");
    gradient.setAttribute("id", id);
    gradient.setAttribute("x1", "0");
    gradient.setAttribute("x2", "0");
    gradient.setAttribute("y1", "0");
    gradient.setAttribute("y2", "1");
    [["0%", first], ["100%", last]].forEach(([offset, color]) => {
      const stop = document.createElementNS("http://www.w3.org/2000/svg", "stop");
      stop.setAttribute("offset", offset);
      stop.setAttribute("stop-color", color);
      stop.setAttribute("stop-opacity", offset === "0%" ? "0.28" : "0.02");
      gradient.appendChild(stop);
    });
    defs.appendChild(gradient);
    svg.appendChild(defs);
  };

  const buildLineChart = (container, entries, valueLabel, color = "#5b9b72") => {
    container.replaceChildren();
    const width = 760;
    const height = 250;
    const margin = { top: 16, right: 18, bottom: 38, left: 42 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const max = Math.max(1, ...entries.map((entry) => entry.value));
    const step = plotWidth / Math.max(1, entries.length - 1);
    const y = (value) => margin.top + plotHeight - (value / max) * plotHeight;
    const svg = createSvg(width, height);
    addGradient(svg, "chartFill", color, color);

    for (let tick = 0; tick <= 4; tick += 1) {
      const value = Math.ceil((max * tick) / 4);
      const yPosition = margin.top + plotHeight - (plotHeight * tick) / 4;
      addSvgElement(svg, "line", {
        x1: margin.left, x2: width - margin.right, y1: yPosition, y2: yPosition, class: "chart-grid",
      });
      addSvgElement(svg, "text", {
        x: margin.left - 10, y: yPosition + 4, "text-anchor": "end", class: "chart-axis-label",
      }, String(value));
    }

    const points = entries.map((entry, index) => ({
      x: entries.length === 1 ? margin.left + plotWidth / 2 : margin.left + index * step,
      y: y(entry.value),
      entry,
    }));
    const pointString = points.map((point) => `${point.x},${point.y}`).join(" ");
    const baseline = margin.top + plotHeight;
    addSvgElement(svg, "polygon", {
      points: `${points[0].x},${baseline} ${pointString} ${points[points.length - 1].x},${baseline}`,
      class: "chart-area",
    });
    addSvgElement(svg, "polyline", { points: pointString, class: "chart-line", stroke: color });

    points.forEach((point) => {
      const circle = addSvgElement(svg, "circle", {
        cx: point.x, cy: point.y, r: 5, class: "chart-point", stroke: color,
      });
      const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
      title.textContent = `${point.entry.label}: ${point.entry.value} ${valueLabel}`;
      circle.appendChild(title);
      addSvgElement(svg, "text", {
        x: point.x, y: height - 12, "text-anchor": "middle", class: "chart-x-label",
      }, point.entry.label);
    });

    container.appendChild(svg);
  };

  const buildBarChart = (container, entries, maxValue, goalValue = null) => {
    container.replaceChildren();
    const width = 760;
    const height = 250;
    const margin = { top: 16, right: 18, bottom: 38, left: 42 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const max = Math.max(1, maxValue, ...entries.map((entry) => entry.value));
    const step = plotWidth / Math.max(1, entries.length);
    const barWidth = Math.min(42, step * 0.58);
    const baseline = margin.top + plotHeight;
    const svg = createSvg(width, height);
    addGradient(svg, "barFill", "#9cdbb8", "#477d61");

    for (let tick = 0; tick <= 4; tick += 1) {
      const value = Math.ceil((max * tick) / 4);
      const yPosition = margin.top + plotHeight - (plotHeight * tick) / 4;
      addSvgElement(svg, "line", {
        x1: margin.left, x2: width - margin.right, y1: yPosition, y2: yPosition, class: "chart-grid",
      });
      addSvgElement(svg, "text", {
        x: margin.left - 10, y: yPosition + 4, "text-anchor": "end", class: "chart-axis-label",
      }, String(value));
    }

    if (goalValue !== null) {
      const goalY = margin.top + plotHeight - (goalValue / max) * plotHeight;
      addSvgElement(svg, "line", {
        x1: margin.left, x2: width - margin.right, y1: goalY, y2: goalY, class: "goal-line",
      });
    }

    entries.forEach((entry, index) => {
      const barHeight = (entry.value / max) * plotHeight;
      const x = margin.left + index * step + (step - barWidth) / 2;
      const rect = addSvgElement(svg, "rect", {
        x, y: baseline - barHeight, width: barWidth, height: Math.max(0, barHeight), rx: 5, class: "chart-bar",
      });
      const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
      title.textContent = `${entry.label}: ${entry.value}${goalValue === null ? "" : ` ml (goal: ${goalValue} ml)`}`;
      rect.appendChild(title);
      addSvgElement(svg, "text", {
        x: x + barWidth / 2, y: height - 12, "text-anchor": "middle", class: "chart-x-label",
      }, entry.label);
    });

    container.appendChild(svg);
  };

  const makeDayEntries = (map, days) => {
    const entries = [];
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const date = new Date(todayLocal);
      date.setDate(todayLocal.getDate() - offset);
      entries.push({
        label: date.toLocaleDateString(undefined, { weekday: "short" }),
        value: map.get(dayKey(date)) || 0,
      });
    }
    return entries;
  };

  const makeMonthEntries = (map) => {
    const entries = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const month = new Date(todayLocal.getFullYear(), todayLocal.getMonth() - offset, 1);
      entries.push({
        label: month.toLocaleDateString(undefined, { month: "short" }),
        value: map.get(`${month.getFullYear()}-${month.getMonth()}`) || 0,
      });
    }
    return entries;
  };

  const render = () => {
    const weekStart = new Date(todayLocal);
    weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
    const nextWeek = new Date(weekStart);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const currentWeek = workouts.filter((workout) =>
      workout.date && workout.date >= weekStart && workout.date < nextWeek);
    const weeklyCount = currentWeek.length;
    const percent = Math.round((weeklyCount / weeklyGoal) * 100);
    const validWorkoutCount = workouts.length;
    const hasWorkouts = validWorkoutCount > 0;
    const hasDuration = workouts.some((workout) => workout.duration > 0);

    document.getElementById("totalWorkouts").textContent = validWorkoutCount.toLocaleString();
    document.getElementById("totalMinutes").textContent = Math.round(totalMinutes).toLocaleString();
    document.getElementById("averageDuration").textContent =
      validWorkoutCount ? (totalMinutes / validWorkoutCount).toLocaleString(undefined, { maximumFractionDigits: 1 }) : "0";
    document.getElementById("goalPercent").textContent = `${Math.min(percent, 100)}%`;
    document.getElementById("goalSummary").textContent = `${weeklyCount} of ${weeklyGoal} workouts this week`;
    document.getElementById("durationTotal").textContent =
      `${Math.round(totalMinutes).toLocaleString()} minutes recorded`;

    document.getElementById("workoutEmpty").hidden = hasWorkouts;
    document.getElementById("activityChart").hidden = !hasWorkouts;
    document.getElementById("durationEmpty").hidden = hasDuration;
    document.getElementById("durationChart").hidden = !hasDuration;

    const list = document.getElementById("goalList");
    list.replaceChildren();
    const goals = [
      {
        title: "Weekly workout goal",
        progress: weeklyCount,
        target: weeklyGoal,
        unit: "workouts",
        note: weeklyCount >= weeklyGoal ? "Weekly goal reached. Great work!" : `${Math.max(weeklyGoal - weeklyCount, 0)} more workout(s) to reach your goal.`,
      },
    ];
    if (activityGoal > 0) {
      const weeklyMinutes = currentWeek.reduce((sum, workout) => sum + workout.duration, 0);
      goals.push({
        title: "Weekly activity goal",
        progress: weeklyMinutes,
        target: activityGoal,
        unit: "minutes",
        note: weeklyMinutes >= activityGoal ? "Weekly activity goal reached. Great work!" : `${Math.max(activityGoal - weeklyMinutes, 0)} more minute(s) to reach your goal.`,
      });
    }
    if (personalGoal) {
      goals.push({
        title: personalGoal,
        progress: personalCompleted ? 1 : 0,
        target: 1,
        unit: personalCompleted ? "completed" : "in progress",
        note: personalCompleted ? "Personal goal marked complete." : "Update your goal status on Monitoring Progress.",
      });
    }
    goals.forEach((goal) => {
      const item = document.createElement("div");
      item.className = "goal-item";
      const heading = document.createElement("div");
      heading.className = "goal-heading";
      const title = document.createElement("strong");
      title.textContent = goal.title;
      const value = document.createElement("span");
      value.textContent = goal.unit === "completed" || goal.unit === "in progress"
        ? goal.unit
        : `${Math.round(goal.progress).toLocaleString()} / ${goal.target.toLocaleString()} ${goal.unit}`;
      heading.append(title, value);
      const track = document.createElement("div");
      track.className = "track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", goal.title);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      const fill = document.createElement("div");
      const progress = Math.min(100, (goal.progress / goal.target) * 100);
      fill.style.width = `${progress}%`;
      track.setAttribute("aria-valuenow", String(Math.round(progress)));
      track.appendChild(fill);
      const note = document.createElement("p");
      note.className = "goal-note";
      note.textContent = goal.note;
      item.append(heading, track, note);
      list.appendChild(item);
    });

    const water = readWater();
    document.getElementById("waterGoalLabel").textContent =
      `Daily goal: ${waterGoal.toLocaleString()} ml`;
    document.getElementById("waterEmpty").hidden = water.hasWaterEntries;
    document.getElementById("waterChart").hidden = !water.hasWaterEntries;
    const waterEntries = makeDayEntries(water.waterByDay, 7);
    buildBarChart(document.getElementById("waterChart"), waterEntries, waterGoal, waterGoal);
  };

  const updateWorkoutCharts = (range) => {
    const weekly = range === "weekly";
    const activityEntries = weekly
      ? makeDayEntries(new Map(workouts.reduce((map, workout) => {
          if (workout.date) {
            const key = dayKey(workout.date);
            map.set(key, (map.get(key) || 0) + 1);
          }
          return map;
        }, new Map())), 7)
      : makeMonthEntries(new Map(workouts.reduce((map, workout) => {
          if (workout.date) {
            const key = `${workout.date.getFullYear()}-${workout.date.getMonth()}`;
            map.set(key, (map.get(key) || 0) + 1);
          }
          return map;
        }, new Map())));
    const durationEntries = weekly
      ? makeDayEntries(new Map(workouts.reduce((map, workout) => {
          if (workout.date) {
            const key = dayKey(workout.date);
            map.set(key, (map.get(key) || 0) + workout.duration);
          }
          return map;
        }, new Map())), 7)
      : makeMonthEntries(new Map(workouts.reduce((map, workout) => {
          if (workout.date) {
            const key = `${workout.date.getFullYear()}-${workout.date.getMonth()}`;
            map.set(key, (map.get(key) || 0) + workout.duration);
          }
          return map;
        }, new Map())));
    document.getElementById("activityCaption").textContent = weekly
      ? "Workouts logged each day over the last 7 days"
      : "Workouts logged each month over the last 6 months";
    document.getElementById("durationCaption").textContent = weekly
      ? "Total workout minutes by day over the last 7 days"
      : "Total workout minutes by month over the last 6 months";
    if (workouts.length) {
      buildLineChart(document.getElementById("activityChart"), activityEntries, "workouts");
    }
    if (workouts.some((workout) => workout.duration > 0)) {
      buildBarChart(
        document.getElementById("durationChart"),
        durationEntries,
        Math.max(1, ...durationEntries.map((entry) => entry.value)),
      );
    }
  };

  document.querySelectorAll(".range-button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".range-button").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      updateWorkoutCharts(button.dataset.range);
    });
  });

  document.getElementById("menuButton").addEventListener("click", () => {
    const menu = document.getElementById("dropdownContent");
    const open = menu.classList.toggle("show");
    document.getElementById("menuButton").setAttribute("aria-expanded", String(open));
  });

  document.getElementById("signoutButton").addEventListener("click", () => {
    localStorage.setItem("isLoggedIn", "false");
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".menu-dropdown")) {
      document.getElementById("dropdownContent").classList.remove("show");
      document.getElementById("menuButton").setAttribute("aria-expanded", "false");
    }
  });

  const renderPage = () => {
    loadStoredData();
    render();
    const activeRange = document.querySelector(".range-button.is-active");
    updateWorkoutCharts(activeRange ? activeRange.dataset.range : "weekly");
  };
  window.addEventListener("focus", renderPage);
  window.addEventListener("storage", renderPage);
  renderPage();
})();
