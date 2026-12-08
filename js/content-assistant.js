
/* ==========================================
   RESUMEX - RESUME CONTENT ASSISTANT
   Phase 10.3 - Optimized Version
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    initializeContentAssistant();

});


function initializeContentAssistant() {

    const resumeForm = document.getElementById("resumeForm");

    if (!resumeForm) {
        return;
    }

    // Prevent duplicate initialization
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
       2. ADD ASSISTANT STYLES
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
       3. CREATE ASSISTANT PANEL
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
                    Select your target role to see a sample professional summary.
                    Edit the example to reflect your real experience and skills.
                </p>

                <select class="assistant-select" id="assistantRole">

                    <option>Python Developer</option>
                    <option>Frontend Developer</option>
                    <option>Full Stack Developer</option>
                    <option>Backend Developer</option>
                    <option>JavaScript Developer</option>
                    <option>Software Developer</option>

                </select>

                <div class="assistant-example" id="summaryExample"></div>

                <div class="assistant-actions">

                    <button type="button" class="assistant-button" id="useSummaryExample">
                        Use This Example
                    </button>

                </div>

            </div>


            <div class="assistant-section">

                <h3>2. Action Verb Suggestions</h3>

                <p>
                    Start your project and experience bullet points with
                    strong action verbs.
                </p>

                <div class="assistant-chips" id="actionVerbList"></div>

                <p class="assistant-tip">
                    Select a verb to insert it into the description
                    field you last clicked.
                </p>

            </div>


            <div class="assistant-section">

                <h3>3. Bullet Point Writing Helper</h3>

                <p>
                    Describe what you actually did. The helper will organize
                    your statement into a clearer resume bullet.
                </p>

                <input
                    type="text"
                    class="assistant-input"
                    id="bulletInput"
                    placeholder="Example: Created a website using React and API integration"
                >

                <div class="assistant-actions">

                    <button type="button" class="assistant-button" id="improveBullet">
                        Improve Bullet Point
                    </button>

                </div>

                <div class="assistant-result" id="bulletResult">
                    Your improved bullet point will appear here.
                </div>

                <div class="assistant-actions">

                    <button type="button" class="assistant-button secondary" id="copyBullet">
                        Copy Bullet
                    </button>

                </div>

            </div>


            <div class="assistant-section">

                <h3>4. Role-Based Skills Suggestions</h3>

                <p>
                    Select relevant skills and add them to your existing
                    skills list.
                </p>

                <div class="assistant-skill-list" id="skillSuggestions"></div>

                <div class="assistant-actions">

                    <button type="button" class="assistant-button" id="addSelectedSkills">
                        Add Selected Skills
                    </button>

                </div>

            </div>


            <div class="assistant-section">

                <h3>5. Achievement Writing Tips</h3>

                <div class="assistant-tip">

                    Whenever possible, describe the result of your work
                    using real numbers.

                    <br><br>

                    Examples:

                    <br>
                    • Developed 3 responsive web pages for a project.

                    <br>
                    • Reduced manual steps from 5 to 2 through automation.

                    <br>
                    • Collaborated with a team of 4 members.

                    <br><br>

                    Only include numbers and results that you can honestly support.

                </div>

            </div>


            <div class="assistant-section">

                <h3>6. Duplicate Phrase Checker</h3>

                <p>
                    Check your summary, skills, achievements, projects and
                    experience descriptions for repeated phrases.
                </p>

                <div class="assistant-actions">

                    <button type="button" class="assistant-button" id="checkDuplicates">
                        Check Resume Content
                    </button>

                </div>

                <div id="duplicateResults" class="assistant-result">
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

                </div>

            </div>

        `;

        summaryCard.insertAdjacentElement("afterend", panel);

    }


    /* ======================================
       4. SUMMARY EXAMPLES
    ====================================== */

    function showSummaryExample() {

        const role = document.getElementById("assistantRole").value;

        document.getElementById("summaryExample").textContent =
            roleSuggestions[role].summary;

    }


    /* ======================================
       5. ACTION VERBS
    ====================================== */

    function showActionVerbs() {

        const container = document.getElementById("actionVerbList");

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


    function insertActionVerb(verb) {

        const target = window.resumeAssistantTarget;

        if (!target || !document.contains(target)) {

            alert("First click a project, education or experience description field.");

            return;

        }

        const start = target.selectionStart ?? target.value.length;
        const end = target.selectionEnd ?? target.value.length;

        const before = target.value.substring(0, start);
        const after = target.value.substring(end);

        const needsSpace =
            before.length > 0 && !before.endsWith(" ");

        const insertion =
            (needsSpace ? " " : "") + verb + " ";

        target.value = before + insertion + after;

        const cursorPosition = before.length + insertion.length;

        target.focus();

        target.setSelectionRange(cursorPosition, cursorPosition);

        target.dispatchEvent(new Event("input", {
            bubbles: true
        }));

    }


    /* ======================================
       6. BULLET POINT HELPER
    ====================================== */

    function improveBulletPoint() {

        const input = document.getElementById("bulletInput").value.trim();

        const result = document.getElementById("bulletResult");

        if (!input) {

            result.textContent =
                "Please enter a project or work description first.";

            return;

        }

        let improved = input;

        improved = improved.replace(/^(i|we)\s+/i, "");

        improved =
            improved.charAt(0).toUpperCase() + improved.slice(1);

        const firstWord = improved
            .split(/\s+/)[0]
            .replace(/[.,:;]/g, "");

        const weakOpenings = [
            "worked",
            "helped",
            "did",
            "made",
            "responsible",
            "was",
            "were"
        ];

        if (weakOpenings.includes(firstWord.toLowerCase())) {

            improved = improved.replace(
                new RegExp("^" + firstWord, "i"),
                "Contributed to"
            );

        }

        if (!/^[•\-]/.test(improved)) {

            improved = "• " + improved;

        }

        result.textContent = improved;

    }


    async function copyImprovedBullet() {

        const text = document.getElementById("bulletResult").textContent;

        if (
            !text ||
            text === "Your improved bullet point will appear here." ||
            text === "Please enter a project or work description first."
        ) {

            alert("Create a bullet point before copying.");

            return;

        }

        try {

            await navigator.clipboard.writeText(text);

            alert("Bullet point copied.");

        } catch (error) {

            alert("Unable to copy automatically. Please select and copy the text.");

        }

    }


    /* ======================================
       7. ROLE-BASED SKILLS
    ====================================== */

    function showRoleSkills() {

        const role = document.getElementById("assistantRole").value;

        const container = document.getElementById("skillSuggestions");

        container.innerHTML = "";

        roleSuggestions[role].skills.forEach(function (skill) {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "assistant-skill";
            button.textContent = skill;
            button.dataset.skill = skill;

            button.addEventListener("click", function () {

                button.classList.toggle("selected");

            });

            container.appendChild(button);

        });

    }


    function addSelectedSkills() {

        const selected = document.querySelectorAll(
            "#skillSuggestions .assistant-skill.selected"
        );

        const skillsField = document.getElementById("skills");

        if (selected.length === 0) {

            alert("Select at least one skill.");

            return;

        }

        const existingSkills = skillsField.value
            .split(",")
            .map(function (skill) {
                return skill.trim().toLowerCase();
            })
            .filter(Boolean);

        const newSkills = [];

        selected.forEach(function (button) {

            const skill = button.dataset.skill;

            if (!existingSkills.includes(skill.toLowerCase())) {

                newSkills.push(skill);

            }

        });

        if (newSkills.length === 0) {

            alert("All selected skills are already in your skills list.");

            return;

        }

        const currentValue = skillsField.value.trim();

        skillsField.value = currentValue
            ? currentValue + ", " + newSkills.join(", ")
            : newSkills.join(", ");

        skillsField.dispatchEvent(new Event("input", {
            bubbles: true
        }));

        selected.forEach(function (button) {

            button.classList.remove("selected");

        });

    }


    /* ======================================
       8. WORD AND CHARACTER COUNTERS
    ====================================== */

    function isCountableField(field) {

        if (!field || !field.matches) {
            return false;
        }

        return field.matches(
            "#summary, #skills, #achievements, " +
            ".exp-description, .project-description, " +
            ".edu-description, textarea"
        );

    }


    function updateCounter(field) {

        if (!field || !isCountableField(field)) {
            return;
        }

        let counter = field.nextElementSibling;

        if (!counter || !counter.classList.contains("assistant-counter")) {

            counter = document.createElement("div");

            counter.className = "assistant-counter";

            field.insertAdjacentElement("afterend", counter);

        }

        const text = field.value.trim();

        const words = text
            ? text.split(/\s+/).filter(Boolean).length
            : 0;

        const characters = field.value.length;

        counter.textContent =
            words + " words • " + characters + " characters";

        counter.classList.remove("warning", "good");

        if (field.id === "summary") {

            if (words >= 30 && words <= 80) {

                counter.classList.add("good");

            } else if (words > 80) {

                counter.classList.add("warning");

            }

        }

    }


    function updateAllCounters() {

        const fields = resumeForm.querySelectorAll("textarea");

        fields.forEach(function (field) {

            updateCounter(field);

        });

    }


    function setupCounters() {

        // Add counters to textareas already created by builder.js.
        updateAllCounters();

        // Update existing counters when the user types.
        resumeForm.addEventListener("input", function (event) {

            if (isCountableField(event.target)) {

                updateCounter(event.target);

            }

        });

        // New dynamic textareas get counters when focused.
        resumeForm.addEventListener("focusin", function (event) {

            if (isCountableField(event.target)) {

                updateCounter(event.target);

            }

        });

    }


    /* ======================================
       9. DUPLICATE PHRASE CHECKER
    ====================================== */

    function checkDuplicatePhrases() {

        const fields = resumeForm.querySelectorAll(
            "#summary, #skills, #achievements, " +
            ".exp-description, .project-description, " +
            ".edu-description, .cert-name, .cert-organization"
        );

        const phraseCounts = {};

        fields.forEach(function (field) {

            const sentences = field.value
                .toLowerCase()
                .replace(/[^\w\s]/g, " ")
                .split(/[.!?\n,]+/);

            sentences.forEach(function (sentence) {

                const phrase = sentence.trim().replace(/\s+/g, " ");

                if (phrase.length < 15) {
                    return;
                }

                phraseCounts[phrase] =
                    (phraseCounts[phrase] || 0) + 1;

            });

        });

        const duplicates = Object.entries(phraseCounts).filter(
            function (item) {
                return item[1] > 1;
            }
        );

        const result = document.getElementById("duplicateResults");

        result.innerHTML = "";

        if (duplicates.length === 0) {

            result.textContent =
                "No repeated phrases were detected in the checked fields.";

            return;

        }

        const heading = document.createElement("p");

        heading.textContent = "Repeated phrases found:";

        result.appendChild(heading);

        duplicates.forEach(function (item) {

            const message = document.createElement("div");

            message.className = "assistant-duplicate";

            message.textContent =
                '"' + item[0] + '" appears ' + item[1] + " times.";

            result.appendChild(message);

        });

    }


    /* ======================================
       10. REMEMBER DESCRIPTION FIELD
    ====================================== */

    function setupDescriptionTracking() {

        resumeForm.addEventListener("focusin", function (event) {

            const field = event.target;

            if (
                field.matches(
                    ".exp-description, .project-description, .edu-description"
                )
            ) {

                window.resumeAssistantTarget = field;

            }

        });

    }


    /* ======================================
       11. ASSISTANT EVENT LISTENERS
    ====================================== */

    function setupAssistantEvents() {

        document.getElementById("assistantRole")
            .addEventListener("change", function () {

                showSummaryExample();

                showRoleSkills();

            });


        document.getElementById("useSummaryExample")
            .addEventListener("click", function () {

                const summary = document.getElementById("summary");

                const example = document.getElementById("summaryExample");

                summary.value = example.textContent;

                summary.dispatchEvent(new Event("input", {
                    bubbles: true
                }));

                summary.focus();

            });


        document.getElementById("improveBullet")
            .addEventListener("click", improveBulletPoint);


        document.getElementById("copyBullet")
            .addEventListener("click", copyImprovedBullet);


        document.getElementById("addSelectedSkills")
            .addEventListener("click", addSelectedSkills);


        document.getElementById("checkDuplicates")
            .addEventListener("click", checkDuplicatePhrases);

    }


    /* ======================================
       12. INITIALIZE ASSISTANT
    ====================================== */

    addAssistantStyles();

    createAssistantPanel();

    // Stop if the panel could not be created.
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
