const userOptions = document.getElementById("userOptions");
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

// Show signup form
function showSignup() {
    userOptions.style.display = "none";
    signupForm.style.display = "block";
    loginForm.style.display = "none";
    message.textContent = "";
}

// Show login form
function showLogin() {
    userOptions.style.display = "none";
    signupForm.style.display = "none";
    loginForm.style.display = "block";
    message.textContent = "";
}

// Go back to main options
function goBack() {
    userOptions.style.display = "flex";
    signupForm.style.display = "none";
    loginForm.style.display = "none";
    message.textContent = "";
}

// Handle Sign Up (Validates password match and sets up initial profile)
signupForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("signupConfirmPassword").value;

    if (password !== confirmPassword) {
        message.style.color = "#dc3545";
        message.textContent = "Passwords do not match! Please check and try again.";
        return;
    }

    const existingUser = localStorage.getItem(email);
    if (existingUser) {
        message.style.color = "#dc3545";
        message.textContent = "Account already exists! Please sign in.";
        return;
    }

    // Save user credentials
    const userData = { name, email, password };
    localStorage.setItem(email, JSON.stringify(userData));
    
    // Save initial profile
    const initialProfile = {
        name: name,
        age: "",
        height: "",
        weight: "",
        fitnessLevel: ""
    };
    localStorage.setItem(email + "Profile", JSON.stringify(initialProfile));

    // Set current user session
    localStorage.setItem("currentUser", email);
    localStorage.setItem("isLoggedIn", "true");

    message.style.color = "#347c54";
    message.textContent = "Account created! Redirecting to your profile...";
    
    setTimeout(() => {
        window.location.href = "profile.html";
    }, 1000);
});

// Handle Sign In
loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    const savedUser = localStorage.getItem(email);

    if (!savedUser) {
        message.style.color = "#dc3545";
        message.textContent = "No account found with this email.";
        return;
    }

    const userData = JSON.parse(savedUser);

    if (userData.password !== password) {
        message.style.color = "#dc3545";
        message.textContent = "Incorrect password. Please try again.";
        return;
    }

    localStorage.setItem("currentUser", email);
    localStorage.setItem("isLoggedIn", "true");

    message.style.color = "#347c54";
    message.textContent = "Sign in successful! Redirecting...";

    setTimeout(() => {
        window.location.href = "profile.html";
    }, 1000);
});