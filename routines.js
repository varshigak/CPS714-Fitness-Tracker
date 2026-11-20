const routineForm = document.getElementById("routineForm");
const routineList = document.getElementById("routineList");
const exerciseList = document.getElementById("exerciseList");
const message = document.getElementById("message");
const currentUser = localStorage.getItem("currentUser");

if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

let currentExercises = [];
let editingIndex = null; // Track if we are editing an existing routine

// Add exercise to current routine draft
function addExercise() {
    const name = document.getElementById("exerciseName").value;
    const sets = document.getElementById("sets").value;
    const reps = document.getElementById("reps").value;
    
    if (!name.trim() || !sets || !reps || sets < 1 || reps < 1) {
        message.style.color = "#dc3545";
        message.textContent = "Please enter valid exercise details, sets, and reps.";
        return;
    }
    
    currentExercises.push({
        name: name,
        sets: sets,
        reps: reps
    });
    
    document.getElementById("exerciseName").value = "";
    document.getElementById("sets").value = "";
    document.getElementById("reps").value = "";
    message.textContent = "";
    
    displayExercises();
}

// Display exercises added to current draft routine
function displayExercises() {
    exerciseList.innerHTML = "";
    
    if (currentExercises.length === 0) {
        return;
    }

    currentExercises.forEach(function(exercise, index) {
        const item = document.createElement("div");
        item.style.display = "flex";
        item.style.justifyContent = "space-between";
        item.style.alignItems = "center";
        item.style.padding = "10px 14px";
        item.style.background = "#f6f8f5";
        item.style.borderRadius = "8px";
        item.style.marginBottom = "8px";
        item.style.fontSize = "14px";

        item.innerHTML = `
            <span><strong>${exercise.name}</strong> — ${exercise.sets} sets × ${exercise.reps} reps</span>
            <button type="button" onclick="removeExercise(${index})" style="background: #dc3545; color: white; border: none; padding: 4px 8px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 700;">Remove</button>
        `;
        exerciseList.appendChild(item);
    });
}

function removeExercise(index) {
    currentExercises.splice(index, 1);
    displayExercises();
}

// Save or Update Routine
routineForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const name = document.getElementById("routineName").value;
    
    if (currentExercises.length === 0) {
        message.style.color = "#dc3545";
        message.textContent = "Please add at least one exercise.";
        return;
    }
    
    const savedRoutines = localStorage.getItem(currentUser + "_Routines");
    let routines = savedRoutines ? JSON.parse(savedRoutines) : [];
    
    if (editingIndex !== null) {
        // Update existing routine
        routines[editingIndex] = {
            name: name,
            exercises: [...currentExercises]
        };
        editingIndex = null;
        document.querySelector("#routineForm button[type='submit']").textContent = "Save Routine";
    } else {
        // Create new routine
        routines.push({
            name: name,
            exercises: [...currentExercises]
        });
    }
    
    localStorage.setItem(currentUser + "_Routines", JSON.stringify(routines));
    
    routineForm.reset();
    currentExercises = [];
    displayExercises();
    
    message.style.color = "#347c54";
    message.textContent = editingIndex !== null ? "Routine updated successfully!" : "Routine saved successfully!";
    setTimeout(() => { message.textContent = ""; }, 3000);
    
    loadRoutines();
});

// Display saved routines with matching Workout Tracker Edit/Delete button styles
function loadRoutines() {
    const savedRoutines = localStorage.getItem(currentUser + "_Routines");
    let routines = savedRoutines ? JSON.parse(savedRoutines) : [];
    
    routineList.innerHTML = "";
    
    if (routines.length === 0) {
        routineList.innerHTML = '<p class="muted">No routines saved yet. Create one to get started.</p>';
        return;
    }
    
    routines.forEach(function(routine, index) {
        const card = document.createElement("div");
        card.style.padding = "15px 0";
        card.style.borderBottom = "1px solid #edf1eb";
        card.style.display = "flex";
        card.style.justifyContent = "space-between";
        card.style.alignItems = "flex-start";

        let exercisesHtml = routine.exercises.map(ex => `<div style="font-size: 13px; color: #445048; margin-top: 4px;">• ${ex.name} — ${ex.sets} sets × ${ex.reps} reps</div>`).join("");

        card.innerHTML = `
            <div>
                <div style="font-weight: 700; font-size: 16px; color: #202820; margin-bottom: 4px;">${routine.name}</div>
                ${exercisesHtml}
            </div>
            <div style="display: flex; gap: 8px;">
                <button type="button" onclick="editRoutine(${index})" style="background: #ffc107; color: #222; border: none; padding: 6px 10px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 700;">Edit</button>
                <button type="button" onclick="deleteRoutine(${index})" style="background: #dc3545; color: white; border: none; padding: 6px 10px; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 700;">Delete</button>
            </div>
        `;
        
        routineList.appendChild(card);
    });
}

// Populate form to edit a routine
window.editRoutine = function(index) {
    const savedRoutines = localStorage.getItem(currentUser + "_Routines");
    let routines = savedRoutines ? JSON.parse(savedRoutines) : [];
    const routine = routines[index];
    
    if (routine) {
        document.getElementById("routineName").value = routine.name;
        currentExercises = [...routine.exercises];
        displayExercises();
        editingIndex = index;
        document.querySelector("#routineForm button[type='submit']").textContent = "Update Routine";
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Delete routine with confirmation prompt (Sprint 3 safety standard)
window.deleteRoutine = function(index) {
    const userConfirmed = confirm("Are you sure you want to delete this workout routine?");
    if (userConfirmed) {
        const savedRoutines = localStorage.getItem(currentUser + "_Routines");
        let routines = savedRoutines ? JSON.parse(savedRoutines) : [];
        routines.splice(index, 1);
        localStorage.setItem(currentUser + "_Routines", JSON.stringify(routines));
        loadRoutines();
    }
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
        const dropdowns = document.getElementsByClassName("dropdown-content");
        for (let i = 0; i < dropdowns.length; i++) {
            let openDropdown = dropdowns[i];
            if (openDropdown.classList.contains('show')) {
                openDropdown.classList.remove('show');
            }
        }
    }
};

loadRoutines();