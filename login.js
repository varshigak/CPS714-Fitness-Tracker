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

    // Get existing users or create an empty list
    const savedUsers = localStorage.getItem("users");
    let users = [];

    if (savedUsers) {
        users = JSON.parse(savedUsers);
    }

    // Add the new user
    users.push(user);

    // Save the updated list of users
    localStorage.setItem("users", JSON.stringify(users));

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
    const savedUsers = localStorage.getItem("users");

    // Check if the email and password match a saved user
    if (savedUsers) {
        const users = JSON.parse(savedUsers);
        let foundUser = null;

        for (let i = 0; i < users.length; i++) {
            if (email === users[i].email && password === users[i].password) {
                foundUser = users[i];
            }
        }

        // Log in the user and set current user
        if (foundUser) {
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("currentUser", foundUser.email);
            window.location.href = "profile.html";
        } else {
            message.textContent = "Incorrect email or password.";
        }
    } else {
        message.textContent = "No account found. Please sign up first.";
    }
});