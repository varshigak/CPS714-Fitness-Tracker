const routineForm = document.getElementById("routineForm");
const routineList = document.getElementById("routineList");
const exerciseList = document.getElementById("exerciseList");
const message = document.getElementById("message");
const currentUser = localStorage.getItem("currentUser");

if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

let exercises = [];

// Add exercise to routine
function addExercise() {
    const name = document.getElementById("exerciseName").value;
    const sets = document.getElementById("sets").value;
    const reps = document.getElementById("reps").value;
    if (!name.trim() || !sets || !reps || sets < 1 || reps < 1) {
        message.textContent = "Please enter all exercise details.";
        return;
    }
    const exercise = {
        name: name,
        sets: sets,
        reps: reps
    };
    exercises.push(exercise);
    document.getElementById("exerciseName").value = "";
    document.getElementById("sets").value = "";
    document.getElementById("reps").value = "";
    message.textContent = "";
    displayExercises();
}

// Display exercises added to routine
function displayExercises() {
    exerciseList.innerHTML = "";
    exercises.forEach(function(exercise, index) {
        const item = document.createElement("p");
        item.textContent = exercise.name + " - " +
            exercise.sets + " sets x " + exercise.reps + " reps ";
        const button = document.createElement("button");
        button.textContent = "Remove";
        button.className = "delete-btn";
        button.onclick = function() {
            exercises.splice(index, 1);
            displayExercises();
        };
        const card = document.createElement("div");
        card.className = "workout-card";
        card.appendChild(item);
        card.appendChild(button);
        exerciseList.appendChild(card);
    });
}

// Save routine
routineForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const name = document.getElementById("routineName").value;
    if (exercises.length === 0) {
        message.textContent = "Please add at least one exercise.";
        return;
    }
    const routine = {
        name: name,
        exercises: exercises
    };
    const savedRoutines = localStorage.getItem(currentUser + "_Routines");
    let routines = savedRoutines ? JSON.parse(savedRoutines) : [];
    routines.push(routine);
    localStorage.setItem(currentUser + "_Routines", JSON.stringify(routines));
    routineForm.reset();
    exercises = [];
    displayExercises();
    message.textContent = "Routine saved successfully!";
    loadRoutines();
});

// Display saved routines
function loadRoutines() {
    const savedRoutines = localStorage.getItem(currentUser + "_Routines");
    let routines = savedRoutines ? JSON.parse(savedRoutines) : [];
    routineList.innerHTML = "";
    if (routines.length === 0) {
        routineList.innerHTML = '<p class="empty-msg">No routines saved yet.</p>';
        return;
    }
    routines.forEach(function(routine, index) {
        const card = document.createElement("div");
        card.className = "workout-card";
        const heading = document.createElement("h3");
        heading.textContent = routine.name;
        card.appendChild(heading);
        routine.exercises.forEach(function(exercise) {
            const details = document.createElement("p");
            details.textContent = exercise.name + " - " +
                exercise.sets + " sets x " + exercise.reps + " reps";
            card.appendChild(details);
        });
        const button = document.createElement("button");
        button.textContent = "Delete";
        button.className = "delete-btn";
        button.onclick = function() {
            deleteRoutine(index);
        };
        card.appendChild(button);
        routineList.appendChild(card);
    });
}

// Delete routine
function deleteRoutine(index) {
    const savedRoutines = localStorage.getItem(currentUser + "_Routines");
    let routines = savedRoutines ? JSON.parse(savedRoutines) : [];
    routines.splice(index, 1);
    localStorage.setItem(currentUser + "_Routines", JSON.stringify(routines));
    loadRoutines();
}

// Sign out
function signOut() {
    localStorage.setItem("isLoggedIn", "false");
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// Toggle dropdown menu
function toggleMenu() {
    document.getElementById("dropdownContent").classList.toggle("show");
}

// Close menu if user clicks outside
window.onclick = function(event) {
    if (!event.target.matches(".menu-btn")) {
        document.getElementById("dropdownContent").classList.remove("show");
    }
};

loadRoutines();