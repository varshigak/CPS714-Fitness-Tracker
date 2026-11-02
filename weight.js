const weightForm = document.getElementById("weightForm");
const weightList = document.getElementById("weightList");
const message = document.getElementById("message");
const currentUser = localStorage.getItem("currentUser");

// Redirect to login if user is not signed in
if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

// Log new weight entry & sync with User Profile
weightForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const weightValue = Number(document.getElementById("weightInput").value);
    const dateToday = new Date().toLocaleDateString();

    const weightEntry = {
        id: Date.now(),
        date: dateToday,
        weight: weightValue
    };

    // 1. Save to weight history log
    const savedWeights = localStorage.getItem(currentUser + "_Weights");
    let weights = savedWeights ? JSON.parse(savedWeights) : [];
    weights.push(weightEntry);
    localStorage.setItem(currentUser + "_Weights", JSON.stringify(weights));

    // 2. Automatically update the User Profile weight so profile & tracking stay connected
    const profileKey = currentUser + "Profile";
    const savedProfile = localStorage.getItem(profileKey);
    if (savedProfile) {
        let profile = JSON.parse(savedProfile);
        profile.weight = weightValue; // Update profile weight to latest log
        localStorage.setItem(profileKey, JSON.stringify(profile));
    }

    weightForm.reset();
    message.textContent = "Weight logged & profile updated successfully!";
    setTimeout(() => { message.textContent = ""; }, 3000);

    loadWeights();
});

// Load, calculate stats, and render weight history
function loadWeights() {
    const savedWeights = localStorage.getItem(currentUser + "_Weights");
    let weights = savedWeights ? JSON.parse(savedWeights) : [];

    // If no weight logs exist yet, check if there's a weight saved in the User Profile
    if (weights.length === 0) {
        const profileKey = currentUser + "Profile";
        const savedProfile = localStorage.getItem(profileKey);
        if (savedProfile) {
            let profile = JSON.parse(savedProfile);
            if (profile.weight) {
                // Seed initial weight entry from profile
                const initialEntry = {
                    id: Date.now(),
                    date: "Initial (Profile)",
                    weight: Number(profile.weight)
                };
                weights.push(initialEntry);
                localStorage.setItem(currentUser + "_Weights", JSON.stringify(weights));
            }
        }
    }

    // Update Stats Display
    const latestEl = document.getElementById("latestWeight");
    const startingEl = document.getElementById("startingWeight");
    const changeEl = document.getElementById("weightChange");

    if (weights.length > 0) {
        const latest = weights[weights.length - 1].weight;
        const starting = weights[0].weight;
        const diff = (latest - starting).toFixed(1);

        latestEl.innerHTML = latest + ' <small>kg</small>';
        startingEl.innerHTML = starting + ' <small>kg</small>';
        changeEl.innerHTML = (diff > 0 ? "+" + diff : diff) + ' <small>kg</small>';
    } else {
        latestEl.innerHTML = '- <small>kg</small>';
        startingEl.innerHTML = '- <small>kg</small>';
        changeEl.innerHTML = '0.0 <small>kg</small>';
    }

    if (weights.length === 0) {
        weightList.innerHTML = '<p class="muted">No weight entries recorded yet. Log one to see your progress.</p>';
        return;
    }

    weightList.innerHTML = "";
    weights.slice().reverse().forEach(entry => {
        const row = document.createElement("div");
        row.className = "workout-row";
        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.alignItems = "center";
        row.style.padding = "15px 0";
        row.style.borderBottom = "1px solid #edf1eb";

        row.innerHTML = `
            <div>
                <div class="workout-name" style="font-weight: 700; font-size: 16px;">${entry.weight} kg</div>
                <div class="workout-meta" style="font-size: 12px; color: #8a988d; margin-top: 4px;">Logged on ${entry.date}</div>
            </div>
            <button onclick="deleteWeight(${entry.id})" style="background: #dc3545; color: white; border: none; padding: 6px 12px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 700;">Delete</button>
        `;
        weightList.appendChild(row);
    });
}

// Delete weight entry by ID
function deleteWeight(id) {
    const savedWeights = localStorage.getItem(currentUser + "_Weights");
    if (savedWeights) {
        let weights = JSON.parse(savedWeights);
        weights = weights.filter(w => w.id !== id);
        localStorage.setItem(currentUser + "_Weights", JSON.stringify(weights));
        loadWeights();
    }
}

// Sign out function
function signOut() {
    localStorage.setItem("isLoggedIn", "false");
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// Toggle Hamburger Menu
function toggleMenu() {
    document.getElementById("dropdownContent").classList.toggle("show");
}

// Close dropdown when clicking outside
window.onclick = function(event) {
    if (!event.target.matches('.menu-btn')) {
        const dropdowns = document.getElementsByClassName("dropdown-content");
        for (let i = 0; i < dropdowns.length; i++) {
            let openDropdown = dropdowns[i];
            if (openDropdown.classList.contains('show')) {
                openDropdown.classList.remove('show');
            }
        }
    }
};

loadWeights();