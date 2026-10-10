const workoutList = document.getElementById("workoutList");
const currentUser = localStorage.getItem("currentUser");

// Redirect to login if user is not signed in
if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

// Load workout history for the current user
function loadWorkoutHistory() {
    const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
    const workouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];

    workoutList.innerHTML = "";

    if (workouts.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-msg";
        emptyMessage.textContent = "No workouts logged yet.";
        workoutList.appendChild(emptyMessage);
        return;
    }

    // Display most recently logged workouts first
    workouts.slice().reverse().forEach(function(workout) {
        const card = document.createElement("div");
        card.className = "workout-card";
        const heading = document.createElement("h3");
        heading.textContent = workout.exerciseType + " (" + workout.date + ")";
        const strengthDetails = document.createElement("p");
        strengthDetails.textContent = "Sets: " + workout.sets + " | Reps: " + workout.reps + " | Weight: " + workout.weight + " kg";
        const activityDetails = document.createElement("p");
        activityDetails.textContent = "Duration: " + workout.duration + " mins" + " | Distance: " + workout.distance + " km";
        card.appendChild(heading);
        card.appendChild(strengthDetails);
        card.appendChild(activityDetails);
        workoutList.appendChild(card);
    });
}

// Sign out
function signOut() {
    localStorage.setItem("isLoggedIn", "false");
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// Toggle the dropdown menu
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
