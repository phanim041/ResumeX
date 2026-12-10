/* =========================================
   RESUMEX - PROFESSIONAL RESUME REVIEW
   DYNAMIC CUSTOM SECTION SUPPORT
========================================= */

(function () {

    "use strict";

    // =====================================
    // 1. GET EXISTING BUILDER ELEMENTS
    // =====================================

    const resumeForm = document.getElementById("resumeForm");
    const previewPanel = document.getElementById("previewPanel");
    const previewHeading = document.querySelector(".preview-heading");
    const atsPanel = document.getElementById("atsPanel");
    const resumeTitle = document.getElementById("resumeTitle");

    if (!resumeForm || !previewPanel || !previewHeading) {
        console.warn("ResumeX Professional Review could not initialize.");
        return;
    }

    if (document.getElementById("professionalReviewPanel")) {
        return;
    }


    // =====================================
    // 2. CREATE REVIEW BUTTON
    // =====================================

    const reviewButton = document.createElement("button");

    reviewButton.type = "button";
    reviewButton.id = "professionalReviewToggle";
    reviewButton.className = "review-toggle-button";
    reviewButton.textContent = "Review Resume";

    reviewButton.setAttribute("aria-expanded", "false");

    reviewButton.setAttribute(
        "aria-controls",
        "professionalReviewPanel"
    );

    previewHeading.appendChild(reviewButton);


    // =====================================
    // 3. CREATE REVIEW PANEL
    // =====================================

    const reviewPanel = document.createElement("section");

    reviewPanel.id = "professionalReviewPanel";
    reviewPanel.className = "professional-review-panel";
    reviewPanel.hidden = true;

    reviewPanel.innerHTML = `

        <div class="review-panel-header">

            <div>

                <p class="review-eyebrow">
                    FINAL RESUME CHECK
                </p>

                <h3>Professional Review</h3>

                <p>
                    Review your resume's completeness, content quality
                    and professional presentation.
                </p>

            </div>

            <button
                type="button"
                class="review-close-button"
                id="closeProfessionalReview"
                aria-label="Close review"
            >
                &times;
            </button>

        </div>


        <div class="review-score-card">

            <div
                class="review-score-circle"
                id="reviewScoreCircle"
            >

                <span class="review-score-value">

                    <span id="reviewScoreNumber">0</span>

                    <small>/100</small>

                </span>

            </div>

            <div class="review-score-information">

                <h4 id="reviewScoreLabel">
                    Not reviewed
                </h4>

                <p id="reviewScoreMessage">
                    Click Review Resume to evaluate your resume.
                </p>

            </div>

        </div>


        <div class="review-section">

            <h4>1. Resume Completeness</h4>

            <ul
                class="review-result-list"
                id="reviewCompleteness"
            ></ul>

        </div>


        <div class="review-section">

            <h4>2. Content Quality</h4>

            <ul
                class="review-result-list"
                id="reviewContent"
            ></ul>

        </div>


        <div class="review-section">

            <h4>3. Formatting and Presentation</h4>

            <ul
                class="review-result-list"
                id="reviewFormatting"
            ></ul>

        </div>


        <div class="review-section">

            <h4>4. Recommended Improvements</h4>

            <ul
                class="review-result-list"
                id="reviewRecommendations"
            ></ul>

        </div>


        <p class="review-disclaimer">

            This score is based on ResumeX's own resume-review rules.
            It is an educational guide, not a guaranteed ATS score or
            a prediction of interview selection. Add only accurate
            information.

        </p>

    `;


    if (atsPanel && atsPanel.parentElement === previewPanel) {

        atsPanel.insertAdjacentElement(
            "afterend",
            reviewPanel
        );

    } else {

        const resumePreview =
            document.getElementById("resumePreview");

        if (resumePreview) {

            resumePreview.insertAdjacentElement(
                "beforebegin",
                reviewPanel
            );

        } else {

            previewPanel.appendChild(reviewPanel);

        }

    }


    // =====================================
    // 4. HELPER FUNCTIONS
    // =====================================

    function getValue(id) {

        const element = document.getElementById(id);

        return element ? element.value.trim() : "";

    }


    function cleanText(value) {

        return String(value || "").trim();

    }


    function getRows(listId, fields) {

        const list = document.getElementById(listId);

        if (!list) {
            return [];
        }

        const rows = list.querySelectorAll(".dynamic-item");

        return Array.from(rows).map(function (row) {

            const result = {};

            fields.forEach(function (field) {

                const element = row.querySelector(
                    field.selector
                );

                result[field.name] = element
                    ? element.value.trim()
                    : "";

            });

            return result;

        }).filter(function (row) {

            return Object.values(row).some(Boolean);

        });

    }


    function getList(id) {

        return getValue(id)
            .split(/\r?\n/)
            .map(function (item) {

                return item.trim();

            })
            .filter(Boolean);

    }


    function addResult(listId, message, status) {

        const list = document.getElementById(listId);

        if (!list) {
            return;
        }

        const item = document.createElement("li");

        item.className = status || "info";

        const icon = document.createElement("span");

        icon.className = "review-result-icon";

        icon.textContent = status === "success"
            ? "✓"
            : status === "warning"
                ? "!"
                : "i";

        const text = document.createElement("span");

        text.textContent = message;

        item.appendChild(icon);
        item.appendChild(text);

        list.appendChild(item);

    }


    function hasNumber(text) {

        return /\d+/.test(text);

    }


    function containsWeakPhrases(text) {

        const weakPhrases = [

            "responsible for",
            "worked on",
            "helped with",
            "good knowledge of",
            "hardworking",
            "team player",
            "various tasks",
            "basic knowledge of"

        ];

        const lowerText = text.toLowerCase();

        return weakPhrases.filter(function (phrase) {

            return lowerText.includes(phrase);

        });

    }


    function getDescriptions(experience, projects) {

        const descriptions = [];

        experience.forEach(function (item) {

            if (item.description) {

                descriptions.push(item.description);

            }

        });

        projects.forEach(function (item) {

            if (item.description) {

                descriptions.push(item.description);

            }

        });

        return descriptions;

    }


    // =====================================
    // 5. GET CUSTOM RESUME SECTIONS
    // =====================================

    function getCustomSections() {

        if (
            typeof ResumeXCustomSections === "undefined" ||
            typeof ResumeXCustomSections.getData !== "function"
        ) {

            return [];

        }

        const sections = ResumeXCustomSections.getData();

        if (!Array.isArray(sections)) {

            return [];

        }

        return sections.filter(function (section) {

            return section && typeof section === "object";

        }).map(function (section) {

            const entries = Array.isArray(section.entries)
                ? section.entries
                : [];

            return {

                id: section.id,

                title: cleanText(section.title),

                entries: entries.filter(function (entry) {

                    return entry &&
                        typeof entry === "object";

                }).map(function (entry) {

                    return {

                        title: cleanText(entry.title),

                        subtitle: cleanText(entry.subtitle),

                        date: cleanText(entry.date),

                        description: cleanText(entry.description)

                    };

                }).filter(function (entry) {

                    return Object.values(entry).some(Boolean);

                })

            };

        });

    }


    // =====================================
    // 6. IDENTIFY CUSTOM SECTION TYPES
    // =====================================

    function isExperienceSection(title) {

        return /\b(internships?|experience|employment|apprenticeships?|industrial training|professional training|freelance|volunteer work)\b/i
            .test(title);

    }


    function isProjectSection(title) {

        return /\bprojects?\b/i.test(title);

    }


    function isCredentialSection(title) {

        return /\b(certifications?|certificates?|awards?|achievements?|honou?rs?|workshops?|seminars?|licenses?|licences?|credentials?|publications?)\b/i
            .test(title);

    }


    // =====================================
    // 7. COLLECT RESUME DATA
    // =====================================

    function collectResumeData() {

        const data = {

            title: resumeTitle
                ? resumeTitle.value.trim()
                : "",

            fullName: getValue("fullName"),

            jobTitle: getValue("jobTitle"),

            email: getValue("email"),

            phone: getValue("phone"),

            location: getValue("location"),

            linkedin: getValue("linkedin"),

            portfolio: getValue("portfolio"),

            summary: getValue("summary"),

            skills: getList("skills"),

            education: getRows("educationList", [

                {
                    name: "degree",
                    selector: ".edu-degree"
                },

                {
                    name: "school",
                    selector: ".edu-school"
                },

                {
                    name: "start",
                    selector: ".edu-start"
                },

                {
                    name: "end",
                    selector: ".edu-end"
                },

                {
                    name: "description",
                    selector: ".edu-description"
                }

            ]),

            experience: getRows("experienceList", [

                {
                    name: "role",
                    selector: ".exp-role"
                },

                {
                    name: "company",
                    selector: ".exp-company"
                },

                {
                    name: "description",
                    selector: ".exp-description"
                }

            ]),

            projects: getRows("projectList", [

                {
                    name: "name",
                    selector: ".project-name"
                },

                {
                    name: "technologies",
                    selector: ".project-tech"
                },

                {
                    name: "description",
                    selector: ".project-description"
                }

            ]),

            certifications: getRows("certificationList", [

                {
                    name: "name",
                    selector: ".cert-name"
                }

            ]),

            languages: getRows("languageList", [

                {
                    name: "name",
                    selector: ".lang-name"
                },

                {
                    name: "level",
                    selector: ".lang-level"
                }

            ]),

            customSections: getCustomSections(),

            customCredentials: []

        };


        // Include custom sections in relevant review categories.

        data.customSections.forEach(function (section) {

            if (!section.title || !section.entries.length) {

                return;

            }


            // Custom internships and work experience.

            if (isExperienceSection(section.title)) {

                section.entries.forEach(function (entry) {

                    data.experience.push({

                        role: entry.title,

                        company: entry.subtitle,

                        description: entry.description

                    });

                });

            }


            // Custom project sections.

            else if (isProjectSection(section.title)) {

                section.entries.forEach(function (entry) {

                    data.projects.push({

                        name: entry.title,

                        technologies: entry.subtitle,

                        description: entry.description

                    });

                });

            }


            // Custom professional credentials.

            else if (isCredentialSection(section.title)) {

                section.entries.forEach(function (entry) {

                    if (entry.title || entry.description) {

                        data.customCredentials.push({

                            section: section.title,

                            title: entry.title,

                            description: entry.description

                        });

                    }

                });

            }

        });

        return data;

    }


    // =====================================
    // 8. CALCULATE PROFESSIONAL SCORE
    // TOTAL: 100 POINTS
    // =====================================

    function calculateScore(data) {

        let score = 0;


        // =====================================
        // CONTACT DETAILS - 15 POINTS
        // =====================================

        let contactScore = 0;

        if (data.fullName) {

            contactScore += 5;

        }

        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {

            contactScore += 5;

        }

        if (data.phone) {

            contactScore += 3;

        }

        if (data.location) {

            contactScore += 2;

        }

        score += contactScore;


        // =====================================
        // PROFESSIONAL SUMMARY - 10 POINTS
        // =====================================

        let summaryScore = 0;

        if (
            data.summary.length >= 70 &&
            data.summary.length <= 450
        ) {

            summaryScore = 10;

        } else if (data.summary.length >= 30) {

            summaryScore = 6;

        } else if (data.summary.length > 0) {

            summaryScore = 3;

        }

        score += summaryScore;


        // =====================================
        // EDUCATION - 15 POINTS
        // =====================================

        let educationScore = 0;

        const completeEducation = data.education.filter(

            function (item) {

                return item.degree && item.school;

            }

        );

        if (completeEducation.length > 0) {

            educationScore += 10;

            const hasAcademicDetails =
                completeEducation.some(function (item) {

                    return item.start ||
                        item.end ||
                        item.description;

                });

            if (hasAcademicDetails) {

                educationScore += 5;

            }

        } else if (data.education.length > 0) {

            educationScore = 5;

        }

        score += educationScore;


        // =====================================
        // SKILLS - 15 POINTS
        // =====================================

        let skillsScore = 0;

        if (data.skills.length >= 8) {

            skillsScore = 15;

        } else if (data.skills.length >= 5) {

            skillsScore = 12;

        } else if (data.skills.length >= 3) {

            skillsScore = 8;

        } else if (data.skills.length > 0) {

            skillsScore = 4;

        }

        score += skillsScore;


        // =====================================
        // PROJECTS - 20 POINTS
        // =====================================

        let projectScore = 0;

        const completeProjects = data.projects.filter(

            function (item) {

                return item.name &&
                    item.description &&
                    item.technologies;

            }

        );

        const describedProjects = data.projects.filter(

            function (item) {

                return item.name && item.description;

            }

        );

        if (completeProjects.length >= 1) {

            projectScore = 20;

        } else if (describedProjects.length >= 1) {

            projectScore = 14;

        } else if (data.projects.some(function (item) {

            return item.name;

        })) {

            projectScore = 7;

        }

        score += projectScore;


        // =====================================
        // EXPERIENCE / PRACTICAL WORK
        // 10 POINTS
        // =====================================

        let practicalScore = 0;

        const completeExperience = data.experience.some(

            function (item) {

                return item.role &&
                    item.company &&
                    item.description.length >= 30;

            }

        );

        if (completeExperience) {

            practicalScore = 10;

        } else if (data.experience.some(function (item) {

            return item.role && item.company;

        })) {

            practicalScore = 6;

        } else if (describedProjects.length > 0) {

            // Projects can demonstrate practical skills
            // for freshers without work experience.

            practicalScore = 10;

        }

        score += practicalScore;


        // =====================================
        // PROFESSIONAL CREDENTIALS - 5 POINTS
        // =====================================

        let credentialsScore = 0;

        const hasCertifications = data.certifications.some(

            function (item) {

                return item.name;

            }

        );

        const hasCustomCredentials =
            data.customCredentials.length > 0;

        if (hasCertifications || hasCustomCredentials) {

            credentialsScore = 5;

        }

        score += credentialsScore;


        // =====================================
        // PRESENTATION - 10 POINTS
        // =====================================

        let presentationScore = 0;

        if (data.jobTitle) {

            presentationScore += 3;

        }

        const descriptions = getDescriptions(

            data.experience,

            data.projects

        );

        if (descriptions.some(function (description) {

            return description.includes("\n");

        })) {

            presentationScore += 3;

        } else if (descriptions.length > 0) {

            presentationScore += 1;

        }

        if (descriptions.some(hasNumber)) {

            presentationScore += 2;

        }

        if (data.linkedin || data.portfolio) {

            presentationScore += 2;

        }

        score += presentationScore;


        // =====================================
        // FINAL SCORE
        // =====================================

        return {

            total: Math.min(100, Math.round(score)),

            contact: contactScore,

            summary: summaryScore,

            education: educationScore,

            skills: skillsScore,

            projects: projectScore,

            practical: practicalScore,

            credentials: credentialsScore,

            presentation: presentationScore

        };

    }


    // =====================================
    // 9. SCORE LABEL AND MESSAGE
    // =====================================

    function getScoreInformation(score) {

        if (score >= 90) {

            return {

                label: "Excellent",

                message:
                    "Your resume looks well developed. Review the suggestions below before sharing it."

            };

        }

        if (score >= 75) {

            return {

                label: "Strong",

                message:
                    "Your resume has a good foundation. A few improvements can make it more complete."

            };

        }

        if (score >= 50) {

            return {

                label: "Getting There",

                message:
                    "Your resume contains useful information, but some important improvements are needed."

            };

        }

        return {

            label: "Needs Improvement",

            message:
                "Your resume needs more details. Follow the recommendations below."

        };

    }


    // =====================================
    // 10. COMPLETENESS REVIEW
    // =====================================

    function reviewCompleteness(data) {

        const listId = "reviewCompleteness";

        const hasValidEmail =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);


        // Personal information.

        addResult(

            listId,

            data.fullName && hasValidEmail

                ? "Your name and a valid email address are provided."

                : "Add your full name and a valid professional email address.",

            data.fullName && hasValidEmail
                ? "success"
                : "warning"

        );


        // Professional summary.

        addResult(

            listId,

            data.summary

                ? "Professional summary is included."

                : "Add a professional summary introducing your skills and career goal.",

            data.summary ? "success" : "warning"

        );


        // Education.

        const hasEducation = data.education.some(

            function (item) {

                return item.degree && item.school;

            }

        );

        addResult(

            listId,

            hasEducation

                ? "Education includes a qualification and institution."

                : "Add your degree or qualification and institution.",

            hasEducation ? "success" : "warning"

        );


        // Skills.

        addResult(

            listId,

            data.skills.length >= 5

                ? data.skills.length + " skills are listed."

                : "Add at least 5 relevant technical or professional skills.",

            data.skills.length >= 5
                ? "success"
                : "warning"

        );


        // Projects.

        const hasProject = data.projects.some(

            function (item) {

                return item.name && item.description;

            }

        );

        addResult(

            listId,

            hasProject

                ? "At least one project has a name and description."

                : "Add a project with its name and a clear description.",

            hasProject ? "success" : "warning"

        );


        // Experience.

        const hasExperience = data.experience.some(

            function (item) {

                return item.role && item.company;

            }

        );

        addResult(

            listId,

            hasExperience

                ? "Work or internship experience is included."

                : "No work experience found. This is okay for freshers; use projects to demonstrate practical skills.",

            hasExperience || hasProject
                ? "success"
                : "info"

        );


        // Certifications and custom credentials.

        const hasCredentials =

            data.certifications.some(function (item) {

                return item.name;

            }) ||

            data.customCredentials.length > 0;

        addResult(

            listId,

            hasCredentials

                ? "Professional credentials are included."

                : "Certifications and other professional credentials are optional. Add them when relevant.",

            hasCredentials ? "success" : "info"

        );


        // Languages.

        if (data.languages.length > 0) {

            addResult(

                listId,

                "Language information is included.",

                "success"

            );

        }


        // Dynamic custom sections.

        data.customSections.forEach(function (section) {

            if (!section.title) {

                addResult(

                    listId,

                    "A custom section is missing its heading.",

                    "warning"

                );

                return;

            }

            if (section.entries.length === 0) {

                addResult(

                    listId,

                    section.title +
                    " is empty. Complete or remove this section.",

                    "warning"

                );

                return;

            }

            const entryCount = section.entries.length;

            addResult(

                listId,

                section.title + " contains " +

                entryCount + " " +

                (entryCount === 1 ? "entry." : "entries."),

                "success"

            );

        });

    }


    // =====================================
    // 11. CONTENT QUALITY REVIEW
    // =====================================

    function reviewContent(data) {

        const listId = "reviewContent";

        const descriptions = getDescriptions(

            data.experience,

            data.projects

        );


        // Summary quality.

        if (!data.summary) {

            addResult(

                listId,

                "Your summary is missing.",

                "warning"

            );

        } else if (data.summary.length < 70) {

            addResult(

                listId,

                "Your summary is quite short. Consider adding your main skills and career objective.",

                "warning"

            );

        } else if (data.summary.length > 450) {

            addResult(

                listId,

                "Your summary is lengthy. Consider making it more concise.",

                "warning"

            );

        } else {

            addResult(

                listId,

                "Your summary has a useful amount of content.",

                "success"

            );

        }


        // Weak phrases.

        const allDescriptionText = descriptions.join(" ");

        const weakPhrases =
            containsWeakPhrases(allDescriptionText);

        if (weakPhrases.length > 0) {

            addResult(

                listId,

                "Consider replacing vague phrases: " +

                weakPhrases.join(", ") + ".",

                "warning"

            );

        } else if (descriptions.length > 0) {

            addResult(

                listId,

                "No common weak phrases were detected in your project and experience descriptions.",

                "success"

            );

        } else {

            addResult(

                listId,

                "Add project or experience descriptions to review your writing.",

                "info"

            );

        }


        // Description length.

        const shortDescriptions = descriptions.filter(

            function (description) {

                return description.length < 40;

            }

        );

        if (shortDescriptions.length > 0) {

            addResult(

                listId,

                "Some project or experience descriptions are too short. Explain what you built or accomplished.",

                "warning"

            );

        } else if (descriptions.length > 0) {

            addResult(

                listId,

                "Your project and experience descriptions contain useful detail.",

                "success"

            );

        }


        // Skills quality.

        if (data.skills.length < 5) {

            addResult(

                listId,

                "Your skills section could include more relevant skills.",

                "warning"

            );

        } else {

            addResult(

                listId,

                "Your skills section contains at least 5 skills.",

                "success"

            );

        }


        // Measurable details.

        if (
            descriptions.length > 0 &&
            !descriptions.some(hasNumber)
        ) {

            addResult(

                listId,

                "Consider adding accurate numbers or measurable results where possible.",

                "warning"

            );

        } else if (descriptions.some(hasNumber)) {

            addResult(

                listId,

                "Numbers or measurable details appear in your descriptions.",

                "success"

            );

        }


        // Custom section content quality.

        data.customSections.forEach(function (section) {

            if (!section.title || !section.entries.length) {

                return;

            }

            const incompleteEntries = section.entries.filter(

                function (entry) {

                    return !entry.title &&
                        !entry.description;

                }

            );

            if (incompleteEntries.length > 0) {

                addResult(

                    listId,

                    section.title +

                    " contains entries that need clearer titles or descriptions.",

                    "warning"

                );

            }

        });

    }


    // =====================================
    // 12. FORMATTING REVIEW
    // =====================================

    function reviewFormatting(data) {

        const listId = "reviewFormatting";

        const descriptions = getDescriptions(

            data.experience,

            data.projects

        );


        // Professional title.

        addResult(

            listId,

            data.jobTitle

                ? "A professional title is included."

                : "Add a professional title such as Python Developer or Full Stack Developer.",

            data.jobTitle ? "success" : "warning"

        );


        // Bullet point formatting.

        const hasBullets = descriptions.some(

            function (description) {

                return description.includes("\n");

            }

        );

        addResult(

            listId,

            hasBullets

                ? "Some descriptions use separate lines or bullet-style formatting."

                : "Use separate bullet points to make project and experience descriptions easier to scan.",

            hasBullets ? "success" : "warning"

        );


        // Long paragraphs.

        const longParagraphs = descriptions.some(

            function (description) {

                return description.length > 400 &&

                    !description.includes("\n");

            }

        );

        addResult(

            listId,

            longParagraphs

                ? "Break long paragraphs into shorter bullet points."

                : "No unusually long single-paragraph descriptions were detected.",

            longParagraphs ? "warning" : "success"

        );


        // Profile links.

        const hasProfileLink =

            data.linkedin || data.portfolio;

        addResult(

            listId,

            hasProfileLink

                ? "A LinkedIn or portfolio link is included."

                : "Consider adding your LinkedIn or GitHub portfolio link.",

            hasProfileLink ? "success" : "warning"

        );


        // Custom section headings.

        if (data.customSections.length > 0) {

            const validHeadings = data.customSections.every(

                function (section) {

                    return Boolean(section.title);

                }

            );

            addResult(

                listId,

                validHeadings

                    ? "All custom sections have headings."

                    : "Give every custom section a clear heading.",

                validHeadings ? "success" : "warning"

            );


            // Check duplicate custom headings.

            const headings = data.customSections

                .map(function (section) {

                    return section.title.toLowerCase();

                })

                .filter(Boolean);

            const hasDuplicates =

                new Set(headings).size !== headings.length;

            if (hasDuplicates) {

                addResult(

                    listId,

                    "Some custom sections have duplicate headings. Consider combining related sections.",

                    "warning"

                );

            }

        }

    }


    // =====================================
    // 13. RECOMMENDATIONS
    // =====================================

    function reviewRecommendations(data) {

        const listId = "reviewRecommendations";

        const recommendations = [];


        // Professional title.

        if (!data.jobTitle) {

            recommendations.push(

                "Add a clear professional title matching your target job."

            );

        }


        // Professional summary.

        if (!data.summary) {

            recommendations.push(

                "Write a short professional summary."

            );

        }


        // Skills.

        if (data.skills.length < 5) {

            recommendations.push(

                "Add more relevant technical and professional skills."

            );

        }


        // Education.

        if (!data.education.some(function (item) {

            return item.degree && item.school;

        })) {

            recommendations.push(

                "Complete your education details."

            );

        }


        // Projects.

        if (!data.projects.some(function (item) {

            return item.name &&
                item.description &&
                item.technologies;

        })) {

            recommendations.push(

                "Add project technologies and explain what each project does."

            );

        }


        // Profile links.

        if (!data.linkedin && !data.portfolio) {

            recommendations.push(

                "Add a LinkedIn or GitHub link if you have a professional profile."

            );

        }


        // Practical experience.

        if (
            data.experience.length === 0 &&
            data.projects.length === 0
        ) {

            recommendations.push(

                "Add academic, personal or practical projects to demonstrate your skills."

            );

        }


        // Measurable results.

        const descriptions = getDescriptions(

            data.experience,

            data.projects

        );

        if (
            descriptions.length > 0 &&
            !descriptions.some(hasNumber)
        ) {

            recommendations.push(

                "Include measurable results where they are accurate and relevant."

            );

        }


        // Custom section recommendations.

        const emptyCustomSections = data.customSections.filter(

            function (section) {

                return !section.title ||
                    section.entries.length === 0;

            }

        );

        if (emptyCustomSections.length > 0) {

            recommendations.push(

                "Complete or remove empty custom sections before exporting your resume."

            );

        }


        // Display results.

        if (recommendations.length === 0) {

            addResult(

                listId,

                "No major improvements were detected by these checks. Give your resume one final manual review.",

                "success"

            );

            return;

        }

        recommendations.slice(0, 7).forEach(

            function (item) {

                addResult(listId, item, "info");

            }

        );

    }


    // =====================================
    // 14. RUN COMPLETE REVIEW
    // =====================================

    function runReview() {

        const data = collectResumeData();

        const scores = calculateScore(data);

        const scoreInfo = getScoreInformation(scores.total);


        // Update score display.

        document.getElementById(
            "reviewScoreNumber"
        ).textContent = scores.total;

        document.getElementById(
            "reviewScoreLabel"
        ).textContent = scoreInfo.label;

        document.getElementById(
            "reviewScoreMessage"
        ).textContent = scoreInfo.message;


        // Update score circle.

        const scoreCircle = document.getElementById(
            "reviewScoreCircle"
        );

        scoreCircle.style.setProperty(

            "--review-score",

            scores.total + "%"

        );


        // Clear previous results.

        [

            "reviewCompleteness",

            "reviewContent",

            "reviewFormatting",

            "reviewRecommendations"

        ].forEach(function (id) {

            const list = document.getElementById(id);

            if (list) {

                list.innerHTML = "";

            }

        });


        // Run review categories.

        reviewCompleteness(data);

        reviewContent(data);

        reviewFormatting(data);

        reviewRecommendations(data);

    }


    // =====================================
    // 15. OPEN AND CLOSE REVIEW
    // =====================================

    function openReview() {

        reviewPanel.hidden = false;

        reviewButton.setAttribute(

            "aria-expanded",

            "true"

        );

        runReview();

        reviewPanel.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    }


    function closeReview() {

        reviewPanel.hidden = true;

        reviewButton.setAttribute(

            "aria-expanded",

            "false"

        );

    }


    reviewButton.addEventListener("click", function () {

        if (reviewPanel.hidden) {

            openReview();

        } else {

            closeReview();

        }

    });


    document.getElementById(
        "closeProfessionalReview"
    ).addEventListener(

        "click",

        closeReview

    );


    // =====================================
    // 16. UPDATE REVIEW WHEN FORM CHANGES
    // =====================================

    let reviewTimer = null;

    function refreshReview() {

        clearTimeout(reviewTimer);

        if (!reviewPanel.hidden) {

            reviewTimer = setTimeout(function () {

                if (!reviewPanel.hidden) {

                    runReview();

                }

            }, 150);

        }

    }


    resumeForm.addEventListener(

        "input",

        refreshReview

    );


    resumeForm.addEventListener(

        "change",

        refreshReview

    );


    if (resumeTitle) {

        resumeTitle.addEventListener(

            "input",

            refreshReview

        );

    }


    // =====================================
    // 17. WATCH DYNAMIC RESUME SECTIONS
    // =====================================

    const dynamicObserver = new MutationObserver(

        refreshReview

    );


    [

        "educationList",

        "experienceList",

        "projectList",

        "certificationList",

        "languageList",

        "customResumeSections"

    ].forEach(function (id) {

        const container = document.getElementById(id);

        if (container) {

            dynamicObserver.observe(container, {

                childList: true,

                subtree: true

            });

        }

    });





})();