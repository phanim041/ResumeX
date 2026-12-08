/* ==============================
   RESUMEX DASHBOARD
   UPDATED ACCOUNT NAVIGATION
============================== */

// Protect dashboard from unauthorized access
protectPage();

// Get current logged-in user
const currentUser = getCurrentUser();


// ==============================
// DOM ELEMENTS
// ==============================

const welcomeName = document.getElementById("welcomeName");
const headerName = document.getElementById("headerName");
const headerAvatar = document.getElementById("headerAvatar");

const totalResumes = document.getElementById("totalResumes");
const completedResumes = document.getElementById("completedResumes");
const draftResumes = document.getElementById("draftResumes");
const lastUpdated = document.getElementById("lastUpdated");

const resumeGrid = document.getElementById("resumeGrid");
const emptyState = document.getElementById("emptyState");

const searchResume = document.getElementById("searchResume");
const statusFilter = document.getElementById("statusFilter");

const resumeModal = document.getElementById("resumeModal");
const deleteModal = document.getElementById("deleteModal");

const resumeForm = document.getElementById("resumeForm");
const resumeTitle = document.getElementById("resumeTitle");

const modalTitle = document.getElementById("modalTitle");
const saveResumeButton = document.getElementById("saveResumeButton");

const toastMessage = document.getElementById("toastMessage");


// ==============================
// RESUME STORAGE
// ==============================

const RESUME_STORAGE_KEY = currentUser
    ? "resumex_resumes_" + currentUser.id
    : null;


function getResumes() {

    if (!RESUME_STORAGE_KEY) {
        return [];
    }

    try {

        const savedResumes = localStorage.getItem(RESUME_STORAGE_KEY);

        const resumes = savedResumes
            ? JSON.parse(savedResumes)
            : [];

        return Array.isArray(resumes) ? resumes : [];

    } catch (error) {

        console.error("Unable to load resumes:", error);

        return [];

    }

}


function saveResumes(resumes) {

    if (!RESUME_STORAGE_KEY) {
        return false;
    }

    try {

        localStorage.setItem(
            RESUME_STORAGE_KEY,
            JSON.stringify(resumes)
        );

        return true;

    } catch (error) {

        console.error("Unable to save resumes:", error);

        showToast("Unable to save resume. Storage may be full.");

        return false;

    }

}


// ==============================
// USER INFORMATION
// ==============================

function loadUserInformation() {

    if (!currentUser) {
        return;
    }

    const name = currentUser.name || "User";

    const email = currentUser.email || "";

    const firstLetter = name.charAt(0).toUpperCase();

    welcomeName.textContent = name;

    headerName.textContent = name;

    headerAvatar.textContent = firstLetter;

    document.getElementById("profileAvatar").textContent = firstLetter;

    document.getElementById("profileName").textContent = name;

    document.getElementById("profileEmail").textContent = email;

    document.getElementById("profileFullName").textContent = name;

    document.getElementById("profileEmailDetails").textContent = email;

}


// ==============================
// DASHBOARD STATISTICS
// Archived resumes are excluded.
// ==============================

function updateStatistics() {

    const resumes = getResumes();

    const activeResumes = resumes.filter(function (resume) {

        return resume.archived !== true;

    });


    const completed = activeResumes.filter(function (resume) {

        return resume.status === "completed";

    }).length;


    const drafts = activeResumes.filter(function (resume) {

        return resume.status === "draft";

    }).length;


    totalResumes.textContent = activeResumes.length;

    completedResumes.textContent = completed;

    draftResumes.textContent = drafts;


    if (activeResumes.length === 0) {

        lastUpdated.textContent = "--";

        return;

    }


    const latestResume = activeResumes.reduce(function (latest, resume) {

        const latestDate = new Date(latest.updatedAt).getTime();

        const currentDate = new Date(resume.updatedAt).getTime();

        return currentDate > latestDate ? resume : latest;

    });


    lastUpdated.textContent = formatDate(latestResume.updatedAt);

}


// ==============================
// DATE FORMAT
// ==============================

function formatDate(dateValue) {

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {

        return "Unknown date";

    }


    return date.toLocaleDateString("en-IN", {

        day: "numeric",

        month: "short",

        year: "numeric"

    });

}


