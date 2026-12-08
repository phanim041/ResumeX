/* =========================================
   RESUMEX - ADVANCED ATS RESUME ANALYZER
   Phase 10.1
========================================= */

// =========================================
// ACTION VERBS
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
// HTML ELEMENTS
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
// BASIC HELPER FUNCTIONS
// =========================================

function getFieldValue(id) {

    const field = document.getElementById(id);

    return field ? field.value.trim() : "";
}


function countWords(text) {

    const cleanText = text.trim();

    return cleanText
        ? cleanText.split(/\s+/).length
        : 0;
}


function getLines(text) {

    return text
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


function getResumeText() {

    const form = document.getElementById("resumeForm");

    if (!form) {
        return "";
    }

    const fields = form.querySelectorAll(
        "input, textarea, select"
    );

    let content = "";

    fields.forEach(function (field) {

        if (field.value.trim()) {
            content += " " + field.value.trim();
        }

    });

    return content.toLowerCase();
}


function normalizeText(text) {

    return text
        .toLowerCase()
        .replace(/[^a-z0-9+#.]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}


// =========================================
// RESUME SCORE CHECKS
// Existing scoring system retained
// Total available points: 100
// =========================================

function runChecks() {

    const checks = [];

    function addCheck(label, points, passed, tip) {

        checks.push({
            label: label,
            points: points,
            passed: passed,
            tip: tip
        });

    }


    // Personal information

    const name = getFieldValue("fullName");
    const title = getFieldValue("jobTitle");
    const email = getFieldValue("email");
    const phone = getFieldValue("phone");
    const location = getFieldValue("location");

    const linkedin = getFieldValue("linkedin");
    const portfolio = getFieldValue("portfolio");

    const summary = getFieldValue("summary");

    const skills = getFieldValue("skills")
        .split(",")
        .map(function (skill) {
            return skill.trim();
        })
        .filter(Boolean);


    // Education

    const educationEntries = getEntries(
        "educationList",
        "edu-degree"
    ).filter(function (item) {

        const school = item.querySelector(".edu-school");

        return school && school.value.trim() !== "";

    });


    // Experience and projects

    const experienceEntries = getEntries(
        "experienceList",
        "exp-role"
    );

    const projectEntries = getEntries(
        "projectList",
        "project-name"
    );


    // Freshers can use projects instead of experience

    const detailEntries = experienceEntries.length > 0
        ? experienceEntries
        : projectEntries;

    const detailSelector = experienceEntries.length > 0
        ? ".exp-description"
        : ".project-description";


    const detailLines = detailEntries.map(function (item) {

        const field = item.querySelector(detailSelector);

        return field ? getLines(field.value) : [];

    });


    const allLines = [].concat.apply([], detailLines);

    const summaryWords = countWords(summary);


    // Total resume words

    let totalWords = 0;

    document.querySelectorAll(
        "#resumeForm input[type='text'], #resumeForm textarea"
    ).forEach(function (field) {

        totalWords += countWords(field.value);

    });


    // Personal information checks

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


    // Summary checks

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


    // Main sections

    addCheck(
        "Education with degree and institution",
        10,
        educationEntries.length > 0,
        "Add at least one education entry with a degree and institution."
    );


    addCheck(
        "Experience or projects",
        10,
        detailEntries.length > 0,
        "Add an internship, job or project."
    );


    addCheck(
        "At least 6 skills",
        10,
        skills.length >= 6,
        "Add at least 6 relevant skills separated by commas."
    );


    addCheck(
        "Projects section",
        5,
        projectEntries.length > 0,
        "Add at least one project to demonstrate your practical skills."
    );


    // Bullet point quality

    addCheck(
        "2 or more bullet points per entry",
        8,
        detailLines.length > 0 &&
        detailLines.every(function (lines) {
            return lines.length >= 2;
        }),
        "Write at least 2 bullet points for every job or project."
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


    // Resume length

    addCheck(
        "Resume length (150 to 700 words)",
        6,
        totalWords >= 150 && totalWords <= 700,
        "Aim for approximately 150 to 700 words."
    );


    return checks;
}


// =========================================
// DISPLAY LIST ITEM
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
// SECTION COMPLETENESS ANALYSIS
// =========================================

function analyzeSections() {

    if (!atsSectionAnalysis) {
        return;
    }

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
                .split(",")
                .filter(function (skill) {
                    return skill.trim() !== "";
                }).length >= 3
        },

        {
            name: "Projects",
            complete: getEntries(
                "projectList",
                "project-name"
            ).length > 0
        },

        {
            name: "Experience",
            complete: getEntries(
                "experienceList",
                "exp-role"
            ).length > 0
        },

        {
            name: "Certifications",
            complete: getEntries(
                "certificationList",
                "cert-name"
            ).length > 0
        }

    ];


    atsSectionAnalysis.innerHTML = "";


    sections.forEach(function (section) {

        const item = document.createElement("div");

        item.className = "ats-section-item";


        const name = document.createElement("span");

        name.textContent = section.name;


        const status = document.createElement("strong");

        status.textContent = section.complete
            ? "Complete"
            : "Needs attention";

        status.className = section.complete
            ? "ats-section-complete"
            : "ats-section-incomplete";


        item.appendChild(name);
        item.appendChild(status);

        atsSectionAnalysis.appendChild(item);

    });

}


// =========================================
// FORMATTING AND READABILITY CHECKS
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
        .split(",")
        .filter(function (skill) {
            return skill.trim() !== "";
        });

    checks.push({
        label: "Skills are clearly separated",
        passed: skills.length >= 3,
        tip: "Separate skills with commas and use standard skill names."
    });


    const email = getFieldValue("email");

    checks.push({
        label: "Contact email format",
        passed: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
        tip: "Use a professional and valid email address."
    });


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
// MAIN ATS SCORE UPDATE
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


    // Score level

    let level = "low";
    let levelText = "Needs work";

    if (score >= 80) {

        level = "high";
        levelText = "Strong resume";

    } else if (score >= 50) {

        level = "mid";
        levelText = "Good start";

    }


    // Update score UI

    if (atsScore) {
        atsScore.textContent = score;
    }

    if (atsLevel) {
        atsLevel.textContent = levelText + " - " + score + " / 100";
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


    // Issues list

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


    // Passed checks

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


    // Additional analysis

    analyzeSections();

    analyzeFormatting();


    // Layout advice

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
// JOB DESCRIPTION KEYWORD ANALYZER
// =========================================

// Common words that are not useful as job keywords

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


    const totalKeywords = jobKeywords.length;

    const matchPercentage = totalKeywords > 0
        ? Math.round(
            (matchedKeywords.length / totalKeywords) * 100
        )
        : 0;


    let matchLevel = "Low keyword match";

    if (matchPercentage >= 75) {

        matchLevel = "Strong keyword match";

    } else if (matchPercentage >= 45) {

        matchLevel = "Moderate keyword match";

    }


    // Build results safely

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


    // Matched keywords

    const matchedHeading = document.createElement("h4");

    matchedHeading.textContent = "Matched Keywords";

    atsKeywordResults.appendChild(matchedHeading);


    const matchedContainer = document.createElement("div");

    matchedContainer.className = "ats-keyword-list";


    if (matchedKeywords.length === 0) {

        matchedContainer.textContent = "No matching keywords found.";

    } else {

        matchedKeywords.forEach(function (keyword) {

            const tag = document.createElement("span");

            tag.className = "ats-keyword matched";

            tag.textContent = keyword;

            matchedContainer.appendChild(tag);

        });

    }

    atsKeywordResults.appendChild(matchedContainer);


    // Missing keywords

    const missingHeading = document.createElement("h4");

    missingHeading.textContent = "Missing Keywords";

    atsKeywordResults.appendChild(missingHeading);


    const missingContainer = document.createElement("div");

    missingContainer.className = "ats-keyword-list";


    if (missingKeywords.length === 0) {

        missingContainer.textContent =
            "Great! All extracted keywords were found in your resume.";

    } else {

        missingKeywords.forEach(function (keyword) {

            const tag = document.createElement("span");

            tag.className = "ats-keyword missing";

            tag.textContent = keyword;

            missingContainer.appendChild(tag);

        });

    }

    atsKeywordResults.appendChild(missingContainer);


    const suggestion = document.createElement("p");

    suggestion.className = "ats-keyword-suggestion";

    suggestion.textContent =
        "Suggestion: Add missing keywords only when they honestly describe your skills, experience or projects.";

    atsKeywordResults.appendChild(suggestion);

}


// =========================================
// AUTO UPDATE
// =========================================

function scheduleChecker() {

    clearTimeout(atsTimer);

    atsTimer = setTimeout(updateChecker, 200);

}


// =========================================
// EVENT LISTENERS
// =========================================

if (atsToggle && atsPanel) {

    atsToggle.addEventListener("click", function () {

        const isOpen = !atsPanel.hidden;

        atsPanel.hidden = isOpen;

        atsToggle.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );

    });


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


    // Watch for added or removed resume entries

    const entryObserver = new MutationObserver(scheduleChecker);


    [
        "educationList",
        "experienceList",
        "projectList",
        "certificationList"

    ].forEach(function (listId) {

        const list = document.getElementById(listId);

        if (list) {

            entryObserver.observe(list, {
                childList: true,
                subtree: true
            });

        }

    });


    // Analyze job description button

    if (atsAnalyzeButton) {

        atsAnalyzeButton.addEventListener(
            "click",
            analyzeJobMatch
        );

    }


    // Initial analysis

    updateChecker();

    setTimeout(updateChecker, 400);

}