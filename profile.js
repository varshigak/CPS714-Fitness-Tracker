const profileForm = document.getElementById("profileForm");
const message = document.getElementById("message");
const currentUser = localStorage.getItem("currentUser");

profileForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value;
    const age = document.getElementById("age").value;
    const height = document.getElementById("height").value;
    const weight = document.getElementById("weight").value;
    const fitnessLevel = document.getElementById("fitnessLevel").value;

    const profile = {
        name: name,
        age: age,
        height: height,
        weight: weight,
        fitnessLevel: fitnessLevel
    };

    // Save the profile for the current user in the browser.
    localStorage.setItem(currentUser + "Profile", JSON.stringify(profile));

    displayProfile(profile);

    message.textContent = "Profile saved successfully!";
});

function displayProfile(profile) {
    document.getElementById("displayName").textContent = profile.name;
    document.getElementById("displayAge").textContent = profile.age;
    document.getElementById("displayHeight").textContent = profile.height + " cm";
    document.getElementById("displayWeight").textContent = profile.weight + " kg";
    document.getElementById("displayFitnessLevel").textContent = profile.fitnessLevel;
}

function loadProfile() {
    const savedProfile = localStorage.getItem(currentUser + "Profile");

    if (savedProfile) {
        const profile = JSON.parse(savedProfile);

        document.getElementById("name").value = profile.name;
        document.getElementById("age").value = profile.age;
        document.getElementById("height").value = profile.height;
        document.getElementById("weight").value = profile.weight;
        document.getElementById("fitnessLevel").value = profile.fitnessLevel;

        displayProfile(profile);
    }
}

// Sign out
function signOut() {
    localStorage.setItem("isLoggedIn", "false");
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

loadProfile();