// ==============================
// TOAST MESSAGE
// ==============================

let toastTimer;


function showToast(message) {

    toastMessage.textContent = message;

    toastMessage.classList.add("show");


    clearTimeout(toastTimer);


    toastTimer = setTimeout(function () {

        toastMessage.classList.remove("show");

    }, 2500);

}


// ==============================
// CREATE RESUME CARD
// ==============================

function createResumeCard(resume) {

    const card = document.createElement("article");

    card.className = "resume-card";

    card.dataset.resumeId = resume.id;


    // ==============================
    // RESUME THUMBNAIL
    // ==============================

    const thumbnail = document.createElement("div");

    thumbnail.className = "resume-thumbnail";


    const paper = document.createElement("div");

    paper.className = "thumbnail-paper";


    const heading = document.createElement("div");

    heading.className = "thumbnail-heading";


    const line1 = document.createElement("div");

    line1.className = "thumbnail-line";


    const line2 = document.createElement("div");

    line2.className = "thumbnail-line";


    const line3 = document.createElement("div");

    line3.className = "thumbnail-line short";


    paper.append(
        heading,
        line1,
        line2,
        line3
    );


    thumbnail.appendChild(paper);


    // ==============================
    // RESUME INFORMATION
    // ==============================

    const details = document.createElement("div");

    details.className = "resume-details";


    const title = document.createElement("h3");

    title.textContent = resume.title || "Untitled Resume";


    const meta = document.createElement("div");

    meta.className = "resume-meta";


    const date = document.createElement("span");

    date.className = "resume-date";

    date.textContent = "Updated " + formatDate(resume.updatedAt);


    const status = document.createElement("span");

    status.className = "status-badge " + resume.status;


    status.textContent = resume.status === "completed"
        ? "Completed"
        : "Draft";


    meta.append(date, status);

    details.append(title, meta);


    // ==============================
    // RESUME ACTIONS
    // ==============================

    const actions = document.createElement("div");

    actions.className = "resume-actions";


    // Edit button

    const editButton = document.createElement("button");

    editButton.type = "button";

    editButton.textContent = "Edit";


    editButton.addEventListener("click", function () {

        window.location.href =
            "builder.html?id=" + encodeURIComponent(resume.id);

    });


    // Duplicate button

    const duplicateButton = document.createElement("button");

    duplicateButton.type = "button";

    duplicateButton.textContent = "Duplicate";


    duplicateButton.addEventListener("click", function () {

        duplicateResume(resume.id);

    });


    // Delete button

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.textContent = "Delete";

    deleteButton.className = "delete-action";


    deleteButton.addEventListener("click", function () {

        openDeleteModal(resume.id);

    });


    actions.append(
        editButton,
        duplicateButton,
        deleteButton
    );


    card.append(
        thumbnail,
        details,
        actions
    );


    return card;

}


// ==============================
// DISPLAY RESUMES
// Archived resumes are excluded.
// ==============================

function displayResumes() {

    const allResumes = getResumes();


    const activeResumes = allResumes.filter(function (resume) {

        return resume.archived !== true;

    });


    const searchValue = searchResume.value.trim().toLowerCase();

    const selectedStatus = statusFilter.value;


    const filteredResumes = activeResumes.filter(function (resume) {

        const matchesSearch = (resume.title || "")
            .toLowerCase()
            .includes(searchValue);


        const matchesStatus =
            selectedStatus === "all" ||
            resume.status === selectedStatus;


        return matchesSearch && matchesStatus;

    });


    // Sort resumes by recently updated.

    filteredResumes.sort(function (a, b) {

        return new Date(b.updatedAt) - new Date(a.updatedAt);

    });


    resumeGrid.replaceChildren();


    filteredResumes.forEach(function (resume) {

        resumeGrid.appendChild(createResumeCard(resume));

    });


    emptyState.hidden = filteredResumes.length !== 0;


    if (filteredResumes.length === 0) {

        const emptyHeading = emptyState.querySelector("h3");

        const emptyDescription = emptyState.querySelector("p");

        const emptyButton = document.getElementById("emptyCreateButton");


        if (activeResumes.length === 0) {

            emptyHeading.textContent = "No Active Resumes";


            emptyDescription.textContent =
                "Create a resume or restore one from Manage Resumes.";


            emptyButton.hidden = false;

        } else {

            emptyHeading.textContent = "No Matching Resumes";


            emptyDescription.textContent =
                "Try changing your search or filter.";


            emptyButton.hidden = true;

        }

    }


    updateStatistics();

}


