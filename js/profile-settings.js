/* =========================================
   RESUMEX - ACCOUNT & PROFILE SETTINGS
   UPDATED NAVIGATION FIX
========================================= */

(function () {

    "use strict";

    // =====================================
    // 1. CURRENT USER
    // =====================================

    let currentUser = getCurrentUser();

    if (!currentUser) {
        return;
    }

    const profilePage = document.getElementById("profilePage");

    if (!profilePage) {
        return;
    }


    // =====================================
    // 2. TEMPLATE OPTIONS
    // =====================================

    const TEMPLATE_OPTIONS = [
        { value: "orange", label: "Orange Profile" },
        { value: "navy", label: "Navy Sidebar" },
        { value: "teal", label: "Teal Fresher" },
        { value: "blue", label: "Blue Programmer" },
        { value: "charcoal", label: "Charcoal Timeline" },
        { value: "classic", label: "Classic Lines" },
        { value: "purple", label: "Purple Designer" },
        { value: "paper", label: "Fresher Navy" },
        { value: "minimal", label: "Minimal Orange" },
        { value: "diagonal", label: "Dark Diagonal" }
    ];


    // =====================================
    // 3. HELPER FUNCTIONS
    // =====================================

    function getLatestUser() {

        const users = getUsers();

        return users.find(function (user) {

            return user.id === currentUser.id;

        }) || null;

    }


    function showSettingsMessage(element, message, type) {

        if (!element) {
            return;
        }

        element.textContent = message;
        element.className = "settings-message " + type;

    }


    function formatAccountDate(dateValue) {

        if (!dateValue) {
            return "Not available";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    }


    function isValidEmail(email) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    }


    function isStrongPassword(password) {

        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(password);

    }


    async function createPasswordHash(password) {

        const encoder = new TextEncoder();

        const passwordData = encoder.encode(password);

        const hashBuffer = await crypto.subtle.digest(
            "SHA-256",
            passwordData
        );

        const hashArray = Array.from(
            new Uint8Array(hashBuffer)
        );

        return hashArray.map(function (byte) {

            return byte.toString(16).padStart(2, "0");

        }).join("");

    }


    // =====================================
    // 4. UPDATE ACTIVE SESSION
    // =====================================

    function updateActiveSession(user) {

        const localSession = localStorage.getItem(
            "resumex_session"
        );

        const tabSession = sessionStorage.getItem(
            "resumex_session"
        );

        let session = null;
        let sessionType = null;

        try {

            if (localSession) {

                session = JSON.parse(localSession);
                sessionType = "local";

            } else if (tabSession) {

                session = JSON.parse(tabSession);
                sessionType = "session";

            }

        } catch (error) {

            console.error(
                "Unable to read active session:",
                error
            );

            return false;

        }

        if (!session || session.id !== user.id) {
            return false;
        }

        session.name = user.name;
        session.email = user.email;

        if (sessionType === "local") {

            localStorage.setItem(
                "resumex_session",
                JSON.stringify(session)
            );

        } else {

            sessionStorage.setItem(
                "resumex_session",
                JSON.stringify(session)
            );

        }

        currentUser = session;

        return true;

    }


    // =====================================
    // 5. PROFILE AVATAR DISPLAY
    // =====================================

    function updateAvatar(element, user) {

        if (!element) {
            return;
        }

        element.replaceChildren();

        if (user.profilePhoto) {

            const image = document.createElement("img");

            image.src = user.profilePhoto;
            image.alt = "Profile photo";

            element.appendChild(image);

        } else {

            const firstLetter = (user.name || "U")
                .trim()
                .charAt(0)
                .toUpperCase() || "U";

            element.textContent = firstLetter;

        }

    }


    function updateProfileDisplay(user) {

        const name = user.name || "User";
        const email = user.email || "";

        const welcomeName = document.getElementById(
            "welcomeName"
        );

        const headerName = document.getElementById(
            "headerName"
        );

        const headerAvatar = document.getElementById(
            "headerAvatar"
        );

        const profileAvatar = document.getElementById(
            "profileAvatar"
        );

        const profileName = document.getElementById(
            "profileName"
        );

        const profileEmail = document.getElementById(
            "profileEmail"
        );

        const profileFullName = document.getElementById(
            "profileFullName"
        );

        const profileEmailDetails = document.getElementById(
            "profileEmailDetails"
        );

        if (welcomeName) {
            welcomeName.textContent = name;
        }

        if (headerName) {
            headerName.textContent = name;
        }

        if (profileName) {
            profileName.textContent = name;
        }

        if (profileEmail) {
            profileEmail.textContent = email;
        }

        if (profileFullName) {
            profileFullName.textContent = name;
        }

        if (profileEmailDetails) {
            profileEmailDetails.textContent = email;
        }

        updateAvatar(headerAvatar, user);
        updateAvatar(profileAvatar, user);

    }


    // =====================================
    // 6. CREATE SETTINGS NAVIGATION
    // UPDATED - INDEPENDENT NAVIGATION
    // =====================================

    function createSettingsNavigation() {

        const profileNav = document.querySelector(
            '.nav-item[data-page="profile"]'
        );

        if (
            !profileNav ||
            document.getElementById("accountSettingsNav")
        ) {
            return;
        }

        const settingsNav = document.createElement("a");

        settingsNav.href = "#account-settings";

        settingsNav.className = "nav-item";

        settingsNav.id = "accountSettingsNav";

        settingsNav.dataset.page = "account-settings";

        settingsNav.innerHTML = `
            <span>⚙</span>
            Account Settings
        `;

        profileNav.insertAdjacentElement(
            "afterend",
            settingsNav
        );

        settingsNav.addEventListener("click", function (event) {

            event.preventDefault();

            navigateToPage("account-settings");

        });

    }


    // =====================================
    // 7. CREATE SETTINGS INTERFACE
    // =====================================

    function createSettingsInterface() {

        if (document.getElementById("profileSettingsPanel")) {
            return;
        }

        const profileCard = profilePage.querySelector(
            ".profile-card"
        );

        if (!profileCard) {

            console.error(
                "ResumeX: Profile card was not found."
            );

            return;

        }

        const settingsPanel = document.createElement("div");

        settingsPanel.className = "profile-settings-panel";

        settingsPanel.id = "profileSettingsPanel";

        // Hide Account Settings initially.

        settingsPanel.hidden = true;


        settingsPanel.innerHTML = `

            <div class="settings-heading">

                <span class="settings-eyebrow">
                    ACCOUNT CONTROL CENTER
                </span>

                <h2>Account Settings</h2>

                <p>
                    Manage your personal information,
                    security and preferences.
                </p>

            </div>


            <!-- PERSONAL INFORMATION -->

            <section class="settings-card">

                <div class="settings-card-heading">

                    <div>

                        <h3>Personal Information</h3>

                        <p>
                            Update your profile details and photo.
                        </p>

                    </div>

                    <span class="settings-icon">♙</span>

                </div>


                <div class="profile-photo-editor">

                    <div
                        class="settings-photo-preview"
                        id="settingsPhotoPreview"
                    >
                        <span>U</span>
                    </div>


                    <div class="profile-photo-actions">

                        <label
                            class="settings-upload-button"
                            for="profilePhotoInput"
                        >
                            Upload Photo
                        </label>

                        <input
                            type="file"
                            id="profilePhotoInput"
                            accept="image/jpeg,image/png,image/webp"
                            hidden
                        >

                        <button
                            type="button"
                            class="settings-remove-photo"
                            id="removeProfilePhoto"
                        >
                            Remove Photo
                        </button>

                        <small>
                            JPG, PNG or WebP. Maximum size: 2 MB.
                        </small>

                    </div>

                </div>


                <form id="profileDetailsForm">

                    <div class="settings-form-grid">

                        <div class="settings-field">

                            <label for="settingsFullName">
                                Full Name
                            </label>

                            <input
                                type="text"
                                id="settingsFullName"
                                maxlength="60"
                                minlength="3"
                                required
                            >

                        </div>


                        <div class="settings-field">

                            <label for="settingsEmail">
                                Email Address
                            </label>

                            <input
                                type="email"
                                id="settingsEmail"
                                required
                            >

                        </div>

                    </div>


                    <div
                        class="settings-message"
                        id="profileDetailsMessage"
                        role="status"
                        aria-live="polite"
                    ></div>


                    <button
                        type="submit"
                        class="settings-primary-button"
                    >
                        Save Profile Changes
                    </button>

                </form>

            </section>


            <!-- PASSWORD SECURITY -->

            <section class="settings-card">

                <div class="settings-card-heading">

                    <div>

                        <h3>Password & Security</h3>

                        <p>
                            Change your account password securely.
                        </p>

                    </div>

                    <span class="settings-icon">⌑</span>

                </div>


                <form id="changePasswordForm">

                    <div class="settings-field">

                        <label for="currentPassword">
                            Current Password
                        </label>

                        <input
                            type="password"
                            id="currentPassword"
                            autocomplete="current-password"
                            required
                        >

                    </div>


                    <div class="settings-form-grid">

                        <div class="settings-field">

                            <label for="newPassword">
                                New Password
                            </label>

                            <input
                                type="password"
                                id="newPassword"
                                autocomplete="new-password"
                                minlength="8"
                                required
                            >

                        </div>


                        <div class="settings-field">

                            <label for="confirmNewPassword">
                                Confirm New Password
                            </label>

                            <input
                                type="password"
                                id="confirmNewPassword"
                                autocomplete="new-password"
                                required
                            >

                        </div>

                    </div>


                    <div class="password-requirements">

                        Your new password must contain:

                        <ul>

                            <li>
                                At least 8 characters
                            </li>

                            <li>
                                One uppercase and one lowercase letter
                            </li>

                            <li>
                                At least one number
                            </li>

                            <li>
                                At least one special character
                            </li>

                        </ul>

                    </div>


                    <div
                        class="settings-message"
                        id="passwordMessage"
                        role="status"
                        aria-live="polite"
                    ></div>


                    <button
                        type="submit"
                        class="settings-primary-button"
                        id="changePasswordButton"
                    >
                        Update Password
                    </button>

                </form>

            </section>


            <!-- ACCOUNT PREFERENCES -->

            <section class="settings-card">

                <div class="settings-card-heading">

                    <div>

                        <h3>Resume Preferences</h3>

                        <p>
                            Choose your preferred template
                            for future resumes.
                        </p>

                    </div>

                    <span class="settings-icon">▤</span>

                </div>


                <form id="preferencesForm">

                    <div class="settings-field">

                        <label for="preferredTemplate">
                            Preferred Resume Template
                        </label>

                        <select id="preferredTemplate">

                            ${TEMPLATE_OPTIONS.map(function (template) {

                                return `
                                    <option value="${template.value}">
                                        ${template.label}
                                    </option>
                                `;

                            }).join("")}

                        </select>

                    </div>


                    <div
                        class="settings-message"
                        id="preferencesMessage"
                        role="status"
                        aria-live="polite"
                    ></div>


                    <button
                        type="submit"
                        class="settings-primary-button"
                    >
                        Save Preferences
                    </button>

                </form>


                <p class="settings-note">

                    Your preference is saved to your account.
                    It does not automatically change templates
                    on resumes you have already created.

                </p>

            </section>


            <!-- ACCOUNT INFORMATION -->

            <section class="settings-card">

                <div class="settings-card-heading">

                    <div>

                        <h3>Account Information</h3>

                        <p>
                            Details about your ResumeX account.
                        </p>

                    </div>

                    <span class="settings-icon">ⓘ</span>

                </div>


                <div class="account-information-grid">

                    <div>

                        <span>Account Created</span>

                        <strong id="accountCreatedDate">
                            Not available
                        </strong>

                    </div>


                    <div>

                        <span>Account Type</span>

                        <strong>Free Account</strong>

                    </div>


                    <div>

                        <span>Account ID</span>

                        <strong id="accountUserId">
                            Not available
                        </strong>

                    </div>

                </div>

            </section>

        `;


        profileCard.insertAdjacentElement(
            "afterend",
            settingsPanel
        );

    }


    // =====================================
    // 8. INITIALIZE DOM ELEMENTS
    // =====================================

    createSettingsNavigation();

    createSettingsInterface();


    const photoInput = document.getElementById(
        "profilePhotoInput"
    );

    const photoPreview = document.getElementById(
        "settingsPhotoPreview"
    );

    const removePhotoButton = document.getElementById(
        "removeProfilePhoto"
    );

    const profileDetailsForm = document.getElementById(
        "profileDetailsForm"
    );

    const passwordForm = document.getElementById(
        "changePasswordForm"
    );

    const passwordButton = document.getElementById(
        "changePasswordButton"
    );

    const preferencesForm = document.getElementById(
        "preferencesForm"
    );


    if (
        !photoInput ||
        !photoPreview ||
        !removePhotoButton ||
        !profileDetailsForm ||
        !passwordForm ||
        !passwordButton ||
        !preferencesForm
    ) {

        console.error(
            "ResumeX: Some Account Settings elements could not be initialized."
        );

        return;

    }


    // =====================================
    // 9. PHOTO PREVIEW
    // =====================================

    function updatePhotoPreview(photoData, user) {

        photoPreview.replaceChildren();

        if (photoData) {

            const image = document.createElement("img");

            image.src = photoData;

            image.alt = "Profile photo preview";

            photoPreview.appendChild(image);

        } else {

            const firstLetter = (user.name || "U")
                .trim()
                .charAt(0)
                .toUpperCase() || "U";

            const letter = document.createElement("span");

            letter.textContent = firstLetter;

            photoPreview.appendChild(letter);

        }

    }


    // =====================================
    // 10. PROCESS PROFILE PHOTO
    // =====================================

    function processProfilePhoto(file) {

        return new Promise(function (resolve, reject) {

            if (!file) {

                reject(
                    new Error("Please select an image.")
                );

                return;

            }


            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];


            if (!allowedTypes.includes(file.type)) {

                reject(
                    new Error(
                        "Please select a JPG, PNG or WebP image."
                    )
                );

                return;

            }


            if (file.size > 2 * 1024 * 1024) {

                reject(
                    new Error(
                        "Image size must be less than 2 MB."
                    )
                );

                return;

            }


            const reader = new FileReader();


            reader.onload = function () {

                const image = new Image();


                image.onload = function () {

                    const maxDimension = 400;

                    let width = image.width;

                    let height = image.height;


                    if (!width || !height) {

                        reject(
                            new Error("Invalid image dimensions.")
                        );

                        return;

                    }


                    const scale = Math.min(
                        1,
                        maxDimension / Math.max(width, height)
                    );


                    width = Math.round(width * scale);

                    height = Math.round(height * scale);


                    const canvas = document.createElement(
                        "canvas"
                    );

                    canvas.width = width;

                    canvas.height = height;


                    const context = canvas.getContext("2d");


                    if (!context) {

                        reject(
                            new Error(
                                "Unable to process this image."
                            )
                        );

                        return;

                    }


                    context.drawImage(
                        image,
                        0,
                        0,
                        width,
                        height
                    );


                    try {

                        const photoData = canvas.toDataURL(
                            "image/jpeg",
                            0.82
                        );

                        resolve(photoData);

                    } catch (error) {

                        reject(
                            new Error(
                                "Unable to process this image."
                            )
                        );

                    }

                };


                image.onerror = function () {

                    reject(
                        new Error("Unable to read this image.")
                    );

                };


                image.src = reader.result;

            };


            reader.onerror = function () {

                reject(
                    new Error(
                        "Unable to load the selected image."
                    )
                );

            };


            reader.readAsDataURL(file);

        });

    }


    // =====================================
    // 11. SAVE UPDATED USER DATA
    // =====================================

    function saveUpdatedUser(updatedUser) {

        const users = getUsers();


        const userExists = users.some(function (user) {

            return user.id === updatedUser.id;

        });


        if (!userExists) {

            throw new Error("Account not found.");

        }


        const updatedUsers = users.map(function (user) {

            return user.id === updatedUser.id
                ? updatedUser
                : user;

        });


        // Save account information.

        saveUsers(updatedUsers);


        // Update active login session.

        updateActiveSession(updatedUser);

        currentUser = getCurrentUser() || currentUser;


        // Update dashboard and profile information.

        updateProfileDisplay(updatedUser);

    }


    // =====================================
    // 12. LOAD ACCOUNT INFORMATION
    // =====================================

    function loadProfileSettings() {

        const user = getLatestUser();

        if (!user) {
            return;
        }


        document.getElementById("settingsFullName").value =
            user.name || "";


        document.getElementById("settingsEmail").value =
            user.email || "";


        const preferredTemplate =
            user.preferences &&
            user.preferences.preferredTemplate
                ? user.preferences.preferredTemplate
                : "classic";


        document.getElementById("preferredTemplate").value =
            preferredTemplate;


        document.getElementById("accountCreatedDate").textContent =
            formatAccountDate(user.createdAt);


        document.getElementById("accountUserId").textContent =
            user.id || "Not available";


        updatePhotoPreview(user.profilePhoto, user);

        updateProfileDisplay(user);

    }


    // =====================================
    // 13. PROFILE PHOTO UPLOAD
    // =====================================

    photoInput.addEventListener("change", async function () {

        const file = photoInput.files[0];

        if (!file) {
            return;
        }


        try {

            const photoData = await processProfilePhoto(file);

            const user = getLatestUser();


            if (!user) {

                throw new Error("Account not found.");

            }


            user.profilePhoto = photoData;


            saveUpdatedUser(user);

            updatePhotoPreview(photoData, user);


            showSettingsMessage(

                document.getElementById(
                    "profileDetailsMessage"
                ),

                "Profile photo updated successfully.",

                "success"

            );


        } catch (error) {

            console.error(
                "Profile photo update failed:",
                error
            );


            showSettingsMessage(

                document.getElementById(
                    "profileDetailsMessage"
                ),

                error.message ||
                    "Unable to update profile photo.",

                "error"

            );


        } finally {

            photoInput.value = "";

        }

    });


    // =====================================
    // 14. REMOVE PROFILE PHOTO
    // =====================================

    removePhotoButton.addEventListener("click", function () {

        const user = getLatestUser();

        if (!user) {
            return;
        }


        if (!user.profilePhoto) {

            showSettingsMessage(

                document.getElementById(
                    "profileDetailsMessage"
                ),

                "There is no profile photo to remove.",

                "error"

            );

            return;

        }


        try {

            delete user.profilePhoto;


            saveUpdatedUser(user);

            updatePhotoPreview(null, user);


            showSettingsMessage(

                document.getElementById(
                    "profileDetailsMessage"
                ),

                "Profile photo removed successfully.",

                "success"

            );


        } catch (error) {

            console.error(
                "Unable to remove profile photo:",
                error
            );


            showSettingsMessage(

                document.getElementById(
                    "profileDetailsMessage"
                ),

                "Unable to remove profile photo. Please try again.",

                "error"

            );

        }

    });


    // =====================================
    // 15. UPDATE PROFILE DETAILS
    // =====================================

    profileDetailsForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const name = document.getElementById(
                "settingsFullName"
            ).value.trim();


            const email = document.getElementById(
                "settingsEmail"
            ).value.trim().toLowerCase();


            const message = document.getElementById(
                "profileDetailsMessage"
            );


            // Validate name.

            if (name.length < 3 || name.length > 60) {

                showSettingsMessage(

                    message,

                    "Name must contain between 3 and 60 characters.",

                    "error"

                );

                return;

            }


            // Validate email.

            if (!isValidEmail(email)) {

                showSettingsMessage(

                    message,

                    "Please enter a valid email address.",

                    "error"

                );

                return;

            }


            // Check duplicate email.

            const users = getUsers();


            const duplicateEmail = users.find(function (user) {

                return user.email.toLowerCase() === email &&
                    user.id !== currentUser.id;

            });


            if (duplicateEmail) {

                showSettingsMessage(

                    message,

                    "This email address is already registered.",

                    "error"

                );

                return;

            }


            const user = getLatestUser();


            if (!user) {

                showSettingsMessage(

                    message,

                    "Unable to find your account.",

                    "error"

                );

                return;

            }


            const previousEmail = user.email;


            user.name = name;

            user.email = email;


            try {

                saveUpdatedUser(user);


                // Update remembered email.

                if (
                    localStorage.getItem(
                        "resumex_remembered_email"
                    ) === previousEmail
                ) {

                    localStorage.setItem(
                        "resumex_remembered_email",
                        email
                    );

                }


                showSettingsMessage(

                    message,

                    "Your profile information has been updated.",

                    "success"

                );


            } catch (error) {

                console.error(
                    "Profile update failed:",
                    error
                );


                showSettingsMessage(

                    message,

                    "Unable to save your profile. Please try again.",

                    "error"

                );

            }

        }
    );


    // =====================================
    // 16. CHANGE PASSWORD
    // =====================================

    passwordForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const currentPassword =
                document.getElementById(
                    "currentPassword"
                ).value;


            const newPassword =
                document.getElementById(
                    "newPassword"
                ).value;


            const confirmPassword =
                document.getElementById(
                    "confirmNewPassword"
                ).value;


            const message = document.getElementById(
                "passwordMessage"
            );


            if (
                !currentPassword ||
                !newPassword ||
                !confirmPassword
            ) {

                showSettingsMessage(

                    message,

                    "Please fill in all password fields.",

                    "error"

                );

                return;

            }


            if (!isStrongPassword(newPassword)) {

                showSettingsMessage(

                    message,

                    "Your new password does not meet the password requirements.",

                    "error"

                );

                return;

            }


            if (newPassword !== confirmPassword) {

                showSettingsMessage(

                    message,

                    "New passwords do not match.",

                    "error"

                );

                return;

            }


            passwordButton.disabled = true;

            passwordButton.textContent =
                "Updating Password...";


            try {

                const user = getLatestUser();


                if (!user || !user.passwordHash) {

                    throw new Error(
                        "Unable to find your account password."
                    );

                }


                const currentHash = await createPasswordHash(
                    currentPassword
                );


                if (currentHash !== user.passwordHash) {

                    throw new Error(
                        "Your current password is incorrect."
                    );

                }


                const newHash = await createPasswordHash(
                    newPassword
                );


                if (currentHash === newHash) {

                    throw new Error(
                        "Your new password must be different."
                    );

                }


                user.passwordHash = newHash;


                saveUpdatedUser(user);

                passwordForm.reset();


                showSettingsMessage(

                    message,

                    "Your password has been changed successfully.",

                    "success"

                );


            } catch (error) {

                console.error(
                    "Password update failed:",
                    error
                );


                showSettingsMessage(

                    message,

                    error.message ||
                        "Unable to update your password.",

                    "error"

                );


            } finally {

                passwordButton.disabled = false;

                passwordButton.textContent =
                    "Update Password";

            }

        }
    );


    // =====================================
    // 17. SAVE ACCOUNT PREFERENCES
    // =====================================

    preferencesForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const preferredTemplate =
                document.getElementById(
                    "preferredTemplate"
                ).value;


            const message = document.getElementById(
                "preferencesMessage"
            );


            const user = getLatestUser();


            if (!user) {

                showSettingsMessage(

                    message,

                    "Unable to find your account.",

                    "error"

                );

                return;

            }


            user.preferences = user.preferences || {};


            user.preferences.preferredTemplate =
                preferredTemplate;


            try {

                saveUpdatedUser(user);


                showSettingsMessage(

                    message,

                    "Your resume preferences have been saved.",

                    "success"

                );


            } catch (error) {

                console.error(
                    "Preference update failed:",
                    error
                );


                showSettingsMessage(

                    message,

                    "Unable to save your preferences.",

                    "error"

                );

            }

        }
    );


    // =====================================
    // 18. INITIALIZE SETTINGS
    // =====================================

    function initializeProfileSettings() {

        loadProfileSettings();

        console.log(
            "ResumeX Account & Profile Settings initialized."
        );

    }


    initializeProfileSettings();

})();