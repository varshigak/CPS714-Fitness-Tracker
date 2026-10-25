const currentUser = localStorage.getItem("currentUser");

if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

const today = new Date().toLocaleDateString("en-CA");
const storageKey = currentUser + "_Water_" + today;
const goalKey = currentUser + "_WaterGoal";

let entries = JSON.parse(localStorage.getItem(storageKey) || "[]");
let goal = Number(localStorage.getItem(goalKey)) || 2000;

const message = document.getElementById("message");

document.getElementById("todayLabel").textContent =
    new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric"
    });

document.getElementById("dailyGoal").value = goal;


function saveEntries() {
    localStorage.setItem(storageKey, JSON.stringify(entries));
    render();
}


function addWater(amount) {
    if (!Number.isInteger(amount) || amount < 1 || amount > 10000) {
        return;
    }

    entries.push({
        id: Date.now() + Math.random(),
        amount: amount,
        time: new Date().toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit"
        })
    });

    saveEntries();

    message.textContent = amount + " ml added!";
}


function render() {
    const total = entries.reduce((sum, item) => sum + item.amount, 0);

    const percent = Math.round(total / goal * 100);

    document.getElementById("totalAmount").textContent =
        total.toLocaleString();

    document.getElementById("goalDisplay").textContent =
        goal.toLocaleString();

    document.getElementById("percentText").textContent =
        percent + "% complete";

    document.getElementById("progressBar").style.width =
        Math.min(percent, 100) + "%";

    document.getElementById("waterFill").style.height =
        Math.min(percent, 100) + "%";

    document.getElementById("encouragement").textContent =
        total >= goal
            ? "Daily goal reached. Great work!"
            : "Every sip counts. You've got this!";

    const list = document.getElementById("waterList");

    list.replaceChildren();

    if (!entries.length) {
        const empty = document.createElement("p");

        empty.className = "muted";
        empty.textContent = "No water logged yet.";

        list.appendChild(empty);
    }

    entries.slice().reverse().forEach(entry => {
        const row = document.createElement("div");
        row.className = "water-entry";

        const info = document.createElement("div");

        const amount = document.createElement("div");
        amount.className = "entry-name";
        amount.textContent = "+ " + entry.amount + " ml";

        const time = document.createElement("div");
        time.className = "entry-time";
        time.textContent = entry.time;

        info.append(amount, time);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "remove-entry";
        remove.textContent = "Remove";

        remove.addEventListener("click", () => {
            entries = entries.filter(item => item.id !== entry.id);
            saveEntries();
        });

        row.append(info, remove);
        list.appendChild(row);
    });
}


document.querySelectorAll("[data-amount]").forEach(button => {
    button.addEventListener("click", () => {
        addWater(Number(button.dataset.amount));
    });
});


document.getElementById("waterForm").addEventListener("submit", event => {
    event.preventDefault();

    addWater(Number(document.getElementById("customAmount").value));

    event.target.reset();
});


document.getElementById("goalForm").addEventListener("submit", event => {
    event.preventDefault();

    const value = Number(document.getElementById("dailyGoal").value);

    if (value < 100 || value > 10000) {
        return;
    }

    goal = value;

    localStorage.setItem(goalKey, String(goal));

    message.textContent = "Daily goal updated!";

    render();
});


document.getElementById("clearToday").addEventListener("click", () => {
    if (entries.length && confirm("Clear today's water log?")) {
        entries = [];
        saveEntries();

        message.textContent = "Today's entries cleared.";
    }
});


document.getElementById("menuButton").addEventListener("click", () => {
    const menu = document.getElementById("dropdownContent");

    const open = menu.classList.toggle("show");

    document.getElementById("menuButton").setAttribute(
        "aria-expanded",
        String(open)
    );
});


document.getElementById("signoutButton").addEventListener("click", () => {
    localStorage.setItem("isLoggedIn", "false");
    localStorage.removeItem("currentUser");

    window.location.href = "login.html";
});


document.addEventListener("click", event => {
    if (!event.target.closest(".menu-dropdown")) {
        document.getElementById("dropdownContent").classList.remove("show");
    }
});


render();