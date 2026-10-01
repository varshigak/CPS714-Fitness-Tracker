const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const userOptions = document.getElementById("userOptions");
const message = document.getElementById("message");


// Show sign up form
function showSignup() {
    userOptions.style.display = "none";
    signupForm.style.display = "block";
    loginForm.style.display = "none";
    message.textContent = "";
}

// Show sign in form
function showLogin() {
    userOptions.style.display = "none";
    loginForm.style.display = "block";
    signupForm.style.display = "none";
    message.textContent = "";
}

// Go back and allow user to either sign up or sign in
function goBack() {
    signupForm.style.display = "none";
    loginForm.style.display = "none";
    userOptions.style.display = "block";
    message.textContent = "";
}

// Sign up
signupForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    const user = {
        name: name,
        email: email,
        password: password
    };

    localStorage.setItem("user", JSON.stringify(user));
    signupForm.reset();
    signupForm.style.display = "none";
    loginForm.style.display = "block";
    message.textContent = "Account created! Please sign in.";
});

// Log in
loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
        const user = JSON.parse(savedUser);
        if (email === user.email && password === user.password) {
            localStorage.setItem("isLoggedIn", "true");
            window.location.href = "profile.html";
        } else {
            message.textContent = "Incorrect email or password.";
        }
    } else {
        message.textContent = "No account found. Please sign up first.";
    }
});