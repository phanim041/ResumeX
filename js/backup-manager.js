/* =========================================
   RESUMEX - BACKUP & RESTORE MANAGER
   PHASE 10.8
========================================= */

(function () {

    "use strict";


    // =====================================
    // 1. USER AND STORAGE CONFIGURATION
    // =====================================

    const currentUser = getCurrentUser();

    if (!currentUser) {
        return;
    }

    const RESUME_STORAGE_KEY =
        "resumex_resumes_" + currentUser.id;

    const DESIGN_KEY_PREFIXES = [
        "resumex_template_",
        "resumex_custom_",
        "resumex_photo_"
    ];

    const VERSION_KEY_PREFIX =
        "resumex_versions_" + currentUser.id + "_";

    const BACKUP_VERSION = 1;

    const MAX_BACKUP_FILE_SIZE = 25 * 1024 * 1024;

    const MAX_VERSIONS = 20;


    // =====================================
    // 2. STORAGE HELPERS
    // =====================================

    function getDesignKey(prefix, resumeId) {

        return prefix + currentUser.id + "_" + resumeId;

    }


    function getVersionKey(resumeId) {

        return VERSION_KEY_PREFIX + resumeId;

    }


    function getResumes() {

        try {

            const savedData = localStorage.getItem(
                RESUME_STORAGE_KEY
            );

            const resumes = savedData
                ? JSON.parse(savedData)
                : [];

            return Array.isArray(resumes) ? resumes : [];

        } catch (error) {

            console.error("Unable to read resumes:", error);

            throw new Error(
                "Your existing resume data could not be read."
            );

        }

    }


    function getParsedStorageValue(key) {

        const savedValue = localStorage.getItem(key);

        if (savedValue === null) {
            return null;
        }

        try {

            return JSON.parse(savedValue);

        } catch (error) {

            return savedValue;

        }

    }


    function hasRelatedStorageData(resumeId) {

        const designExists = DESIGN_KEY_PREFIXES.some(
            function (prefix) {

                return localStorage.getItem(
                    getDesignKey(prefix, resumeId)
                ) !== null;

            }
        );

        const versionExists =
            localStorage.getItem(getVersionKey(resumeId)) !== null;

        return designExists || versionExists;

    }


    // =====================================
    // 3. CREATE BACKUP PAGE
    // =====================================

    function createBackupPage() {

        if (document.getElementById("backupManagerPage")) {
            return;
        }

        const profileNav = document.querySelector(
            '.nav-item[data-page="profile"]'
        );

        const dashboardPage = document.getElementById(
            "dashboardPage"
        );

        if (!profileNav || !dashboardPage) {

            console.error(
                "ResumeX Backup Manager: Dashboard elements were not found."
            );

            return;

        }


        // Create sidebar navigation item.
        const backupNav = document.createElement("a");

        backupNav.href = "#backup";

        backupNav.className = "nav-item";

        backupNav.dataset.page = "backup";

        backupNav.textContent = "Backup & Restore";

        profileNav.insertAdjacentElement(
            "afterend",
            backupNav
        );


        // Create backup page.
        const backupPage = document.createElement("main");

        backupPage.id = "backupManagerPage";

        backupPage.className = "backup-manager-page";

        backupPage.hidden = true;

        backupPage.innerHTML = `

            <div class="backup-manager-heading">

                <h1>Backup & Restore</h1>

                <p>
                    Keep a safe copy of your ResumeX data and restore
                    it whenever you need it.
                </p>

            </div>


            <div class="backup-manager-grid">

                <section class="backup-manager-card">

                    <div class="backup-card-icon">
                        &#8595;
                    </div>

                    <h2>Create Backup</h2>

                    <p>
                        Download your resumes, selected templates,
                        customization settings, profile photos and
                        saved version histories into one JSON file.
                    </p>

                    <button
                        type="button"
                        class="backup-manager-button"
                        id="createBackupButton"
                    >
                        Download Backup
                    </button>

                </section>


                <section class="backup-manager-card">

                    <div class="backup-card-icon">
                        &#8593;
                    </div>

                    <h2>Restore Backup</h2>

                    <p>
                        Select a previously downloaded ResumeX JSON
                        backup. Your existing resumes will be kept.
                        Duplicate resume IDs will be skipped.
                    </p>

                    <input
                        type="file"
                        id="restoreBackupFile"
                        class="backup-file-input"
                        accept=".json,application/json"
                    >

                    <button
                        type="button"
                        class="backup-manager-button secondary"
                        id="selectBackupButton"
                    >
                        Choose Backup File
                    </button>

                    <div class="backup-restore-details">
                        Supported format: ResumeX JSON backup
                    </div>

                </section>

            </div>


            <section class="backup-manager-info">

                <h2>Your Backup Information</h2>

                <div class="backup-info-grid">

                    <div class="backup-info-item">

                        <span>Total Resumes</span>

                        <strong id="backupResumeCount">0</strong>

                    </div>

                    <div class="backup-info-item">

                        <span>Saved Version Histories</span>

                        <strong id="backupVersionCount">0</strong>

                    </div>

                    <div class="backup-info-item">

                        <span>Account</span>

                        <strong id="backupAccountName">User</strong>

                    </div>

                </div>

            </section>


            <div class="backup-manager-notice">

                <strong>Important:</strong>

                Your backup file may contain personal information
                and profile photos. Keep it somewhere private.

                Restoring a backup adds new resumes to your account.
                It does not replace your existing resumes or change
                your login details.

            </div>


            <div
                id="backupManagerMessage"
                class="backup-manager-message"
                role="status"
                aria-live="polite"
            ></div>

        `;


        // Insert the new page beside existing dashboard pages.
        dashboardPage.parentElement.appendChild(backupPage);


        // Set initial account information.
        document.getElementById(
            "backupAccountName"
        ).textContent = currentUser.name || "User";


        // Handle navigation.
        setupBackupNavigation(backupPage, backupNav);


        // Initialize buttons.
        setupBackupActions();

        updateBackupInformation();

    }


    // =====================================
    // 4. BACKUP PAGE NAVIGATION
    // =====================================

    function setupBackupNavigation(backupPage, backupNav) {

        document.addEventListener(

            "click",

            function (event) {

                const navItem = event.target.closest(".nav-item");

                if (!navItem) {

                    return;

                }


                // Open Backup & Restore page.
                if (navItem.dataset.page === "backup") {

                    event.preventDefault();
                    event.stopImmediatePropagation();


                    // Hide all other dashboard pages.
                    const pageIds = [

                        "dashboardPage",

                        "templatesPage",

                        "profilePage",

                        "resumeManagementPage"

                    ];

                    pageIds.forEach(function (id) {

                        const page = document.getElementById(id);

                        if (page) {

                            page.hidden = true;

                        }

                    });


                    // Display only Backup & Restore.
                    backupPage.hidden = false;


                    // Update active navigation item.
                    document.querySelectorAll(".nav-item").forEach(

                        function (item) {

                            item.classList.toggle(

                                "active",

                                item.dataset.page === "backup"

                            );

                        }

                    );


                    // Update breadcrumb.
                    const currentPage = document.getElementById(

                        "currentPage"

                    );


                    if (currentPage) {

                        currentPage.textContent = "Backup & Restore";

                    }


                    // Close mobile sidebar.
                    if (typeof closeSidebar === "function") {

                        closeSidebar();

                    }


                    // Refresh backup information.
                    updateBackupInformation();


                    // Scroll to the top of the page.
                    window.scrollTo({

                        top: 0,

                        behavior: "smooth"

                    });


                    return;

                }


                // Keep the current page when opening Create Resume.
                if (navItem.dataset.page === "create") {

                    return;

                }


                // Hide Backup & Restore when navigating elsewhere.
                backupPage.hidden = true;

                backupNav.classList.remove("active");

            },

            true

        );

    }


    // =====================================
    // 5. DISPLAY MESSAGES
    // =====================================

    function showBackupMessage(message, type) {

        const messageBox = document.getElementById(
            "backupManagerMessage"
        );

        if (!messageBox) {
            return;
        }

        messageBox.textContent = message;

        messageBox.className =
            "backup-manager-message show " + type;

    }


    // =====================================
    // 6. UPDATE BACKUP INFORMATION
    // =====================================

    function updateBackupInformation() {

        try {

            const resumes = getResumes();

            let versionCount = 0;

            resumes.forEach(function (resume) {

                const versions = getParsedStorageValue(
                    getVersionKey(resume.id)
                );

                if (Array.isArray(versions)) {
                    versionCount += versions.length;
                }

            });


            document.getElementById(
                "backupResumeCount"
            ).textContent = resumes.length;


            document.getElementById(
                "backupVersionCount"
            ).textContent = versionCount;

        } catch (error) {

            console.error(
                "Unable to update backup information:",
                error
            );

        }

    }


    // =====================================
    // 7. COLLECT USER BACKUP DATA
    // =====================================

    function collectBackupData() {

        const resumes = getResumes();

        const backupAssets = {};

        const backupVersions = {};


        resumes.forEach(function (resume) {

            const resumeId = resume.id;

            backupAssets[resumeId] = {

                template: localStorage.getItem(
                    getDesignKey(
                        "resumex_template_",
                        resumeId
                    )
                ),

                custom: localStorage.getItem(
                    getDesignKey(
                        "resumex_custom_",
                        resumeId
                    )
                ),

                photo: localStorage.getItem(
                    getDesignKey(
                        "resumex_photo_",
                        resumeId
                    )
                )

            };


            const versions = getParsedStorageValue(
                getVersionKey(resumeId)
            );

            backupVersions[resumeId] =
                Array.isArray(versions) ? versions : [];

        });


        return {

            application: "ResumeX",

            backupVersion: BACKUP_VERSION,

            createdAt: new Date().toISOString(),

            account: {
                email: currentUser.email || ""
            },

            resumes: resumes,

            assets: backupAssets,

            versionHistories: backupVersions

        };

    }


    // =====================================
    // 8. DOWNLOAD BACKUP
    // =====================================

    function createBackup() {

        const backupButton = document.getElementById(
            "createBackupButton"
        );

        try {

            backupButton.disabled = true;

            backupButton.textContent = "Preparing Backup...";


            const backupData = collectBackupData();

            const jsonData = JSON.stringify(
                backupData,
                null,
                2
            );


            const blob = new Blob(
                [jsonData],
                {
                    type: "application/json"
                }
            );


            const downloadUrl = URL.createObjectURL(blob);

            const downloadLink = document.createElement("a");

            const date = new Date()
                .toISOString()
                .slice(0, 10);


            downloadLink.href = downloadUrl;

            downloadLink.download =
                "ResumeX_Backup_" + date + ".json";


            document.body.appendChild(downloadLink);

            downloadLink.click();

            downloadLink.remove();


            setTimeout(function () {

                URL.revokeObjectURL(downloadUrl);

            }, 1000);


            showBackupMessage(
                "Backup created successfully! Keep the downloaded JSON file somewhere safe.",
                "success"
            );


        } catch (error) {

            console.error("Backup creation failed:", error);

            showBackupMessage(
                error.message || "Unable to create backup.",
                "error"
            );

        } finally {

            backupButton.disabled = false;

            backupButton.textContent = "Download Backup";

        }

    }


    // =====================================
    // 9. VALIDATE BACKUP FILE
    // =====================================

    function validateBackupData(backup) {

        if (!backup || typeof backup !== "object") {

            throw new Error(
                "The selected file does not contain valid backup data."
            );

        }

        if (backup.application !== "ResumeX") {

            throw new Error(
                "This file is not a ResumeX backup."
            );

        }

        if (backup.backupVersion !== BACKUP_VERSION) {

            throw new Error(
                "This backup version is not supported."
            );

        }

        if (!Array.isArray(backup.resumes)) {

            throw new Error(
                "The backup does not contain a valid resumes list."
            );

        }

        if (
            backup.assets !== undefined &&
            (
                !backup.assets ||
                typeof backup.assets !== "object" ||
                Array.isArray(backup.assets)
            )
        ) {

            throw new Error(
                "The backup contains invalid design information."
            );

        }

        if (
            backup.versionHistories !== undefined &&
            (
                !backup.versionHistories ||
                typeof backup.versionHistories !== "object" ||
                Array.isArray(backup.versionHistories)
            )
        ) {

            throw new Error(
                "The backup contains invalid version history information."
            );

        }


        // Validate each resume.
        backup.resumes.forEach(function (resume, index) {

            if (
                !resume ||
                typeof resume !== "object" ||
                Array.isArray(resume)
            ) {

                throw new Error(
                    "Resume " + (index + 1) + " is invalid."
                );

            }

            if (
                typeof resume.id !== "string" ||
                !resume.id.trim()
            ) {

                throw new Error(
                    "Resume " + (index + 1) + " has an invalid ID."
                );

            }

            if (
                typeof resume.title !== "string" ||
                !resume.title.trim()
            ) {

                throw new Error(
                    "Resume " + (index + 1) + " has an invalid title."
                );

            }

        });


        return true;

    }


    // =====================================
    // 10. PREPARE RESTORE DATA
    // =====================================

    function prepareRestoreData(backup, existingResumes) {

        const existingIds = new Set(
            existingResumes.map(function (resume) {
                return resume.id;
            })
        );

        const importedIds = new Set();

        const resumesToRestore = [];

        const storageChanges = [];

        let skippedCount = 0;

        let restoredVersionCount = 0;


        backup.resumes.forEach(function (resume) {

            const resumeId = resume.id;


            // Do not overwrite an existing resume.
            if (existingIds.has(resumeId)) {

                skippedCount++;

                return;

            }


            // Do not import duplicate IDs from the same backup.
            if (importedIds.has(resumeId)) {

                skippedCount++;

                return;

            }


            // Protect unrelated stored data using the same ID.
            if (hasRelatedStorageData(resumeId)) {

                skippedCount++;

                return;

            }


            importedIds.add(resumeId);

            resumesToRestore.push(resume);


            // Restore template, customization and photo.
            const assets = backup.assets
                ? backup.assets[resumeId]
                : null;


            if (assets && typeof assets === "object") {

                const assetFields = [
                    {
                        property: "template",
                        prefix: "resumex_template_"
                    },
                    {
                        property: "custom",
                        prefix: "resumex_custom_"
                    },
                    {
                        property: "photo",
                        prefix: "resumex_photo_"
                    }
                ];


                assetFields.forEach(function (field) {

                    const value = assets[field.property];

                    if (typeof value === "string") {

                        storageChanges.push({

                            key: getDesignKey(
                                field.prefix,
                                resumeId
                            ),

                            value: value

                        });

                    }

                });

            }


            // Restore saved version history.
            const versions = backup.versionHistories
                ? backup.versionHistories[resumeId]
                : null;


            if (Array.isArray(versions)) {

                const validVersions = versions.filter(
                    function (version) {

                        return (
                            version &&
                            typeof version === "object" &&
                            !Array.isArray(version) &&
                            typeof version.id === "string" &&
                            version.resumeData &&
                            typeof version.resumeData === "object"
                        );

                    }
                ).slice(0, MAX_VERSIONS);


                if (validVersions.length > 0) {

                    storageChanges.push({

                        key: getVersionKey(resumeId),

                        value: JSON.stringify(validVersions)

                    });

                    restoredVersionCount += validVersions.length;

                }

            }

        });


        return {

            resumesToRestore: resumesToRestore,

            storageChanges: storageChanges,

            skippedCount: skippedCount,

            restoredVersionCount: restoredVersionCount

        };

    }


    // =====================================
    // 11. SAVE RESTORE DATA SAFELY
    // =====================================

    function saveRestoreData(existingResumes, restoreData) {

        const previousValues = new Map();

        const allChanges = [

            {
                key: RESUME_STORAGE_KEY,

                value: JSON.stringify(
                    existingResumes.concat(
                        restoreData.resumesToRestore
                    )
                )

            },

            ...restoreData.storageChanges

        ];


        // Save existing values so failed restores can be rolled back.
        allChanges.forEach(function (change) {

            if (!previousValues.has(change.key)) {

                previousValues.set(
                    change.key,
                    localStorage.getItem(change.key)
                );

            }

        });


        try {

            allChanges.forEach(function (change) {

                localStorage.setItem(
                    change.key,
                    change.value
                );

            });

            return true;

        } catch (error) {

            console.error(
                "Restore failed. Attempting rollback:",
                error
            );


            // Restore previous values if a write fails.
            previousValues.forEach(function (oldValue, key) {

                try {

                    if (oldValue === null) {

                        localStorage.removeItem(key);

                    } else {

                        localStorage.setItem(key, oldValue);

                    }

                } catch (rollbackError) {

                    console.error(
                        "Unable to roll back storage key:",
                        key,
                        rollbackError
                    );

                }

            });


            throw new Error(
                "Restore could not be completed. Your browser storage may be full."
            );

        }

    }


    // =====================================
    // 12. RESTORE BACKUP FILE
    // =====================================

    async function restoreBackup(file) {

        if (!file) {
            return;
        }


        if (file.size > MAX_BACKUP_FILE_SIZE) {

            showBackupMessage(
                "The selected backup is too large. Maximum supported file size is 25 MB.",
                "error"
            );

            return;

        }


        if (
            file.type &&
            file.type !== "application/json" &&
            !file.name.toLowerCase().endsWith(".json")
        ) {

            showBackupMessage(
                "Please select a valid JSON backup file.",
                "error"
            );

            return;

        }


        try {

            const fileContent = await file.text();

            let backup;

            try {

                backup = JSON.parse(fileContent);

            } catch (error) {

                throw new Error(
                    "The selected file contains invalid JSON."
                );

            }


            validateBackupData(backup);


            const existingResumes = getResumes();

            const restoreData = prepareRestoreData(
                backup,
                existingResumes
            );


            if (restoreData.resumesToRestore.length === 0) {

                showBackupMessage(
                    "No new resumes were restored. All available resumes already exist or have conflicting IDs.",
                    "warning"
                );

                return;

            }


            const confirmed = confirm(

                "Restore " +
                restoreData.resumesToRestore.length +
                " new resume(s)?\n\n" +

                restoreData.skippedCount +
                " duplicate or conflicting resume(s) will be skipped.\n\n" +

                restoreData.restoredVersionCount +
                " saved version(s) will also be restored.\n\n" +

                "Your existing resumes will not be overwritten."

            );


            if (!confirmed) {
                return;
            }


            saveRestoreData(
                existingResumes,
                restoreData
            );


            updateBackupInformation();


            showBackupMessage(

                "Restore completed successfully! " +

                restoreData.resumesToRestore.length +
                " resume(s) restored, " +

                restoreData.skippedCount +
                " skipped, and " +

                restoreData.restoredVersionCount +
                " saved version(s) restored.",

                "success"

            );


            // Update dashboard cards and statistics.
            if (typeof displayResumes === "function") {
                displayResumes();
            }

            if (typeof updateStatistics === "function") {
                updateStatistics();
            }


        } catch (error) {

            console.error("Backup restore failed:", error);

            showBackupMessage(
                error.message || "Unable to restore this backup.",
                "error"
            );

        }

    }


    // =====================================
    // 13. BACKUP BUTTON EVENTS
    // =====================================

    function setupBackupActions() {

        const createButton = document.getElementById(
            "createBackupButton"
        );

        const selectButton = document.getElementById(
            "selectBackupButton"
        );

        const fileInput = document.getElementById(
            "restoreBackupFile"
        );


        createButton.addEventListener(
            "click",
            createBackup
        );


        selectButton.addEventListener(
            "click",
            function () {

                fileInput.click();

            }
        );


        fileInput.addEventListener(
            "change",
            async function () {

                const file = fileInput.files[0];

                if (!file) {
                    return;
                }


                selectButton.disabled = true;

                selectButton.textContent = "Validating Backup...";


                await restoreBackup(file);


                selectButton.disabled = false;

                selectButton.textContent = "Choose Backup File";


                // Allow the same file to be selected again.
                fileInput.value = "";

            }
        );

    }


    // =====================================
    // 14. INITIALIZE BACKUP MANAGER
    // =====================================

    function initializeBackupManager() {

        createBackupPage();

    }


    initializeBackupManager();

})();