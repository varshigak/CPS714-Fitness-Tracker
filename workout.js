const workoutForm = document.getElementById("workoutForm");
const workoutList = document.getElementById("workoutList");
const message = document.getElementById("message");
const currentUser = localStorage.getItem("currentUser");

// Redirect to login if user is not signed in
if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

// Show/hide custom text input when "Other" is selected
function checkCustomExercise() {
    const exerciseTypeSelect = document.getElementById("exerciseType");
    const customGroup = document.getElementById("customExerciseGroup");
    const customInput = document.getElementById("customExercise");

    if (exerciseTypeSelect.value === "Other") {
        customGroup.style.display = "block";
        customInput.required = true;
    } else {
        customGroup.style.display = "none";
        customInput.required = false;
        customInput.value = "";
    }
}

// Log new workout
workoutForm.addEventListener("submit", function(event) {
    event.preventDefault();

    let exerciseType = document.getElementById("exerciseType").value;
    
    // If 'Other' selected, use custom text input value
    if (exerciseType === "Other") {
        exerciseType = document.getElementById("customExercise").value.trim() || "Custom Exercise";
    }

    const sets = document.getElementById("sets").value || "0";
    const reps = document.getElementById("reps").value || "0";
    const weight = document.getElementById("weight").value || "0";
    const duration = document.getElementById("duration").value || "0";
    const distance = document.getElementById("distance").value || "0";

    const workout = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        exerciseType: exerciseType,
        sets: sets,
        reps: reps,
        weight: weight,
        duration: duration,
        distance: distance
    };

    // Get current user's saved workouts
    const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
    let workouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];

    workouts.push(workout);
    localStorage.setItem(currentUser + "_Workouts", JSON.stringify(workouts));

    workoutForm.reset();
    checkCustomExercise(); // Reset custom input visibility
    
    message.textContent = "Workout logged successfully!";
    setTimeout(() => { message.textContent = ""; }, 3000);

    loadWorkouts();
});

// Load and render user's logged workouts
function loadWorkouts() {
    const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
    let workouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];

    if (workouts.length === 0) {
        workoutList.innerHTML = '<p class="empty-msg">No workouts logged yet.</p>';
        return;
    }

    workoutList.innerHTML = "";
    workouts.slice().reverse().forEach(workout => {
        const card = document.createElement("div");
        card.className = "workout-card";
        card.innerHTML = `
            <h3>${workout.exerciseType} <span style="font-size:12px; color:#777; font-weight:normal;">(${workout.date})</span></h3>
            <p><strong>Sets:</strong> ${workout.sets} | <strong>Reps:</strong> ${workout.reps} | <strong>Weight:</strong> ${workout.weight} kg</p>
            <p><strong>Duration:</strong> ${workout.duration} mins | <strong>Distance:</strong> ${workout.distance} km</p>
            <button class="edit-btn" onclick="editWorkout(${workout.id})">Edit</button>
            <button class="delete-btn" onclick="deleteWorkout(${workout.id})">Delete</button>
        `;
        workoutList.appendChild(card);
    });
}

// Edit workout: Populate form with existing data and remove old entry
function editWorkout(id) {
    const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
    if (!savedWorkouts) return;

    let workouts = JSON.parse(savedWorkouts);
    const workoutToEdit = workouts.find(w => w.id === id);
    if (!workoutToEdit) return;

    // Populate form fields
    const exerciseSelect = document.getElementById("exerciseType");
    const customGroup = document.getElementById("customExerciseGroup");
    const customInput = document.getElementById("customExercise");

    // Check if it's in the dropdown options or custom
    let optionExists = false;
    for (let i = 0; i < exerciseSelect.options.length; i++) {
        if (exerciseSelect.options[i].value === workoutToEdit.exerciseType) {
            optionExists = true;
            break;
        }
    }

    if (optionExists) {
        exerciseSelect.value = workoutToEdit.exerciseType;
        customGroup.style.display = "none";
        customInput.required = false;
        customInput.value = "";
    } else {
        exerciseSelect.value = "Other";
        customGroup.style.display = "block";
        customInput.required = true;
        customInput.value = workoutToEdit.exerciseType;
    }

    document.getElementById("sets").value = workoutToEdit.sets;
    document.getElementById("reps").value = workoutToEdit.reps;
    document.getElementById("weight").value = workoutToEdit.weight;
    document.getElementById("duration").value = workoutToEdit.duration;
    document.getElementById("distance").value = workoutToEdit.distance;

    // Delete the old workout so saving submits it as an updated entry
    deleteWorkout(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Delete workout by ID
function deleteWorkout(id) {
    const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
    if (savedWorkouts) {
        let workouts = JSON.parse(savedWorkouts);
        workouts = workouts.filter(w => w.id !== id);
        localStorage.setItem(currentUser + "_Workouts", JSON.stringify(workouts));
        loadWorkouts();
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

loadWorkouts();