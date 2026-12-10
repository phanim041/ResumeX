/* =====================================================
   RESUMEX - REAL-TIME TEXT SPACING
   PHASE 14.8.1
===================================================== */

(function () {

    "use strict";

    const formatting = window.ResumeXTextFormatting;
    const sectionEditor = window.ResumeXSectionEditor;

    const form = document.getElementById("resumeForm");
    const paper = document.getElementById("resumePreview");

    if (!formatting || !sectionEditor || !form || !paper) return;

    if (window.ResumeXTextSpacing) return;

    const user = getCurrentUser();

    const resumeId = new URLSearchParams(
        window.location.search
    ).get("id");

    if (!user || !resumeId) return;

    // =====================================
    // 1. CONFIGURATION
    // =====================================

    const storageKey =
        "resumex_text_spacing_" +
        user.id + "_" + resumeId;

    const properties = {

        letterSpacing: {
            label: "Letter Spacing",
            min: -3,
            max: 5,
            step: 0.1,
            unit: "px"
        },

        wordSpacing: {
            label: "Word Spacing",
            min: -5,
            max: 12,
            step: 0.5,
            unit: "px"
        },

        lineHeight: {
            label: "Line Height",
            min: 0.8,
            max: 3,
            step: 0.1,
            unit: ""
        },

        paragraphSpacing: {
            label: "Paragraph Spacing",
            min: -10,
            max: 30,
            step: 1,
            unit: "px"
        }

    };

    let spacingData = loadStorage();

    let savedTargets = null;

    let scheduled = false;

    const originalStyles = new WeakMap();

    const modifiedElements = new Set();

    // =====================================
    // 2. STORAGE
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

            return {};

        }

    }

    function saveStorage() {

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(spacingData)
            );

            return true;

        } catch (error) {

            console.error(
                "ResumeX spacing storage error:",
                error
            );

            return false;

        }

    }

    // =====================================
    // 3. VALIDATE VALUES
    // =====================================

    function normalizeValue(property, value) {

        const config = properties[property];

        if (!config) return null;

        if (
            value === "" ||
            value === null ||
            value === undefined
        ) return null;

        const number = Number(value);

        if (!Number.isFinite(number)) return null;

        if (
            number < config.min ||
            number > config.max
        ) return null;

        return Math.round(number * 10) / 10;

    }

    // =====================================
    // 4. GET SAVED SPACING
    // =====================================

    function getSpacing(field) {

        if (!field) {

            return {
                text: "",
                marks: []
            };

        }

        const key = formatting.getFieldKey(field);

        const data = spacingData[key];

        if (
            !data ||
            data.text !== field.value ||
            !Array.isArray(data.marks)
        ) {

            return {
                text: field.value,
                marks: []
            };

        }

        return data;

    }

    // =====================================
    // 5. CHARACTER SPACING
    // =====================================

    function getCharacterSpacing(field) {

        const data = getSpacing(field);

        const characters = Array.from(
            { length: data.text.length },
            () => ({})
        );

        data.marks.forEach(mark => {

            const value = normalizeValue(
                mark.property,
                mark.value
            );

            if (value === null) return;

            const start = Math.max(
                0,
                Math.floor(Number(mark.start) || 0)
            );

            const end = Math.min(
                data.text.length,
                Math.floor(Number(mark.end) || 0)
            );

            for (let i = start; i < end; i++) {

                characters[i][mark.property] = value;

            }

        });

        return characters;

    }

    // =====================================
    // 6. CREATE SPACING RANGES
    // =====================================

    function createRanges(characters) {

        const marks = [];

        Object.keys(properties).forEach(property => {

            let start = 0;

            let previous = null;

            for (
                let i = 0;
                i <= characters.length;
                i++
            ) {

                const value = i < characters.length
                    ? characters[i][property] ?? null
                    : null;

                if (value === previous) continue;

                if (previous !== null) {

                    marks.push({
                        start: start,
                        end: i,
                        property: property,
                        value: previous
                    });

                }

                start = i;

                previous = value;

            }

        });

        return marks;

    }

    // =====================================
    // 7. CAPTURE SELECTED TEXT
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

        const targets = savedTargets === null
            ? formatting.getFormattingTargets()
            : savedTargets;

        const activeFields =
            formatting.getActiveFormattingFields();

        return targets.filter(target =>

            target.original.isConnected &&

            target.editor.isConnected &&

            target.original.value.length > 0 &&

            activeFields.some(field =>

                field.original === target.original &&

                field.editor === target.editor

            ) &&

            (
                target.savedText === undefined ||

                target.savedText === target.original.value
            )

        );

    }

    // =====================================
    // 8. PARAGRAPH RANGE
    // =====================================

    function getParagraphRange(text, start, end) {

        const paragraphStart = start === 0
            ? 0
            : text.lastIndexOf("\n", start - 1) + 1;

        let paragraphEnd = text.indexOf(
            "\n",
            Math.max(start, end - 1)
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
    // 9. APPLY SPACING IMMEDIATELY
    // =====================================

    function applySpacing(values, reset = false) {

        const targets = getTargets();

        if (!targets.length) return false;

        if (targets.some(target =>

            target.selected &&

            target.editor.textContent !==
            target.original.value

        )) return false;

        const changes = {};

        if (reset) {

            Object.keys(properties).forEach(property => {

                changes[property] = null;

            });

        } else {

            Object.entries(values).forEach(
                ([property, value]) => {

                    if (!properties[property]) return;

                    if (value === null || value === "") {

                        changes[property] = null;

                        return;

                    }

                    const normalized = normalizeValue(
                        property,
                        value
                    );

                    if (normalized !== null) {

                        changes[property] = normalized;

                    }

                }
            );

        }

        if (!Object.keys(changes).length) return false;

        targets.forEach(target => {

            const field = target.original;

            const key = formatting.getFieldKey(field);

            if (!key) return;

            const characters = getCharacterSpacing(field);

            Object.entries(changes).forEach(
                ([property, value]) => {

                    let start = Math.max(0, target.start);

                    let end = Math.min(
                        field.value.length,
                        target.end
                    );

                    if (
                        property === "lineHeight" ||
                        property === "paragraphSpacing"
                    ) {

                        const range = getParagraphRange(
                            field.value,
                            start,
                            end
                        );

                        start = range.start;

                        end = range.end;

                    }

                    for (let i = start; i < end; i++) {

                        if (value === null) {

                            delete characters[i][property];

                        } else {

                            characters[i][property] = value;

                        }

                    }

                }
            );

            const marks = createRanges(characters);

            if (marks.length) {

                spacingData[key] = {

                    text: field.value,

                    marks: marks

                };

            } else {

                delete spacingData[key];

            }

        });

        const saved = saveStorage();

        refreshPreview();

        document.dispatchEvent(
            new CustomEvent("resumex:formatting-changed")
        );

        if (!saved) {

            console.warn(
                "Spacing applied but could not be saved."
            );

        }

        return true;

    }

    // =====================================
    // 10. RESTORE ORIGINAL BLOCK STYLES
    // =====================================

    function rememberStyles(element) {

        if (originalStyles.has(element)) return;

        originalStyles.set(element, {

            lineHeight: element.style.lineHeight,

            paragraphSpacing: element.style.getPropertyValue(
                "--rx-paragraph-spacing"
            ),

            appliedLineHeight: null,

            appliedParagraphSpacing: null

        });

        modifiedElements.add(element);

    }

    function restoreBlockStyles() {

        modifiedElements.forEach(element => {

            const styles = originalStyles.get(element);

            if (styles && element.isConnected) {

                if (
                    element.style.lineHeight ===
                    styles.appliedLineHeight
                ) {

                    element.style.lineHeight =
                        styles.lineHeight;

                }

                if (
                    styles.appliedParagraphSpacing !== null &&
                    element.style.getPropertyValue(
                        "--rx-paragraph-spacing"
                    ) === styles.appliedParagraphSpacing
                ) {

                    if (styles.paragraphSpacing) {

                        element.style.setProperty(
                            "--rx-paragraph-spacing",
                            styles.paragraphSpacing
                        );

                    } else {

                        element.style.removeProperty(
                            "--rx-paragraph-spacing"
                        );

                    }

                }

            }

            originalStyles.delete(element);

        });

        modifiedElements.clear();

    }

    // =====================================
    // 11. CHARACTER SPACING RENDERER
    // =====================================

    function renderCharacterSpacing(element, characters) {

        if (!element) return;

        const walker = document.createTreeWalker(
            element,
            NodeFilter.SHOW_TEXT
        );

        const nodes = [];

        let node;

        while ((node = walker.nextNode())) {

            nodes.push(node);

        }

        let position = 0;

        nodes.forEach(textNode => {

            const text = textNode.nodeValue;

            const styles = characters.slice(
                position,
                position + text.length
            );

            position += text.length;

            const existing = textNode.parentElement;

            const isSpacingSpan =
                existing &&
                existing.dataset.rxSpacing === "true" &&
                existing.childNodes.length === 1;

            const fragment =
                document.createDocumentFragment();

            let start = 0;

            while (start < text.length) {

                const style = styles[start] || {};

                const letter = style.letterSpacing;

                const word = style.wordSpacing;

                let end = start + 1;

                while (end < text.length) {

                    const next = styles[end] || {};

                    if (
                        next.letterSpacing !== letter ||
                        next.wordSpacing !== word
                    ) break;

                    end++;

                }

                const content = text.slice(start, end);

                if (
                    letter !== undefined ||
                    word !== undefined
                ) {

                    const span =
                        document.createElement("span");

                    span.dataset.rxSpacing = "true";

                    span.textContent = content;

                    if (letter !== undefined) {

                        span.style.letterSpacing =
                            letter + "px";

                    }

                    if (word !== undefined) {

                        span.style.wordSpacing =
                            word + "px";

                    }

                    fragment.appendChild(span);

                } else {

                    fragment.appendChild(
                        document.createTextNode(content)
                    );

                }

                start = end;

            }

            if (isSpacingSpan) {

                if (
                    fragment.childNodes.length === 1 &&
                    fragment.firstChild.outerHTML ===
                    existing.outerHTML
                ) return;

                existing.replaceWith(fragment);

            } else {

                const hasSpacing = styles.some(style =>

                    style.letterSpacing !== undefined ||

                    style.wordSpacing !== undefined

                );

                if (hasSpacing) {

                    textNode.replaceWith(fragment);

                }

            }

        });

    }

    // =====================================
    // 12. PARAGRAPH SPACING RENDERER
    // =====================================

    function renderParagraphSpacing(element, characters) {

        if (!element || !characters.length) return;

        const lineHeight = characters.find(style =>

            style.lineHeight !== undefined

        )?.lineHeight;

        const paragraphSpacing = characters.find(style =>

            style.paragraphSpacing !== undefined

        )?.paragraphSpacing;

        if (
            lineHeight === undefined &&
            paragraphSpacing === undefined
        ) return;

        const block = element.closest(

            "p, li, h1, h2, h3, h4, .preview-skill"

        ) || element;

        rememberStyles(block);

        const original = originalStyles.get(block);

        if (lineHeight !== undefined) {

            block.style.lineHeight = String(lineHeight);

            original.appliedLineHeight =
                block.style.lineHeight;

        }

        if (paragraphSpacing !== undefined) {

            block.style.setProperty(
                "--rx-paragraph-spacing",
                paragraphSpacing + "px"
            );

            original.appliedParagraphSpacing =
                block.style.getPropertyValue(
                    "--rx-paragraph-spacing"
                );

        }

    }

    // =====================================
    // 13. FORMAT PREVIEW ELEMENT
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

            if (!field || !field.value.trim()) return;

            const value = field.value.trim();

            let start = text.indexOf(value, position);

            if (start === -1) {

                start = text.toLowerCase().indexOf(

                    value.toLowerCase(),

                    position

                );

            }

            if (start === -1) return;

            const source = getCharacterSpacing(field);

            const offset = field.value.indexOf(value);

            for (let i = 0; i < value.length; i++) {

                characters[start + i] = {

                    ...(source[offset + i] || {})

                };

            }

            position = start + value.length;

        });

        renderCharacterSpacing(element, characters);

        renderParagraphSpacing(element, characters);

    }

    // =====================================
    // 14. MULTILINE DESCRIPTION
    // =====================================

    function formatDescription(elements, field) {

        if (!field) return;

        const source = getCharacterSpacing(field);

        let position = 0;

        elements.forEach(element => {

            const text = element.textContent;

            if (!text) return;

            let start = field.value.indexOf(
                text,
                position
            );

            if (start === -1) {

                start = field.value.toLowerCase().indexOf(

                    text.toLowerCase(),

                    position

                );

            }

            if (start === -1) return;

            const characters = source.slice(
                start,
                start + text.length
            );

            renderCharacterSpacing(element, characters);

            renderParagraphSpacing(element, characters);

            position = start + text.length;

        });

    }

    // =====================================
    // 15. PERSONAL INFORMATION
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
    // 16. STANDARD SECTIONS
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

            const subtitles = (selectors.subtitles || [])
                .map(getField)
                .filter(Boolean);

            const dates = (selectors.dates || [])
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

                formatElement(paragraphs[0], dates);

                paragraphs.shift();

            }

            const descriptions = Array.from(
                article.querySelectorAll("p, li")
            ).filter(element =>

                element.tagName === "LI" ||

                paragraphs.includes(element)

            );

            formatDescription(
                descriptions,
                description
            );

        });

    }

    // =====================================
    // 17. CUSTOM SECTIONS
    // =====================================

    function formatCustomSections() {

        form.querySelectorAll(
            ".custom-resume-section"
        ).forEach(section => {

            const preview = document.getElementById(
                section.dataset.sectionId
            );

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
                preview.querySelectorAll(".preview-entry")
            );

            let index = 0;

            entries.forEach(entry => {

                const fields = Array.from(
                    entry.querySelectorAll("[data-field]")
                );

                if (!fields.some(field =>

                    field.value.trim()

                )) return;

                const article = articles[index++];

                if (!article) return;

                function getField(name) {

                    return entry.querySelector(
                        `[data-field="${name}"]`
                    );

                }

                formatElement(
                    article.querySelector("h3"),
                    [getField("title")]
                );

                formatElement(
                    article.querySelector("strong"),
                    [getField("subtitle")]
                );

                formatElement(
                    article.querySelector("p"),
                    [getField("date")]
                );

                formatDescription(

                    Array.from(
                        article.querySelectorAll("li")
                    ),

                    getField("description")

                );

            });

        });

    }

    // =====================================
    // 18. SKILLS
    // =====================================

    function formatSkills() {

        const field = document.getElementById("skills");

        const preview =
            document.getElementById("previewSkills");

        if (!field || !preview) return;

        const items = Array.from(
            preview.querySelectorAll(".preview-skill, li")
        );

        formatDescription(

            items.length ? items : [preview],

            field

        );

    }

    // =====================================
    // 19. LANGUAGES
    // =====================================

    function formatLanguages() {

        const list =
            document.getElementById("languageList");

        const preview =
            document.getElementById("previewLanguages");

        if (!list || !preview) return;

        const items = Array.from(
            preview.querySelectorAll("li")
        );

        let index = 0;

        list.querySelectorAll(".dynamic-item")
            .forEach(entry => {

                const name =
                    entry.querySelector(".lang-name");

                const level =
                    entry.querySelector(".lang-level");

                if (!name || !name.value.trim()) return;

                formatElement(
                    items[index++],
                    [name, level]
                );

            });

    }

    // =====================================
    // 20. REFRESH LIVE PREVIEW
    // =====================================

    function refreshPreview() {

        previewObserver.disconnect();

        try {

            restoreBlockStyles();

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

            formatSkills();

            formatLanguages();

            formatCustomSections();

            renderEntrySpacing();

            if (
                window.ResumeXPagination &&
                typeof window.ResumeXPagination.refresh
                    === "function"
            ) {

                window.ResumeXPagination.refresh();

            }

        } finally {

            observePreview();

        }

    }

    // =====================================
    // 21. GET COMMON SPACING VALUE
    // =====================================

    function getCommonValue(property, targets) {

        const values = [];

        targets.forEach(target => {

            const characters =
                getCharacterSpacing(target.original);

            characters.slice(
                target.start,
                target.end
            ).forEach(character => {

                values.push(
                    character[property] ?? ""
                );

            });

        });

        if (!values.length) return "";

        return values.every(value => value === values[0])
            ? values[0]
            : "mixed";

    }

    // =====================================
    // 22. UPDATE TOOLBAR
    // =====================================

    function updateToolbar(force = false) {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        const controls = panel.querySelector(
            ".rx-spacing-controls"
        );

        if (!controls) return;

        if (
            !force &&
            controls.contains(document.activeElement)
        ) return;

        const targets = getTargets();

        controls.querySelectorAll(
            "input, button"
        ).forEach(control => {

            control.disabled = !targets.length;

        });

        controls.querySelectorAll(
            "[data-spacing-property]"
        ).forEach(input => {

            const value = getCommonValue(

                input.dataset.spacingProperty,

                targets

            );

            input.value = value === "mixed"
                ? ""
                : String(value);

            input.placeholder = value === "mixed"
                ? "Mixed"
                : "Default";

        });

        updateEntrySpacingControl(controls);

    }

    // =====================================
    // 23. CREATE REAL-TIME SPACING TOOLBAR
    // =====================================

    function initializeToolbar() {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        const toolbar = panel.querySelector(
            ".rx-shared-format-toolbar"
        );

        if (!toolbar) return;

        if (toolbar.querySelector(".rx-spacing-controls")) {

            updateToolbar();

            return;

        }

        const controls = document.createElement("div");

        controls.className = "rx-spacing-controls";

        const heading = document.createElement("div");

        heading.className = "rx-spacing-heading";

        heading.textContent = "Text Spacing";

        controls.appendChild(heading);

        const grid = document.createElement("div");

        grid.className = "rx-spacing-grid";

        const status = document.createElement("div");

        status.className = "rx-spacing-status";

        status.setAttribute("aria-live", "polite");

        // =====================================
        // CREATE SPACING INPUTS
        // =====================================

        Object.entries(properties).forEach(
            ([property, config]) => {

                const label =
                    document.createElement("label");

                label.textContent = config.label;

                const input =
                    document.createElement("input");

                input.type = "number";

                input.min = config.min;

                input.max = config.max;

                input.step = config.step;

                input.placeholder = "Default";

                input.dataset.spacingProperty = property;

                // REAL-TIME INPUT

                input.addEventListener("input", () => {

                    if (savedTargets === null) {

                        captureTargets();

                    }

                    if (input.validity.badInput) return;

                    if (input.value === "") {

                        const applied = applySpacing({

                            [property]: null

                        });

                        status.textContent = applied
                            ? ""
                            : "Select applicable text.";

                        return;

                    }

                    const value = normalizeValue(

                        property,

                        input.value

                    );

                    if (value === null) return;

                    const applied = applySpacing({

                        [property]: value

                    });

                    status.textContent = applied
                        ? ""
                        : "Select applicable text.";

                });

                // VALIDATE WHEN LEAVING INPUT

                input.addEventListener("change", () => {

                    if (input.value === "") return;

                    let value = Number(input.value);

                    if (!Number.isFinite(value)) return;

                    value = Math.max(
                        config.min,
                        Math.min(config.max, value)
                    );

                    value = Math.round(
                        value / config.step
                    ) * config.step;

                    value = Math.round(value * 10) / 10;

                    input.value = String(value);

                    applySpacing({

                        [property]: value

                    });

                });

                // PREVENT FORM SUBMISSION

                input.addEventListener(
                    "keydown",
                    event => {

                        if (event.key === "Enter") {

                            event.preventDefault();

                            input.blur();

                        }

                    }
                );

                label.appendChild(input);

                grid.appendChild(label);

            }
        );

        createEntrySpacingControl(grid);

        controls.appendChild(grid);

        // =====================================
        // RESET SPACING BUTTON
        // =====================================

        const actions = document.createElement("div");

        actions.className = "rx-spacing-actions";

        const resetButton =
            document.createElement("button");

        resetButton.type = "button";

        resetButton.className = "rx-spacing-reset";

        resetButton.textContent = "Reset Spacing";

        resetButton.addEventListener("click", () => {

            if (savedTargets === null) {

                captureTargets();

            }

            const applied = applySpacing({}, true);

            if (applied) {

                updateToolbar(true);

            }

            status.textContent = applied

                ? ""

                : "No applicable text.";

        });

        actions.appendChild(resetButton);

        controls.appendChild(actions);

        controls.appendChild(status);

        // =====================================
        // PRESERVE TEXT SELECTION
        // =====================================

        controls.addEventListener(
            "pointerdown",
            () => {

                if (
                    !controls.contains(
                        document.activeElement
                    )
                ) {

                    captureTargets();

                }

            },
            true
        );

        controls.addEventListener("focusin", () => {

            if (savedTargets === null) {

                captureTargets();

            }

        });

        controls.addEventListener(
            "focusout",
            event => {

                if (
                    event.relatedTarget &&
                    controls.contains(event.relatedTarget)
                ) return;

                requestAnimationFrame(() => {

                    if (
                        controls.contains(
                            document.activeElement
                        )
                    ) return;

                    savedTargets = null;

                    updateToolbar();

                });

            }
        );

        toolbar.appendChild(controls);

        updateToolbar();

    }

    // =====================================
    // 24. SECTION EDITOR EVENTS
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

            if (!(event.target instanceof Element)) return;

            const spacingControls = event.target.closest(
                ".rx-spacing-controls"
            );

            if (spacingControls) {

                if (
                    !spacingControls.contains(
                        document.activeElement
                    )
                ) {

                    captureTargets();

                }

                return;

            }

            if (event.target.closest(
                ".rx-rich-text-content"
            )) {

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
    // 25. HANDLE CONTENT CHANGES
    // =====================================

    form.addEventListener("input", event => {

        const field = event.target;

        if (
            field instanceof Element &&
            field.closest(".rx-spacing-controls")
        ) return;

        const key = formatting.getFieldKey(field);

        if (!key) return;

        savedTargets = null;

        const data = spacingData[key];

        if (data && data.text !== field.value) {

            delete spacingData[key];

            saveStorage();

        }

        scheduleRefresh();

    });

    // =====================================
    // 26. REFRESH SCHEDULER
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
    // 27. PREVIEW OBSERVER
    // =====================================

    const previewObserver = new MutationObserver(
        mutations => {

            const externalChange = mutations.some(
                mutation => {

                    if (
                        mutation.type === "characterData"
                    ) return true;

                    const nodes = [

                        ...mutation.addedNodes,

                        ...mutation.removedNodes

                    ];

                    return nodes.some(node =>

                        node.nodeType === Node.TEXT_NODE ||

                        (
                            node.nodeType ===
                                Node.ELEMENT_NODE &&

                            !node.matches(
                                "[data-rx-spacing]"
                            )
                        )

                    );

                }
            );

            if (externalChange) {

                scheduleRefresh();

            }

        }
    );

    function observePreview() {

        previewObserver.observe(paper, {

            childList: true,

            subtree: true,

            characterData: true

        });

    }

    // =====================================
    // 28. TOOLBAR OBSERVER
    // =====================================

    const toolbarObserver = new MutationObserver(() => {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        if (!panel.querySelector(".rx-spacing-controls")) {

            initializeToolbar();

        }

    });

    toolbarObserver.observe(form, {

        childList: true,

        subtree: true

    });

    // =====================================
    // 29. PUBLIC API
    // =====================================



    // =====================================
    // ADVANCED ENTRY SPACING
    // PHASE 15.1.7.5
    // =====================================

    const entrySpacingStorageKey =
        "resumex_entry_spacing_" +
        user.id + "_" + resumeId;

    const entrySpacingMin = -10;

    const entrySpacingMax = 40;

    const entrySectionMap = {

        educationList: "previewEducation",

        experienceList: "previewExperience",

        projectList: "previewProjects",

        certificationList: "previewCertifications"

    };

    let entrySpacingData = loadEntrySpacing();


    // =====================================
    // LOAD ENTRY SPACING
    // =====================================

    function loadEntrySpacing() {

        try {

            const data = JSON.parse(
                localStorage.getItem(
                    entrySpacingStorageKey
                ) || "{}"
            );

            return data &&
                typeof data === "object" &&
                !Array.isArray(data)
                ? data
                : {};

        } catch (error) {

            return {};

        }

    }


    // =====================================
    // SAVE ENTRY SPACING
    // =====================================

    function saveEntrySpacing() {

        try {

            localStorage.setItem(
                entrySpacingStorageKey,
                JSON.stringify(entrySpacingData)
            );

            return true;

        } catch (error) {

            console.warn(
                "ResumeX entry spacing storage error:",
                error
            );

            return false;

        }

    }


    // =====================================
    // NORMALIZE ENTRY SPACING
    // =====================================

    function normalizeEntrySpacing(value) {

        if (
            value === "" ||
            value === null ||
            value === undefined
        ) return null;

        const number = Number(value);

        if (!Number.isFinite(number)) return null;

        if (
            number < entrySpacingMin ||
            number > entrySpacingMax
        ) return null;

        return Math.round(number);

    }


    // =====================================
    // GET ACTIVE ENTRY SECTION
    // =====================================

    function getActiveEntrySection() {

        const section =
            sectionEditor.getActiveSection();

        if (!section) return null;

        if (
            section.classList.contains(
                "custom-resume-section"
            )
        ) {

            return section.dataset.sectionId || null;

        }

        for (
            const [listId, previewId]
            of Object.entries(entrySectionMap)
        ) {

            if (section.querySelector("#" + listId)) {

                return previewId;

            }

        }

        return null;

    }


    // =====================================
    // GET SAVED ENTRY SPACING
    // =====================================

    function getEntrySpacing(sectionId) {

        if (!sectionId) return null;

        return normalizeEntrySpacing(
            entrySpacingData[sectionId]
        );

    }


    // =====================================
    // RENDER ENTRY SPACING
    // =====================================

    function renderEntrySpacing() {

        // Remove previous custom values.
        // This restores the original template margins.

        paper.querySelectorAll(
            "[data-rx-entry-spacing]"
        ).forEach(entry => {

            entry.removeAttribute(
                "data-rx-entry-spacing"
            );

            entry.style.removeProperty(
                "--rx-entry-spacing"
            );

        });


        // Apply independent spacing to each section.

        Object.entries(entrySpacingData)
            .forEach(([sectionId, savedValue]) => {

                const value =
                    normalizeEntrySpacing(savedValue);

                if (value === null) return;

                const preview =
                    document.getElementById(sectionId);

                if (!preview || !paper.contains(preview)) {

                    return;

                }

                const entries = Array.from(
                    preview.querySelectorAll(
                        ".preview-entry"
                    )
                );

                entries.forEach((entry, index) => {

                    // Apply only between entries.
                    // Leave the final entry unchanged.

                    if (index === entries.length - 1) {

                        return;

                    }

                    entry.dataset.rxEntrySpacing = "true";

                    entry.style.setProperty(
                        "--rx-entry-spacing",
                        value + "px"
                    );

                });

            });

    }


    // =====================================
    // APPLY ENTRY SPACING
    // =====================================

    function applyEntrySpacing(sectionId, value) {

        if (!sectionId) return false;

        if (
            value === null ||
            value === ""
        ) {

            delete entrySpacingData[sectionId];

        } else {

            const normalized =
                normalizeEntrySpacing(value);

            if (normalized === null) return false;

            entrySpacingData[sectionId] =
                normalized;

        }

        const saved = saveEntrySpacing();

        refreshPreview();

        document.dispatchEvent(
            new CustomEvent(
                "resumex:formatting-changed"
            )
        );

        return saved;

    }


    // =====================================
    // UPDATE ENTRY SPACING CONTROL
    // =====================================

    function updateEntrySpacingControl(controls) {

        const container = controls.querySelector(
            ".rx-entry-spacing-control"
        );

        if (!container) return;

        const input = container.querySelector(
            ".rx-entry-spacing-input"
        );

        const resetButton = container.querySelector(
            ".rx-entry-spacing-reset"
        );

        const sectionId = getActiveEntrySection();

        container.hidden = !sectionId;

        input.disabled = !sectionId;

        resetButton.disabled = !sectionId;

        if (!sectionId) return;

        if (document.activeElement === input) {

            return;

        }

        const value = getEntrySpacing(sectionId);

        input.value = value === null
            ? ""
            : String(value);

        input.placeholder = "Default";

    }


    // =====================================
    // CREATE ENTRY SPACING CONTROL
    // =====================================

    function createEntrySpacingControl(grid) {

        const container =
            document.createElement("div");

        container.className =
            "rx-entry-spacing-control";

        const label =
            document.createElement("label");

        label.textContent = "Entry Spacing (px)";

        const input =
            document.createElement("input");

        input.type = "number";

        input.className =
            "rx-entry-spacing-input";

        input.min = entrySpacingMin;

        input.max = entrySpacingMax;

        input.step = 1;

        input.placeholder = "Default";

        input.title =
            "Adjust the gap between entries in this section";

        label.appendChild(input);

        container.appendChild(label);


        const resetButton =
            document.createElement("button");

        resetButton.type = "button";

        resetButton.className =
            "rx-entry-spacing-reset";

        resetButton.textContent =
            "Reset Entry Spacing";

        container.appendChild(resetButton);


        // Real-time updates.

        input.addEventListener("input", event => {

            event.stopPropagation();

            if (input.validity.badInput) return;

            const sectionId =
                getActiveEntrySection();

            if (!sectionId) return;

            if (input.value === "") {

                applyEntrySpacing(
                    sectionId,
                    null
                );

                return;

            }

            const value = normalizeEntrySpacing(
                input.value
            );

            if (value === null) return;

            applyEntrySpacing(
                sectionId,
                value
            );

        });


        // Validate the final value.

        input.addEventListener("change", event => {

            event.stopPropagation();

            if (input.value === "") return;

            let value = Number(input.value);

            if (!Number.isFinite(value)) return;

            value = Math.max(
                entrySpacingMin,
                Math.min(entrySpacingMax, value)
            );

            value = Math.round(value);

            input.value = String(value);

            applyEntrySpacing(
                getActiveEntrySection(),
                value
            );

        });


        // Prevent accidental form submission.

        input.addEventListener("keydown", event => {

            if (event.key === "Enter") {

                event.preventDefault();

                input.blur();

            }

        });


        // Reset only entry spacing.

        resetButton.addEventListener("click", () => {

            applyEntrySpacing(
                getActiveEntrySection(),
                null
            );

            input.value = "";

            input.placeholder = "Default";

        });

        grid.appendChild(container);

    }


    window.ResumeXTextSpacing = {

        refresh: refreshPreview,

        getSpacing: getSpacing,

        getCharacterSpacing: getCharacterSpacing,

        getTargets: getTargets,

        captureTargets: captureTargets,

        apply: applySpacing,

        reset: function () {

            return applySpacing({}, true);

        },

        getEntrySpacing: getEntrySpacing,

        applyEntrySpacing: applyEntrySpacing,

        getProperties: function () {

            return properties;

        }

    };

    // =====================================
    // 30. INITIALIZATION
    // =====================================

    observePreview();

    scheduleRefresh();


})();