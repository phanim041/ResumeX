/* ==========================================
   RESUMEX - RESUME CONTENT ASSISTANT
   Dynamic Custom Section Support
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    initializeContentAssistant();

});


function initializeContentAssistant() {

    const resumeForm = document.getElementById("resumeForm");

    if (!resumeForm) {
        return;
    }

    if (document.getElementById("contentAssistant")) {
        return;
    }


    /* ======================================
       1. ROLE-BASED SUGGESTIONS
    ====================================== */

    const roleSuggestions = {

        "Python Developer": {
            summary: "Motivated Python Developer with knowledge of Python, SQL, REST APIs and backend development. Experienced in building practical projects and developing an understanding of clean, maintainable code. Eager to contribute to software development teams and continue learning.",
            skills: [
                "Python",
                "Django",
                "FastAPI",
                "Django REST Framework",
                "SQL",
                "PostgreSQL",
                "REST APIs",
                "Git"
            ]
        },

        "Frontend Developer": {
            summary: "Enthusiastic Frontend Developer with knowledge of HTML, CSS, JavaScript and React. Interested in building responsive, user-friendly web applications with clean interfaces. Eager to contribute to frontend development projects and improve user experience.",
            skills: [
                "HTML",
                "CSS",
                "JavaScript",
                "React",
                "Responsive Design",
                "REST APIs",
                "Git",
                "Tailwind CSS"
            ]
        },

        "Full Stack Developer": {
            summary: "Aspiring Full Stack Developer with knowledge of frontend and backend technologies, including HTML, CSS, JavaScript, React, Python and SQL. Interested in developing complete web applications and integrating frontend interfaces with backend services.",
            skills: [
                "HTML",
                "CSS",
                "JavaScript",
                "React",
                "Python",
                "Django",
                "FastAPI",
                "SQL"
            ]
        },

        "Backend Developer": {
            summary: "Aspiring Backend Developer with knowledge of Python, SQL, REST API development and database management. Interested in building reliable backend services, developing APIs and working with structured databases.",
            skills: [
                "Python",
                "FastAPI",
                "Django",
                "Django REST Framework",
                "PostgreSQL",
                "MySQL",
                "REST APIs",
                "Git"
            ]
        },

        "JavaScript Developer": {
            summary: "Motivated JavaScript Developer with knowledge of JavaScript, HTML, CSS and modern frontend development concepts. Interested in creating interactive web applications and writing clean, maintainable code.",
            skills: [
                "JavaScript",
                "HTML",
                "CSS",
                "React",
                "DOM Manipulation",
                "REST APIs",
                "Git",
                "Responsive Design"
            ]
        },

        "Software Developer": {
            summary: "Enthusiastic Software Developer with a foundation in programming, database management and web development. Interested in solving problems, developing practical applications and contributing to collaborative software projects.",
            skills: [
                "Python",
                "C",
                "JavaScript",
                "SQL",
                "HTML",
                "CSS",
                "Git",
                "Problem Solving"
            ]
        }

    };


    const actionVerbs = [

        "Developed",
        "Designed",
        "Implemented",
        "Created",
        "Built",
        "Automated",
        "Optimized",
        "Integrated",
        "Configured",
        "Maintained",
        "Improved",
        "Analyzed",
        "Tested",
        "Collaborated",
        "Delivered",
        "Managed"

    ];


    /* ======================================
       2. CUSTOM SECTION SELECTORS
    ====================================== */

    const descriptionSelectors = [

        ".exp-description",

        ".project-description",

        ".edu-description",

        '#customResumeSections textarea[data-field="description"]'

    ].join(", ");


    const duplicateSelectors = [

        "#summary",

        "#skills",

        ".exp-description",

        ".project-description",

        ".edu-description",

        ".cert-name",

        ".cert-organization",

        '#customResumeSections [data-field="title"]',

        '#customResumeSections [data-field="subtitle"]',

        '#customResumeSections [data-field="description"]'

    ].join(", ");


    let improvedBullet = "";


    /* ======================================
       3. ADD ASSISTANT STYLES
    ====================================== */

    function addAssistantStyles() {

        if (document.getElementById("assistantStyles")) {
            return;
        }

        const style = document.createElement("style");

        style.id = "assistantStyles";

        style.textContent = `

            .content-assistant {
                margin: 22px 0;
                padding: 24px;
                background: #ffffff;
                border: 1px solid #e5eaf2;
                border-radius: 14px;
                box-shadow: 0 5px 18px rgba(15, 23, 42, 0.04);
            }

            .content-assistant-header {
                margin-bottom: 22px;
            }

            .content-assistant-header h2 {
                margin: 0 0 8px;
                color: #172554;
                font-size: 21px;
            }

            .content-assistant-header p {
                margin: 0;
                color: #64748b;
                font-size: 13px;
                line-height: 1.6;
            }

            .assistant-section {
                padding: 18px 0;
                border-top: 1px solid #edf0f5;
            }

            .assistant-section h3 {
                margin: 0 0 10px;
                color: #1e293b;
                font-size: 15px;
            }

            .assistant-section p {
                color: #64748b;
                font-size: 12px;
                line-height: 1.6;
            }

            .assistant-select,
            .assistant-input {
                width: 100%;
                min-height: 42px;
                padding: 10px 12px;
                border: 1px solid #dbe2ea;
                border-radius: 8px;
                background: #ffffff;
                color: #1e293b;
                font-size: 13px;
                box-sizing: border-box;
            }

            .assistant-example {
                margin-top: 12px;
                padding: 14px;
                background: #f8fafc;
                border: 1px solid #e2e8f0;
                border-radius: 9px;
                color: #334155;
                font-size: 13px;
                line-height: 1.7;
            }

            .assistant-actions {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                margin-top: 12px;
            }

            .assistant-button {
                padding: 9px 13px;
                border: 0;
                border-radius: 7px;
                background: #2563eb;
                color: #ffffff;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
            }

            .assistant-button:hover {
                background: #1d4ed8;
            }

            .assistant-button.secondary {
                background: #eff6ff;
                color: #1d4ed8;
                border: 1px solid #bfdbfe;
            }

            .assistant-button.secondary:hover {
                background: #dbeafe;
            }

            .assistant-chips {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                margin-top: 12px;
            }

            .assistant-chip {
                padding: 7px 10px;
                border: 1px solid #dbeafe;
                border-radius: 20px;
                background: #eff6ff;
                color: #1d4ed8;
                font-size: 12px;
                cursor: pointer;
            }

            .assistant-chip:hover {
                background: #dbeafe;
            }

            .assistant-result {
                margin-top: 12px;
                padding: 12px;
                border-radius: 8px;
                background: #f8fafc;
                color: #334155;
                font-size: 13px;
                line-height: 1.6;
                overflow-wrap: anywhere;
            }

            .assistant-counter {
                display: flex;
                justify-content: flex-end;
                gap: 12px;
                margin-top: 5px;
                color: #64748b;
                font-size: 11px;
            }

            .assistant-counter.warning {
                color: #d97706;
            }

            .assistant-counter.good {
                color: #059669;
            }

            .assistant-skill-list {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                margin-top: 12px;
            }

            .assistant-skill {
                padding: 7px 10px;
                border: 1px solid #cbd5e1;
                border-radius: 7px;
                background: #ffffff;
                color: #334155;
                font-size: 12px;
                cursor: pointer;
            }

            .assistant-skill.selected {
                background: #dbeafe;
                border-color: #60a5fa;
                color: #1d4ed8;
            }

            .assistant-tip {
                padding: 12px;
                border-left: 3px solid #3b82f6;
                background: #eff6ff;
                border-radius: 5px;
                color: #334155;
                font-size: 12px;
                line-height: 1.7;
            }

            .assistant-duplicate {
                margin-top: 8px;
                padding: 10px;
                border-radius: 7px;
                background: #fff7ed;
                color: #9a3412;
                font-size: 12px;
                overflow-wrap: anywhere;
            }

            @media (max-width: 600px) {

                .content-assistant {
                    padding: 16px;
                }

                .content-assistant-header h2 {
                    font-size: 18px;
                }

            }

        `;

        document.head.appendChild(style);

    }


    /* ======================================
       4. CREATE ASSISTANT PANEL
    ====================================== */

    function createAssistantPanel() {

        const summaryField = document.getElementById("summary");

        if (!summaryField) {
            return;
        }

        const summaryCard = summaryField.closest(".form-card");

        if (!summaryCard) {
            return;
        }

        const panel = document.createElement("article");

        panel.className = "content-assistant";

        panel.id = "contentAssistant";

        panel.innerHTML = `

            <div class="content-assistant-header">

                <h2>Resume Content Assistant</h2>

                <p>
                    Improve your resume content with writing examples,
                    action verbs, skill suggestions and quality checks.
                </p>

            </div>


            <div class="assistant-section">

                <h3>1. Professional Summary Suggestions</h3>

                <p>
                    Select your target role to see a sample professional
                    summary. Edit the example to reflect your real
                    experience and skills.
                </p>

                <select class="assistant-select" id="assistantRole">

                    <option>Python Developer</option>

                    <option>Frontend Developer</option>

                    <option>Full Stack Developer</option>

                    <option>Backend Developer</option>

                    <option>JavaScript Developer</option>

                    <option>Software Developer</option>

                </select>

                <div
                    class="assistant-example"
                    id="summaryExample"
                ></div>

                <div class="assistant-actions">

                    <button
                        type="button"
                        class="assistant-button"
                        id="useSummaryExample"
                    >
                        Use This Example
                    </button>

                </div>

            </div>


            <div class="assistant-section">

                <h3>2. Action Verb Suggestions</h3>

                <p>
                    Start your project, experience and custom section
                    bullet points with strong action verbs.
                </p>

                <div
                    class="assistant-chips"
                    id="actionVerbList"
                ></div>

                <p class="assistant-tip">

                    Select a verb to insert it into the description
                    field you last clicked. Custom section descriptions
                    are also supported.

                </p>

            </div>


            <div class="assistant-section">

                <h3>3. Bullet Point Writing Helper</h3>

                <p>
                    Describe what you actually did. The helper will
                    organize your statement into a resume bullet.
                </p>

                <input
                    type="text"
                    class="assistant-input"
                    id="bulletInput"
                    placeholder="Example: Created a website using React and API integration"
                >

                <div class="assistant-actions">

                    <button
                        type="button"
                        class="assistant-button"
                        id="improveBullet"
                    >
                        Improve Bullet Point
                    </button>

                </div>

                <div
                    class="assistant-result"
                    id="bulletResult"
                >
                    Your improved bullet point will appear here.
                </div>

                <div class="assistant-actions">

                    <button
                        type="button"
                        class="assistant-button secondary"
                        id="copyBullet"
                    >
                        Copy Bullet
                    </button>

                </div>

            </div>


            <div class="assistant-section">

                <h3>4. Role-Based Skills Suggestions</h3>

                <p>
                    Select relevant skills and add them to your
                    existing skills list. Only select skills you
                    actually possess.
                </p>

                <div
                    class="assistant-skill-list"
                    id="skillSuggestions"
                ></div>

                <div class="assistant-actions">

                    <button
                        type="button"
                        class="assistant-button"
                        id="addSelectedSkills"
                    >
                        Add Selected Skills
                    </button>

                </div>

            </div>


            <div class="assistant-section">

                <h3>5. Result-Oriented Writing Tips</h3>

                <div class="assistant-tip">

                    Whenever possible, describe the result of your
                    work using real numbers.

                    <br><br>

                    Examples:

                    <br>

                    • Developed 3 responsive web pages for a project.

                    <br>

                    • Reduced manual steps from 5 to 2 through automation.

                    <br>

                    • Collaborated with a team of 4 members.

                    <br><br>

                    Apply these tips to projects, internships,
                    experience and relevant custom sections.

                    <br><br>

                    Only include numbers and results that you can
                    honestly support.

                </div>

            </div>


            <div class="assistant-section">

                <h3>6. Duplicate Phrase Checker</h3>

                <p>
                    Check your summary, skills, education, projects,
                    experience, certifications and custom sections
                    for repeated phrases.
                </p>

                <div class="assistant-actions">

                    <button
                        type="button"
                        class="assistant-button"
                        id="checkDuplicates"
                    >
                        Check Resume Content
                    </button>

                </div>

                <div
                    id="duplicateResults"
                    class="assistant-result"
                >
                    Click the button to check for repeated phrases.
                </div>

            </div>


            <div class="assistant-section">

                <h3>7. Resume Writing Checklist</h3>

                <div class="assistant-tip">

                    ✓ Use clear and professional language.

                    <br>

                    ✓ Start bullets with action verbs.

                    <br>

                    ✓ Mention relevant technologies.

                    <br>

                    ✓ Include measurable results when available.

                    <br>

                    ✓ Avoid unsupported claims.

                    <br>

                    ✓ Keep descriptions concise and easy to scan.

                    <br>

                    ✓ Give custom sections clear and relevant headings.

                    <br>

                    ✓ Remove empty or unnecessary sections.

                </div>

            </div>

        `;

        summaryCard.insertAdjacentElement(
            "afterend",
            panel
        );

    }


    /* ======================================
       5. TRIGGER BUILDER UPDATE
    ====================================== */

    function notifyFieldChange(field) {

        if (!field) {
            return;
        }

        field.dispatchEvent(

            new Event("input", {

                bubbles: true

            })

        );

    }


    /* ======================================
       6. SUMMARY EXAMPLES
    ====================================== */

    function showSummaryExample() {

        const roleField = document.getElementById(
            "assistantRole"
        );

        const example = document.getElementById(
            "summaryExample"
        );

        if (!roleField || !example) {
            return;
        }

        const suggestion = roleSuggestions[roleField.value];

        example.textContent = suggestion
            ? suggestion.summary
            : "";

    }


    /* ======================================
       7. ACTION VERB SUGGESTIONS
    ====================================== */

    function showActionVerbs() {

        const container = document.getElementById(
            "actionVerbList"
        );

        if (!container) {
            return;
        }

        container.innerHTML = "";

        actionVerbs.forEach(function (verb) {

            const button = document.createElement("button");

            button.type = "button";

            button.className = "assistant-chip";

            button.textContent = verb;

            button.addEventListener("click", function () {

                insertActionVerb(verb);

            });

            container.appendChild(button);

        });

    }


    /* ======================================
       8. INSERT ACTION VERB
    ====================================== */

    function insertActionVerb(verb) {

        const target = window.resumeAssistantTarget;

        if (

            !target ||

            !resumeForm.contains(target) ||

            !target.matches(descriptionSelectors) ||

            target.disabled ||

            target.readOnly

        ) {

            alert(
                "First click an education, project, experience or custom section description field."
            );

            return;

        }

        const start = target.selectionStart
            ?? target.value.length;

        const end = target.selectionEnd
            ?? target.value.length;

        const before = target.value.substring(
            0,
            start
        );

        const after = target.value.substring(end);

        const needsSpace =

            before.length > 0 &&

            !/\s$/.test(before);

        const insertion =

            (needsSpace ? " " : "") +

            verb +

            " ";

        target.value =

            before +

            insertion +

            after;

        const cursorPosition =

            before.length +

            insertion.length;

        target.focus();

        if (typeof target.setSelectionRange === "function") {

            target.setSelectionRange(

                cursorPosition,

                cursorPosition

            );

        }

        notifyFieldChange(target);

    }


    /* ======================================
       9. BULLET POINT WRITING HELPER
    ====================================== */

    function improveBulletPoint() {

        const inputField = document.getElementById(
            "bulletInput"
        );

        const result = document.getElementById(
            "bulletResult"
        );

        if (!inputField || !result) {
            return;
        }

        const input = inputField.value.trim();

        improvedBullet = "";

        if (!input) {

            result.textContent =
                "Please enter a project or work description first.";

            return;

        }

        let improved = input

            .replace(/^[•●▪◦\-–—]+\s*/, "")

            .replace(/^(i|we)\s+/i, "")

            .replace(/\s+/g, " ")

            .trim();

        if (!improved) {

            result.textContent =
                "Please enter a meaningful description.";

            return;

        }


        // Improve common informal openings without
        // inventing achievements or responsibilities.

        improved = improved

            .replace(/^helped\s+with\s+/i, "Assisted with ")

            .replace(/^helped\s+to\s+/i, "Helped ")

            .replace(/^worked\s+on\s+/i, "Contributed to ")

            .replace(/^was\s+responsible\s+for\s+/i, "Responsible for ")

            .replace(/^were\s+responsible\s+for\s+/i, "Responsible for ");


        // Capitalize the first character.

        improved =

            improved.charAt(0).toUpperCase() +

            improved.slice(1);


        // Add a bullet marker.

        improvedBullet = "• " + improved;

        result.textContent = improvedBullet;

    }


    /* ======================================
       10. COPY IMPROVED BULLET
    ====================================== */

    async function copyImprovedBullet() {

        if (!improvedBullet) {

            alert("Create a bullet point before copying.");

            return;

        }

        try {

            if (!navigator.clipboard) {

                throw new Error(
                    "Clipboard API unavailable."
                );

            }

            await navigator.clipboard.writeText(
                improvedBullet
            );

            alert("Bullet point copied.");

        } catch (error) {

            alert(
                "Unable to copy automatically. Please select and copy the text."
            );

        }

    }


    /* ======================================
       11. ROLE-BASED SKILLS
    ====================================== */

    function showRoleSkills() {

        const roleField = document.getElementById(
            "assistantRole"
        );

        const container = document.getElementById(
            "skillSuggestions"
        );

        if (!roleField || !container) {
            return;
        }

        container.innerHTML = "";

        const suggestion = roleSuggestions[roleField.value];

        if (!suggestion) {
            return;
        }

        suggestion.skills.forEach(function (skill) {

            const button = document.createElement("button");

            button.type = "button";

            button.className = "assistant-skill";

            button.textContent = skill;

            button.dataset.skill = skill;

            button.setAttribute(
                "aria-pressed",
                "false"
            );

            button.addEventListener("click", function () {

                const selected = button.classList.toggle(
                    "selected"
                );

                button.setAttribute(

                    "aria-pressed",

                    String(selected)

                );

            });

            container.appendChild(button);

        });

    }


    /* ======================================
       12. ADD SELECTED SKILLS
    ====================================== */

    function addSelectedSkills() {

        const selected = document.querySelectorAll(

            "#skillSuggestions .assistant-skill.selected"

        );

        const skillsField = document.getElementById(
            "skills"
        );

        if (!skillsField) {
            return;
        }

        if (selected.length === 0) {

            alert("Select at least one skill.");

            return;

        }

        const existingSkills = new Set(

            skillsField.value

                .split(/\r?\n/)

                .map(function (skill) {

                    return skill.trim().toLowerCase();

                })

                .filter(Boolean)

        );

        const newSkills = [];

        selected.forEach(function (button) {

            const skill = String(

                button.dataset.skill || ""

            ).trim();

            const normalizedSkill = skill.toLowerCase();

            if (

                skill &&

                !existingSkills.has(normalizedSkill)

            ) {

                newSkills.push(skill);

                existingSkills.add(normalizedSkill);

            }

        });

        if (newSkills.length === 0) {

            alert(
                "All selected skills are already in your skills list."
            );

            return;

        }

        const currentValue = skillsField.value

            .trim()

            

            .trim();

        skillsField.value = currentValue

            ? currentValue + "\n" + newSkills.join("\n")

            : newSkills.join("\n");

        notifyFieldChange(skillsField);

        selected.forEach(function (button) {

            button.classList.remove("selected");

            button.setAttribute(
                "aria-pressed",
                "false"
            );

        });

    }


    /* ======================================
       13. WORD AND CHARACTER COUNTERS
    ====================================== */

    function isCountableField(field) {

        if (!field || !field.matches) {
            return false;
        }

        if (!resumeForm.contains(field)) {
            return false;
        }

        if (field.closest("#contentAssistant")) {
            return false;
        }

        return field.matches(

            "#summary, #skills, " +

            ".exp-description, " +

            ".project-description, " +

            ".edu-description, " +

            "textarea"

        );

    }


    function updateCounter(field) {

        if (!isCountableField(field)) {
            return;
        }

        let counter = field.nextElementSibling;

        if (

            !counter ||

            !counter.classList.contains("assistant-counter")

        ) {

            counter = document.createElement("div");

            counter.className = "assistant-counter";

            field.insertAdjacentElement(

                "afterend",

                counter

            );

        }

        const text = field.value.trim();

        const words = text

            ? text.split(/\s+/).filter(Boolean).length

            : 0;

        const characters = field.value.length;

        const wordLabel = words === 1

            ? " word"

            : " words";

        const characterLabel = characters === 1

            ? " character"

            : " characters";

        counter.textContent =

            words +

            wordLabel +

            " • " +

            characters +

            characterLabel;

        counter.classList.remove(

            "warning",

            "good"

        );


        // Summary length guidance.

        if (field.id === "summary") {

            if (words >= 30 && words <= 80) {

                counter.classList.add("good");

            } else if (words > 80) {

                counter.classList.add("warning");

            }

        }

    }


    /* ======================================
       14. UPDATE ALL COUNTERS
    ====================================== */

    function updateAllCounters() {

        const fields = resumeForm.querySelectorAll(

            "#summary, #skills, textarea"

        );

        fields.forEach(function (field) {

            updateCounter(field);

        });

    }


    /* ======================================
       15. SETUP COUNTER EVENTS
    ====================================== */

    function setupCounters() {

        updateAllCounters();


        // Update counters when content changes.

        resumeForm.addEventListener("input", function (event) {

            if (isCountableField(event.target)) {

                updateCounter(event.target);

            }

        });


        // Support newly created dynamic fields.

        resumeForm.addEventListener("focusin", function (event) {

            if (isCountableField(event.target)) {

                updateCounter(event.target);

            }

        });


        // Support imported and programmatically loaded values.

        resumeForm.addEventListener("change", function (event) {

            if (isCountableField(event.target)) {

                updateCounter(event.target);

            } else if (event.target === resumeForm) {

                updateAllCounters();

            }

        });


        // Automatically add counters to new dynamic sections.

        const observer = new MutationObserver(function (records) {

            records.forEach(function (record) {

                record.addedNodes.forEach(function (node) {

                    if (node.nodeType !== 1) {
                        return;
                    }

                    if (isCountableField(node)) {

                        updateCounter(node);

                    }

                    if (typeof node.querySelectorAll === "function") {

                        const fields = node.querySelectorAll(

                            "#summary, #skills, textarea"

                        );

                        fields.forEach(function (field) {

                            updateCounter(field);

                        });

                    }

                });

            });

        });


        const dynamicContainers = [

            "educationList",

            "experienceList",

            "projectList",

            "customResumeSections"

        ];

        dynamicContainers.forEach(function (id) {

            const container = document.getElementById(id);

            if (container) {

                observer.observe(container, {

                    childList: true,

                    subtree: true

                });

            }

        });

    }


    /* ======================================
       16. NORMALIZE PHRASES
    ====================================== */

    function normalizePhrase(text) {

        return String(text || "")

            .toLowerCase()

            .replace(/[^\p{L}\p{N}\s]/gu, " ")

            .replace(/\s+/g, " ")

            .trim();

    }


    /* ======================================
       17. DUPLICATE PHRASE CHECKER
    ====================================== */

    function checkDuplicatePhrases() {

        const fields = resumeForm.querySelectorAll(

            duplicateSelectors

        );

        const phraseCounts = new Map();

        fields.forEach(function (field) {

            if (typeof field.value !== "string") {
                return;
            }


            // Split sentences before removing punctuation.

            const sentences = field.value.split(

                /[.!?\n,;]+/

            );

            sentences.forEach(function (sentence) {

                const phrase = normalizePhrase(sentence);

                if (phrase.length < 15) {
                    return;
                }

                const currentCount =

                    phraseCounts.get(phrase) || 0;

                phraseCounts.set(

                    phrase,

                    currentCount + 1

                );

            });

        });


        // Find repeated phrases.

        const duplicates = Array.from(

            phraseCounts.entries()

        ).filter(function (item) {

            return item[1] > 1;

        });


        // Show frequently repeated phrases first.

        duplicates.sort(function (a, b) {

            return b[1] - a[1];

        });

        const result = document.getElementById(

            "duplicateResults"

        );

        if (!result) {
            return;
        }

        result.innerHTML = "";

        if (duplicates.length === 0) {

            result.textContent =

                "No repeated phrases were detected in the checked standard and custom sections.";

            return;

        }

        const heading = document.createElement("p");

        heading.textContent =

            duplicates.length +

            (duplicates.length === 1

                ? " repeated phrase found:"

                : " repeated phrases found:");

        result.appendChild(heading);

        duplicates.forEach(function (item) {

            const message = document.createElement("div");

            message.className = "assistant-duplicate";

            message.textContent =

                '"' +

                item[0] +

                '" appears ' +

                item[1] +

                " times.";

            result.appendChild(message);

        });

    }


    /* ======================================
       18. REMEMBER DESCRIPTION FIELD
    ====================================== */

    function setupDescriptionTracking() {

        resumeForm.addEventListener("focusin", function (event) {

            const field = event.target;

            if (

                field &&

                field.matches &&

                field.matches(descriptionSelectors)

            ) {

                window.resumeAssistantTarget = field;

            }

        });

    }


    /* ======================================
       19. ASSISTANT EVENT LISTENERS
    ====================================== */

    function setupAssistantEvents() {

        document.getElementById("assistantRole")

            .addEventListener("change", function () {

                showSummaryExample();

                showRoleSkills();

            });


        document.getElementById("useSummaryExample")

            .addEventListener("click", function () {

                const summary = document.getElementById(

                    "summary"

                );

                const example = document.getElementById(

                    "summaryExample"

                );

                if (!summary || !example) {
                    return;
                }

                if (

                    summary.value.trim() &&

                    summary.value.trim() !== example.textContent.trim()

                ) {

                    const confirmed = window.confirm(

                        "Replace your existing professional summary with this example?"

                    );

                    if (!confirmed) {
                        return;
                    }

                }

                summary.value = example.textContent;

                notifyFieldChange(summary);

                summary.focus();

            });


        document.getElementById("improveBullet")

            .addEventListener(

                "click",

                improveBulletPoint

            );


        document.getElementById("copyBullet")

            .addEventListener(

                "click",

                copyImprovedBullet

            );


        document.getElementById("addSelectedSkills")

            .addEventListener(

                "click",

                addSelectedSkills

            );


        document.getElementById("checkDuplicates")

            .addEventListener(

                "click",

                checkDuplicatePhrases

            );


        document.getElementById("bulletInput")

            .addEventListener("keydown", function (event) {

                if (event.key === "Enter") {

                    event.preventDefault();

                    improveBulletPoint();

                }

            });

    }


    /* ======================================
       20. INITIALIZE CONTENT ASSISTANT
    ====================================== */

    addAssistantStyles();

    createAssistantPanel();

    if (!document.getElementById("contentAssistant")) {

        return;

    }

    showSummaryExample();

    showActionVerbs();

    showRoleSkills();

    setupAssistantEvents();

    setupCounters();

    setupDescriptionTracking();



}