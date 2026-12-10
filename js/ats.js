/* =========================================
   RESUMEX - ADVANCED ATS RESUME ANALYZER
   DYNAMIC CUSTOM SECTION SUPPORT
========================================= */


// =========================================
// 1. ACTION VERBS
// =========================================

const actionVerbs = [
    "achieved", "analyzed", "analysed", "automated",
    "built", "collaborated", "completed", "configured",
    "contributed", "created", "debugged", "delivered",
    "deployed", "designed", "developed", "documented",
    "enhanced", "established", "fixed", "implemented",
    "improved", "increased", "integrated", "launched",
    "led", "maintained", "managed", "migrated",
    "optimized", "optimised", "organized", "organised",
    "performed", "planned", "presented", "reduced",
    "refactored", "released", "resolved", "reviewed",
    "saved", "scaled", "shipped", "simplified",
    "solved", "streamlined", "supported", "tested",
    "trained", "translated", "updated", "wrote"
];


// =========================================
// 2. HTML ELEMENTS
// =========================================

const atsToggle = document.getElementById("atsToggle");
const atsPanel = document.getElementById("atsPanel");

const atsScore = document.getElementById("atsScore");
const atsLevel = document.getElementById("atsLevel");
const atsMeterFill = document.getElementById("atsMeterFill");

const atsIssues = document.getElementById("atsIssues");
const atsPassed = document.getElementById("atsPassed");

const atsLayoutNote = document.getElementById("atsLayoutNote");

const atsSectionAnalysis =
    document.getElementById("atsSectionAnalysis");

const atsJobDescription =
    document.getElementById("atsJobDescription");

const atsAnalyzeButton =
    document.getElementById("atsAnalyzeButton");

const atsKeywordResults =
    document.getElementById("atsKeywordResults");

const atsFormattingChecks =
    document.getElementById("atsFormattingChecks");

const atsScoreDescription =
    document.getElementById("atsScoreDescription");

const atsResumePaper =
    document.getElementById("resumePreview");

let atsTimer = null;


// =========================================
// 3. BASIC HELPER FUNCTIONS
// =========================================

function getFieldValue(id) {

    const field = document.getElementById(id);

    return field ? field.value.trim() : "";

}


function countWords(text) {

    const cleanText = String(text || "").trim();

    return cleanText
        ? cleanText.split(/\s+/).length
        : 0;

}


function getLines(text) {

    return String(text || "")
        .split("\n")
        .map(function (line) {

            return line
                .replace(/^[\s\-•*·]+/, "")
                .trim();

        })
        .filter(Boolean);

}


function getEntries(listId, requiredClass) {

    const items = document.querySelectorAll(
        "#" + listId + " .dynamic-item"
    );

    return Array.from(items).filter(function (item) {

        const field = item.querySelector("." + requiredClass);

        return field && field.value.trim() !== "";

    });

}


