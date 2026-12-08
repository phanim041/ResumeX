
/* ==============================
   RESUMEX AUTHENTICATION
============================== */


// Hash password using Web Crypto API
async function hashPassword(password) {

    const encoder = new TextEncoder();

    const passwordData = encoder.encode(password);

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        passwordData
    );

    const hashArray = Array.from(new Uint8Array(hashBuffer));

    return hashArray.map(function (byte) {

        return byte.toString(16).padStart(2, "0");

    }).join("");

}


// Validate password strength
function isStrongPassword(password) {

    const passwordPattern =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    return passwordPattern.test(password);

}


// Display form messages
function showMessage(element, message, type) {

    element.textContent = message;

    element.className = "form-message " + type;

}


// Password visibility toggle
const passwordButtons = document.querySelectorAll(".toggle-password");

passwordButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const targetId = button.dataset.target;

        const passwordInput = document.getElementById(targetId);

        if (passwordInput.type === "password") {

            passwordInput.type = "text";

            button.textContent = "Hide";

        } else {

            passwordInput.type = "password";

            button.textContent = "Show";

        }

    });

});


// ==============================
// REGISTRATION
// ==============================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    // Prevent already logged-in users from registering again
    if (isLoggedIn()) {

        window.location.replace("dashboard.html");

    }

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();

        const email = document.getElementById("email").value.trim().toLowerCase();

        const password = document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const registerButton =
            document.getElementById("registerButton");

        const message =
            document.getElementById("registerMessage");

        const nameError = document.getElementById("nameError");

        const emailError = document.getElementById("emailError");

        const passwordError = document.getElementById("passwordError");

        const confirmPasswordError =
            document.getElementById("confirmPasswordError");


        // Clear previous errors
        nameError.textContent = "";
        emailError.textContent = "";
        passwordError.textContent = "";
        confirmPasswordError.textContent = "";
        message.textContent = "";


        // Name validation
        if (name.length < 3) {

            nameError.textContent =
                "Name must contain at least 3 characters.";

            return;

        }


        // Email validation
        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            emailError.textContent =
                "Please enter a valid email address.";

            return;

        }


        // Duplicate email checking
        if (findUser(email)) {

            emailError.textContent =
                "This email is already registered.";

            return;

        }


        // Password validation
        if (!isStrongPassword(password)) {

            passwordError.textContent =
                "Password must contain uppercase, lowercase, number, special character and at least 8 characters.";

            return;

        }


        // Confirm password validation
        if (password !== confirmPassword) {

            confirmPasswordError.textContent =
                "Passwords do not match.";

            return;

        }


        try {

            registerButton.disabled = true;

            registerButton.textContent = "Creating Account...";

            const passwordHash = await hashPassword(password);

            const users = getUsers();

            const newUser = {

                id: crypto.randomUUID(),

                name: name,

                email: email,

                passwordHash: passwordHash,

                createdAt: new Date().toISOString()

            };


            users.push(newUser);

            saveUsers(users);


            // Automatically log in after successful registration
            createSession(newUser, true);

            showMessage(
                message,
                "Account created successfully! Redirecting...",
                "success"
            );

            setTimeout(function () {

                window.location.href = "dashboard.html";

            }, 1000);


        } catch (error) {

            console.error("Registration failed:", error);

            showMessage(
                message,
                "Unable to create account. Please try again.",
                "error"
            );

            registerButton.disabled = false;

            registerButton.textContent = "Create Account";

        }

    });

}


// ==============================
// LOGIN
// ==============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    if (isLoggedIn()) {

        window.location.replace("dashboard.html");

    }


    const loginEmail = document.getElementById("loginEmail");

    const loginPassword = document.getElementById("loginPassword");

    const rememberedEmail = localStorage.getItem("resumex_remembered_email");

    if (rememberedEmail) {

        loginEmail.value = rememberedEmail;

        document.getElementById("rememberMe").checked = true;

    }


    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = loginEmail.value.trim().toLowerCase();

        const password = loginPassword.value;

        const rememberMe =
            document.getElementById("rememberMe").checked;

        const loginButton = document.getElementById("loginButton");

        const message = document.getElementById("loginMessage");


        message.textContent = "";

        message.className = "form-message";


        if (!email || !password) {

            showMessage(
                message,
                "Please enter your email and password.",
                "error"
            );

            return;

        }


        try {

            loginButton.disabled = true;

            loginButton.textContent = "Logging in...";


            const user = findUser(email);

            if (!user) {

                throw new Error("Invalid email or password.");

            }


            const passwordHash = await hashPassword(password);

            if (passwordHash !== user.passwordHash) {

                throw new Error("Invalid email or password.");

            }


            // Save or remove remembered email
            if (rememberMe) {

                localStorage.setItem(
                    "resumex_remembered_email",
                    email
                );

            } else {

                localStorage.removeItem(
                    "resumex_remembered_email"
                );

            }


            // Create user session
            createSession(user, rememberMe);


            showMessage(
                message,
                "Login successful! Redirecting...",
                "success"
            );


            setTimeout(function () {

                window.location.href = "dashboard.html";

            }, 800);


        } catch (error) {

            showMessage(
                message,
                error.message,
                "error"
            );

            loginButton.disabled = false;

            loginButton.textContent = "Login";

        }

    });

}
