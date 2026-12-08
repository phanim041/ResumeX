/* =====================================
   RESUMEX - RESUME BUILDER
===================================== */


// =====================================
// 1. AUTHENTICATION
// =====================================

protectPage();

const currentUser = getCurrentUser();

if (!currentUser) {
    window.location.href = "login.html";
} else {
    initializeBuilder();
}


// =====================================
// 2. INITIALIZE BUILDER
// =====================================

function initializeBuilder() {

    const storageKey = "resumex_resumes_" + currentUser.id;

    const urlParams = new URLSearchParams(window.location.search);

    let resumeId = urlParams.get("id");

    const resumeForm = document.getElementById("resumeForm");

    const resumeTitle = document.getElementById("resumeTitle");

    const saveStatus = document.getElementById("saveStatus");


    // =====================================
    // DOM ELEMENTS
    // =====================================

    const educationList = document.getElementById("educationList");

    const experienceList = document.getElementById("experienceList");

    const projectList = document.getElementById("projectList");

    const certificationList = document.getElementById("certificationList");

    const languageList = document.getElementById("languageList");

    const referenceList = document.getElementById("referenceList");


    // =====================================
    // 3. LOCAL STORAGE
    // =====================================

    function getResumes() {

        try {

            const savedResumes = localStorage.getItem(storageKey);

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

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(resumes)
            );

            return true;

        } catch (error) {

            console.error("Unable to save resumes:", error);

            setSaveStatus("Unable to save changes");

            return false;

        }

    }


    // =====================================
    // 4. CREATE OR LOAD RESUME
    // =====================================

    function createEmptyResume() {

        const now = new Date().toISOString();

        return {

            id: crypto.randomUUID(),

            title: "Untitled Resume",

            status: "draft",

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

            certifications: [],

            languages: [],

            achievements: [],

            hobbies: [],

            references: []

        };

    }


    let resumes = getResumes();

    let resume = resumes.find(function (item) {

        return item.id === resumeId;

    });


    if (!resume) {

        resume = createEmptyResume();

        resumeId = resume.id;

        resumes.push(resume);

        saveResumes(resumes);

        const newUrl = new URL(window.location.href);

        newUrl.searchParams.set("id", resumeId);

        window.history.replaceState({}, "", newUrl);

    }


    // Make sure all resume sections exist.

    resume.personalInfo = resume.personalInfo || {};

    resume.education = Array.isArray(resume.education)
        ? resume.education
        : [];

    resume.experience = Array.isArray(resume.experience)
        ? resume.experience
        : [];

    resume.skills = Array.isArray(resume.skills)
        ? resume.skills
        : [];

    resume.projects = Array.isArray(resume.projects)
        ? resume.projects
        : [];

    resume.certifications = Array.isArray(resume.certifications)
        ? resume.certifications
        : [];

    resume.languages = Array.isArray(resume.languages)
        ? resume.languages
        : [];

    resume.achievements = Array.isArray(resume.achievements)
        ? resume.achievements
        : [];

    resume.hobbies = Array.isArray(resume.hobbies)
        ? resume.hobbies
        : [];

    resume.references = Array.isArray(resume.references)
        ? resume.references
        : [];


    // =====================================
    // 5. SAVE STATUS
    // =====================================

    function setSaveStatus(message) {

        if (saveStatus) {
            saveStatus.textContent = message;
        }

    }


    // =====================================
    // 6. SAVE CURRENT RESUME
    // =====================================

    function saveCurrentResume() {

        resume.title = resumeTitle.value.trim() || "Untitled Resume";


        // Personal information

        resume.personalInfo = {

            fullName: document.getElementById("fullName").value.trim(),

            jobTitle: document.getElementById("jobTitle").value.trim(),

            email: document.getElementById("email").value.trim(),

            phone: document.getElementById("phone").value.trim(),

            location: document.getElementById("location").value.trim(),

            linkedin: document.getElementById("linkedin").value.trim(),

            portfolio: document.getElementById("portfolio").value.trim()

        };


        // Summary

        resume.summary = document.getElementById("summary").value.trim();


        // Skills

        resume.skills = document.getElementById("skills").value

            .split(",")

            .map(function (skill) {

                return skill.trim();

            })

            .filter(Boolean);


        // Other sections

        resume.education = getEducationData();

        resume.experience = getExperienceData();

        resume.projects = getProjectData();

        resume.certifications = getCertificationData();

        resume.languages = getLanguageData();

        resume.achievements = getAchievementData();

        resume.hobbies = getHobbyData();

        resume.references = getReferenceData();


        // Completion status

        const hasPersonalInfo =
            resume.personalInfo.fullName !== "" &&
            resume.personalInfo.email !== "";

        const hasResumeContent =
            resume.summary !== "" ||
            resume.skills.length > 0 ||
            resume.education.length > 0 ||
            resume.experience.length > 0 ||
            resume.projects.length > 0 ||
            resume.certifications.length > 0 ||
            resume.languages.length > 0 ||
            resume.achievements.length > 0 ||
            resume.hobbies.length > 0 ||
            resume.references.length > 0;

        resume.status = hasPersonalInfo && hasResumeContent
            ? "completed"
            : "draft";


        resume.updatedAt = new Date().toISOString();


        // Update existing resume

        const currentResumes = getResumes();

        const index = currentResumes.findIndex(function (item) {

            return item.id === resumeId;

        });


        if (index !== -1) {

            currentResumes[index] = resume;

        } else {

            currentResumes.push(resume);

        }


        const saved = saveResumes(currentResumes);

        if (saved) {

            setSaveStatus("All changes saved");

        }

        return saved;

    }


    // =====================================
    // 7. LOAD RESUME DATA
    // =====================================

    function loadResumeData() {

        resumeTitle.value = resume.title || "";


        const info = resume.personalInfo;


        document.getElementById("fullName").value =
            info.fullName || "";

        document.getElementById("jobTitle").value =
            info.jobTitle || "";

        document.getElementById("email").value =
            info.email || "";

        document.getElementById("phone").value =
            info.phone || "";

        document.getElementById("location").value =
            info.location || "";

        document.getElementById("linkedin").value =
            info.linkedin || "";

        document.getElementById("portfolio").value =
            info.portfolio || "";


        document.getElementById("summary").value =
            resume.summary || "";


        document.getElementById("skills").value =
            resume.skills.join(", ");

        document.getElementById("achievements").value =
            resume.achievements.join("\n");

        document.getElementById("hobbies").value =
            resume.hobbies.join(", ");


        renderEducation();

        renderExperience();

        renderProjects();

        renderCertifications();

        renderLanguages();

        renderReferences();

        updatePreview();

    }


    // =====================================
    // 8. EDUCATION SECTION
    // =====================================

    function addEducation(data = {}) {

        const item = document.createElement("div");

        item.className = "dynamic-item";

        item.innerHTML = `

            <div class="dynamic-item-header">

                <h3>Education Details</h3>

                <button type="button" class="remove-button">
                    Remove
                </button>

            </div>

            <div class="form-grid">

                <div class="form-group">

                    <label>Degree / Course</label>

                    <input
                        type="text"
                        class="edu-degree"
                        placeholder="Bachelor of Technology"
                    >

                </div>

                <div class="form-group">

                    <label>Institution</label>

                    <input
                        type="text"
                        class="edu-school"
                        placeholder="University or college name"
                    >

                </div>

                <div class="form-group">

                    <label>Start Year</label>

                    <input
                        type="text"
                        class="edu-start"
                        placeholder="2021"
                    >

                </div>

                <div class="form-group">

                    <label>End Year</label>

                    <input
                        type="text"
                        class="edu-end"
                        placeholder="2025"
                    >

                </div>

                <div class="form-group full-width">

                    <label>Description / Grade</label>

                    <textarea
                        class="edu-description"
                        rows="2"
                        placeholder="CGPA 8.7/10 or key achievements"
                    ></textarea>

                </div>

            </div>

        `;


        item.querySelector(".edu-degree").value =
            data.degree || "";

        item.querySelector(".edu-school").value =
            data.school || "";

        item.querySelector(".edu-start").value =
            data.startYear || "";

        item.querySelector(".edu-end").value =
            data.endYear || "";

        item.querySelector(".edu-description").value =
            data.description || "";


        item.querySelector(".remove-button").addEventListener(

            "click",

            function () {

                item.remove();

                saveAndUpdate();

            }

        );


        educationList.appendChild(item);

    }


    function renderEducation() {

        educationList.innerHTML = "";

        resume.education.forEach(function (item) {

            addEducation(item);

        });

    }


    function getEducationData() {

        const items = educationList.querySelectorAll(".dynamic-item");

        return Array.from(items).map(function (item) {

            return {

                degree: item.querySelector(".edu-degree").value,

                school: item.querySelector(".edu-school").value,

                startYear: item.querySelector(".edu-start").value,

                endYear: item.querySelector(".edu-end").value,

                description: item.querySelector(".edu-description").value

            };

        });

    }


    // =====================================
    // 9. EXPERIENCE SECTION
    // =====================================

    function addExperience(data = {}) {

        const item = document.createElement("div");

        item.className = "dynamic-item";

        item.innerHTML = `

            <div class="dynamic-item-header">

                <h3>Work Experience</h3>

                <button type="button" class="remove-button">
                    Remove
                </button>

            </div>

            <div class="form-grid">

                <div class="form-group">

                    <label>Job Title</label>

                    <input
                        type="text"
                        class="exp-role"
                        placeholder="Frontend Developer Intern"
                    >

                </div>

                <div class="form-group">

                    <label>Company</label>

                    <input
                        type="text"
                        class="exp-company"
                        placeholder="Company name"
                    >

                </div>

                <div class="form-group">

                    <label>Start Date</label>

                    <input
                        type="text"
                        class="exp-start"
                        placeholder="Jan 2025"
                    >

                </div>

                <div class="form-group">

                    <label>End Date</label>

                    <input
                        type="text"
                        class="exp-end"
                        placeholder="May 2025 or Present"
                    >

                </div>

                <div class="form-group full-width">

                    <label>Description</label>

                    <textarea
                        class="exp-description"
                        rows="4"
                        placeholder="Built 8 React screens used by 5 teams&#10;Reduced page load time by 40%&#10;Fixed 14 bugs in one sprint"
                    ></textarea>

                    <small class="field-hint">
                        Press Enter for a new bullet point.
                        Start each one with an action verb.
                    </small>

                </div>

            </div>

        `;


        item.querySelector(".exp-role").value =
            data.role || "";

        item.querySelector(".exp-company").value =
            data.company || "";

        item.querySelector(".exp-start").value =
            data.startDate || "";

        item.querySelector(".exp-end").value =
            data.endDate || "";

        item.querySelector(".exp-description").value =
            data.description || "";


        item.querySelector(".remove-button").addEventListener(

            "click",

            function () {

                item.remove();

                saveAndUpdate();

            }

        );


        experienceList.appendChild(item);

    }


    function renderExperience() {

        experienceList.innerHTML = "";

        resume.experience.forEach(function (item) {

            addExperience(item);

        });

    }


    function getExperienceData() {

        const items = experienceList.querySelectorAll(".dynamic-item");

        return Array.from(items).map(function (item) {

            return {

                role: item.querySelector(".exp-role").value,

                company: item.querySelector(".exp-company").value,

                startDate: item.querySelector(".exp-start").value,

                endDate: item.querySelector(".exp-end").value,

                description: item.querySelector(".exp-description").value

            };

        });

    }


    // =====================================
    // 10. PROJECTS SECTION
    // =====================================

    function addProject(data = {}) {

        const item = document.createElement("div");

        item.className = "dynamic-item";

        item.innerHTML = `

            <div class="dynamic-item-header">

                <h3>Project Details</h3>

                <button type="button" class="remove-button">
                    Remove
                </button>

            </div>

            <div class="form-group">

                <label>Project Name</label>

                <input
                    type="text"
                    class="project-name"
                    placeholder="Online Resume Builder"
                >

            </div>

            <div class="form-group">

                <label>Project Link</label>

                <input
                    type="url"
                    class="project-link"
                >

            </div>

            <div class="form-group">

                <label>Technologies Used</label>

                <input
                    type="text"
                    class="project-tech"
                    placeholder="HTML, CSS, JavaScript"
                >

            </div>

            <div class="form-group">

                <label>Project Description</label>

                <textarea
                    class="project-description"
                    rows="4"
                    placeholder="Built a resume builder with 10 templates&#10;Added live preview and PDF download"
                ></textarea>

                <small class="field-hint">
                    Press Enter for a new bullet point.
                    Say what you built and what it achieved.
                </small>

            </div>

        `;


        item.querySelector(".project-name").value =
            data.name || "";

        item.querySelector(".project-link").value =
            data.link || "";

        item.querySelector(".project-tech").value =
            data.technologies || "";

        item.querySelector(".project-description").value =
            data.description || "";


        item.querySelector(".remove-button").addEventListener(

            "click",

            function () {

                item.remove();

                saveAndUpdate();

            }

        );


        projectList.appendChild(item);

    }


    function renderProjects() {

        projectList.innerHTML = "";

        resume.projects.forEach(function (item) {

            addProject(item);

        });

    }


    function getProjectData() {

        const items = projectList.querySelectorAll(".dynamic-item");

        return Array.from(items).map(function (item) {

            return {

                name: item.querySelector(".project-name").value,

                link: item.querySelector(".project-link").value,

                technologies: item.querySelector(".project-tech").value,

                description: item.querySelector(".project-description").value

            };

        });

    }


    // =====================================
    // 11. CERTIFICATIONS SECTION
    // =====================================

    function addCertification(data = {}) {

        const item = document.createElement("div");

        item.className = "dynamic-item";

        item.innerHTML = `

            <div class="dynamic-item-header">

                <h3>Certification Details</h3>

                <button type="button" class="remove-button">
                    Remove
                </button>

            </div>

            <div class="form-grid">

                <div class="form-group">

                    <label>Certificate Name</label>

                    <input
                        type="text"
                        class="cert-name"
                        placeholder="Responsive Web Design"
                    >

                </div>

                <div class="form-group">

                    <label>Issuing Organization</label>

                    <input
                        type="text"
                        class="cert-organization"
                        placeholder="freeCodeCamp"
                    >

                </div>

                <div class="form-group">

                    <label>Issue Date</label>

                    <input
                        type="text"
                        class="cert-date"
                        placeholder="Mar 2025"
                    >

                </div>

                <div class="form-group">

                    <label>Certificate Link</label>

                    <input
                        type="url"
                        class="cert-link"
                    >

                </div>

            </div>

        `;


        item.querySelector(".cert-name").value =
            data.name || "";

        item.querySelector(".cert-organization").value =
            data.organization || "";

        item.querySelector(".cert-date").value =
            data.date || "";

        item.querySelector(".cert-link").value =
            data.link || "";


        item.querySelector(".remove-button").addEventListener(

            "click",

            function () {

                item.remove();

                saveAndUpdate();

            }

        );


        certificationList.appendChild(item);

    }


    function renderCertifications() {

        certificationList.innerHTML = "";

        resume.certifications.forEach(function (item) {

            addCertification(item);

        });

    }


    function getCertificationData() {

        const items = certificationList.querySelectorAll(".dynamic-item");

        return Array.from(items).map(function (item) {

            return {

                name: item.querySelector(".cert-name").value,

                organization: item.querySelector(".cert-organization").value,

                date: item.querySelector(".cert-date").value,

                link: item.querySelector(".cert-link").value

            };

        });

    }


    // =====================================
    // 11B. LANGUAGES, ACHIEVEMENTS,
    // HOBBIES AND REFERENCES
    // =====================================

    function addLanguage(data = {}) {

        const item = document.createElement("div");

        item.className = "dynamic-item";

        item.innerHTML = `

            <div class="dynamic-item-header">

                <h3>Language</h3>

                <button type="button" class="remove-button">
                    Remove
                </button>

            </div>

            <div class="form-grid">

                <div class="form-group">

                    <label>Language</label>

                    <input
                        type="text"
                        class="lang-name"
                        placeholder="English"
                    >

                </div>

                <div class="form-group">

                    <label>Level</label>

                    <select class="lang-level">

                        <option value="">
                            Select level
                        </option>

                        <option value="Native">
                            Native
                        </option>

                        <option value="Fluent">
                            Fluent
                        </option>

                        <option value="Advanced">
                            Advanced
                        </option>

                        <option value="Intermediate">
                            Intermediate
                        </option>

                        <option value="Basic">
                            Basic
                        </option>

                    </select>

                </div>

            </div>

        `;


        item.querySelector(".lang-name").value =
            data.name || "";

        item.querySelector(".lang-level").value =
            data.level || "";


        item.querySelector(".remove-button").addEventListener(

            "click",

            function () {

                item.remove();

                saveAndUpdate();

            }

        );


        languageList.appendChild(item);

    }


    function renderLanguages() {

        languageList.innerHTML = "";

        resume.languages.forEach(function (item) {

            addLanguage(item);

        });

    }


    function getLanguageData() {

        const items = languageList.querySelectorAll(".dynamic-item");

        return Array.from(items).map(function (item) {

            return {

                name: item.querySelector(".lang-name").value,

                level: item.querySelector(".lang-level").value

            };

        });

    }


    // One achievement on every line.

    function getAchievementData() {

        return document.getElementById("achievements").value

            .split("\n")

            .map(function (line) {

                return line.replace(/^[\s\-•*·]+/, "").trim();

            })

            .filter(Boolean);

    }


    // Hobbies are separated with commas, like skills.

    function getHobbyData() {

        return document.getElementById("hobbies").value

            .split(",")

            .map(function (hobby) {

                return hobby.trim();

            })

            .filter(Boolean);

    }


    function addReference(data = {}) {

        const item = document.createElement("div");

        item.className = "dynamic-item";

        item.innerHTML = `

            <div class="dynamic-item-header">

                <h3>Reference</h3>

                <button type="button" class="remove-button">
                    Remove
                </button>

            </div>

            <div class="form-grid">

                <div class="form-group">

                    <label>Name</label>

                    <input
                        type="text"
                        class="ref-name"
                        placeholder="Michael Scott"
                    >

                </div>

                <div class="form-group">

                    <label>Job Title and Company</label>

                    <input
                        type="text"
                        class="ref-position"
                        placeholder="Manager, Techno Media"
                    >

                </div>

                <div class="form-group full-width">

                    <label>Email or Phone</label>

                    <input
                        type="text"
                        class="ref-contact"
                        placeholder="michael@example.com"
                    >

                </div>

            </div>

        `;


        item.querySelector(".ref-name").value =
            data.name || "";

        item.querySelector(".ref-position").value =
            data.position || "";

        item.querySelector(".ref-contact").value =
            data.contact || "";


        item.querySelector(".remove-button").addEventListener(

            "click",

            function () {

                item.remove();

                saveAndUpdate();

            }

        );


        referenceList.appendChild(item);

    }


    function renderReferences() {

        referenceList.innerHTML = "";

        resume.references.forEach(function (item) {

            addReference(item);

        });

    }


    function getReferenceData() {

        const items = referenceList.querySelectorAll(".dynamic-item");

        return Array.from(items).map(function (item) {

            return {

                name: item.querySelector(".ref-name").value,

                position: item.querySelector(".ref-position").value,

                contact: item.querySelector(".ref-contact").value

            };

        });

    }


    // =====================================
    // 12. LIVE PREVIEW HELPERS
    // =====================================

    function setText(id, value, fallback = "") {

        const element = document.getElementById(id);

        if (element) {

            element.textContent = value || fallback;

        }

    }


    function showSection(id, shouldShow) {

        const element = document.getElementById(id);

        if (element) {

            element.style.display = shouldShow
                ? "block"
                : "none";

        }

    }


    // Shows every line of a description as a bullet point.
    // A single plain line stays a normal paragraph.

    function addDescription(entry, description) {

        const lines = description

            .split("\n")

            .map(function (line) {

                return line.replace(/^[\s\-•*·]+/, "").trim();

            })

            .filter(Boolean);


        if (lines.length === 0) {

            return;

        }


        const startsWithBullet = /^\s*[-•*·]/.test(description);


        if (lines.length === 1 && !startsWithBullet) {

            const detail = document.createElement("p");

            detail.textContent = lines[0];

            entry.appendChild(detail);

            return;

        }


        const list = document.createElement("ul");

        list.className = "preview-bullets";


        lines.forEach(function (line) {

            const listItem = document.createElement("li");

            listItem.textContent = line;

            list.appendChild(listItem);

        });


        entry.appendChild(list);

    }


    function addPreviewEntry(
        container,
        title,
        subtitle,
        date,
        description
    ) {

        if (!title && !subtitle && !date && !description) {

            return;

        }


        const entry = document.createElement("article");

        entry.className = "preview-entry";


        if (title || subtitle) {

            const heading = document.createElement("h3");

            heading.textContent = title || subtitle;

            entry.appendChild(heading);

        }


        if (title && subtitle) {

            const organization = document.createElement("strong");

            organization.textContent = subtitle;

            entry.appendChild(organization);

        }


        if (date) {

            const dateText = document.createElement("p");

            dateText.textContent = date;

            entry.appendChild(dateText);

        }


        if (description) {

            addDescription(entry, description);

        }


        container.appendChild(entry);

    }


    // =====================================
    // 13. UPDATE LIVE PREVIEW
    // =====================================

    function updatePreview() {

        const info = {

            fullName: document.getElementById("fullName").value,

            jobTitle: document.getElementById("jobTitle").value,

            email: document.getElementById("email").value,

            phone: document.getElementById("phone").value,

            location: document.getElementById("location").value,

            linkedin: document.getElementById("linkedin").value,

            portfolio: document.getElementById("portfolio").value

        };


        // Personal information

        setText("previewName", info.fullName, "Your Name");

        setText("previewJobTitle", info.jobTitle, "Professional Title");


        const contactDetails = [

            info.email,
            info.phone,
            info.location

        ].filter(Boolean);


        setText("previewContact", contactDetails.join(" | "));


        const links = [

            info.linkedin,
            info.portfolio

        ].filter(Boolean);


        setText("previewLinks", links.join(" | "));


        // Summary

        const summary = document.getElementById("summary").value;

        setText("previewSummary", summary);

        showSection("summaryPreviewSection", Boolean(summary.trim()));


        // Education

        const education = getEducationData();

        const educationPreview = document.getElementById("previewEducation");

        educationPreview.innerHTML = "";


        education.forEach(function (item) {

            const dates = [

                item.startYear,
                item.endYear

            ].filter(Boolean).join(" - ");


            addPreviewEntry(

                educationPreview,
                item.degree,
                item.school,
                dates,
                item.description

            );

        });


        showSection(

            "educationPreviewSection",

            education.some(function (item) {

                return Object.values(item).some(function (value) {

                    return String(value).trim() !== "";

                });

            })

        );


        // Experience

        const experience = getExperienceData();

        const experiencePreview = document.getElementById("previewExperience");

        experiencePreview.innerHTML = "";


        experience.forEach(function (item) {

            const dates = [

                item.startDate,
                item.endDate

            ].filter(Boolean).join(" - ");


            addPreviewEntry(

                experiencePreview,
                item.role,
                item.company,
                dates,
                item.description

            );

        });


        showSection(

            "experiencePreviewSection",

            experience.some(function (item) {

                return Object.values(item).some(function (value) {

                    return String(value).trim() !== "";

                });

            })

        );


        // Skills

        const skills = document.getElementById("skills").value

            .split(",")

            .map(function (skill) {

                return skill.trim();

            })

            .filter(Boolean);


        const skillsPreview = document.getElementById("previewSkills");

        skillsPreview.innerHTML = "";


        skills.forEach(function (skill) {

            const span = document.createElement("span");

            span.className = "preview-skill";

            span.textContent = skill;

            skillsPreview.appendChild(span);

        });


        showSection("skillsPreviewSection", skills.length > 0);


        // Projects

        const projects = getProjectData();

        const projectsPreview = document.getElementById("previewProjects");

        projectsPreview.innerHTML = "";


        projects.forEach(function (item) {

            addPreviewEntry(

                projectsPreview,
                item.name,
                item.technologies,
                "",
                item.description

            );

        });


        showSection(

            "projectsPreviewSection",

            projects.some(function (item) {

                return Object.values(item).some(function (value) {

                    return String(value).trim() !== "";

                });

            })

        );


        // Certifications

        const certifications = getCertificationData();

        const certificationPreview = document.getElementById(
            "previewCertifications"
        );

        certificationPreview.innerHTML = "";


        certifications.forEach(function (item) {

            const details = [

                item.organization,
                item.date

            ].filter(Boolean).join(" | ");


            addPreviewEntry(

                certificationPreview,
                item.name,
                details,
                "",
                item.link

            );

        });


        showSection(

            "certificationsPreviewSection",

            certifications.some(function (item) {

                return Object.values(item).some(function (value) {

                    return String(value).trim() !== "";

                });

            })

        );


        // Languages

        const languages = getLanguageData().filter(function (item) {

            return item.name.trim() !== "";

        });


        const languagePreview = document.getElementById(
            "previewLanguages"
        );

        languagePreview.innerHTML = "";


        if (languages.length > 0) {

            const languageItems = document.createElement("ul");


            languages.forEach(function (item) {

                const listItem = document.createElement("li");

                listItem.textContent = item.level
                    ? item.name + " (" + item.level + ")"
                    : item.name;

                languageItems.appendChild(listItem);

            });


            languagePreview.appendChild(languageItems);

        }


        showSection("languagesPreviewSection", languages.length > 0);


        // Achievements

        const achievements = getAchievementData();

        const achievementPreview = document.getElementById(
            "previewAchievements"
        );

        achievementPreview.innerHTML = "";


        if (achievements.length > 0) {

            const achievementItems = document.createElement("ul");


            achievements.forEach(function (achievement) {

                const listItem = document.createElement("li");

                listItem.textContent = achievement;

                achievementItems.appendChild(listItem);

            });


            achievementPreview.appendChild(achievementItems);

        }


        showSection(
            "achievementsPreviewSection",
            achievements.length > 0
        );


        // Hobbies

        const hobbies = getHobbyData();

        setText("previewHobbies", hobbies.join(", "));

        showSection("hobbiesPreviewSection", hobbies.length > 0);


        // References

        const references = getReferenceData().filter(function (item) {

            return item.name.trim() !== "";

        });


        const referencePreview = document.getElementById(
            "previewReferences"
        );

        referencePreview.innerHTML = "";


        references.forEach(function (item) {

            addPreviewEntry(

                referencePreview,
                item.name,
                item.position,
                "",
                item.contact

            );

        });


        showSection(
            "referencesPreviewSection",
            references.length > 0
        );

    }


    // =====================================
    // 14. SAVE AND UPDATE
    // =====================================

    function saveAndUpdate() {

        setSaveStatus("Saving...");

        updatePreview();

        saveCurrentResume();

    }


    // =====================================
    // 15. ADD BUTTON EVENTS
    // =====================================

    document.getElementById("addEducation").addEventListener(

        "click",

        function () {

            addEducation();

            saveAndUpdate();

        }

    );


    document.getElementById("addExperience").addEventListener(

        "click",

        function () {

            addExperience();

            saveAndUpdate();

        }

    );


    document.getElementById("addProject").addEventListener(

        "click",

        function () {

            addProject();

            saveAndUpdate();

        }

    );


    document.getElementById("addCertification").addEventListener(

        "click",

        function () {

            addCertification();

            saveAndUpdate();

        }

    );


    document.getElementById("addLanguage").addEventListener(

        "click",

        function () {

            addLanguage();

            saveAndUpdate();

        }

    );


    document.getElementById("addReference").addEventListener(

        "click",

        function () {

            addReference();

            saveAndUpdate();

        }

    );


    // =====================================
    // 16. SAVE BUTTON
    // =====================================

    document.getElementById("saveButton").addEventListener(

        "click",

        function () {

            if (saveCurrentResume()) {

                alert("Resume saved successfully!");

            } else {

                alert("Unable to save resume. Please try again.");

            }

        }

    );


    // =====================================
    // 17. DOWNLOAD PDF
    // CAPTURE THE EXISTING LIVE PREVIEW
    // =====================================


    // Load a PDF library only when it is not already available.

    function loadPDFLibrary(src) {

        return new Promise(function (resolve, reject) {

            const existingScript = document.querySelector(
                'script[src="' + src + '"]'
            );


            if (existingScript) {

                if (
                    src.includes("html2canvas") &&
                    window.html2canvas
                ) {

                    resolve();

                    return;

                }


                if (
                    src.includes("jspdf") &&
                    window.jspdf &&
                    window.jspdf.jsPDF
                ) {

                    resolve();

                    return;

                }


                existingScript.addEventListener(

                    "load",

                    resolve,

                    { once: true }

                );


                existingScript.addEventListener(

                    "error",

                    function () {

                        reject(
                            new Error("Unable to load PDF library.")
                        );

                    },

                    { once: true }

                );


                return;

            }


            const script = document.createElement("script");

            script.src = src;

            script.onload = resolve;

            script.onerror = function () {

                reject(
                    new Error("Unable to load PDF library.")
                );

            };


            document.head.appendChild(script);

        });

    }


    // Make sure both PDF libraries are available.

    async function preparePDFLibraries() {

        // Load html2canvas-pro instead of the original html2canvas.

        const html2canvasProURL =
            "https://cdn.jsdelivr.net/npm/html2canvas-pro@2.6.6/dist/html2canvas-pro.min.js";


        if (!window.html2canvasProLoaded) {

            await new Promise(function (resolve, reject) {

                const script = document.createElement("script");

                script.src = html2canvasProURL;


                script.onload = function () {

                    window.html2canvasProLoaded = true;

                    resolve();

                };


                script.onerror = function () {

                    reject(
                        new Error("Unable to load html2canvas-pro.")
                    );

                };


                document.head.appendChild(script);

            });

        }


        if (!window.html2canvas) {

            throw new Error("html2canvas-pro is not available.");

        }


        // Load jsPDF.

        if (!window.jspdf || !window.jspdf.jsPDF) {

            await loadPDFLibrary(
                "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
            );

        }


        if (!window.jspdf || !window.jspdf.jsPDF) {

            throw new Error("jsPDF is not available.");

        }

    }


    // Wait until preview images are ready.

    async function waitForPreviewImages(element) {

        const images = Array.from(
            element.querySelectorAll("img")
        );


        await Promise.all(

            images.map(async function (image) {

                if (image.complete) {

                    if (image.decode) {

                        try {

                            await image.decode();

                        } catch (error) {

                            console.warn(
                                "Image decoding skipped:",
                                error
                            );

                        }

                    }


                    return;

                }


                await new Promise(function (resolve) {

                    image.addEventListener(

                        "load",

                        resolve,

                        { once: true }

                    );


                    image.addEventListener(

                        "error",

                        resolve,

                        { once: true }

                    );

                });

            })

        );

    }


    // Capture the existing live preview and create A4 PDF pages.

    async function generatePreviewPDF() {

        const resumePaper = document.getElementById("resumePreview");


        if (!resumePaper) {

            throw new Error("Resume preview element not found.");

        }


        // Make sure pagination is updated before capturing.

        if (window.ResumeXPagination) {

            window.ResumeXPagination.refresh();

        }


        // Wait for fonts to finish loading.

        if (document.fonts && document.fonts.ready) {

            await document.fonts.ready;

        }


        // Wait for preview images.

        await waitForPreviewImages(resumePaper);


        let capturedCanvas;


        // Hide only the grey page guides during PDF capture.
        // The live preview layout and pagination remain unchanged.

        resumePaper.classList.add("no-page-guides");


        try {

            capturedCanvas = await window.html2canvas(resumePaper, {

                scale: 2,

                useCORS: true,

                allowTaint: false,

                backgroundColor: "#ffffff",

                logging: false,


                width: resumePaper.scrollWidth,

                height: resumePaper.scrollHeight,


                windowWidth: Math.max(

                    document.documentElement.clientWidth,

                    resumePaper.scrollWidth

                ),


                windowHeight: Math.max(

                    window.innerHeight,

                    resumePaper.scrollHeight

                ),


                scrollX: 0,

                scrollY: 0

            });

        } finally {

            // Restore page guides immediately after capturing.

            resumePaper.classList.remove("no-page-guides");

        }


        if (

            !capturedCanvas ||

            capturedCanvas.width === 0 ||

            capturedCanvas.height === 0

        ) {

            throw new Error("Unable to capture resume preview.");

        }


        // Create the PDF.

        const jsPDF = window.jspdf.jsPDF;

        const pdf = new jsPDF("p", "mm", "a4");


        const pageWidth = 210;

        const pageHeight = 297;


        // Calculate A4 page height in captured pixels.

        const pagePixelHeight = Math.round(

            capturedCanvas.width * pageHeight / pageWidth

        );


        // Use the page count from ResumeX pagination.

        const paginationInfo = window.ResumeXPagination

            ? window.ResumeXPagination.getInfo()

            : null;


        const totalPages = paginationInfo

            ? paginationInfo.pages

            : Math.ceil(capturedCanvas.height / pagePixelHeight);


        // Create each PDF page from the captured canvas.

        for (let page = 0; page < totalPages; page++) {

            const startY = page * pagePixelHeight;


            const remainingHeight =

                capturedCanvas.height - startY;


            const currentHeight = Math.min(

                pagePixelHeight,

                remainingHeight

            );


            const pageCanvas = document.createElement("canvas");


            pageCanvas.width = capturedCanvas.width;

            pageCanvas.height = pagePixelHeight;


            const context = pageCanvas.getContext("2d");


            if (!context) {

                throw new Error("Unable to create PDF canvas.");

            }


            // White background for the PDF page.

            context.fillStyle = "#ffffff";


            context.fillRect(

                0,

                0,

                pageCanvas.width,

                pageCanvas.height

            );


            // Copy only this A4 page's content.

            context.drawImage(

                capturedCanvas,

                0,

                startY,

                capturedCanvas.width,

                currentHeight,

                0,

                0,

                capturedCanvas.width,

                currentHeight

            );


            // Add a new PDF page after the first page.

            if (page > 0) {

                pdf.addPage();

            }


            const imageData = pageCanvas.toDataURL(

                "image/jpeg",

                0.95

            );


            pdf.addImage(

                imageData,

                "JPEG",

                0,

                0,

                pageWidth,

                pageHeight,

                undefined,

                "FAST"

            );

        }


        // Prepare the PDF filename.

        const resumeName =

            resumeTitle.value.trim() || "Resume";


        const fileName = resumeName

            .replace(/[<>:"/\\|?*]/g, "")

            .replace(/\s+/g, "_");


        // Download the PDF.

        pdf.save(fileName + ".pdf");

    }


    // Main Download PDF function.

    async function downloadResumePDF() {

        try {

            // Save the latest resume information.

            if (!saveCurrentResume()) {

                alert(
                    "Please save your resume before downloading."
                );

                return;

            }


            // Show preparation status.

            setSaveStatus("Preparing PDF...");


            // Load PDF libraries.

            await preparePDFLibraries();


            // Generate PDF from the existing live preview.

            await generatePreviewPDF();


            // Update status.

            setSaveStatus("PDF downloaded successfully");


        } catch (error) {

            console.error(

                "PDF generation failed:",

                error

            );


            setSaveStatus("PDF download failed");


            alert(
                "Unable to generate PDF. Please check your internet connection and try again."
            );

        }

    }


    // Main Download PDF button.

    document.getElementById("downloadButton").addEventListener(

        "click",

        downloadResumePDF

    );


    // =====================================
    // 18. PREVIEW BUTTON
    // =====================================

    document.getElementById("previewButton").addEventListener(

        "click",

        function () {

            document.getElementById("previewPanel").scrollIntoView({

                behavior: "smooth"

            });

        }

    );


    // =====================================
    // 19. FORM EVENTS
    // =====================================

    resumeForm.addEventListener("input", function () {

        saveAndUpdate();

    });


    resumeForm.addEventListener("change", function () {

        saveAndUpdate();

    });


    resumeTitle.addEventListener("input", function () {

        saveAndUpdate();

    });


    resumeForm.addEventListener("submit", function (event) {

        event.preventDefault();

        saveCurrentResume();

    });


    // =====================================
    // 20. INITIALIZE BUILDER
    // =====================================

    loadResumeData();

    setSaveStatus("All changes saved");

}