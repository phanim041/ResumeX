
/* =====================================================
   RESUMEX - UNIFIED SECTION HEADER
   SMART CUSTOM SECTION INSTRUCTIONS
   PHASE 14.13
===================================================== */

(function () {

    "use strict";

    const form = document.getElementById("resumeForm");

    if (!form) return;

    if (window.ResumeXSectionHeaders) return;

    let observer = null;
    let scheduled = false;
    let updating = false;


    // =====================================
    // 1. CUSTOM SECTION INSTRUCTIONS
    // =====================================

    const sectionInstructions = [

        {
            keywords: [
                "internship",
                "internships",
                "intern",
                "industrial training",
                "in plant training",
                "inplant training"
            ],

            description:
                "Showcase your internship experience, practical training and professional skills.",

            tip:
                "Include the organization name, internship role, duration, responsibilities, technologies used and key achievements."
        },

        {
            keywords: [
                "achievement",
                "achievements",
                "accomplishment",
                "accomplishments",
                "award",
                "awards",
                "honors",
                "honours",
                "recognition"
            ],

            description:
                "Highlight your achievements, awards and important accomplishments.",

            tip:
                "Mention the achievement, awarding organization, year and measurable impact whenever possible."
        },

        {
            keywords: [
                "hobby",
                "hobbies",
                "interest",
                "interests",
                "personal interests"
            ],

            description:
                "Showcase your personal interests, hobbies and activities.",

            tip:
                "Include genuine interests that demonstrate creativity, teamwork, discipline or other relevant qualities."
        },

        {
            keywords: [
                "reference",
                "references",
                "referee",
                "referees"
            ],

            description:
                "Provide professional or academic references.",

            tip:
                "Include the reference name, designation and organization. Obtain permission before sharing their contact details."
        },

        {
            keywords: [
                "publication",
                "publications",
                "research",
                "research papers",
                "journal",
                "journals",
                "paper presentation"
            ],

            description:
                "Showcase your research work, academic papers and publications.",

            tip:
                "Mention the publication title, journal or conference, publication date and your contribution."
        },

        {
            keywords: [
                "volunteer",
                "volunteering",
                "volunteer experience",
                "community service",
                "social service"
            ],

            description:
                "Highlight your community involvement and voluntary contributions.",

            tip:
                "Include the organization, volunteer role, duration, responsibilities and positive impact."
        },

        {
            keywords: [
                "workshop",
                "workshops",
                "seminar",
                "seminars",
                "conference",
                "conferences",
                "webinar",
                "webinars"
            ],

            description:
                "Showcase your participation in workshops, seminars and professional events.",

            tip:
                "Mention the event title, organizing institution, date and important skills or knowledge gained."
        },

        {
            keywords: [
                "training",
                "professional training",
                "technical training",
                "industrial visit",
                "industrial visits"
            ],

            description:
                "Highlight your technical training and practical learning experience.",

            tip:
                "Include the training program, institution, duration, tools used and skills acquired."
        },

        {
            keywords: [
                "course",
                "courses",
                "coursework",
                "relevant coursework",
                "online courses"
            ],

            description:
                "Showcase relevant courses and additional learning.",

            tip:
                "Include the course name, learning platform or institution, completion date and relevant skills."
        },

        {
            keywords: [
                "certificate",
                "certificates",
                "certification",
                "certifications",
                "licenses",
                "licences"
            ],

            description:
                "Highlight your professional certifications and credentials.",

            tip:
                "Mention the certification name, issuing organization, completion date and credential link if available."
        },

        {
            keywords: [
                "leadership",
                "leadership experience",
                "responsibilities",
                "positions of responsibility"
            ],

            description:
                "Showcase your leadership experience and organizational responsibilities.",

            tip:
                "Mention your role, team or organization, responsibilities and the results you achieved."
        },

        {
            keywords: [
                "extracurricular",
                "extra curricular",
                "activities",
                "co curricular",
                "sports"
            ],

            description:
                "Highlight your extracurricular activities and participation.",

            tip:
                "Include the activity, your role, level of participation and any achievements or skills developed."
        },

        {
            keywords: [
                "project",
                "projects",
                "personal projects",
                "academic projects"
            ],

            description:
                "Showcase your academic, personal and professional projects.",

            tip:
                "Include the project title, objective, technologies used, your contribution and the final outcome."
        },

        {
            keywords: [
                "experience",
                "work experience",
                "employment",
                "professional experience"
            ],

            description:
                "Showcase your professional experience and responsibilities.",

            tip:
                "Mention your role, organization, employment duration and achievements. Use action verbs and measurable results."
        },

        {
            keywords: [
                "language",
                "languages"
            ],

            description:
                "Highlight the languages you can speak, read or write.",

            tip:
                "Mention each language and your proficiency level, such as Basic, Intermediate, Fluent or Native."
        },

        {
            keywords: [
                "portfolio",
                "portfolio links",
                "social links",
                "professional links",
                "links"
            ],

            description:
                "Showcase your professional profiles and online work.",

            tip:
                "Include relevant GitHub, LinkedIn, portfolio or project links. Make sure every link is accessible."
        },

        {
            keywords: [
                "education",
                "qualification",
                "qualifications"
            ],

            description:
                "Highlight your educational background and qualifications.",

            tip:
                "Mention your qualification, institution, graduation year and relevant academic achievements."
        },

        {
            keywords: [
                "skills",
                "technical skills",
                "soft skills"
            ],

            description:
                "Showcase your relevant technical and professional skills.",

            tip:
                "Include skills that match your target job and that you can confidently demonstrate during an interview."
        }

    ];


    // =====================================
    // 2. DEFAULT CUSTOM SECTION INSTRUCTIONS
    // =====================================

    const defaultInstructions = {

        description:
            "Add relevant information to strengthen your resume.",

        tip:
            "Keep the information concise, professional and relevant to your target role. Include important details and achievements."

    };


    // =====================================
    // 3. NORMALIZE SECTION TITLE
    // =====================================

    function normalizeTitle(title) {

        return String(title || "")
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();

    }


    // =====================================
    // 4. FIND MATCHING INSTRUCTIONS
    // =====================================

    function getInstructions(title) {

        const normalized = normalizeTitle(title);

        if (!normalized) {

            return defaultInstructions;

        }

        // First check exact matches.

        const exactMatch = sectionInstructions.find(
            instruction =>

                instruction.keywords.some(
                    keyword =>
                        normalized === normalizeTitle(keyword)
                )

        );

        if (exactMatch) {

            return exactMatch;

        }

        // Then check complete words or phrases.
        // This avoids accidental partial-word matches.

        const searchable = " " + normalized + " ";

        const partialMatch = sectionInstructions.find(
            instruction =>

                instruction.keywords.some(keyword =>

                    searchable.includes(
                        " " + normalizeTitle(keyword) + " "
                    )

                )

        );

        return partialMatch || defaultInstructions;

    }


    // =====================================
    // 5. SAFE TEXT UPDATE
    // =====================================

    function updateText(element, value) {

        if (!element) return;

        if (element.textContent !== value) {

            element.textContent = value;

        }

    }


    // =====================================
    // 6. MOVE EXISTING ELEMENT
    // =====================================

    function moveElement(element, parent) {

        if (!element || !parent) return;

        if (element.parentElement !== parent) {

            parent.appendChild(element);

        }

    }


    // =====================================
    // 7. GET SECTION TITLE
    // =====================================

    function getSectionTitle(section) {

        if (
            section.classList.contains(
                "custom-resume-section"
            )
        ) {

            const titleField = section.querySelector(
                '[data-field="sectionTitle"]'
            );

            if (titleField) {

                return titleField.value.trim() ||
                    "New Section";

            }

        }

        const heading = section.querySelector(
            ".section-heading h2"
        );

        return heading
            ? heading.textContent.trim()
            : "";

    }


    // =====================================
    // 8. CREATE OR GET HEADER CONTENT
    // =====================================

    function getHeaderContent(header) {

        let content = header.querySelector(
            ":scope > .rx-header-content"
        );

        if (content) return content;

        const title = header.querySelector("h2");

        if (!title) return null;

        const existingParent = title.parentElement;

        // Reuse the existing title wrapper for
        // Education, Projects and custom sections.

        if (
            existingParent !== header &&
            existingParent.parentElement === header &&
            existingParent.tagName === "DIV"
        ) {

            content = existingParent;

        } else {

            content = document.createElement("div");

            header.prepend(content);

        }

        content.classList.add("rx-header-content");

        moveElement(title, content);

        return content;

    }


    // =====================================
    // 9. CREATE OR GET HEADER ACTIONS
    // =====================================

    function getHeaderActions(header) {

        let actions = header.querySelector(
            ":scope > .rx-header-actions"
        );

        if (!actions) {

            actions = document.createElement("div");

            actions.className = "rx-header-actions";

            header.appendChild(actions);

        }

        return actions;

    }


    // =====================================
    // 10. ORGANIZE ACTION BUTTONS
    // =====================================

    function organizeButtons(section, header, actions) {

        const addButtons = Array.from(
            header.querySelectorAll(".add-button")
        );

        const editButtons = Array.from(
            header.querySelectorAll(
                ".rx-section-edit-button"
            )
        );

        // Support an Edit Section button that
        // was inserted directly into the card.

        const directEditButton = section.querySelector(
            ":scope > .rx-section-edit-button"
        );

        if (
            directEditButton &&
            !editButtons.includes(directEditButton)
        ) {

            editButtons.push(directEditButton);

        }

        // Move the actual buttons.
        // Do not clone them or replace their events.

        const buttons = [
            ...addButtons,
            ...editButtons
        ];

        buttons.forEach((button, index) => {

            const current = actions.children[index];

            if (current !== button) {

                actions.insertBefore(
                    button,
                    current || null
                );

            }

        });

        header.classList.toggle(
            "rx-header-no-actions",
            actions.children.length === 0
        );

    }


    // =====================================
    // 11. UPDATE CUSTOM SECTION GUIDANCE
    // =====================================

    function updateCustomInstructions(
        section,
        header,
        content
    ) {

        const title = getSectionTitle(section);

        const instructions = getInstructions(title);

        let description = content.querySelector(
            ".rx-custom-section-description"
        );

        if (!description) {

            description = document.createElement("p");

            description.className =
                "rx-custom-section-description";

            content.appendChild(description);

        }

        updateText(
            description,
            instructions.description
        );

        let tip = header.querySelector(
            ".rx-custom-section-tip"
        );

        if (!tip) {

            tip = document.createElement("p");

            tip.className =
                "section-tip rx-custom-section-tip";

            header.appendChild(tip);

        }

        const tipText = "Tip: " + instructions.tip;

        updateText(tip, tipText);

        moveElement(tip, header);

    }


    // =====================================
    // 12. ORGANIZE STANDARD SECTION TEXT
    // =====================================

    function organizeStandardText(header, content) {

        const descriptions = Array.from(
            header.querySelectorAll(
                "p:not(.section-tip)"
            )
        );

        descriptions.forEach(description => {

            moveElement(description, content);

        });

    }


    // =====================================
    // 13. ORGANIZE FULL-WIDTH TIP
    // =====================================

    function organizeTip(header) {

        const tip = header.querySelector(
            ".section-tip"
        );

        if (!tip) return;

        moveElement(tip, header);

        // Keep the tip below both header columns.

        if (header.lastElementChild !== tip) {

            header.appendChild(tip);

        }

    }


    // =====================================
    // 14. INITIALIZE INDIVIDUAL HEADER
    // =====================================

    function initializeHeader(section) {

        if (!section) return;

        const header = section.querySelector(
            ":scope > .section-heading"
        );

        if (!header) return;

        const title = header.querySelector("h2");

        if (!title) return;

        header.classList.add(
            "rx-unified-section-header"
        );

        const content = getHeaderContent(header);

        if (!content) return;

        const actions = getHeaderActions(header);

        if (
            section.classList.contains(
                "custom-resume-section"
            )
        ) {

            updateCustomInstructions(
                section,
                header,
                content
            );

        } else {

            organizeStandardText(
                header,
                content
            );

        }

        organizeButtons(
            section,
            header,
            actions
        );

        organizeTip(header);

    }


    // =====================================
    // 15. GET RESUME INFORMATION SECTIONS
    // =====================================

    function getSections() {

        return Array.from(
            form.querySelectorAll(".form-card")
        ).filter(section => {

            if (
                section.classList.contains(
                    "template-selection-card"
                )
            ) {

                return false;

            }

            if (
                section.querySelector(
                    "#addCustomSection"
                )
            ) {

                return false;

            }

            return Boolean(
                section.querySelector(
                    ":scope > .section-heading h2"
                )
            );

        });

    }


    // =====================================
    // 16. REFRESH ALL HEADERS
    // =====================================

    function refreshHeaders() {

        if (updating) return;

        updating = true;

        if (observer) {

            observer.disconnect();

        }

        try {

            getSections().forEach(section => {

                initializeHeader(section);

            });

        } finally {

            updating = false;

            observeForm();

        }

    }


    // =====================================
    // 17. REFRESH SCHEDULER
    // =====================================

    function scheduleRefresh() {

        if (scheduled || updating) return;

        scheduled = true;

        requestAnimationFrame(() => {

            scheduled = false;

            refreshHeaders();

        });

    }


    // =====================================
    // 18. CUSTOM SECTION TITLE CHANGES
    // =====================================

    form.addEventListener("input", event => {

        const field = event.target;

        if (!(field instanceof Element)) return;

        if (
            !field.matches(
                '[data-field="sectionTitle"]'
            )
        ) return;

        const section = field.closest(
            ".custom-resume-section"
        );

        if (!section) return;

        scheduleRefresh();

    });


    // =====================================
    // 19. SECTION EDITOR EVENTS
    // =====================================

    document.addEventListener(
        "resumex:section-editor-opened",
        scheduleRefresh
    );


    // =====================================
    // 20. OBSERVE DYNAMIC SECTIONS
    // =====================================

    function observeForm() {

        if (!observer) {

            observer = new MutationObserver(
                mutations => {

                    if (updating) return;

                    const relevantChange =
                        mutations.some(mutation => {

                            if (
                                mutation.type ===
                                "characterData"
                            ) {

                                const parent =
                                    mutation.target
                                        .parentElement;

                                return Boolean(

                                    parent &&

                                    parent.closest(
                                        ".section-heading h2"
                                    )

                                );

                            }

                            const nodes = [

                                ...mutation.addedNodes,

                                ...mutation.removedNodes

                            ];

                            return nodes.some(node => {

                                if (
                                    node.nodeType !==
                                    Node.ELEMENT_NODE
                                ) return false;

                                const selector = [

                                    ".form-card",

                                    ".section-heading",

                                    ".rx-section-edit-button",

                                    ".custom-resume-section"

                                ].join(", ");

                                return (

                                    node.matches(selector) ||

                                    Boolean(
                                        node.querySelector(
                                            selector
                                        )
                                    )

                                );

                            });

                        });

                    if (relevantChange) {

                        scheduleRefresh();

                    }

                }
            );

        }

        observer.observe(form, {

            childList: true,

            subtree: true,

            characterData: true

        });

    }


    // =====================================
    // 21. PUBLIC API
    // =====================================

    window.ResumeXSectionHeaders = {

        refresh: refreshHeaders,

        getInstructions: getInstructions,

        getSections: getSections

    };


    // =====================================
    // 22. INITIALIZATION
    // =====================================

    refreshHeaders();

    window.addEventListener(
        "load",
        scheduleRefresh
    );

})();