// ==============================
// CREATE / EDIT MODALS
// ==============================

let editingResumeId = null;


function openCreateModal() {

    editingResumeId = null;


    resumeForm.reset();


    modalTitle.textContent = "Create New Resume";

    saveResumeButton.textContent = "Create Resume";


    document.getElementById("titleError").textContent = "";


    resumeModal.hidden = false;

    resumeTitle.focus();

}


function openEditModal(id) {

    const resumes = getResumes();


    const resume = resumes.find(function (item) {

        return item.id === id;

    });


    if (!resume) {

        return;

    }


    editingResumeId = id;

    resumeTitle.value = resume.title;


    modalTitle.textContent = "Edit Resume";

    saveResumeButton.textContent = "Save Changes";


    document.getElementById("titleError").textContent = "";


    resumeModal.hidden = false;

    resumeTitle.focus();

}


function closeResumeModal() {

    resumeModal.hidden = true;

    resumeForm.reset();

    editingResumeId = null;

}


// ==============================
// SAVE RESUME
// ==============================

resumeForm.addEventListener("submit", function (event) {

    event.preventDefault();


    const title = resumeTitle.value.trim();

    const titleError = document.getElementById("titleError");


    titleError.textContent = "";


    // Validate resume title.

    if (title.length < 3) {

        titleError.textContent =
            "Resume title must contain at least 3 characters.";

        return;

    }


    if (title.length > 60) {

        titleError.textContent =
            "Resume title cannot exceed 60 characters.";

        return;

    }


    const resumes = getResumes();

    const now = new Date().toISOString();


    // ==============================
    // UPDATE EXISTING RESUME
    // ==============================

    if (editingResumeId) {

        const resume = resumes.find(function (item) {

            return item.id === editingResumeId;

        });


        if (!resume) {

            return;

        }


        resume.title = title;

        resume.updatedAt = now;


        if (!saveResumes(resumes)) {

            return;

        }


        showToast("Resume updated successfully!");


        closeResumeModal();

        displayResumes();

    } else {

        // ==============================
        // CREATE NEW RESUME
        // ==============================

        const newResume = {

            id: crypto.randomUUID(),

            title: title,

            status: "draft",

            archived: false,

            createdAt: now,

            updatedAt: now,


            personalInfo: {

                fullName: "",

                jobTitle: "",

                email: "",

                phone: "",

                location: "",

                linkedin: "",

                portfolio: ""

            },


            summary: "",

            education: [],

            experience: [],

            skills: [],

            projects: [],

            certifications: []

        };


        resumes.push(newResume);


        if (!saveResumes(resumes)) {

            return;

        }


        window.location.href =
            "builder.html?id=" + encodeURIComponent(newResume.id);

    }

});


// ==============================
// RESUME DESIGN DATA
// ==============================

const DESIGN_KEY_PREFIXES = [

    "resumex_template_",

    "resumex_custom_",

    "resumex_photo_"

];


function getDesignKey(prefix, resumeId) {

    if (!currentUser) {

        return null;

    }


    return prefix + currentUser.id + "_" + resumeId;

}


// ==============================
// COPY RESUME DESIGN
// ==============================

function copyResumeDesign(oldId, newId) {

    DESIGN_KEY_PREFIXES.forEach(function (prefix) {

        try {

            const oldKey = getDesignKey(prefix, oldId);

            const newKey = getDesignKey(prefix, newId);


            const savedValue = localStorage.getItem(oldKey);


            if (savedValue !== null) {

                localStorage.setItem(newKey, savedValue);

            }

        } catch (error) {

            console.error(
                "Unable to copy resume design:",
                error
            );

        }

    });

}


// ==============================
// DELETE RESUME DESIGN
// ==============================

