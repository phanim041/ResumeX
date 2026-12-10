
/* =====================================
   RESUMEX - VERSION HISTORY MANAGER
===================================== */

(function () {

    "use strict";

    // =====================================
    // 1. GET CURRENT USER AND RESUME
    // =====================================

    const currentUser = getCurrentUser();

    if (!currentUser) {
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const resumeId = urlParams.get("id");

    if (!resumeId) {
        return;
    }

    const resumeStorageKey =
        "resumex_resumes_" + currentUser.id;

    const versionStorageKey =
        "resumex_versions_" + currentUser.id + "_" + resumeId;

    const MAX_VERSIONS = 20;

    // =====================================
    // 2. STORAGE FUNCTIONS
    // =====================================

    function getCurrentResumes() {

        try {

            const savedData = localStorage.getItem(
                resumeStorageKey
            );

            const resumes = savedData
                ? JSON.parse(savedData)
                : [];

            return Array.isArray(resumes) ? resumes : [];

        } catch (error) {

            console.error("Unable to read resumes:", error);

            return [];

        }

    }

    function getCurrentResume() {

        const resumes = getCurrentResumes();

        return resumes.find(function (item) {
            return item.id === resumeId;
        });

    }

    function getVersions() {

        try {

            const savedData = localStorage.getItem(
                versionStorageKey
            );

            const versions = savedData
                ? JSON.parse(savedData)
                : [];

            return Array.isArray(versions) ? versions : [];

        } catch (error) {

            console.error("Unable to read version history:", error);

            return [];

        }

    }

    function saveVersions(versions) {

        try {

            localStorage.setItem(
                versionStorageKey,
                JSON.stringify(versions)
            );

            return true;

        } catch (error) {

            console.error("Unable to save version history:", error);

            alert(
                "Unable to save this version. Your browser storage may be full."
            );

            return false;

        }

    }

    function createCopy(data) {

        return JSON.parse(JSON.stringify(data));

    }

    // =====================================
    // 3. CREATE VERSION HISTORY PANEL
    // =====================================

    function createVersionPanel() {

        if (document.getElementById("versionHistoryCard")) {
            return;
        }

        const builderHeading = document.querySelector(
            ".builder-heading"
        );

        if (!builderHeading) {
            return;
        }

        const panel = document.createElement("section");

        panel.className = "version-history-card";
        panel.id = "versionHistoryCard";

        panel.innerHTML = `
            <div class="version-history-header">

                <div>
                    <h2>Resume Version History</h2>
                    <p>
                        Save important versions and restore them whenever needed.
                    </p>
                </div>

                <button
                    type="button"
                    class="version-save-button"
                    id="saveVersionButton"
                >
                    + Save Version
                </button>

            </div>

            <div id="versionList" class="version-list"></div>
        `;

        builderHeading.insertAdjacentElement(
            "afterend",
            panel
        );

    }

    // =====================================
    // 4. HELPER FUNCTIONS
    // =====================================

    function escapeHTML(value) {

        return String(value || "").replace(
            /[&<>"']/g,
            function (character) {

                const characters = {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#039;"
                };

                return characters[character];

            }
        );

    }

    function formatDate(dateValue) {

        const date = new Date(dateValue);

        if (isNaN(date.getTime())) {
            return "Unknown date";
        }

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

    }

    function showMessage(message) {

        alert(message);

    }

    // =====================================
    // 5. SAVE NEW VERSION
    // =====================================

    function saveNewVersion() {

        const saveButton = document.getElementById(
            "saveButton"
        );

        if (!saveButton) {
            showMessage("Save button was not found.");
            return;
        }

        // Use the existing save and validation system.
        saveButton.click();

        // Stop if the existing validation system found errors.
        if (
            document.querySelector(".validation-invalid")
        ) {
            return;
        }

        // Wait until the existing builder has saved the resume.
        setTimeout(function () {

            const currentResume = getCurrentResume();

            if (!currentResume) {
                showMessage("Unable to find the current resume.");
                return;
            }

            const versions = getVersions();

            const versionNumber = versions.length + 1;

            const version = {

                id: (
                    Date.now().toString(36) +
                    Math.random().toString(36).slice(2, 8)
                ),

                name: "Version " + versionNumber,

                createdAt: new Date().toISOString(),

                resumeData: createCopy(currentResume)

            };

            versions.unshift(version);

            // Keep only the latest 20 versions.
            const limitedVersions = versions.slice(
                0,
                MAX_VERSIONS
            );

            if (saveVersions(limitedVersions)) {

                renderVersionList();

                showMessage("Resume version saved successfully!");

            }

        }, 100);

    }

    // =====================================
    // 6. DISPLAY VERSION HISTORY
    // =====================================

    function renderVersionList() {

        const versionList = document.getElementById(
            "versionList"
        );

        if (!versionList) {
            return;
        }

        const versions = getVersions();

        if (versions.length === 0) {

            versionList.innerHTML = `
                <div class="version-history-empty">
                    No saved versions yet.
                    Click "Save Version" to create your first backup.
                </div>
            `;

            return;
        }

        versionList.innerHTML = "";

        versions.forEach(function (version) {

            const item = document.createElement("article");

            item.className = "version-item";

            item.innerHTML = `

                <div class="version-item-info">

                    <h3>${escapeHTML(version.name)}</h3>

                    <p>
                        Saved on ${escapeHTML(
                            formatDate(version.createdAt)
                        )}
                    </p>

                </div>

                <div class="version-item-actions">

                    <button
                        type="button"
                        class="version-action-button"
                        data-action="preview"
                        data-id="${escapeHTML(version.id)}"
                    >
                        Preview
                    </button>

                    <button
                        type="button"
                        class="version-action-button restore"
                        data-action="restore"
                        data-id="${escapeHTML(version.id)}"
                    >
                        Restore
                    </button>

                    <button
                        type="button"
                        class="version-action-button delete"
                        data-action="delete"
                        data-id="${escapeHTML(version.id)}"
                    >
                        Delete
                    </button>

                </div>

            `;

            versionList.appendChild(item);

        });

    }

    // =====================================
    // 7. VERSION PREVIEW
    // =====================================

    function previewVersion(version) {

        const data = version.resumeData || {};
        const personalInfo = data.personalInfo || {};

        const modal = document.createElement("div");

        modal.className = "version-modal-overlay";

        modal.innerHTML = `

            <div
                class="version-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="versionPreviewTitle"
            >

                <h2 id="versionPreviewTitle">
                    ${escapeHTML(version.name)}
                </h2>

                <div class="version-preview-section">
                    <h3>Personal Information</h3>
                    <p>
                        <strong>${escapeHTML(personalInfo.fullName)}</strong><br>
                        ${escapeHTML(personalInfo.jobTitle)}<br>
                        ${escapeHTML(personalInfo.email)}<br>
                        ${escapeHTML(personalInfo.phone)}<br>
                        ${escapeHTML(personalInfo.location)}
                    </p>
                </div>

                <div class="version-preview-section">
                    <h3>Professional Summary</h3>
                    <p>${escapeHTML(data.summary || "No summary added.")}</p>
                </div>

                <div class="version-preview-section">
                    <h3>Skills</h3>
                    <p>
                        ${escapeHTML(
                            Array.isArray(data.skills)
                                ? data.skills.join("\n")
                                : ""
                        ) || "No skills added."}
                    </p>
                </div>

                <div class="version-preview-section">
                    <h3>Resume Sections</h3>
                    <p>
                        Education: ${(data.education || []).length}<br>
                        Experience: ${(data.experience || []).length}<br>
                        Projects: ${(data.projects || []).length}<br>
                        Certifications: ${(data.certifications || []).length}<br>
                        Languages: ${(data.languages || []).length}
                    </p>
                </div>

                <button
                    type="button"
                    class="version-modal-close"
                >
                    Close Preview
                </button>

            </div>

        `;

        document.body.appendChild(modal);

        modal.querySelector(
            ".version-modal-close"
        ).addEventListener("click", function () {

            modal.remove();

        });

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {
                modal.remove();
            }

        });

    }

    // =====================================
    // 8. RESTORE PREVIOUS VERSION
    // =====================================

    function restoreVersion(version) {

        const confirmed = confirm(
            "Restore this version? Your current resume will be replaced. " +
            "Save a version of your current resume first if you want to keep it."
        );

        if (!confirmed) {
            return;
        }

        const resumes = getCurrentResumes();

        const resumeIndex = resumes.findIndex(function (item) {
            return item.id === resumeId;
        });

        if (resumeIndex === -1) {

            showMessage("Current resume could not be found.");
            return;

        }

        const restoredResume = createCopy(version.resumeData);

        // Preserve the original resume ID.
        restoredResume.id = resumeId;

        // Preserve the original creation date.
        restoredResume.createdAt =
            resumes[resumeIndex].createdAt ||
            restoredResume.createdAt;

        restoredResume.updatedAt = new Date().toISOString();

        resumes[resumeIndex] = restoredResume;

        try {

            localStorage.setItem(
                resumeStorageKey,
                JSON.stringify(resumes)
            );

            showMessage(
                "Previous version restored successfully!"
            );

            // Reload the builder with the restored data.
            window.location.reload();

        } catch (error) {

            console.error("Unable to restore version:", error);

            showMessage("Unable to restore this version.");

        }

    }

    // =====================================
    // 9. DELETE VERSION
    // =====================================

    function deleteVersion(versionId) {

        const confirmed = confirm(
            "Are you sure you want to delete this saved version?"
        );

        if (!confirmed) {
            return;
        }

        const versions = getVersions();

        const updatedVersions = versions.filter(
            function (version) {
                return version.id !== versionId;
            }
        );

        if (saveVersions(updatedVersions)) {

            renderVersionList();

            showMessage("Version deleted successfully!");

        }

    }

    // =====================================
    // 10. HANDLE VERSION ACTIONS
    // =====================================

    function handleVersionActions(event) {

        const button = event.target.closest(
            "[data-action]"
        );

        if (!button) {
            return;
        }

        const action = button.dataset.action;
        const versionId = button.dataset.id;

        const version = getVersions().find(
            function (item) {
                return item.id === versionId;
            }
        );

        if (!version) {
            return;
        }

        if (action === "preview") {

            previewVersion(version);

        } else if (action === "restore") {

            restoreVersion(version);

        } else if (action === "delete") {

            deleteVersion(versionId);

        }

    }

    // =====================================
    // 11. INITIALIZE
    // =====================================

    function initializeVersionHistory() {

        createVersionPanel();

        renderVersionList();

        const saveVersionButton = document.getElementById(
            "saveVersionButton"
        );

        const versionList = document.getElementById(
            "versionList"
        );

        if (saveVersionButton) {

            saveVersionButton.addEventListener(
                "click",
                saveNewVersion
            );

        }

        if (versionList) {

            versionList.addEventListener(
                "click",
                handleVersionActions
            );

        }

    }

    initializeVersionHistory();

})();