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

    const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
    let workouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];

    workouts.push(workout);
    localStorage.setItem(currentUser + "_Workouts", JSON.stringify(workouts));

    workoutForm.reset();
    checkCustomExercise();
    
    message.textContent = "Workout logged successfully!";
    setTimeout(() => { message.textContent = ""; }, 3000);

    loadWorkouts();
});

// Load and render user's logged workouts matching fancy styling
function loadWorkouts() {
    const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
    let workouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];

    if (workouts.length === 0) {
        workoutList.innerHTML = '<p class="muted">No workouts logged yet. Log one to see your progress.</p>';
        return;
    }

    workoutList.innerHTML = "";
    workouts.slice().reverse().forEach(workout => {
        const row = document.createElement("div");
        row.className = "workout-row";
        row.style.padding = "15px 0";
        row.style.borderBottom = "1px solid #edf1eb";
        row.style.display = "flex";
        row.style.justifyContent = "space-between";
        row.style.alignItems = "flex-start";

        row.innerHTML = `
            <div>
                <div class="workout-name" style="font-weight: 700; font-size: 16px; color: #202820;">${workout.exerciseType}</div>
                <div class="workout-meta" style="font-size: 12px; color: #8a988d; margin-top: 4px;">
                    ${workout.date} · ${workout.duration} min · ${workout.distance} km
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

// Edit workout: Populate form with existing data and remove old entry
function editWorkout(id) {
    const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
    if (!savedWorkouts) return;

    let workouts = JSON.parse(savedWorkouts);
    const workoutToEdit = workouts.find(w => w.id === id);
    if (!workoutToEdit) return;

    const exerciseSelect = document.getElementById("exerciseType");
    const customGroup = document.getElementById("customExerciseGroup");
    const customInput = document.getElementById("customExercise");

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

    deleteWorkout(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Delete workout by ID with confirmation prompt
function deleteWorkout(id) {
    // Show a confirmation dialog box
    const userConfirmed = confirm("Are you sure you want to delete this workout?");
    
    // If the user clicks "OK", proceed with deletion
    if (userConfirmed) {
        const savedWorkouts = localStorage.getItem(currentUser + "_Workouts");
        if (savedWorkouts) {
            let workouts = JSON.parse(savedWorkouts);
            workouts = workouts.filter(w => w.id !== id);
            localStorage.setItem(currentUser + "_Workouts", JSON.stringify(workouts));
            loadWorkouts();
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