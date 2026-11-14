const reminderForm = document.getElementById("reminderForm");
const reminderList = document.getElementById("reminderList");
const message = document.getElementById("message");
const currentUser = localStorage.getItem("currentUser");

if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

const storageKey = currentUser + "_Reminders";
let reminders = JSON.parse(localStorage.getItem(storageKey) || "[]");

// Create a reminder
reminderForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const name = document.getElementById("reminderName").value.trim();
    const type = document.getElementById("reminderType").value;
    const date = document.getElementById("reminderDate").value;
    const time = document.getElementById("reminderTime").value;
    const reminderDate = new Date(date + "T" + time);
    if (!name || reminderDate <= new Date()) {
        message.textContent = "Please enter a valid future date and time.";
        message.style.color = "#dc3545";
        return;
    }
    const reminder = {
        id: Date.now(),
        name: name,
        type: type,
        date: date,
        time: time,
        notified: false
    };
    reminders.push(reminder);
    saveReminders();
    reminderForm.reset();
    message.textContent = "Reminder saved successfully!";
    message.style.color = "#347c54";
});

function saveReminders() {
    localStorage.setItem(storageKey, JSON.stringify(reminders));
    loadReminders();
}

// Display saved reminders
function loadReminders() {
    reminderList.innerHTML = "";
    if (reminders.length === 0) {
        reminderList.innerHTML = '<p class="muted">No reminders saved yet.</p>';
        return;
    }
    reminders.forEach(function(reminder) {
        const row = document.createElement("div");
        row.className = "reminder-row";
        const details = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = reminder.name;
        const info = document.createElement("p");
        info.textContent = reminder.type + " • " + reminder.date + " " + reminder.time;
        const status = document.createElement("small");
        const reminderDate = new Date(reminder.date + "T" + reminder.time);
        if (reminder.notified) {
            status.textContent = "Notified";
        } else if (reminderDate <= new Date()) {
            status.textContent = "Due";
        } else {
            status.textContent = "Upcoming";
        }
        details.append(title, info, status);
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", function() {
            deleteReminder(reminder.id);
        });
        row.append(details, deleteButton);
        reminderList.appendChild(row);
    });
}

function deleteReminder(id) {
    reminders = reminders.filter(function(reminder) {
        return reminder.id !== id;
    });
    saveReminders();
}

// Check if any reminders are due
function checkReminders() {
    if (localStorage.getItem("isLoggedIn") !== "true" ||
        localStorage.getItem("currentUser") !== currentUser) {
        return;
    }
    const now = new Date();
    let updated = false;
    reminders.forEach(function(reminder) {
        const reminderDate = new Date(reminder.date + "T" + reminder.time);
        if (!reminder.notified && reminderDate <= now) {
            alert("Fitness Reminder: " + reminder.name);
            reminder.notified = true;
            updated = true;
        }
    });
    if (updated) {
        saveReminders();
    }
}

// Check every 30 seconds
setInterval(checkReminders, 30000);

function signOut() {
    localStorage.setItem("isLoggedIn", "false");
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

function toggleMenu() {
    document.getElementById("dropdownContent").classList.toggle("show");
}

window.onclick = function(event) {
    if (!event.target.closest(".menu-dropdown")) {
        document.getElementById("dropdownContent").classList.remove("show");
    }
};

loadReminders();
checkReminders();