function deleteResumeDesign(resumeId) {

    DESIGN_KEY_PREFIXES.forEach(function (prefix) {

        try {

            const key = getDesignKey(prefix, resumeId);


            if (key) {

                localStorage.removeItem(key);

            }

        } catch (error) {

            console.error(
                "Unable to delete resume design:",
                error
            );

        }

    });


    // Remove version history when permanently deleting a resume.

    try {

        if (currentUser) {

            localStorage.removeItem(

                "resumex_versions_" +
                currentUser.id +
                "_" +
                resumeId

            );

        }

    } catch (error) {

        console.error(
            "Unable to delete resume version history:",
            error
        );

    }

}


// ==============================
// DUPLICATE RESUME
// ==============================

function duplicateResume(id) {

    const resumes = getResumes();


    const originalResume = resumes.find(function (resume) {

        return resume.id === id;

    });


    if (!originalResume) {

        return;

    }


    const duplicatedResume = {

        ...JSON.parse(JSON.stringify(originalResume)),


        id: crypto.randomUUID(),


        title: (originalResume.title || "Resume") + " (Copy)",


        status: "draft",


        archived: false,


        createdAt: new Date().toISOString(),


        updatedAt: new Date().toISOString()

    };


    resumes.push(duplicatedResume);


    if (!saveResumes(resumes)) {

        return;

    }


    copyResumeDesign(
        originalResume.id,
        duplicatedResume.id
    );


    displayResumes();


    showToast("Resume duplicated successfully!");

}


// ==============================
// DELETE RESUME
// ==============================

let deletingResumeId = null;


function openDeleteModal(id) {

    deletingResumeId = id;

    deleteModal.hidden = false;

}


function closeDeleteModal() {

    deleteModal.hidden = true;

    deletingResumeId = null;

}


document.getElementById("confirmDelete").addEventListener(

    "click",

    function () {

        if (!deletingResumeId) {

            return;

        }


        const resumes = getResumes();


        const updatedResumes = resumes.filter(function (resume) {

            return resume.id !== deletingResumeId;

        });


        if (!saveResumes(updatedResumes)) {

            return;

        }


        deleteResumeDesign(deletingResumeId);


        closeDeleteModal();

        displayResumes();


        showToast("Resume deleted successfully!");

    }

);


// ==============================
// SEARCH AND FILTER
// ==============================

searchResume.addEventListener(

    "input",

    displayResumes

);


statusFilter.addEventListener(

    "change",

    displayResumes

);


// ==============================
// NAVIGATION
// UPDATED PROFILE AND SETTINGS
// ==============================

const navItems = document.querySelectorAll(".nav-item");


const dashboardPage = document.getElementById("dashboardPage");

const templatesPage = document.getElementById("templatesPage");

const profilePage = document.getElementById("profilePage");

const currentPage = document.getElementById("currentPage");


// ==============================
// NAVIGATE TO PAGE
// ==============================

function navigateToPage(page) {

    // Get dynamically created pages.

    const backupPage = document.getElementById(
        "backupManagerPage"
    );


    const managementPage = document.getElementById(
        "resumeManagementPage"
    );


    const settingsPanel = document.getElementById(
        "profileSettingsPanel"
    );


    const profileCard = profilePage.querySelector(
        ".profile-card"
    );


    const profileHeading = profilePage.querySelector(
        ".page-heading"
    );


    // ==============================
    // HIDE ALL DASHBOARD PAGES
    // ==============================

    dashboardPage.hidden = true;

    templatesPage.hidden = true;

    profilePage.hidden = true;


    if (backupPage) {

        backupPage.hidden = true;

    }


    if (managementPage) {

        managementPage.hidden = true;

    }


    // ==============================
    // PROFILE VISIBILITY
    // ==============================

    if (profileCard) {

        profileCard.hidden = page !== "profile";

    }


    if (profileHeading) {

        profileHeading.hidden = page !== "profile";

    }


    // ==============================
    // ACCOUNT SETTINGS VISIBILITY
    // ==============================

    if (settingsPanel) {

        settingsPanel.hidden = page !== "account-settings";

    }


    // ==============================
    // DASHBOARD AND MY RESUMES
    // ==============================

    if (page === "dashboard" || page === "resumes") {

        dashboardPage.hidden = false;


        currentPage.textContent = page === "resumes"
            ? "My Resumes"
            : "Overview";


        if (page === "resumes") {

            document.querySelector(".resume-section").scrollIntoView({

                behavior: "smooth"

            });

        }

    }


    // ==============================
    // TEMPLATES
    // ==============================

    else if (page === "templates") {

        templatesPage.hidden = false;

        currentPage.textContent = "Templates";

    }


    // ==============================
    // MY PROFILE
    // ==============================

    else if (page === "profile") {

        profilePage.hidden = false;

        currentPage.textContent = "My Profile";

    }


    // ==============================
    // ACCOUNT SETTINGS
    // ==============================

    else if (page === "account-settings") {

        profilePage.hidden = false;

        currentPage.textContent = "Account Settings";

    }


    // ==============================
    // UPDATE ACTIVE SIDEBAR ITEM
    // ==============================

    document.querySelectorAll(".nav-item").forEach(

        function (item) {

            item.classList.toggle(

                "active",

                item.dataset.page === page

            );

        }

    );


    // Close mobile sidebar.

    closeSidebar();


    // Scroll to top except for My Resumes.

    if (page !== "resumes") {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    }

}