function normalizeText(text) {

    return String(text || "")
        .toLowerCase()
        .replace(/[^a-z0-9+#.]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

}


// =========================================
// 4. CUSTOM SECTION HELPERS
// =========================================

function getATSCustomSections() {

    if (
        typeof ResumeXCustomSections === "undefined" ||
        typeof ResumeXCustomSections.getData !== "function"
    ) {

        return [];

    }

    const sections = ResumeXCustomSections.getData();

    return Array.isArray(sections) ? sections : [];

}


function getATSCustomEntries(section) {

    if (!section || !Array.isArray(section.entries)) {

        return [];

    }

    return section.entries.filter(function (entry) {

        if (!entry || typeof entry !== "object") {

            return false;

        }

        return [
            entry.title,
            entry.subtitle,
            entry.date,
            entry.description
        ].some(function (value) {

            return String(value || "").trim() !== "";

        });

    });

}


function isATSCustomSectionComplete(section) {

    return Boolean(
        section &&
        String(section.title || "").trim() &&
        getATSCustomEntries(section).length > 0
    );

}


function isATSExperienceSection(section) {

    const title = String(section.title || "")
        .trim()
        .toLowerCase();

    return /\b(internships?|experience|employment|apprenticeships?|industrial training|professional training|volunteer work|freelance)\b/i
        .test(title);

}


function isATSProjectSection(section) {

    const title = String(section.title || "")
        .trim()
        .toLowerCase();

    return /\bprojects?\b/i.test(title);

}


// =========================================
// 5. COLLECT RESUME TEXT
// =========================================

function getResumeText() {

    const form = document.getElementById("resumeForm");

    if (!form) {

        return "";

    }

    const fields = form.querySelectorAll(
        "input, textarea, select"
    );

    const content = [];

    fields.forEach(function (field) {

        // Exclude customization controls.

        if (field.closest("#customizationPanel")) {

            return;

        }

        // Custom sections are collected separately.

        if (field.closest("#customResumeSections")) {

            return;

        }

        // Exclude the job description itself.

        if (field.id === "atsJobDescription") {

            return;

        }

        // Exclude non-content fields.

        if (
            [
                "button",
                "submit",
                "reset",
                "file",
                "hidden",
                "password",
                "checkbox",
                "radio",
                "range",
                "color"
            ].includes(field.type)
        ) {

            return;

        }

        const value = String(field.value || "").trim();

        if (value) {

            content.push(value);

        }

    });


    // Collect custom section content.

    getATSCustomSections().forEach(function (section) {

        if (!isATSCustomSectionComplete(section)) {

            return;

        }

        content.push(section.title);

        getATSCustomEntries(section).forEach(function (entry) {

            [
                entry.title,
                entry.subtitle,
                entry.date,
                entry.description
            ].forEach(function (value) {

                const text = String(value || "").trim();

                if (text) {

                    content.push(text);

                }

            });

        });

    });

    return content.join(" ").toLowerCase();

}


// =========================================
// 6. RESUME WORD COUNT
// =========================================

function getATSResumeWordCount() {

    return countWords(getResumeText());

}


// =========================================
// 7. COLLECT EXPERIENCE AND PROJECT DETAILS
// =========================================

function getATSDetailData() {

    const experienceEntries = getEntries(
        "experienceList",
        "exp-role"
    );

    const projectEntries = getEntries(
        "projectList",
        "project-name"
    );

    const experienceDetails = [];
    const projectDetails = [];


    // Standard experience entries.

    experienceEntries.forEach(function (item) {

        const field = item.querySelector(
            ".exp-description"
        );

        experienceDetails.push(
            field ? getLines(field.value) : []
        );

    });


    // Standard project entries.

    projectEntries.forEach(function (item) {

        const field = item.querySelector(
            ".project-description"
        );

        projectDetails.push(
            field ? getLines(field.value) : []
        );

    });


    // Custom experience and project sections.

    getATSCustomSections().forEach(function (section) {

        if (!isATSCustomSectionComplete(section)) {

            return;

        }

        const entries = getATSCustomEntries(section);

        if (isATSExperienceSection(section)) {

            entries.forEach(function (entry) {

                experienceDetails.push(
                    getLines(entry.description)
                );

            });

        } else if (isATSProjectSection(section)) {

            entries.forEach(function (entry) {

                projectDetails.push(
                    getLines(entry.description)
                );

            });

        }

    });


    // Freshers can use projects instead of experience.

    const detailLines = experienceDetails.length > 0
        ? experienceDetails
        : projectDetails;

    return {

        experienceCount: experienceDetails.length,

        projectCount: projectDetails.length,

        detailLines: detailLines,

        allLines: detailLines.flat()

    };

}


// =========================================
// 8. RESUME SCORE CHECKS
// TOTAL AVAILABLE POINTS: 100
// =========================================

function runChecks() {

    const checks = [];

    function addCheck(label, points, passed, tip) {

        checks.push({

            label: label,

            points: points,

            passed: Boolean(passed),

            tip: tip

        });

    }


    // Personal information.

    const name = getFieldValue("fullName");
    const title = getFieldValue("jobTitle");
    const email = getFieldValue("email");
    const phone = getFieldValue("phone");
    const location = getFieldValue("location");

    const linkedin = getFieldValue("linkedin");
    const portfolio = getFieldValue("portfolio");

    const summary = getFieldValue("summary");

    const skills = getFieldValue("skills")
        .split(/\r?\n/)
        .map(function (skill) {

            return skill.trim();

        })
        .filter(Boolean);


    // Education.

    const educationEntries = getEntries(
        "educationList",
        "edu-degree"
    ).filter(function (item) {

        const school = item.querySelector(".edu-school");

        return school && school.value.trim() !== "";

    });


    // Standard and custom experience/project details.

    const detailData = getATSDetailData();

    const detailLines = detailData.detailLines;

    const allLines = detailData.allLines;

    const summaryWords = countWords(summary);

    const totalWords = getATSResumeWordCount();


    // =====================================
    // PERSONAL INFORMATION CHECKS
    // =====================================

    addCheck(
        "Full name",
        5,
        name !== "",
        "Add your full name at the top of the resume."
    );

    addCheck(
        "Valid email address",
        8,
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
        "Enter a valid email address."
    );

    addCheck(
        "Phone number",
        5,
        phone.replace(/\D/g, "").length >= 10,
        "Add a phone number containing at least 10 digits."
    );

    addCheck(
        "Location",
        3,
        location !== "",
        "Add your city and country."
    );

    addCheck(
        "LinkedIn or portfolio link",
        4,
        linkedin !== "" || portfolio !== "",
        "Add your LinkedIn, GitHub or portfolio link."
    );

    addCheck(
        "Professional title",
        4,
        title !== "",
        "Add a professional title such as Python Developer."
    );


    // =====================================
    // SUMMARY CHECKS
    // =====================================

    addCheck(
        "Professional summary",
        5,
        summaryWords > 0,
        "Write a short professional summary."
    );

    addCheck(
        "Summary length (25 to 90 words)",
        5,
        summaryWords >= 25 && summaryWords <= 90,
        "Keep your professional summary between 25 and 90 words."
    );


    // =====================================
    // MAIN SECTION CHECKS
    // =====================================

    addCheck(
        "Education with degree and institution",
        10,
        educationEntries.length > 0,
        "Add at least one education entry with a degree and institution."
    );

    addCheck(
        "Experience or projects",
        10,
        detailData.experienceCount > 0 ||
        detailData.projectCount > 0,
        "Add an internship, job or project."
    );

    addCheck(
        "At least 6 skills",
        10,
        skills.length >= 6,
        "Add at least 6 relevant skills, one per line."
    );

    addCheck(
        "Projects section",
        5,
        detailData.projectCount > 0,
        "Add at least one project to demonstrate your practical skills."
    );


    // =====================================
    // BULLET POINT QUALITY
    // =====================================

    addCheck(
        "2 or more bullet points per entry",
        8,
        detailLines.length > 0 &&
        detailLines.every(function (lines) {

            return lines.length >= 2;

        }),
        "Write at least 2 bullet points for every job, internship or project being evaluated."
    );


    const verbLines = allLines.filter(function (line) {

        const firstWord = line
            .split(/\s+/)[0]
            .toLowerCase();

        return actionVerbs.includes(firstWord);

    });


    addCheck(
        "Bullets start with action verbs",
        6,
        allLines.length > 0 &&
        verbLines.length / allLines.length >= 0.6,
        "Start bullet points with words like Built, Designed or Improved."
    );

    addCheck(
        "Numbers and results",
        6,
        allLines.some(function (line) {

            return /\d/.test(line);

        }),
        "Include measurable results where possible."
    );


    // =====================================
    // RESUME LENGTH
    // =====================================

    addCheck(
        "Resume length (150 to 700 words)",
        6,
        totalWords >= 150 && totalWords <= 700,
        "Aim for approximately 150 to 700 words."
    );


    return checks;

}


// =========================================
// 9. DISPLAY LIST ITEM
// =========================================

function addListItem(list, label, tip, points) {

    if (!list) {

        return;

    }

    const item = document.createElement("li");

    const title = document.createElement("strong");

    title.textContent = label;

    item.appendChild(title);


    if (tip) {

        const message = document.createElement("span");

        message.textContent = tip;

        item.appendChild(message);

    }


    if (points) {

        const score = document.createElement("em");

        score.textContent = "+" + points;

        item.appendChild(score);

    }

    list.appendChild(item);

}


// =========================================
// 10. SECTION COMPLETENESS ANALYSIS
// =========================================

function analyzeSections() {

    if (!atsSectionAnalysis) {

        return;

    }

    const detailData = getATSDetailData();

    const sections = [

        {
            name: "Personal Information",

            complete:
                getFieldValue("fullName") !== "" &&
                getFieldValue("email") !== "" &&
                getFieldValue("phone") !== ""
        },

        {
            name: "Professional Summary",

            complete: getFieldValue("summary") !== ""
        },

        {
            name: "Education",

            complete: getEntries(
                "educationList",
                "edu-degree"
            ).length > 0
        },

        {
            name: "Skills",

            complete: getFieldValue("skills")
                .split(/\r?\n/)
                .filter(function (skill) {

                    return skill.trim() !== "";

                }).length >= 3
        },

        {
            name: "Projects",

            complete: detailData.projectCount > 0
        },

        {
            name: "Experience",

            complete: detailData.experienceCount > 0,

            optional: detailData.projectCount > 0
        },

        {
            name: "Certifications",

            complete: getEntries(
                "certificationList",
                "cert-name"
            ).length > 0,

            optional: true
        },

        {
            name: "Languages",

            complete: getEntries(
                "languageList",
                "lang-name"
            ).length > 0,

            optional: true
        }

    ];


    // Register user-created sections dynamically.

    getATSCustomSections().forEach(function (section) {

        sections.push({

            name: String(section.title || "").trim()
                || "Untitled Custom Section",

            complete: isATSCustomSectionComplete(section),

            optional: true

        });

    });


    atsSectionAnalysis.innerHTML = "";


    sections.forEach(function (section) {

        const item = document.createElement("div");

        item.className = "ats-section-item";


        const name = document.createElement("span");

        name.textContent = section.name;


        const status = document.createElement("strong");

        if (section.complete) {

            status.textContent = "Complete";

            status.className = "ats-section-complete";

        } else if (section.optional) {

            status.textContent = "Optional";

            status.className = "ats-section-optional";

        } else {

            status.textContent = "Needs attention";

            status.className = "ats-section-incomplete";

        }


        item.appendChild(name);

        item.appendChild(status);

        atsSectionAnalysis.appendChild(item);

    });

}


// =========================================
// 11. FORMATTING AND READABILITY CHECKS
// =========================================

function analyzeFormatting() {

    if (!atsFormattingChecks) {

        return;

    }

    atsFormattingChecks.innerHTML = "";

    const checks = [];

    const preview = document.getElementById("resumePreview");

    const hasSideLayout = preview &&
        preview.classList.contains("has-side");


    checks.push({

        label: "Single-column layout",

        passed: !hasSideLayout,

        tip: "Single-column layouts are generally easier for ATS software to parse."

    });


    const summary = getFieldValue("summary");

    checks.push({

        label: "Professional summary is readable",

        passed: countWords(summary) >= 25,

        tip: "Use a clear, concise summary with relevant role keywords."

    });


    const skills = getFieldValue("skills")
        .split(/\r?\n/)
        .filter(function (skill) {

            return skill.trim() !== "";

        });


    checks.push({

        label: "Skills are clearly separated",

        passed: skills.length >= 3,

        tip: "Enter one skill per line and use standard skill names."

    });


    const email = getFieldValue("email");

    checks.push({

        label: "Contact email format",

        passed: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),

        tip: "Use a professional and valid email address."

    });


    // Check custom section headings.

    const customSections = getATSCustomSections();

    if (customSections.length > 0) {

        checks.push({

            label: "Custom section headings",

            passed: customSections.every(function (section) {

                return String(section.title || "").trim() !== "";

            }),

            tip: "Give every custom section a clear heading such as Internships, Workshops or Publications."

        });


        checks.push({

            label: "Custom section content",

            passed: customSections.every(function (section) {

                return getATSCustomEntries(section).length > 0;

            }),

            tip: "Complete or remove empty custom resume sections."

        });

    }


    checks.forEach(function (check) {

        const item = document.createElement("li");

        const title = document.createElement("strong");

        title.textContent = check.label;

        item.appendChild(title);


        const message = document.createElement("span");

        message.textContent = check.passed
            ? "Looks good."
            : check.tip;

        item.appendChild(message);


        item.className = check.passed
            ? "ats-format-pass"
            : "ats-format-warning";


        atsFormattingChecks.appendChild(item);

    });

}


// =========================================
// 12. MAIN ATS SCORE UPDATE
// =========================================

function updateChecker() {

    if (!atsToggle || !atsPanel) {

        return;

    }

    const checks = runChecks();

    let score = 0;


    checks.forEach(function (check) {

        if (check.passed) {

            score += check.points;

        }

    });


    // Keep score within 0 to 100.

    score = Math.max(0, Math.min(100, score));


    // =====================================
    // SCORE LEVEL
    // =====================================

    let level = "low";

    let levelText = "Needs work";


    if (score >= 80) {

        level = "high";

        levelText = "Strong resume";

    } else if (score >= 50) {

        level = "mid";

        levelText = "Good start";

    }


    // =====================================
    // UPDATE SCORE UI
    // =====================================

    if (atsScore) {

        atsScore.textContent = score;

    }

    if (atsLevel) {

        atsLevel.textContent =
            levelText + " - " + score + " / 100";

    }

    if (atsMeterFill) {

        atsMeterFill.style.width = score + "%";

    }


    atsToggle.dataset.level = level;

    atsPanel.dataset.level = level;


    if (atsScoreDescription) {

        if (score >= 80) {

            atsScoreDescription.textContent =
                "Your resume has a strong foundation. Review the remaining suggestions.";

        } else if (score >= 50) {

            atsScoreDescription.textContent =
                "Your resume is developing well. Fix the suggestions below to improve it.";

        } else {

            atsScoreDescription.textContent =
                "Your resume needs more information and improvements.";

        }

    }


    // =====================================
    // ISSUES LIST
    // =====================================

    if (atsIssues) {

        atsIssues.innerHTML = "";

        checks
            .filter(function (check) {

                return !check.passed;

            })
            .sort(function (first, second) {

                return second.points - first.points;

            })
            .forEach(function (check) {

                addListItem(
                    atsIssues,
                    check.label,
                    check.tip,
                    check.points
                );

            });


        if (atsIssues.children.length === 0) {

            addListItem(
                atsIssues,
                "Nothing to fix",
                "Great work! All basic checks passed.",
                0
            );

        }

    }


    // =====================================
    // PASSED CHECKS
    // =====================================

    if (atsPassed) {

        atsPassed.innerHTML = "";

        checks
            .filter(function (check) {

                return check.passed;

            })
            .forEach(function (check) {

                addListItem(
                    atsPassed,
                    check.label,
                    "",
                    0
                );

            });

    }


    // Additional analysis.

    analyzeSections();

    analyzeFormatting();


    // =====================================
    // TEMPLATE LAYOUT ADVICE
    // =====================================

    if (atsLayoutNote) {

        const preview = document.getElementById("resumePreview");

        if (
            preview &&
            preview.classList.contains("has-side")
        ) {

            atsLayoutNote.textContent =
                "Your selected template uses columns. Some ATS systems may have difficulty reading multi-column layouts. Consider a simple single-column template for online applications.";

        } else {

            atsLayoutNote.textContent =
                "Your selected template uses a single-column layout, which is generally easier for ATS software to read.";

        }

    }

}


// =========================================
// 13. JOB DESCRIPTION KEYWORD ANALYZER
// =========================================

const ignoredWords = [

    "about", "above", "after", "again", "against",
    "also", "among", "and", "any", "are", "around",
    "because", "been", "before", "being", "below",
    "between", "both", "but", "can", "could",
    "during", "each", "from", "further", "have",
    "having", "here", "into", "its", "more",
    "most", "must", "only", "other", "our",
    "out", "over", "same", "should", "some",
    "such", "than", "that", "the", "their",
    "them", "then", "there", "these", "they",
    "this", "those", "through", "under", "until",
    "very", "was", "were", "what", "when",
    "where", "which", "while", "who", "will",
    "with", "within", "without", "would",
    "you", "your", "years", "year", "work",
    "working", "team", "role", "job", "required",
    "requirements", "candidate", "ability",
    "responsibilities", "responsibility",
    "experience", "preferred", "knowledge"

];


function extractKeywords(text) {

    const normalized = normalizeText(text);

    const words = normalized.split(" ");

    const keywords = [];


    words.forEach(function (word) {

        if (
            word.length >= 2 &&
            !ignoredWords.includes(word) &&
            !/^\d+$/.test(word) &&
            !keywords.includes(word)
        ) {

            keywords.push(word);

        }

    });

    return keywords;

}


// =========================================
// 14. KEYWORD DISPLAY HELPER
// =========================================

function renderATSKeywords(
    container,
    heading,
    keywords,
    type,
    emptyMessage
) {

    const title = document.createElement("h4");

    title.textContent = heading;

    container.appendChild(title);


    const keywordContainer = document.createElement("div");

    keywordContainer.className = "ats-keyword-list";


    if (keywords.length === 0) {

        keywordContainer.textContent = emptyMessage;

    } else {

        keywords.forEach(function (keyword) {

            const tag = document.createElement("span");

            tag.className = "ats-keyword " + type;

            tag.textContent = keyword;

            keywordContainer.appendChild(tag);

        });

    }

    container.appendChild(keywordContainer);

}


// =========================================
// 15. ANALYZE JOB DESCRIPTION MATCH
// =========================================

function analyzeJobMatch() {

    if (!atsJobDescription || !atsKeywordResults) {

        return;

    }

    const jobDescription = atsJobDescription.value.trim();

    const resumeText = getResumeText();


    if (jobDescription.length < 20) {

        atsKeywordResults.innerHTML =
            "<p>Please paste a job description with more details.</p>";

        return;

    }


    if (!resumeText.trim()) {

        atsKeywordResults.innerHTML =
            "<p>Please add some resume information before analyzing.</p>";

        return;

    }


    const jobKeywords = extractKeywords(jobDescription);

    const normalizedResume = normalizeText(resumeText);


    if (jobKeywords.length === 0) {

        atsKeywordResults.innerHTML =
            "<p>No useful keywords were found. Please enter a more detailed job description.</p>";

        return;

    }


    const matchedKeywords = [];

    const missingKeywords = [];


    jobKeywords.forEach(function (keyword) {

        const escapedKeyword = keyword.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const keywordPattern = new RegExp(
            "(^|\\s)" + escapedKeyword + "(\\s|$)",
            "i"
        );


        if (keywordPattern.test(normalizedResume)) {

            matchedKeywords.push(keyword);

        } else {

            missingKeywords.push(keyword);

        }

    });


    // =====================================
    // CALCULATE MATCH PERCENTAGE
    // =====================================

    const totalKeywords = jobKeywords.length;

    const matchPercentage = Math.round(

        (matchedKeywords.length / totalKeywords) * 100

    );


    let matchLevel = "Low keyword match";


    if (matchPercentage >= 75) {

        matchLevel = "Strong keyword match";

    } else if (matchPercentage >= 45) {

        matchLevel = "Moderate keyword match";

    }


    // =====================================
    // BUILD RESULTS
    // =====================================

    atsKeywordResults.innerHTML = "";


    const resultHeading = document.createElement("h4");

    resultHeading.textContent =
        "Job Description Match: " + matchPercentage + "%";

    atsKeywordResults.appendChild(resultHeading);


    const resultText = document.createElement("p");

    resultText.textContent =

        matchLevel + " - " +

        matchedKeywords.length + " of " +

        totalKeywords + " keywords found.";

    atsKeywordResults.appendChild(resultText);


    // Matched keywords.

    renderATSKeywords(

        atsKeywordResults,

        "Matched Keywords",

        matchedKeywords,

        "matched",

        "No matching keywords found."

    );


    // Missing keywords.

    renderATSKeywords(

        atsKeywordResults,

        "Missing Keywords",

        missingKeywords,

        "missing",

        "Great! All extracted keywords were found in your resume."

    );


    // Recommendation.

    const suggestion = document.createElement("p");

    suggestion.className = "ats-keyword-suggestion";

    suggestion.textContent =
        "Suggestion: Add missing keywords only when they honestly describe your skills, experience, projects or custom section content.";

    atsKeywordResults.appendChild(suggestion);

}


// =========================================
// 16. OPTIONAL SECTION STATUS STYLE
// =========================================

function addATSOptionalStyles() {

    if (document.getElementById("atsOptionalStyles")) {

        return;

    }

    const style = document.createElement("style");

    style.id = "atsOptionalStyles";

    style.textContent = `

        .ats-section-optional {
            color: #64748b;
            font-size: 12px;
            font-weight: 600;
        }

    `;

    document.head.appendChild(style);

}


// =========================================
// 17. AUTOMATIC SCORE UPDATE
// =========================================

function scheduleChecker() {

    clearTimeout(atsTimer);

    atsTimer = setTimeout(updateChecker, 200);

}


// =========================================
// 18. EVENT LISTENERS
// =========================================

if (atsToggle && atsPanel) {

    addATSOptionalStyles();


    // Open and close ATS panel.

    atsToggle.addEventListener("click", function () {

        const isOpen = !atsPanel.hidden;

        atsPanel.hidden = isOpen;

        atsToggle.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );

        if (!isOpen) {

            updateChecker();

        }

    });


    // =====================================
    // WATCH RESUME FORM
    // =====================================

    const resumeFormElement =
        document.getElementById("resumeForm");


    if (resumeFormElement) {

        resumeFormElement.addEventListener(
            "input",
            scheduleChecker
        );

        resumeFormElement.addEventListener(
            "change",
            scheduleChecker
        );

    }


    // =====================================
    // WATCH DYNAMIC RESUME SECTIONS
    // =====================================

    const entryObserver = new MutationObserver(
        scheduleChecker
    );


    [

        "educationList",

        "experienceList",

        "projectList",

        "certificationList",

        "languageList",

        "customResumeSections"

    ].forEach(function (listId) {

        const list = document.getElementById(listId);

        if (list) {

            entryObserver.observe(list, {

                childList: true,

                subtree: true

            });

        }

    });


    // =====================================
    // WATCH TEMPLATE CHANGES
    // =====================================

    if (atsResumePaper) {

        const templateObserver = new MutationObserver(
            scheduleChecker
        );

        templateObserver.observe(atsResumePaper, {

            attributes: true,

            attributeFilter: ["class"]

        });

    }


    // =====================================
    // ANALYZE JOB DESCRIPTION BUTTON
    // =====================================

    if (atsAnalyzeButton) {

        atsAnalyzeButton.addEventListener(

            "click",

            analyzeJobMatch

        );

    }


    // =====================================
    // INITIAL ANALYSIS
    // =====================================

    updateChecker();

    setTimeout(updateChecker, 400);



}