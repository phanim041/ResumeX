/* =====================================
   RESUMEX - RESUME BUILDER
   DYNAMIC CUSTOM SECTIONS
===================================== */

protectPage();

const currentUser = getCurrentUser();

if (!currentUser) {
    window.location.href = "login.html";
} else {
    initializeBuilder();
}


// =====================================
// 1. INITIALIZE BUILDER
// =====================================

function initializeBuilder() {

    const storageKey = "resumex_resumes_" + currentUser.id;

    const urlParams = new URLSearchParams(window.location.search);

    let resumeId = urlParams.get("id");

    const resumeForm = document.getElementById("resumeForm");
    const resumeTitle = document.getElementById("resumeTitle");
    const saveStatus = document.getElementById("saveStatus");

    const educationList = document.getElementById("educationList");
    const experienceList = document.getElementById("experienceList");
    const projectList = document.getElementById("projectList");
    const certificationList = document.getElementById("certificationList");
    const languageList = document.getElementById("languageList");


    // =====================================
    // 2. LOCAL STORAGE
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
    // 3. CREATE EMPTY RESUME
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

            customSections: []

        };

    }


    // =====================================
    // 4. CREATE OR LOAD RESUME
    // =====================================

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


    // =====================================
    // 5. SUPPORT EXISTING RESUMES
    // =====================================

    resume.personalInfo = resume.personalInfo || {};

    const arraySections = [

        "education",
        "experience",
        "skills",
        "projects",
        "certifications",
        "languages",
        "customSections"

    ];


    arraySections.forEach(function (section) {

        if (!Array.isArray(resume[section])) {

            resume[section] = [];

        }

    });


    // =====================================
    // 6. MIGRATE OLD OPTIONAL SECTIONS
    // =====================================

    function createCustomSectionId() {

        return "custom-section-" + crypto.randomUUID();

    }


    function migrateLegacySections() {

        let changed = false;


        function addMigratedSection(title, entries) {

            const validEntries = entries.filter(function (entry) {

                return Object.values(entry).some(function (value) {

                    return String(value || "").trim() !== "";

                });

            });


            if (validEntries.length === 0) {

                return;

            }


            let existingSection = resume.customSections.find(

                function (section) {

                    return String(section.title || "")
                        .trim()
                        .toLowerCase() === title.toLowerCase();

                }

            );


            if (!existingSection) {

                existingSection = {

                    id: createCustomSectionId(),

                    title: title,

                    entries: []

                };

                resume.customSections.push(existingSection);

            }


            if (!Array.isArray(existingSection.entries)) {

                existingSection.entries = [];

            }


            validEntries.forEach(function (entry) {

                const duplicate = existingSection.entries.some(

                    function (existingEntry) {

                        return [

                            "title",
                            "subtitle",
                            "date",
                            "description"

                        ].every(function (field) {

                            return String(existingEntry[field] || "").trim() ===
                                String(entry[field] || "").trim();

                        });

                    }

                );


                if (!duplicate) {

                    existingSection.entries.push(entry);

                }

            });

            changed = true;

        }


        // Migrate achievements.

        if (Array.isArray(resume.achievements)) {

            const achievements = resume.achievements

                .map(function (item) {

                    return String(item || "").trim();

                })

                .filter(Boolean);


            if (achievements.length > 0) {

                addMigratedSection("Achievements", [

                    {

                        title: "",
                        subtitle: "",
                        date: "",
                        description: achievements.join("\n")

                    }

                ]);

            }

        }


        // Migrate hobbies.

        if (Array.isArray(resume.hobbies)) {

            const hobbies = resume.hobbies

                .map(function (item) {

                    return String(item || "").trim();

                })

                .filter(Boolean);


            if (hobbies.length > 0) {

                addMigratedSection("Hobbies", [

                    {

                        title: "",
                        subtitle: "",
                        date: "",
                        description: hobbies.join(", ")

                    }

                ]);

            }

        }


        // Migrate references.

        if (Array.isArray(resume.references)) {

            const references = resume.references

                .filter(function (item) {

                    return item && typeof item === "object";

                })

                .map(function (item) {

                    return {

                        title: item.name || "",

                        subtitle: item.position || "",

                        date: "",

                        description: item.contact || ""

                    };

                });


            if (references.length > 0) {

                addMigratedSection("References", references);

            }

        }


        // Remove legacy properties after migration.

        ["achievements", "hobbies", "references"].forEach(

            function (section) {

                if (Object.prototype.hasOwnProperty.call(resume, section)) {

                    delete resume[section];

                    changed = true;

                }

            }

        );


        if (changed) {

            const currentResumes = getResumes();

            const index = currentResumes.findIndex(function (item) {

                return item.id === resumeId;

            });


            if (index !== -1) {

                currentResumes[index] = resume;

            } else {

                currentResumes.push(resume);

            }

            saveResumes(currentResumes);

        }

    }


    migrateLegacySections();


    // =====================================
    // 7. SAVE STATUS
    // =====================================

    function setSaveStatus(message) {

        if (saveStatus) {

            saveStatus.textContent = message;

        }

    }


    // =====================================
    // 8. INPUT HELPERS
    // =====================================

    function getValue(id) {

        const element = document.getElementById(id);

        return element ? element.value : "";

    }


    function setValue(id, value) {

        const element = document.getElementById(id);

        if (element) {

            element.value = value || "";

        }

    }


    function getNewlineSeparatedData(id) {

        return getValue(id)

            .split(/\r?\n/)

            .map(function (value) {

                return value.trim();

            })

            .filter(Boolean);

    }


    function getPersonalInfo(trimValues = false) {

        const fields = [

            "fullName",
            "jobTitle",
            "email",
            "phone",
            "location",
            "linkedin",
            "portfolio"

        ];

        const info = {};


        fields.forEach(function (field) {

            const value = getValue(field);

            info[field] = trimValues ? value.trim() : value;

        });

        return info;

    }


    // =====================================
    // 9. SAVE CURRENT RESUME
    // =====================================

    function saveCurrentResume() {

        resume.title =
            resumeTitle.value.trim() || "Untitled Resume";


        // Personal information.

        resume.personalInfo = getPersonalInfo(true);


        // Summary and skills.

        resume.summary = getValue("summary").trim();

        resume.skills = getNewlineSeparatedData("skills");


        // Standard sections.

        resume.education = getEducationData();

        resume.experience = getExperienceData();

        resume.projects = getProjectData();

        resume.certifications = getCertificationData();

        resume.languages = getLanguageData();


        // Custom sections.

        resume.customSections = ResumeXCustomSections.getData();


        // Check custom section content.

        const hasCustomContent = resume.customSections.some(

            function (section) {

                return String(section.title || "").trim() !== "" &&

                    section.entries.some(function (entry) {

                        return Object.values(entry).some(

                            function (value) {

                                return String(value || "").trim() !== "";

                            }

                        );

                    });

            }

        );


        // Completion status.

        const hasPersonalInfo =

            resume.personalInfo.fullName !== "" &&

            resume.personalInfo.email !== "";


        const hasResumeContent =

            resume.summary !== "" ||

            resume.skills.length > 0 ||

            hasSectionContent(resume.education) ||

            hasSectionContent(resume.experience) ||

            hasSectionContent(resume.projects) ||

            hasSectionContent(resume.certifications) ||

            hasSectionContent(resume.languages) ||

            hasCustomContent;


        resume.status = hasPersonalInfo && hasResumeContent

            ? "completed"

            : "draft";


        resume.updatedAt = new Date().toISOString();


        // Update existing resume.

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
    // 10. LOAD RESUME DATA
    // =====================================

    function loadResumeData() {

        resumeTitle.value = resume.title || "";

        const info = resume.personalInfo;


        setValue("fullName", info.fullName);

        setValue("jobTitle", info.jobTitle);

        setValue("email", info.email);

        setValue("phone", info.phone);

        setValue("location", info.location);

        setValue("linkedin", info.linkedin);

        setValue("portfolio", info.portfolio);

        setValue("summary", resume.summary);

        setValue("skills", resume.skills.join("\n"));


        // Render standard sections.

        renderEducation();

        renderExperience();

        renderProjects();

        renderCertifications();

        renderLanguages();


        // Render custom sections.

        ResumeXCustomSections.load(resume.customSections);


        // Update live preview.

        updatePreview();

    }


    // =====================================
    // 11. DYNAMIC ITEM HELPERS
    // =====================================

    function createDynamicItem(
        container,
        heading,
        content,
        fields,
        data
    ) {

        const item = document.createElement("div");

        item.className = "dynamic-item";


        item.innerHTML = `

            <div class="dynamic-item-header">

                <h3>${heading}</h3>

                <button type="button" class="remove-button">
                    Remove
                </button>

            </div>

            ${content}

        `;


        Object.keys(fields).forEach(function (key) {

            const input = item.querySelector(fields[key]);

            if (input) {

                input.value = data[key] || "";

            }

        });


        item.querySelector(".remove-button").addEventListener(

            "click",

            function () {

                item.remove();

                saveAndUpdate();

            }

        );


        container.appendChild(item);

        return item;

    }


    function getDynamicData(container, fields) {

        const items = container.querySelectorAll(".dynamic-item");

        return Array.from(items).map(function (item) {

            const data = {};

            Object.keys(fields).forEach(function (key) {

                const input = item.querySelector(fields[key]);

                data[key] = input ? input.value : "";

            });

            return data;

        });

    }


    function renderDynamicItems(container, data, addFunction) {

        container.innerHTML = "";

        data.forEach(function (item) {

            addFunction(item);

        });

    }


    // =====================================
    // 12. EDUCATION SECTION
    // =====================================

    const educationFields = {

        degree: ".edu-degree",

        school: ".edu-school",

        startYear: ".edu-start",

        endYear: ".edu-end",

        description: ".edu-description"

    };


    function addEducation(data = {}) {

        const content = `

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


        createDynamicItem(

            educationList,

            "Education Details",

            content,

            educationFields,

            data

        );

    }


    function renderEducation() {

        renderDynamicItems(

            educationList,

            resume.education,

            addEducation

        );

    }


    function getEducationData() {

        return getDynamicData(educationList, educationFields);

    }


    // =====================================
    // 13. EXPERIENCE SECTION
    // =====================================

    const experienceFields = {

        role: ".exp-role",

        company: ".exp-company",

        startDate: ".exp-start",

        endDate: ".exp-end",

        description: ".exp-description"

    };


    function addExperience(data = {}) {

        const content = `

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


        createDynamicItem(

            experienceList,

            "Work Experience",

            content,

            experienceFields,

            data

        );

    }


    function renderExperience() {

        renderDynamicItems(

            experienceList,

            resume.experience,

            addExperience

        );

    }


    function getExperienceData() {

        return getDynamicData(experienceList, experienceFields);

    }


    // =====================================
    // 14. PROJECTS SECTION
    // =====================================

    const projectFields = {

        name: ".project-name",

        link: ".project-link",

        technologies: ".project-tech",

        description: ".project-description"

    };


    function addProject(data = {}) {

        const content = `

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


        createDynamicItem(

            projectList,

            "Project Details",

            content,

            projectFields,

            data

        );

    }


    function renderProjects() {

        renderDynamicItems(

            projectList,

            resume.projects,

            addProject

        );

    }


    function getProjectData() {

        return getDynamicData(projectList, projectFields);

    }


    // =====================================
    // 15. CERTIFICATIONS SECTION
    // =====================================

    const certificationFields = {

        name: ".cert-name",

        organization: ".cert-organization",

        date: ".cert-date",

        link: ".cert-link"

    };


    function addCertification(data = {}) {

        const content = `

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


        createDynamicItem(

            certificationList,

            "Certification Details",

            content,

            certificationFields,

            data

        );

    }


    function renderCertifications() {

        renderDynamicItems(

            certificationList,

            resume.certifications,

            addCertification

        );

    }


    function getCertificationData() {

        return getDynamicData(

            certificationList,

            certificationFields

        );

    }


    // =====================================
    // 16. LANGUAGES SECTION
    // =====================================

    const languageFields = {

        name: ".lang-name",

        level: ".lang-level"

    };


    function addLanguage(data = {}) {

        const content = `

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


        createDynamicItem(

            languageList,

            "Language",

            content,

            languageFields,

            data

        );

    }


    function renderLanguages() {

        renderDynamicItems(

            languageList,

            resume.languages,

            addLanguage

        );

    }


    function getLanguageData() {

        return getDynamicData(languageList, languageFields);

    }


    // =====================================
    // 17. LIVE PREVIEW HELPERS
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


    function hasSectionContent(items) {

        return items.some(function (item) {

            return Object.values(item).some(function (value) {

                return String(value || "").trim() !== "";

            });

        });

    }


    // =====================================
    // 18. DESCRIPTION AND BULLET POINTS
    // =====================================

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


    function renderPreviewList(id, items) {

        const container = document.getElementById(id);

        if (!container) {

            return;

        }

        container.innerHTML = "";


        if (items.length === 0) {

            return;

        }


        const list = document.createElement("ul");


        items.forEach(function (item) {

            const listItem = document.createElement("li");

            listItem.textContent = item;

            list.appendChild(listItem);

        });


        container.appendChild(list);

    }


    // =====================================
    // 19. UPDATE LIVE PREVIEW
    // =====================================

    function updatePreview() {

        const info = getPersonalInfo();


        // =================================
        // PERSONAL INFORMATION
        // =================================

        setText("previewName", info.fullName, "Your Name");

        setText(

            "previewJobTitle",

            info.jobTitle,

            "Professional Title"

        );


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


        // =================================
        // SUMMARY
        // =================================

        const summary = getValue("summary");

        setText("previewSummary", summary);

        showSection(

            "summaryPreviewSection",

            Boolean(summary.trim())

        );


        // =================================
        // EDUCATION
        // =================================

        const education = getEducationData();

        const educationPreview = document.getElementById(

            "previewEducation"

        );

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

            hasSectionContent(education)

        );


        // =================================
        // EXPERIENCE
        // =================================

        const experience = getExperienceData();

        const experiencePreview = document.getElementById(

            "previewExperience"

        );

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

            hasSectionContent(experience)

        );


        // =================================
        // SKILLS
        // =================================

        const skills = getNewlineSeparatedData("skills");

        const skillsPreview = document.getElementById(

            "previewSkills"

        );

        skillsPreview.innerHTML = "";


        skills.forEach(function (skill) {

            const span = document.createElement("span");

            span.className = "preview-skill";

            span.textContent = skill;

            skillsPreview.appendChild(span);

        });


        showSection(

            "skillsPreviewSection",

            skills.length > 0

        );


        // =================================
        // PROJECTS
        // =================================

        const projects = getProjectData();

        const projectsPreview = document.getElementById(

            "previewProjects"

        );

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

            hasSectionContent(projects)

        );


        // =================================
        // CERTIFICATIONS
        // =================================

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


            const previousCount =
                certificationPreview.children.length;

            addPreviewEntry(

                certificationPreview,

                item.name,

                details,

                "",

                item.link

            );

            if (
                certificationPreview.children.length >
                previousCount
            ) {

                const originalEntry =
                    certificationPreview.lastElementChild;

                const certificateItem =
                    document.createElement("li");

                certificateItem.className =
                    "preview-entry rx-certificate-bullet";

                while (originalEntry.firstChild) {

                    certificateItem.appendChild(
                        originalEntry.firstChild
                    );

                }

                originalEntry.replaceWith(
                    certificateItem
                );

            }

        });


        showSection(

            "certificationsPreviewSection",

            hasSectionContent(certifications)

        );


        // =================================
        // LANGUAGES
        // =================================

        const languages = getLanguageData().filter(

            function (item) {

                return item.name.trim() !== "";

            }

        );


        const languageItems = languages.map(function (item) {

            return item.level

                ? item.name + " (" + item.level + ")"

                : item.name;

        });


        renderPreviewList("previewLanguages", languageItems);


        showSection(

            "languagesPreviewSection",

            languages.length > 0

        );


        // =================================
        // CUSTOM RESUME SECTIONS
        // =================================

        ResumeXCustomSections.renderPreview();

    }


    // =====================================
    // 20. SAVE AND UPDATE
    // =====================================

    function saveAndUpdate() {

        setSaveStatus("Saving...");

        updatePreview();

        saveCurrentResume();

    }


    // =====================================
    // 21. ADD BUTTON EVENTS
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


    // =====================================
    // 22. SAVE BUTTON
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
    // 23. DOWNLOAD PDF
    // CAPTURE EXISTING LIVE PREVIEW
    // =====================================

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


    // =====================================
    // 24. PREPARE PDF LIBRARIES
    // =====================================

    async function preparePDFLibraries() {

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


    // =====================================
    // 25. WAIT FOR PREVIEW IMAGES
    // =====================================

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


    // =====================================
    // 26. GENERATE A4 PDF
    // =====================================

    async function generatePreviewPDF() {

        const resumePaper = document.getElementById("resumePreview");

        if (!resumePaper) {

            throw new Error("Resume preview element not found.");

        }

        // =====================================
        // 1. HIGH-QUALITY PDF SETTINGS
        // =====================================

        const PAGE_WIDTH = 210;

        const PAGE_HEIGHT = 297;

        const TARGET_DPI = 300;

        const TARGET_PIXEL_WIDTH = Math.ceil(
            PAGE_WIDTH / 25.4 * TARGET_DPI
        );

        // =====================================
        // 2. REFRESH EXISTING PAGINATION
        // =====================================

        if (window.ResumeXPagination) {

            window.ResumeXPagination.refresh();

        }

        // =====================================
        // 3. WAIT FOR FONTS AND IMAGES
        // =====================================

        if (document.fonts && document.fonts.ready) {

            await document.fonts.ready;

        }

        await waitForPreviewImages(resumePaper);

        // =====================================
        // 4. CAPTURE HIGH-RESOLUTION PREVIEW
        // =====================================

        let capturedCanvas;

        const hadPageGuideClass =
            resumePaper.classList.contains("no-page-guides");

        resumePaper.classList.add("no-page-guides");

        try {

            const captureWidth = resumePaper.scrollWidth;

            const captureHeight = resumePaper.scrollHeight;

            if (!captureWidth || !captureHeight) {

                throw new Error("Invalid resume preview dimensions.");

            }

            // Calculate the scale required for 300 DPI.

            const captureScale =
                TARGET_PIXEL_WIDTH / captureWidth;

            // Capture without changing the preview layout.

            capturedCanvas = await window.html2canvas(

                resumePaper,

                {

                    scale: captureScale,

                    useCORS: true,

                    allowTaint: false,

                    backgroundColor: "#ffffff",

                    logging: false,

                    width: captureWidth,

                    height: captureHeight,

                    windowWidth: Math.max(

                        document.documentElement.clientWidth,

                        captureWidth

                    ),

                    windowHeight: Math.max(

                        window.innerHeight,

                        captureHeight

                    ),

                    scrollX: 0,

                    scrollY: 0

                }

            );

        } finally {

            if (!hadPageGuideClass) {

                resumePaper.classList.remove("no-page-guides");

            }

        }

        // =====================================
        // 5. VALIDATE CAPTURE
        // =====================================

        if (

            !capturedCanvas ||

            capturedCanvas.width === 0 ||

            capturedCanvas.height === 0

        ) {

            throw new Error("Unable to capture resume preview.");

        }

        // =====================================
        // 6. CREATE HIGH-QUALITY A4 PDF
        // =====================================

        const jsPDF = window.jspdf.jsPDF;

        const pdf = new jsPDF({

            orientation: "portrait",

            unit: "mm",

            format: "a4",

            compress: true,

            precision: 12

        });

        // =====================================
        // 7. CALCULATE A4 PIXEL DIMENSIONS
        // =====================================

        const pagePixelHeight = Math.round(

            capturedCanvas.width *

            PAGE_HEIGHT /

            PAGE_WIDTH

        );

        // =====================================
        // 8. PRESERVE EXISTING PAGE COUNT
        // =====================================

        const paginationInfo = window.ResumeXPagination

            ? window.ResumeXPagination.getInfo()

            : null;


        const totalPages = paginationInfo

            ? paginationInfo.pages

            : Math.ceil(

                capturedCanvas.height / pagePixelHeight

            );

        // =====================================
        // 9. GENERATE EACH HIGH-QUALITY PAGE
        // =====================================

        for (let page = 0; page < totalPages; page++) {

            const startY = page * pagePixelHeight;

            const remainingHeight =

                capturedCanvas.height - startY;

            if (remainingHeight <= 0) {

                break;

            }

            const currentHeight = Math.min(

                pagePixelHeight,

                remainingHeight

            );

            // Create a full-resolution A4 canvas.

            const pageCanvas = document.createElement("canvas");

            pageCanvas.width = capturedCanvas.width;

            pageCanvas.height = pagePixelHeight;

            const context = pageCanvas.getContext("2d", {

                alpha: false

            });

            if (!context) {

                throw new Error("Unable to create PDF canvas.");

            }

            // Prevent unnecessary image resampling.

            context.imageSmoothingEnabled = false;

            // Set white page background.

            context.fillStyle = "#ffffff";

            context.fillRect(
                0,

                0,

                pageCanvas.width,

                pageCanvas.height

            );

            // Copy the existing page at its original resolution.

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

            // Add subsequent A4 pages.

            if (page > 0) {

                pdf.addPage();

            }

            // =================================
            // LOSSLESS PNG IMAGE
            // =================================

            const imageData = pageCanvas.toDataURL(

                "image/png"

            );

            pdf.addImage(

                imageData,

                "PNG",

                0,

                0,

                PAGE_WIDTH,

                PAGE_HEIGHT,

                undefined,

                "FAST"

            );

            // Release temporary canvas memory.

            pageCanvas.width = 0;

            pageCanvas.height = 0;

        }

        // =====================================
        // 10. PDF QUALITY DEBUG INFORMATION
        // =====================================


        // =====================================
        // 11. RELEASE CAPTURE MEMORY
        // =====================================

        capturedCanvas.width = 0;

        capturedCanvas.height = 0;

        // =====================================
        // 12. PREPARE PDF FILE NAME
        // =====================================

        const resumeName =

            resumeTitle.value.trim() || "Resume";

        const fileName = resumeName

            .replace(/[<>:"/\\|?*]/g, "")

            .replace(/\s+/g, "_");

        // =====================================
        // 13. DOWNLOAD HIGH-QUALITY PDF
        // =====================================

        pdf.save(fileName + ".pdf");

    }


    // =====================================
    // 27. MAIN DOWNLOAD PDF FUNCTION
    // =====================================

    async function downloadResumePDF() {

        try {

            // Save latest resume information.

            if (!saveCurrentResume()) {

                alert(

                    "Please save your resume before downloading."

                );

                return;

            }


            setSaveStatus("Preparing PDF...");


            // Load PDF libraries.

            await preparePDFLibraries();


            // Capture existing live preview.

            await generatePreviewPDF();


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
    // 28. PREVIEW BUTTON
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
    // 29. FORM EVENTS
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
    // 30. INITIALIZE BUILDER
    // =====================================

    loadResumeData();

    setSaveStatus("All changes saved");

}