// ==============================
// SIDEBAR NAVIGATION EVENTS
// ==============================

navItems.forEach(function (item) {

    item.addEventListener("click", function (event) {

        event.preventDefault();


        const page = item.dataset.page;


        // Create Resume opens a modal.
        // The current page remains visible.

        if (page === "create") {

            openCreateModal();

            closeSidebar();

            return;

        }


        navigateToPage(page);

    });

});


// ==============================
// VIEW ALL RESUMES
// ==============================

document.getElementById("viewAllButton").addEventListener(

    "click",

    function () {

        searchResume.value = "";

        statusFilter.value = "all";


        navigateToPage("resumes");

    }

);


// ==============================
// CREATE RESUME BUTTONS
// ==============================

document.getElementById("createResumeButton").addEventListener(

    "click",

    openCreateModal

);


document.getElementById("quickCreateButton").addEventListener(

    "click",

    openCreateModal

);


document.getElementById("emptyCreateButton").addEventListener(

    "click",

    openCreateModal

);


// ==============================
// MODAL EVENTS
// ==============================

document.getElementById("closeModal").addEventListener(

    "click",

    closeResumeModal

);


document.getElementById("cancelModal").addEventListener(

    "click",

    closeResumeModal

);


document.getElementById("closeDeleteModal").addEventListener(

    "click",

    closeDeleteModal

);


document.getElementById("cancelDelete").addEventListener(

    "click",

    closeDeleteModal

);


// ==============================
// CLOSE MODAL ON OUTSIDE CLICK
// ==============================

resumeModal.addEventListener("click", function (event) {

    if (event.target === resumeModal) {

        closeResumeModal();

    }

});


deleteModal.addEventListener("click", function (event) {

    if (event.target === deleteModal) {

        closeDeleteModal();

    }

});


// ==============================
// ESCAPE KEY SUPPORT
// ==============================

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        closeResumeModal();

        closeDeleteModal();

        closeSidebar();

    }

});


// ==============================
// MOBILE SIDEBAR
// ==============================

const sidebar = document.getElementById("sidebar");

const menuButton = document.getElementById("menuButton");

const sidebarOverlay = document.getElementById("sidebarOverlay");


// Open mobile sidebar.

function openSidebar() {

    sidebar.classList.add("open");

    sidebarOverlay.classList.add("show");


    menuButton.setAttribute(

        "aria-expanded",

        "true"

    );

}


// Close mobile sidebar.

function closeSidebar() {

    sidebar.classList.remove("open");

    sidebarOverlay.classList.remove("show");


    menuButton.setAttribute(

        "aria-expanded",

        "false"

    );

}


// Toggle mobile sidebar.

menuButton.addEventListener("click", function () {

    if (sidebar.classList.contains("open")) {

        closeSidebar();

    } else {

        openSidebar();

    }

});


// Close sidebar when clicking overlay.

sidebarOverlay.addEventListener(

    "click",

    closeSidebar

);


// ==============================
// LOGOUT
// ==============================

document.getElementById("logoutButton").addEventListener(

    "click",

    function () {

        logoutUser();

    }

);


// ==============================
// INITIALIZE DASHBOARD
// ==============================

function initializeDashboard() {

    loadUserInformation();

    displayResumes();

    navigateToPage("dashboard");

}


if (currentUser) {

    initializeDashboard();

}