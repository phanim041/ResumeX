/* =========================================================
   RESUMEX - ADVANCED ALIGNMENT AND INDENTATION
   PHASE 14.9
========================================================= */

(function () {

    "use strict";


    // =====================================
    // 1. INITIALIZATION
    // =====================================

    const formatting = window.ResumeXTextFormatting;

    const sectionEditor = window.ResumeXSectionEditor;

    const form = document.getElementById("resumeForm");

    const paper = document.getElementById("resumePreview");

    if (!formatting || !sectionEditor || !form || !paper) {
        return;
    }

    if (window.ResumeXTextAlignment) return;

    const user = getCurrentUser();

    if (!user) return;

    const resumeId = new URLSearchParams(
        window.location.search
    ).get("id");

    const storageKey =
        "resumex_text_alignment_" +
        user.id + "_" + resumeId;

    const properties = [
        "alignment",
        "leftIndent",
        "rightIndent",
        "firstLineIndent",
        "hangingIndent"
    ];

    const alignments = [
        "left",
        "center",
        "right",
        "justify"
    ];

    const indentationProperties = [
        "leftIndent",
        "rightIndent",
        "firstLineIndent",
        "hangingIndent"
    ];

    let savedTargets = null;

    let scheduled = false;

    let previewObserver = null;

    let refreshing = false;

    const modifiedElements = new Set();

    let alignmentData = loadStorage();


    // =====================================
    // 2. LOCAL STORAGE
    // =====================================

    function loadStorage() {

        try {

            const data = JSON.parse(
                localStorage.getItem(storageKey) || "{}"
            );

            return data &&
                typeof data === "object" &&
                !Array.isArray(data)
                ? data
                : {};

        } catch (error) {

            console.warn(
                "Unable to load alignment settings.",
                error
            );

            return {};

        }

    }


    function saveStorage() {

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(alignmentData)
            );

        } catch (error) {

            console.warn(
                "Unable to save alignment settings.",
                error
            );

        }

    }


    // =====================================
    // 3. VALIDATE VALUES
    // =====================================

    function normalizeValue(property, value) {

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return null;
        }

        if (property === "alignment") {

            return alignments.includes(value)
                ? value
                : null;

        }

        if (!indentationProperties.includes(property)) {
            return null;
        }

        const number = Number(value);

        if (!Number.isFinite(number)) return null;

        return Math.round(
            Math.min(60, Math.max(-20, number))
        );

    }


    // =====================================
    // 4. GET SAVED ALIGNMENT
    // =====================================

    function getAlignment(field) {

        if (!field) {
            return {
                text: "",
                marks: []
            };
        }

        const key = formatting.getFieldKey(field);

        const saved = alignmentData[key];

        if (
            !saved ||
            saved.text !== field.value ||
            !Array.isArray(saved.marks)
        ) {

            return {
                text: field.value,
                marks: []
            };

        }

        return saved;

    }


    // =====================================
    // 5. CHARACTER ALIGNMENT DATA
    // =====================================

    function getCharacterAlignment(field) {

        const saved = getAlignment(field);

        const characters = Array.from(
            { length: saved.text.length },
            () => ({})
        );

        saved.marks.forEach(mark => {

            if (!properties.includes(mark.property)) {
                return;
            }

            const value = normalizeValue(
                mark.property,
                mark.value
            );

            if (value === null) return;

            const start = Math.max(0, mark.start);

            const end = Math.min(
                characters.length,
                mark.end
            );

            for (let i = start; i < end; i++) {

                characters[i][mark.property] = value;

            }

        });

        return characters;

    }


    // =====================================
    // 6. CREATE SAVABLE RANGES
    // =====================================

    function createRanges(characters) {

        const marks = [];

        properties.forEach(property => {

            let start = 0;

            while (start < characters.length) {

                const value =
                    characters[start][property];

                if (value === undefined) {

                    start++;

                    continue;

                }

                let end = start + 1;

                while (
                    end < characters.length &&
                    characters[end][property] === value
                ) {

                    end++;

                }

                marks.push({
                    start,
                    end,
                    property,
                    value
                });

                start = end;

            }

        });

        return marks;

    }


    // =====================================
    // 7. CAPTURE TEXT SELECTION
    // =====================================

    function captureTargets() {

        savedTargets = formatting
            .getFormattingTargets()
            .map(target => ({

                ...target,

                savedText: target.original.value

            }));

        return savedTargets;

    }


    function getTargets() {

        if (!savedTargets) {

            return formatting.getFormattingTargets();

        }

        const activeFields =
            formatting.getActiveFormattingFields();

        return savedTargets.filter(target => {

            return (
                target.original.isConnected &&
                target.editor.isConnected &&
                target.original.value === target.savedText &&
                activeFields.some(field =>

                    field.original === target.original &&
                    field.editor === target.editor

                )
            );

        });

    }


    // =====================================
    // 8. PARAGRAPH SELECTION
    // =====================================

    function getParagraphRange(text, start, end) {

        start = Math.max(
            0,
            Math.min(text.length, start)
        );

        end = Math.max(
            start,
            Math.min(text.length, end)
        );

        const paragraphStart = start === 0
            ? 0
            : text.lastIndexOf("\n", start - 1) + 1;

        const lastSelectedCharacter =
            Math.max(start, end - 1);

        let paragraphEnd = text.indexOf(
            "\n",
            lastSelectedCharacter
        );

        if (paragraphEnd === -1) {

            paragraphEnd = text.length;

        }

        return {
            start: paragraphStart,
            end: paragraphEnd
        };

    }


    // =====================================
    // 9. APPLY ALIGNMENT
    // =====================================

    function applyAlignment(values, reset = false) {

        const targets = getTargets();

        if (!targets.length) return false;

        let changed = false;

        targets.forEach(target => {

            const field = target.original;

            const key = formatting.getFieldKey(field);

            if (!key || !field.value.length) return;

            if (
                target.selected &&
                target.editor.textContent !== field.value
            ) {
                return;
            }

            const characters =
                getCharacterAlignment(field);

            const range = target.selected

                ? getParagraphRange(
                    field.value,
                    target.start,
                    target.end
                )

                : {
                    start: 0,
                    end: field.value.length
                };

            for (
                let i = range.start;
                i < range.end;
                i++
            ) {

                if (reset) {

                    properties.forEach(property => {

                        delete characters[i][property];

                    });

                } else {

                    Object.entries(values).forEach(
                        ([property, rawValue]) => {

                            if (!properties.includes(property)) {
                                return;
                            }

                            const value = normalizeValue(
                                property,
                                rawValue
                            );

                            if (value === null) {

                                delete characters[i][property];

                            } else {

                                characters[i][property] = value;

                            }

                        }
                    );

                }

            }

            const marks = createRanges(characters);

            if (marks.length) {

                alignmentData[key] = {

                    text: field.value,

                    marks

                };

            } else {

                delete alignmentData[key];

            }

            changed = true;

        });

        if (!changed) return false;

        saveStorage();

        refreshPreview();

        document.dispatchEvent(
            new CustomEvent(
                "resumex:formatting-changed"
            )
        );

        return true;

    }


    // =====================================
    // 10. GET PARAGRAPH SETTINGS
    // =====================================

    function getParagraphSettings(characters) {

        const settings = {};

        properties.forEach(property => {

            const character = characters.find(item =>

                item && item[property] !== undefined

            );

            if (character) {

                settings[property] =
                    character[property];

            }

        });

        return settings;

    }


    // =====================================
    // 11. RESTORE ORIGINAL PREVIEW
    // =====================================

    function restorePreview() {

        modifiedElements.forEach(element => {

            element.removeAttribute(
                "data-rx-alignment"
            );

            element.removeAttribute(
                "data-rx-indentation"
            );

            [
                "--rx-text-align",
                "--rx-base-padding-left",
                "--rx-base-padding-right",
                "--rx-base-margin-left",
                "--rx-base-margin-right",
                "--rx-base-text-indent",
                "--rx-left-indent",
                "--rx-right-indent",
                "--rx-first-line-indent",
                "--rx-hanging-indent"
            ].forEach(property => {

                element.style.removeProperty(property);

            });

        });

        modifiedElements.clear();

    }


    // =====================================
    // 12. RENDER PARAGRAPH ALIGNMENT
    // =====================================

    function renderAlignment(element, characters) {

        if (!element || !characters.length) return;

        const settings =
            getParagraphSettings(characters);

        if (!Object.keys(settings).length) return;

        let block = element;

        if (
            element.tagName === "STRONG" ||
            element.tagName === "SPAN" ||
            element.tagName === "A"
        ) {

            block = element.closest(
                "p, li, h1, h2, h3, h4, .preview-skill"
            ) || element;

        }

        if (!modifiedElements.has(block)) {

            const computed = getComputedStyle(block);

            block.style.setProperty(
                "--rx-base-margin-left",
                computed.marginLeft || "0px"
            );

            block.style.setProperty(
                "--rx-base-margin-right",
                computed.marginRight || "0px"
            );

            block.style.setProperty(
                "--rx-base-padding-left",
                computed.paddingLeft || "0px"
            );

            block.style.setProperty(
                "--rx-base-padding-right",
                computed.paddingRight || "0px"
            );

            block.style.setProperty(
                "--rx-base-text-indent",
                computed.textIndent || "0px"
            );

            modifiedElements.add(block);

        }

        if (settings.alignment !== undefined) {

            block.dataset.rxAlignment = "true";

            block.style.setProperty(
                "--rx-text-align",
                settings.alignment
            );

        }

        const cssProperties = {

            leftIndent: "--rx-left-indent",

            rightIndent: "--rx-right-indent",

            firstLineIndent: "--rx-first-line-indent",

            hangingIndent: "--rx-hanging-indent"

        };

        indentationProperties.forEach(property => {

            if (settings[property] === undefined) {
                return;
            }

            block.dataset.rxIndentation = "true";

            block.style.setProperty(
                cssProperties[property],
                settings[property] + "px"
            );

        });

    }


    // =====================================
    // 13. MATCH SOURCE TEXT
    // =====================================

    function findText(text, value, position = 0) {

        let start = text.indexOf(value, position);

        if (start === -1) {

            start = text.toLowerCase().indexOf(
                value.toLowerCase(),
                position
            );

        }

        return start;

    }


    // =====================================
    // 14. FORMAT PREVIEW ELEMENT
    // =====================================

    function formatElement(element, fields) {

        if (!element) return;

        const text = element.textContent;

        if (!text) return;

        const characters = Array.from(
            { length: text.length },
            () => ({})
        );

        let position = 0;

        fields.forEach(field => {

            if (!field || !field.value.trim()) {
                return;
            }

            const value = field.value.trim();

            const start = findText(
                text,
                value,
                position
            );

            if (start === -1) return;

            const source =
                getCharacterAlignment(field);

            const offset = field.value.indexOf(value);

            for (let i = 0; i < value.length; i++) {

                characters[start + i] = {

                    ...(source[offset + i] || {})

                };

            }

            position = start + value.length;

        });

        renderAlignment(element, characters);

    }


    // =====================================
    // 15. MULTILINE DESCRIPTIONS
    // =====================================

    function formatDescription(elements, field) {

        if (!field) return;

        const source =
            getCharacterAlignment(field);

        let position = 0;

        elements.forEach(element => {

            const text = element.textContent.trim();

            if (!text) return;

            const start = findText(
                field.value,
                text,
                position
            );

            if (start === -1) return;

            const characters = source.slice(
                start,
                start + text.length
            );

            renderAlignment(element, characters);

            position = start + text.length;

        });

    }


    // =====================================
    // 16. PERSONAL INFORMATION
    // =====================================

    function formatPersonalInformation() {

        const fields = {

            previewName: ["fullName"],

            previewJobTitle: ["jobTitle"],

            previewContact: [
                "email",
                "phone",
                "location"
            ],

            previewLinks: [
                "linkedin",
                "portfolio"
            ],

            previewSummary: ["summary"]

        };

        Object.entries(fields).forEach(
            ([previewId, fieldIds]) => {

                formatElement(

                    document.getElementById(previewId),

                    fieldIds.map(id =>

                        document.getElementById(id)

                    )

                );

            }
        );

    }


    // =====================================
    // 17. STANDARD RESUME SECTIONS
    // =====================================

    function formatStandardSection(
        listId,
        previewId,
        selectors
    ) {

        const list = document.getElementById(listId);

        const preview =
            document.getElementById(previewId);

        if (!list || !preview) return;

        const entries = Array.from(
            list.querySelectorAll(".dynamic-item")
        );

        const articles = Array.from(
            preview.querySelectorAll(".preview-entry")
        );

        let index = 0;

        entries.forEach(entry => {

            function getField(selector) {

                return selector

                    ? entry.querySelector(selector)

                    : null;

            }

            const title = getField(selectors.title);

            const subtitles =
                (selectors.subtitles || [])
                    .map(getField)
                    .filter(Boolean);

            const dates =
                (selectors.dates || [])
                    .map(getField)
                    .filter(Boolean);

            const description = getField(
                selectors.description
            );

            const fields = [
                title,
                ...subtitles,
                ...dates,
                description
            ];

            if (!fields.some(field =>

                field && field.value.trim()

            )) return;

            const article = articles[index++];

            if (!article) return;

            if (title && title.value.trim()) {

                formatElement(
                    article.querySelector("h3"),
                    [title]
                );

                formatElement(
                    article.querySelector("strong"),
                    subtitles
                );

            } else {

                formatElement(
                    article.querySelector("h3"),
                    subtitles
                );

            }

            const paragraphs = Array.from(
                article.children
            ).filter(element =>

                element.tagName === "P"

            );

            if (
                dates.some(field => field.value.trim()) &&
                paragraphs.length
            ) {

                formatElement(
                    paragraphs.shift(),
                    dates
                );

            }

            const descriptions = [

                ...paragraphs,

                ...article.querySelectorAll("li")

            ];

            formatDescription(
                descriptions,
                description
            );

        });

    }


    // =====================================
    // 18. CUSTOM RESUME SECTIONS
    // =====================================

    function formatCustomSections() {

        const sections = form.querySelectorAll(
            ".custom-resume-section"
        );

        sections.forEach(section => {

            const sectionId = section.dataset.sectionId;

            if (!sectionId) return;

            const preview =
                document.getElementById(sectionId);

            if (!preview) return;

            formatElement(

                preview.querySelector("h2"),

                [
                    section.querySelector(
                        '[data-field="sectionTitle"]'
                    )
                ]

            );

            const entries = Array.from(
                section.querySelectorAll(
                    ".custom-section-entry"
                )
            );

            const articles = Array.from(
                preview.querySelectorAll(
                    ".preview-entry"
                )
            );

            let index = 0;

            entries.forEach(entry => {

                const title = entry.querySelector(
                    '[data-field="title"]'
                );

                const subtitle = entry.querySelector(
                    '[data-field="subtitle"]'
                );

                const date = entry.querySelector(
                    '[data-field="date"]'
                );

                const description = entry.querySelector(
                    '[data-field="description"]'
                );

                if (
                    ![title, subtitle, date, description]
                        .some(field =>

                            field && field.value.trim()

                        )
                ) return;

                const article = articles[index++];

                if (!article) return;

                formatElement(
                    article.querySelector("h3"),
                    [title]
                );

                formatElement(
                    article.querySelector("strong"),
                    [subtitle]
                );

                formatElement(
                    article.querySelector("p"),
                    [date]
                );

                formatDescription(

                    article.querySelectorAll("li"),

                    description

                );

            });

        });

    }


    // =====================================
    // 19. SKILLS
    // =====================================

    function formatSkills() {

        const field = document.getElementById("skills");

        const preview =
            document.getElementById("previewSkills");

        if (!field || !preview) return;

        const items = preview.querySelectorAll(
            ".preview-skill, li"
        );

        if (items.length) {

            formatDescription(items, field);

        } else {

            formatElement(preview, [field]);

        }

    }


    // =====================================
    // 20. LANGUAGES
    // =====================================

    function formatLanguages() {

        const list =
            document.getElementById("languageList");

        const preview =
            document.getElementById("previewLanguages");

        if (!list || !preview) return;

        const entries = Array.from(
            list.querySelectorAll(".dynamic-item")
        );

        const items = Array.from(
            preview.querySelectorAll("li")
        );

        let index = 0;

        entries.forEach(entry => {

            const name = entry.querySelector(
                ".lang-name"
            );

            const level = entry.querySelector(
                ".lang-level"
            );

            if (![name, level].some(field =>

                field && field.value.trim()

            )) return;

            formatElement(

                items[index++],

                [name, level]

            );

        });

    }


    // =====================================
    // 21. REFRESH LIVE PREVIEW
    // =====================================

    function refreshPreview() {

        if (refreshing) return;

        refreshing = true;

        if (previewObserver) {

            previewObserver.disconnect();

        }

        try {

            restorePreview();

            formatPersonalInformation();

            formatStandardSection(

                "educationList",

                "previewEducation",

                {
                    title: ".edu-degree",
                    subtitles: [".edu-school"],
                    dates: [".edu-start", ".edu-end"],
                    description: ".edu-description"
                }

            );

            formatStandardSection(

                "experienceList",

                "previewExperience",

                {
                    title: ".exp-role",
                    subtitles: [".exp-company"],
                    dates: [".exp-start", ".exp-end"],
                    description: ".exp-description"
                }

            );

            formatStandardSection(

                "projectList",

                "previewProjects",

                {
                    title: ".project-name",
                    subtitles: [".project-tech"],
                    description: ".project-description"
                }

            );

            formatStandardSection(

                "certificationList",

                "previewCertifications",

                {
                    title: ".cert-name",
                    subtitles: [
                        ".cert-organization",
                        ".cert-date"
                    ],
                    description: ".cert-link"
                }

            );

            formatCustomSections();

            formatSkills();

            formatLanguages();

            if (
                window.ResumeXPagination &&
                typeof window.ResumeXPagination.refresh
                    === "function"
            ) {

                window.ResumeXPagination.refresh();

            }

        } finally {

            refreshing = false;

            if (previewObserver) {

                previewObserver.observe(paper, {

                    childList: true,

                    subtree: true,

                    characterData: true

                });

            }

        }

    }


    // =====================================
    // 22. GET COMMON CONTROL VALUE
    // =====================================

    function getCommonValue(property) {

        const values = new Set();

        getTargets().forEach(target => {

            const characters =
                getCharacterAlignment(target.original);

            const range = target.selected

                ? getParagraphRange(
                    target.original.value,
                    target.start,
                    target.end
                )

                : {
                    start: 0,
                    end: characters.length
                };

            for (
                let i = range.start;
                i < range.end;
                i++
            ) {

                values.add(

                    characters[i]?.[property] ?? ""

                );

            }

        });

        if (values.size > 1) return "mixed";

        return values.size

            ? Array.from(values)[0]

            : "";

    }


    // =====================================
    // 23. UPDATE TOOLBAR
    // =====================================

    function updateToolbar(force = false) {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        const controls = panel.querySelector(
            ".rx-alignment-controls"
        );

        if (!controls) return;

        const targets = getTargets();

        const hasTargets = targets.length > 0;

        controls.querySelectorAll(
            "button, input"
        ).forEach(control => {

            control.disabled = !hasTargets;

        });

        const currentAlignment =
            getCommonValue("alignment");

        controls.querySelectorAll(
            "[data-alignment-value]"
        ).forEach(button => {

            const active =
                button.dataset.alignmentValue ===
                currentAlignment;

            button.classList.toggle(
                "active",
                active
            );

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

        controls.querySelectorAll(
            "[data-indent-property]"
        ).forEach(input => {

            if (
                !force &&
                document.activeElement === input
            ) return;

            const value = getCommonValue(
                input.dataset.indentProperty
            );

            input.value = value === "mixed"

                ? ""

                : value;

            input.placeholder = value === "mixed"

                ? "Mixed"

                : "Default";

        });

    }


    // =====================================
    // 24. CREATE ALIGNMENT ICON
    // =====================================

    function createAlignmentIcon(alignment) {

        const namespace =
            "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(
            namespace,
            "svg"
        );

        svg.setAttribute("viewBox", "0 0 24 24");

        svg.setAttribute("fill", "none");

        svg.setAttribute("stroke", "currentColor");

        svg.setAttribute("stroke-width", "2");

        svg.setAttribute(
            "stroke-linecap",
            "round"
        );

        const widths = alignment === "justify"

            ? [18, 18, 18, 18]

            : [18, 12, 18, 12];

        widths.forEach((width, index) => {

            let x = 3;

            if (alignment === "center") {

                x = (24 - width) / 2;

            }

            if (alignment === "right") {

                x = 21 - width;

            }

            const line = document.createElementNS(
                namespace,
                "line"
            );

            line.setAttribute("x1", x);

            line.setAttribute("x2", x + width);

            line.setAttribute("y1", 5 + index * 5);

            line.setAttribute("y2", 5 + index * 5);

            svg.appendChild(line);

        });

        return svg;

    }


    // =====================================
    // 25. CREATE ALIGNMENT BUTTONS
    // =====================================

    function createAlignmentButton(
        alignment,
        status
    ) {

        const button = document.createElement(
            "button"
        );

        button.type = "button";

        button.className = "rx-alignment-button";

        button.dataset.alignmentValue = alignment;

        button.setAttribute(
            "aria-pressed",
            "false"
        );

        const label = document.createElement("span");

        label.textContent =

            alignment.charAt(0).toUpperCase() +
            alignment.slice(1);

        button.append(

            createAlignmentIcon(alignment),

            label

        );

        button.addEventListener(
            "mousedown",
            event => {

                if (!savedTargets) {

                    captureTargets();

                }

                event.preventDefault();

            }
        );

        button.addEventListener("click", () => {

            const applied = applyAlignment({

                alignment

            });

            status.textContent = applied

                ? "Alignment updated."

                : "Select applicable text.";

            updateToolbar(true);

        });

        return button;

    }


    // =====================================
    // 26. CREATE INDENTATION INPUT
    // =====================================

    function createIndentInput(
        property,
        title,
        status
    ) {

        const label = document.createElement("label");

        const text = document.createElement("span");

        text.textContent = title + " (px)";

        const input = document.createElement("input");

        input.type = "number";

        input.min = "-20";

        input.max = "60";

        input.step = "1";

        input.placeholder = "Default";

        input.dataset.indentProperty = property;


        // Real-time indentation

        input.addEventListener("input", () => {

            if (!savedTargets) {

                captureTargets();

            }

            if (input.validity.badInput) return;

            if (input.value !== "") {

                const number = Number(input.value);

                if (
                    !Number.isFinite(number) ||
                    number < -20 ||
                    number > 60
                ) return;

            }

            const applied = applyAlignment({

                [property]: input.value

            });

            status.textContent = applied

                ? "Indentation updated."

                : "Select applicable text.";

        });


        // Validate final value

        input.addEventListener("change", () => {

            if (input.validity.badInput) {

                updateToolbar(true);

                return;

            }

            if (input.value !== "") {

                const value = normalizeValue(
                    property,
                    input.value
                );

                input.value = value ?? "";

            }

            applyAlignment({

                [property]: input.value

            });

            updateToolbar(true);

        });


        input.addEventListener("keydown", event => {

            if (event.key === "Enter") {

                event.preventDefault();

                input.blur();

            }

        });

        label.append(text, input);

        return label;

    }


    // =====================================
    // 27. CREATE ALIGNMENT TOOLBAR
    // =====================================

    function initializeToolbar() {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        const toolbar = panel.querySelector(
            ".rx-shared-format-toolbar"
        );

        if (!toolbar) return;

        if (
            toolbar.querySelector(
                ".rx-alignment-controls"
            )
        ) {

            updateToolbar();

            return;

        }

        const controls = document.createElement("div");

        controls.className = "rx-alignment-controls";

        const heading = document.createElement("div");

        heading.className = "rx-alignment-heading";

        heading.textContent = "Alignment & Indentation";

        const buttons = document.createElement("div");

        buttons.className = "rx-alignment-buttons";

        const grid = document.createElement("div");

        grid.className = "rx-alignment-grid";

        const status = document.createElement("div");

        status.className = "rx-alignment-status";

        status.setAttribute(
            "aria-live",
            "polite"
        );

        alignments.forEach(alignment => {

            buttons.appendChild(

                createAlignmentButton(
                    alignment,
                    status
                )

            );

        });

        const definitions = [

            ["leftIndent", "Left indent"],

            ["rightIndent", "Right indent"],

            ["firstLineIndent", "First-line indent"],

            ["hangingIndent", "Hanging indent"]

        ];

        definitions.forEach(([property, title]) => {

            grid.appendChild(

                createIndentInput(
                    property,
                    title,
                    status
                )

            );

        });


        // Reset button

        const reset = document.createElement("button");

        reset.type = "button";

        reset.className = "rx-alignment-reset";

        reset.textContent = "Reset Alignment & Indentation";

        reset.addEventListener(
            "mousedown",
            event => {

                if (!savedTargets) {

                    captureTargets();

                }

                event.preventDefault();

            }
        );

        reset.addEventListener("click", () => {

            const applied = applyAlignment({}, true);

            status.textContent = applied

                ? "Template defaults restored."

                : "Select applicable text.";

            updateToolbar(true);

        });


        // Preserve selected paragraphs

        controls.addEventListener(
            "pointerdown",
            () => {

                if (!savedTargets) {

                    captureTargets();

                }

            },
            true
        );

        controls.addEventListener("focusin", () => {

            if (!savedTargets) {

                captureTargets();

            }

        });

        controls.addEventListener("focusout", () => {

            requestAnimationFrame(() => {

                if (
                    !controls.contains(
                        document.activeElement
                    )
                ) {

                    savedTargets = null;

                }

            });

        });

        controls.append(

            heading,

            buttons,

            grid,

            reset,

            status

        );

        toolbar.appendChild(controls);

        updateToolbar(true);

        if (window.ResumeXCompactToolbar) {

            window.ResumeXCompactToolbar.refresh();

        }

    }


    // =====================================
    // 28. SCHEDULE REFRESH
    // =====================================

    function scheduleRefresh() {

        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {

            scheduled = false;

            refreshPreview();

            initializeToolbar();

        });

    }


    // =====================================
    // 29. SECTION EDITOR EVENTS
    // =====================================

    document.addEventListener(

        "resumex:section-editor-opened",

        () => {

            savedTargets = null;

            scheduleRefresh();

        }

    );


    document.addEventListener(
        "selectionchange",
        () => {

            const active = document.activeElement;

            if (
                active &&
                active.closest(
                    ".rx-shared-format-toolbar"
                )
            ) return;

            savedTargets = null;

            updateToolbar();

        }
    );


    document.addEventListener(
        "pointerdown",
        event => {

            if (
                event.target.closest(
                    ".rx-alignment-controls"
                )
            ) {

                if (!savedTargets) {

                    captureTargets();

                }

            } else if (
                event.target.closest(
                    ".rx-rich-text-content"
                )
            ) {

                savedTargets = null;

            }

        },
        true
    );


    document.addEventListener(
        "resumex:formatting-changed",
        scheduleRefresh
    );


    // =====================================
    // 30. HANDLE TEXT CHANGES
    // =====================================

    form.addEventListener("input", event => {

        const field = event.target;

        if (
            field.closest(".rx-section-editor") ||
            field.closest(".rx-shared-format-toolbar")
        ) return;

        const key = formatting.getFieldKey(field);

        if (!key) return;

        savedTargets = null;

        if (
            alignmentData[key] &&
            alignmentData[key].text !== field.value
        ) {

            delete alignmentData[key];

            saveStorage();

        }

        scheduleRefresh();

    });


    // =====================================
    // 31. WATCH LIVE PREVIEW
    // =====================================

    previewObserver = new MutationObserver(() => {

        if (!refreshing) {

            scheduleRefresh();

        }

    });

    previewObserver.observe(paper, {

        childList: true,

        subtree: true,

        characterData: true

    });


    // =====================================
    // 32. WATCH DYNAMIC TOOLBAR
    // =====================================

    const toolbarObserver = new MutationObserver(() => {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        const toolbar = panel.querySelector(
            ".rx-shared-format-toolbar"
        );

        if (
            toolbar &&
            !toolbar.querySelector(
                ".rx-alignment-controls"
            )
        ) {

            scheduleRefresh();

        }

    });

    toolbarObserver.observe(form, {

        childList: true,

        subtree: true

    });


    // =====================================
    // 33. PUBLIC API
    // =====================================

    window.ResumeXTextAlignment = {

        refresh: refreshPreview,

        getAlignment,

        getCharacterAlignment,

        getParagraphSettings,

        getTargets,

        captureTargets,

        apply: applyAlignment,

        reset: () => applyAlignment({}, true),

        getProperties: () => [...properties]

    };


    // =====================================
    // 34. START
    // =====================================

    refreshPreview();

    initializeToolbar();


})();