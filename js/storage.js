
/* ==============================
   RESUMEX STORAGE MANAGER
============================== */

const USER_KEY = "resumex_users";
const SESSION_KEY = "resumex_session";


// Get all registered users
function getUsers() {

    try {

        const users = localStorage.getItem(USER_KEY);

        const parsedUsers = users ? JSON.parse(users) : [];

        return Array.isArray(parsedUsers) ? parsedUsers : [];

    } catch (error) {

        console.error("Unable to load users:", error);

        return [];

    }

}


// Save registered users
function saveUsers(users) {

    localStorage.setItem(
        USER_KEY,
        JSON.stringify(users)
    );

}


// Find user by email
function findUser(email) {

    const users = getUsers();

    return users.find(function (user) {

        return user.email === email.toLowerCase();

    });

}


// Create login session
function createSession(user, rememberMe) {

    const session = {

        id: user.id,

        name: user.name,

        email: user.email

    };


    // Clear previous sessions
    localStorage.removeItem(SESSION_KEY);

    sessionStorage.removeItem(SESSION_KEY);


    // Save session according to Remember Me
    if (rememberMe) {

        localStorage.setItem(
            SESSION_KEY,
            JSON.stringify(session)
        );

    } else {

        sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify(session)
        );

    }

}


// Get currently logged-in user
function getCurrentUser() {

    try {

        const savedSession =
            localStorage.getItem(SESSION_KEY) ||
            sessionStorage.getItem(SESSION_KEY);

        if (!savedSession) {

            return null;

        }

        const session = JSON.parse(savedSession);

        if (!session || !session.id) {

            return null;

        }

        return session;

    } catch (error) {

        console.error("Unable to load session:", error);

        return null;

    }

}


// Check whether user is logged in
function isLoggedIn() {

    return getCurrentUser() !== null;

}


// Redirect unauthenticated users
function redirectToLogin() {

    if (window.location.pathname.endsWith("/login.html")) {

        return;

    }

    window.location.replace("login.html");

}


// Logout user
function logoutUser() {

    // Remove both types of sessions
    localStorage.removeItem(SESSION_KEY);

    sessionStorage.removeItem(SESSION_KEY);

    // Prevent dashboard from remaining as the active history entry
    window.location.replace("login.html");

}


// Protect private pages
function protectPage() {

    // Check authentication immediately
    if (!isLoggedIn()) {

        redirectToLogin();

        return;

    }


    // Avoid registering multiple event listeners
    if (window.resumeXPageGuardInitialized) {

        return;

    }

    window.resumeXPageGuardInitialized = true;


    // Check authentication when browser restores a page
    window.addEventListener("pageshow", function () {

        if (!isLoggedIn()) {

            redirectToLogin();

        }

    });


    // Check authentication when user returns to the tab
    document.addEventListener("visibilitychange", function () {

        if (document.visibilityState === "visible" && !isLoggedIn()) {

            redirectToLogin();

        }

    });

}
