const profileForm = document.getElementById("profileForm");
const message = document.getElementById("message");
const currentUser = localStorage.getItem("currentUser");

// Redirect to login if user is not signed in
if (!currentUser || localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

profileForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value;
    const age = document.getElementById("age").value;
    const height = document.getElementById("height").value;
    const weight = Number(document.getElementById("weight").value);
    const fitnessLevel = document.getElementById("fitnessLevel").value;

    const profile = {
        name: name,
        age: age,
        height: height,
        weight: weight,
        fitnessLevel: fitnessLevel
    };

    // 1. Save updated profile
    localStorage.setItem(currentUser + "Profile", JSON.stringify(profile));

    // 2. Also log updated weight in weight tracking history so profile & weight tracking remain perfectly synced
    const savedWeights = localStorage.getItem(currentUser + "_Weights");
    let weights = savedWeights ? JSON.parse(savedWeights) : [];
    
    // Add new weight entry if weight changed or no entry exists
    if (weights.length === 0 || weights[weights.length - 1].weight !== weight) {
        weights.push({
            id: Date.now(),
            date: new Date().toLocaleDateString() + " (Profile)",
            weight: weight
        });
        localStorage.setItem(currentUser + "_Weights", JSON.stringify(weights));
    }

    displayProfile(profile);

    message.textContent = "Profile saved & weight synced!";
    setTimeout(() => { message.textContent = ""; }, 3000);
});

function displayProfile(profile) {
    document.getElementById("displayName").textContent = profile.name || "-";
    document.getElementById("displayAge").textContent = profile.age ? profile.age + " yrs" : "-";
    document.getElementById("displayHeight").textContent = profile.height ? profile.height + " cm" : "-";
    document.getElementById("displayWeight").textContent = profile.weight ? profile.weight + " kg" : "-";
    document.getElementById("displayFitnessLevel").textContent = profile.fitnessLevel || "-";
}

function loadProfile() {
    const savedProfile = localStorage.getItem(currentUser + "Profile");

    if (savedProfile) {
        const profile = JSON.parse(savedProfile);

        document.getElementById("name").value = profile.name || "";
        document.getElementById("age").value = profile.age || "";
        document.getElementById("height").value = profile.height || "";
        document.getElementById("weight").value = profile.weight || "";
        document.getElementById("fitnessLevel").value = profile.fitnessLevel || "";

        displayProfile(profile);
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

loadProfile();