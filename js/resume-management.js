
/* =====================================================
   RESUMEX - RESUME MANAGEMENT & DATA CONTROL CENTER
   PHASE 10.9
===================================================== */

(function () {

    "use strict";

    // ================================================
    // 1. USER AND STORAGE
    // ================================================

    const currentUser = getCurrentUser();

    if (!currentUser) {
        return;
    }

    const userId = currentUser.id;

    const resumeStorageKey = "resumex_resumes_" + userId;

    const versionStoragePrefix =
        "resumex_versions_" + userId + "_";

    const designPrefixes = [
        "resumex_template_",
        "resumex_custom_",
        "resumex_photo_"
    ];

    let selectedResumeIds = new Set();

    let currentView = "active";

    // ================================================
    // 2. STORAGE HELPERS
    // ================================================

    function getSavedResumes() {

        try {

            const saved = localStorage.getItem(resumeStorageKey);
            const resumes = saved ? JSON.parse(saved) : [];

            return Array.isArray(resumes) ? resumes : [];

        } catch (error) {

            console.error("Resume management storage error:", error);

            return [];

        }

    }

    function saveSavedResumes(resumes) {

        try {

            localStorage.setItem(
                resumeStorageKey,
                JSON.stringify(resumes)
            );

            return true;

        } catch (error) {

            console.error("Unable to save resumes:", error);

            showToast("Unable to save changes. Storage may be full.");

            return false;

        }

    }

    function getDesignKey(prefix, resumeId) {

        return prefix + userId + "_" + resumeId;

    }

    function deleteResumeData(resumeId) {

        designPrefixes.forEach(function (prefix) {

            localStorage.removeItem(
                getDesignKey(prefix, resumeId)
            );

        });

        localStorage.removeItem(
            versionStoragePrefix + resumeId
        );

    }

    // ================================================
    // 3. SAFE DESIGN COPYING
    // ================================================

    function copyResumeDesignSafely(oldId, newId) {

        const copiedKeys = [];

        try {

            designPrefixes.forEach(function (prefix) {

                const oldKey = getDesignKey(prefix, oldId);
                const newKey = getDesignKey(prefix, newId);

                const savedValue = localStorage.getItem(oldKey);

                if (savedValue !== null) {

                    localStorage.setItem(newKey, savedValue);

                    copiedKeys.push(newKey);

                }

            });

            return {
                success: true,
                copiedKeys: copiedKeys
            };

        } catch (error) {

            copiedKeys.forEach(function (key) {
                localStorage.removeItem(key);
            });

            console.error("Unable to copy design data:", error);

            return {
                success: false,
                copiedKeys: []
            };

        }

    }

    // ================================================
    // 4. CREATE MANAGEMENT NAVIGATION
    // ================================================

    const mainContent = document.querySelector(".main-content");

    const profilePage = document.getElementById("profilePage");

    const sidebarNav = document.querySelector(".sidebar-nav");

    if (!mainContent || !profilePage || !sidebarNav) {
        return;
    }

    const managementNav = document.createElement("a");

    managementNav.href = "#manage";
    managementNav.className = "nav-item";
    managementNav.dataset.page = "manage";

    managementNav.innerHTML = `
        <span aria-hidden="true">▣</span>
        Manage Resumes
    `;

    sidebarNav.appendChild(managementNav);

    // ================================================
    // 5. CREATE MANAGEMENT PAGE
    // ================================================

    const managementPage = document.createElement("section");

    managementPage.id = "resumeManagementPage";
    managementPage.className = "page-content secondary-page";
    managementPage.hidden = true;

    managementPage.innerHTML = `

        <div class="management-heading">

            <div>
                <span class="management-eyebrow">
                    RESUMEX CONTROL CENTER
                </span>

                <h1>Resume Management</h1>

                <p>
                    Organize, archive, restore and manage your resumes.
                </p>
            </div>

            <button
                type="button"
                class="management-refresh"
                id="managementRefresh">
                ↻ Refresh
            </button>

        </div>

        <div class="management-stats">

            <article class="management-stat">
                <span class="management-stat-icon">▤</span>
                <div>
                    <p>Active Resumes</p>
                    <h2 id="managementActiveCount">0</h2>
                </div>
            </article>

            <article class="management-stat">
                <span class="management-stat-icon">▣</span>
                <div>
                    <p>Archived Resumes</p>
                    <h2 id="managementArchivedCount">0</h2>
                </div>
            </article>

            <article class="management-stat">
                <span class="management-stat-icon">◷</span>
                <div>
                    <p>Recently Updated</p>
                    <h2 id="managementRecentCount">0</h2>
                    <small>Last 7 days</small>
                </div>
            </article>

            <article class="management-stat">
                <span class="management-stat-icon">▥</span>
                <div>
                    <p>Storage Used</p>
                    <h2 id="managementStorage">0 KB</h2>
                    <small>ResumeX local data</small>
                </div>
            </article>

        </div>

        <div class="management-panel">

            <div class="management-toolbar-heading">

                <div>
                    <h2>Your Resume Library</h2>
                    <p id="managementResultCount">0 resumes</p>
                </div>

                <select id="managementView"
                    aria-label="Choose resume view">

                    <option value="active">Active Resumes</option>
                    <option value="archived">Archived Resumes</option>

                </select>

            </div>

            <div class="management-filters">

                <input
                    type="search"
                    id="managementSearch"
                    placeholder="Search by resume title..."
                    aria-label="Search resumes"
                >

                <select id="managementStatus"
                    aria-label="Filter by status">

                    <option value="all">All statuses</option>
                    <option value="completed">Completed</option>
                    <option value="draft">Draft</option>

                </select>

                <select id="managementTemplate"
                    aria-label="Filter by template">

                    <option value="all">All templates</option>
                    <option value="orange">Orange Profile</option>
                    <option value="navy">Navy Sidebar</option>
                    <option value="teal">Teal Fresher</option>
                    <option value="blue">Blue Programmer</option>
                    <option value="charcoal">Charcoal Timeline</option>
                    <option value="classic">Classic Lines</option>
                    <option value="purple">Purple Designer</option>
                    <option value="paper">Fresher Navy</option>
                    <option value="minimal">Minimal Orange</option>
                    <option value="diagonal">Dark Diagonal</option>

                </select>

                <select id="managementSort"
                    aria-label="Sort resumes">

                    <option value="updated">Recently updated</option>
                    <option value="oldest">Oldest updated</option>
                    <option value="title">Title A-Z</option>
                    <option value="created">Recently created</option>

                </select>

            </div>

            <div class="management-bulk-bar">

                <label class="management-select-all">

                    <input
                        type="checkbox"
                        id="managementSelectAll">

                    <span>Select all</span>

                </label>

                <span id="managementSelectedCount">
                    0 selected
                </span>

                <div class="management-bulk-actions">

                    <button
                        type="button"
                        id="managementArchive">
                        Archive
                    </button>

                    <button
                        type="button"
                        id="managementRestore">
                        Restore
                    </button>

                    <button
                        type="button"
                        id="managementDuplicate">
                        Duplicate
                    </button>

                    <button
                        type="button"
                        id="managementDelete"
                        class="management-danger">
                        Delete
                    </button>

                </div>

            </div>

            <div
                class="management-resume-list"
                id="managementResumeList">
            </div>

            <div
                class="management-empty"
                id="managementEmpty"
                hidden>

                <div>📄</div>

                <h3>No resumes found</h3>

                <p>
                    Try changing your filters or create a new resume.
                </p>

            </div>

        </div>

        <p class="management-note">
            Your resume information is stored in this browser.
            Storage usage is an estimate and may vary by browser.
        </p>

    `;

    profilePage.insertAdjacentElement("afterend", managementPage);

    // ================================================
    // 6. GET PAGE ELEMENTS
    // ================================================

    const managementList =
        document.getElementById("managementResumeList");

    const managementEmpty =
        document.getElementById("managementEmpty");

    const managementView =
        document.getElementById("managementView");

    const managementSearch =
        document.getElementById("managementSearch");

    const managementStatus =
        document.getElementById("managementStatus");

    const managementTemplate =
        document.getElementById("managementTemplate");

    const managementSort =
        document.getElementById("managementSort");

    const managementSelectAll =
        document.getElementById("managementSelectAll");

    const managementArchive =
        document.getElementById("managementArchive");

    const managementRestore =
        document.getElementById("managementRestore");

    const managementDuplicate =
        document.getElementById("managementDuplicate");

    const managementDelete =
        document.getElementById("managementDelete");

    // ================================================
    // 7. DATE AND TEMPLATE HELPERS
    // ================================================

    function formatManagementDate(value) {

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "Unknown date";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    }

    function getTemplate(resumeId) {

        try {

            const saved = localStorage.getItem(
                getDesignKey("resumex_template_", resumeId)
            );

            if (!saved) {
                return "not selected";
            }

            let templateValue = saved;

            try {

                const parsed = JSON.parse(saved);

                if (typeof parsed === "string") {

                    templateValue = parsed;

                } else if (parsed && typeof parsed === "object") {

                    templateValue =
                        parsed.template ||
                        parsed.name ||
                        parsed.id ||
                        saved;

                }

            } catch (error) {

                templateValue = saved;

            }

            return String(templateValue).trim().toLowerCase();

        } catch (error) {

            console.error("Unable to read template:", error);

            return "not selected";

        }

    }

    // ================================================
    // 8. STORAGE SIZE
    // ================================================

    function getStorageSize() {

        let totalBytes = 0;

        const prefixes = [
            resumeStorageKey,
            "resumex_template_" + userId + "_",
            "resumex_custom_" + userId + "_",
            "resumex_photo_" + userId + "_",
            versionStoragePrefix
        ];

        for (let i = 0; i < localStorage.length; i++) {

            const key = localStorage.key(i);

            if (!key) {
                continue;
            }

            const belongsToUser = prefixes.some(function (prefix) {
                return key.startsWith(prefix);
            });

            if (belongsToUser) {

                const value = localStorage.getItem(key) || "";

                totalBytes += new Blob([key + value]).size;

            }

        }

        if (totalBytes >= 1024 * 1024) {

            return (totalBytes / (1024 * 1024)).toFixed(2) + " MB";

        }

        return (totalBytes / 1024).toFixed(1) + " KB";

    }

    // ================================================
    // 9. UPDATE INSIGHTS
    // ================================================

    function updateManagementInsights() {

        const resumes = getSavedResumes();

        const activeResumes = resumes.filter(function (resume) {
            return resume.archived !== true;
        });

        const archivedResumes = resumes.filter(function (resume) {
            return resume.archived === true;
        });

        const sevenDaysAgo =
            Date.now() - (7 * 24 * 60 * 60 * 1000);

        const recentlyUpdated = activeResumes.filter(function (resume) {

            const date = new Date(resume.updatedAt).getTime();

            return !Number.isNaN(date) && date >= sevenDaysAgo;

        });

        document.getElementById("managementActiveCount").textContent =
            activeResumes.length;

        document.getElementById("managementArchivedCount").textContent =
            archivedResumes.length;

        document.getElementById("managementRecentCount").textContent =
            recentlyUpdated.length;

        document.getElementById("managementStorage").textContent =
            getStorageSize();

    }

    // ================================================
    // 10. SELECTION UI
    // ================================================

    function updateSelectionUI() {

        const count = selectedResumeIds.size;

        document.getElementById("managementSelectedCount").textContent =
            count + " selected";

        managementArchive.hidden =
            currentView === "archived" || count === 0;

        managementRestore.hidden =
            currentView !== "archived" || count === 0;

        managementDuplicate.disabled = count === 0;
        managementDelete.disabled = count === 0;

        const checkboxes = managementList.querySelectorAll(
            ".management-resume-checkbox"
        );

        const checkedCount = managementList.querySelectorAll(
            ".management-resume-checkbox:checked"
        ).length;

        managementSelectAll.checked =
            checkboxes.length > 0 &&
            checkedCount === checkboxes.length;

        managementSelectAll.indeterminate =
            checkedCount > 0 &&
            checkedCount < checkboxes.length;

    }

    // ================================================
    // 11. CREATE RESUME CARD
    // ================================================

    function createManagementCard(resume) {

        const card = document.createElement("article");

        card.className = "management-resume-card";
        card.dataset.resumeId = resume.id;

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "management-resume-checkbox";
        checkbox.checked = selectedResumeIds.has(resume.id);

        checkbox.setAttribute(
            "aria-label",
            "Select " + (resume.title || "resume")
        );

        const icon = document.createElement("div");

        icon.className = "management-resume-icon";
        icon.textContent = "📄";

        const details = document.createElement("div");

        details.className = "management-resume-details";

        const title = document.createElement("h3");

        title.textContent = resume.title || "Untitled Resume";

        const meta = document.createElement("p");

        const statusText = resume.status === "completed"
            ? "Completed"
            : "Draft";

        meta.textContent =
            statusText +
            " · Updated " +
            formatManagementDate(resume.updatedAt);

        const template = document.createElement("span");

        template.className = "management-template-label";

        const templateName = getTemplate(resume.id);

        template.textContent =
            "Template: " +
            (templateName === "not selected"
                ? "Not selected"
                : templateName);

        details.append(title, meta, template);

        const actions = document.createElement("div");

        actions.className = "management-card-actions";

        // Edit button is only available for active resumes.
        if (resume.archived !== true) {

            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", function () {

                window.location.href =
                    "builder.html?id=" +
                    encodeURIComponent(resume.id);

            });

            actions.appendChild(editButton);

        }

        const archiveButton = document.createElement("button");

        archiveButton.type = "button";

        archiveButton.textContent =
            resume.archived === true ? "Restore" : "Archive";

        archiveButton.addEventListener("click", function () {

            changeArchiveState(
                [resume.id],
                resume.archived !== true
            );

        });

        actions.appendChild(archiveButton);

        const duplicateButton = document.createElement("button");

        duplicateButton.type = "button";
        duplicateButton.textContent = "Duplicate";

        duplicateButton.addEventListener("click", function () {
            duplicateSelectedResumes([resume.id]);
        });

        actions.appendChild(duplicateButton);

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "management-delete-button";

        deleteButton.addEventListener("click", function () {
            deleteSelectedResumes([resume.id]);
        });

        actions.appendChild(deleteButton);

        card.append(
            checkbox,
            icon,
            details,
            actions
        );

        return card;

    }

    // ================================================
    // 12. FILTER AND SORT
    // ================================================

    function getFilteredResumes() {

        const resumes = getSavedResumes();

        const searchValue = managementSearch.value
            .trim()
            .toLowerCase();

        const selectedStatus = managementStatus.value;
        const selectedTemplate = managementTemplate.value;

        const filtered = resumes.filter(function (resume) {

            const isArchived = resume.archived === true;

            const matchesView = currentView === "archived"
                ? isArchived
                : !isArchived;

            const matchesSearch = (resume.title || "")
                .toLowerCase()
                .includes(searchValue);

            const matchesStatus =
                selectedStatus === "all" ||
                resume.status === selectedStatus;

            const template = getTemplate(resume.id);

            const matchesTemplate =
                selectedTemplate === "all" ||
                template === selectedTemplate;

            return (
                matchesView &&
                matchesSearch &&
                matchesStatus &&
                matchesTemplate
            );

        });

        const sortValue = managementSort.value;

        filtered.sort(function (a, b) {

            const aUpdated = new Date(a.updatedAt).getTime() || 0;
            const bUpdated = new Date(b.updatedAt).getTime() || 0;

            const aCreated = new Date(a.createdAt).getTime() || 0;
            const bCreated = new Date(b.createdAt).getTime() || 0;

            if (sortValue === "title") {

                return (a.title || "").localeCompare(b.title || "");

            }

            if (sortValue === "oldest") {
                return aUpdated - bUpdated;
            }

            if (sortValue === "created") {
                return bCreated - aCreated;
            }

            return bUpdated - aUpdated;

        });

        return filtered;

    }

    // ================================================
    // 13. RENDER MANAGEMENT PAGE
    // ================================================

    function renderManagementPage() {

        const filteredResumes = getFilteredResumes();

        const visibleIds = new Set(
            filteredResumes.map(function (resume) {
                return resume.id;
            })
        );

        // Keep selection only for visible resumes.
        selectedResumeIds.forEach(function (id) {

            if (!visibleIds.has(id)) {
                selectedResumeIds.delete(id);
            }

        });

        managementList.replaceChildren();

        filteredResumes.forEach(function (resume) {

            managementList.appendChild(
                createManagementCard(resume)
            );

        });

        managementEmpty.hidden = filteredResumes.length > 0;

        if (filteredResumes.length === 0) {

            const heading = managementEmpty.querySelector("h3");
            const description = managementEmpty.querySelector("p");

            if (currentView === "archived") {

                heading.textContent = "No Archived Resumes";

                description.textContent =
                    "Resumes you archive will appear here.";

            } else {

                heading.textContent = "No Resumes Found";

                description.textContent =
                    "Try changing your filters or create a new resume.";

            }

        }

        document.getElementById("managementResultCount").textContent =
            filteredResumes.length +
            (filteredResumes.length === 1 ? " resume" : " resumes");

        updateSelectionUI();
        updateManagementInsights();

    }

    // ================================================
    // 14. ARCHIVE AND RESTORE
    // ================================================

    function changeArchiveState(ids, shouldArchive) {

        if (!ids.length) {
            return;
        }

        const resumes = getSavedResumes();

        let changedCount = 0;

        resumes.forEach(function (resume) {

            if (ids.includes(resume.id)) {

                resume.archived = shouldArchive;
                changedCount++;

            }

        });

        if (changedCount === 0) {
            return;
        }

        if (!saveSavedResumes(resumes)) {
            return;
        }

        selectedResumeIds.clear();

        renderManagementPage();

        displayResumes();

        showToast(
            shouldArchive
                ? changedCount + " resume(s) archived."
                : changedCount + " resume(s) restored."
        );

    }

    // ================================================
    // 15. DUPLICATE RESUMES
    // ================================================

    function duplicateSelectedResumes(ids) {

        if (!ids.length) {
            return;
        }

        const resumes = getSavedResumes();

        const originals = resumes.filter(function (resume) {
            return ids.includes(resume.id);
        });

        if (originals.length === 0) {
            return;
        }

        const newResumes = [];
        const copiedKeys = [];

        try {

            originals.forEach(function (original) {

                const newId = crypto.randomUUID();

                const copy = JSON.parse(JSON.stringify(original));

                copy.id = newId;
                copy.title = (original.title || "Resume") + " (Copy)";
                copy.status = "draft";
                copy.archived = false;
                copy.createdAt = new Date().toISOString();
                copy.updatedAt = new Date().toISOString();

                const designResult = copyResumeDesignSafely(
                    original.id,
                    newId
                );

                if (!designResult.success) {
                    throw new Error("Unable to copy design settings.");
                }

                copiedKeys.push.apply(
                    copiedKeys,
                    designResult.copiedKeys
                );

                newResumes.push(copy);

            });

            const updatedResumes = resumes.concat(newResumes);

            if (!saveSavedResumes(updatedResumes)) {

                copiedKeys.forEach(function (key) {
                    localStorage.removeItem(key);
                });

                return;

            }

        } catch (error) {

            copiedKeys.forEach(function (key) {
                localStorage.removeItem(key);
            });

            console.error("Resume duplication failed:", error);

            showToast("Unable to duplicate resumes. Please try again.");

            return;

        }

        selectedResumeIds.clear();

        renderManagementPage();
        displayResumes();

        showToast(newResumes.length + " resume(s) duplicated.");

    }

    // ================================================
    // 16. PERMANENTLY DELETE RESUMES
    // ================================================

    function deleteSelectedResumes(ids) {

        if (!ids.length) {
            return;
        }

        const confirmed = window.confirm(
            "Permanently delete " +
            ids.length +
            " selected resume(s)? Their design settings and version history will also be deleted. This cannot be undone."
        );

        if (!confirmed) {
            return;
        }

        const resumes = getSavedResumes();

        const idsToDelete = new Set(ids);

        const remainingResumes = resumes.filter(function (resume) {
            return !idsToDelete.has(resume.id);
        });

        const deletedCount = resumes.length - remainingResumes.length;

        if (deletedCount === 0) {
            return;
        }

        if (!saveSavedResumes(remainingResumes)) {
            return;
        }

        ids.forEach(function (id) {

            try {

                deleteResumeData(id);

            } catch (error) {

                console.error(
                    "Unable to remove resume data:",
                    error
                );

            }

        });

        selectedResumeIds.clear();

        renderManagementPage();
        displayResumes();

        showToast(deletedCount + " resume(s) permanently deleted.");

    }

    // ================================================
    // 17. CHECKBOX EVENTS
    // ================================================

    managementList.addEventListener("change", function (event) {

        if (!event.target.matches(".management-resume-checkbox")) {
            return;
        }

        const card = event.target.closest(".management-resume-card");

        if (!card) {
            return;
        }

        const id = card.dataset.resumeId;

        if (event.target.checked) {
            selectedResumeIds.add(id);
        } else {
            selectedResumeIds.delete(id);
        }

        updateSelectionUI();

    });

    managementSelectAll.addEventListener("change", function (event) {

        const checkboxes = managementList.querySelectorAll(
            ".management-resume-checkbox"
        );

        checkboxes.forEach(function (checkbox) {

            const card = checkbox.closest(".management-resume-card");

            if (!card) {
                return;
            }

            const id = card.dataset.resumeId;

            checkbox.checked = event.target.checked;

            if (event.target.checked) {
                selectedResumeIds.add(id);
            } else {
                selectedResumeIds.delete(id);
            }

        });

        updateSelectionUI();

    });

    // ================================================
    // 18. BULK ACTIONS
    // ================================================

    managementArchive.addEventListener("click", function () {

        changeArchiveState(
            Array.from(selectedResumeIds),
            true
        );

    });

    managementRestore.addEventListener("click", function () {

        changeArchiveState(
            Array.from(selectedResumeIds),
            false
        );

    });

    managementDuplicate.addEventListener("click", function () {

        duplicateSelectedResumes(
            Array.from(selectedResumeIds)
        );

    });

    managementDelete.addEventListener("click", function () {

        deleteSelectedResumes(
            Array.from(selectedResumeIds)
        );

    });

    // ================================================
    // 19. FILTER EVENTS
    // ================================================

    managementSearch.addEventListener("input", function () {

        selectedResumeIds.clear();
        renderManagementPage();

    });

    [
        managementStatus,
        managementTemplate,
        managementSort
    ].forEach(function (element) {

        element.addEventListener("change", function () {

            selectedResumeIds.clear();
            renderManagementPage();

        });

    });

    managementView.addEventListener("change", function () {

        currentView = managementView.value;

        selectedResumeIds.clear();

        renderManagementPage();

    });

    document.getElementById("managementRefresh").addEventListener(
        "click",
        function () {

            renderManagementPage();

            showToast("Resume information refreshed.");

        }
    );

    // ================================================
    // 20. NAVIGATION
    // ================================================

    document.addEventListener("click", function (event) {

        const navItem = event.target.closest(
            ".nav-item[data-page]"
        );

        if (!navItem) {
            return;
        }

        const page = navItem.dataset.page;

        // Open the management page.
        if (page === "manage") {

            event.preventDefault();
            event.stopImmediatePropagation();

            document.getElementById("dashboardPage").hidden = true;
            document.getElementById("templatesPage").hidden = true;
            document.getElementById("profilePage").hidden = true;

            const backupPage =
                document.getElementById("backupManagerPage");

            if (backupPage) {
                backupPage.hidden = true;
            }

            managementPage.hidden = false;

            document.getElementById("currentPage").textContent =
                "Manage Resumes";

            document.querySelectorAll(".nav-item").forEach(function (item) {

                item.classList.toggle(
                    "active",
                    item.dataset.page === "manage"
                );

            });

            selectedResumeIds.clear();

            renderManagementPage();

            if (typeof closeSidebar === "function") {
                closeSidebar();
            }

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

            return;

        }

        // Keep the current page when opening Create Resume.

        if (page === "create") {

            return;

        }


        // Hide management when navigating to another page.

        managementPage.hidden = true;

    }, true);

    // ================================================
    // 21. INITIALIZE
    // ================================================

    updateManagementInsights();

    console.log("ResumeX Resume Management initialized.");

})();