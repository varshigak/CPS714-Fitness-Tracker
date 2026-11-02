const workoutList = document.getElementById("workoutList");
const currentUser = localStorage.getItem("currentUser");

// Redirect to login if user is not signed in
if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

// Load and render user's workout history matching fancy card styling
function loadWorkoutHistory() {
    const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
    const workouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];

    workoutList.innerHTML = "";

    if (workouts.length === 0) {
        workoutList.innerHTML = '<p class="muted">No workouts logged yet. Log one to see your progress.</p>';
        return;
    }

    // Display most recently logged workouts first
    workouts.slice().reverse().forEach(function(workout) {
        const row = document.createElement("div");
        row.className = "workout-row";
        row.style.padding = "16px 0";
        row.style.borderBottom = "1px solid #edf1eb";
        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.alignItems = "flex-start";

        row.innerHTML = `
            <div>
                <div class="workout-name" style="font-weight: 700; font-size: 16px; color: #202820;">${workout.exerciseType}</div>
                <div class="workout-meta" style="font-size: 12px; color: #8a988d; margin-top: 4px;">
                    Logged on ${workout.date} · ${workout.duration} min · ${workout.distance} km
                </div>
                <div style="font-size: 13px; color: #445048; margin-top: 6px;">
                    Sets: ${workout.sets} | Reps: ${workout.reps} | Weight: ${workout.weight} kg
                </div>
            </div>
            <div style="display: flex; gap: 8px;">
                <button onclick="editWorkout(${workout.id})" style="background: #ffc107; color: #222; border: none; padding: 6px 10px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 700;">Edit</button>
                <button onclick="deleteWorkout(${workout.id})" style="background: #dc3545; color: white; border: none; padding: 6px 10px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 700;">Delete</button>
            </div>
        `;
        workoutList.appendChild(row);
    });
}

// Edit workout: Redirect to workout.html and trigger edit mode
function editWorkout(id) {
    // Save target workout ID in session storage and redirect to Workout Tracker
    sessionStorage.setItem("editWorkoutId", id);
    window.location.href = "workout.html";
}

// Delete workout by ID with confirmation prompt
function deleteWorkout(id) {
    const userConfirmed = confirm("Are you sure you want to delete this workout?");
    if (userConfirmed) {
        const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
        if (savedWorkouts) {
            let workouts = JSON.parse(savedWorkouts);
            workouts = workouts.filter(w => w.id !== id);
            localStorage.setItem(currentUser + "_Workouts", JSON.stringify(workouts));
            loadWorkoutHistory();
        }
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

// Close menu if user clicks outside of it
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

loadWorkoutHistory();