
/* =====================================================
   RESUMEX - ADVANCED TEXT AND BULLET FORMATTING
   PHASE 14.7
===================================================== */

(function () {

    "use strict";

    const richEditor = window.ResumeXRichTextEditor;
    const sectionEditor = window.ResumeXSectionEditor;
    const paper = document.getElementById("resumePreview");
    const form = document.getElementById("resumeForm");

    if (!richEditor || !sectionEditor || !paper || !form) return;
    if (window.ResumeXTextFormatting) return;

    // =====================================
    // 1. CONFIGURATION
    // =====================================

    const booleanStyles = [
        "bold",
        "italic",
        "underline",
        "strikethrough"
    ];

    const valueStyles = [
        "fontFamily",
        "fontSize",
        "fontWeight",
        "color"
    ];

    const supportedStyles = [
        ...booleanStyles,
        ...valueStyles
    ];

    const fontFamilies = [
        "Arial",
        "Times New Roman",
        "Calibri",
        "Georgia",
        "Verdana",
        "Tahoma",
        "Courier New",
        "Trebuchet MS",
        "Segoe UI",
        "Inter"
    ];

    const fieldMap = {
        fullName: "previewName",
        jobTitle: "previewJobTitle",
        email: "previewContact",
        phone: "previewContact",
        location: "previewContact",
        linkedin: "previewLinks",
        portfolio: "previewLinks",
        summary: "previewSummary",
        skills: "previewSkills"
    };

    const bulletShapes = {
        disc: "•",
        circle: "●",
        hollow: "○",
        square: "▪",
        largeSquare: "■",
        dash: "–",
        check: "✓",
        arrow: "➜",
        numbered: "1.",
        alphabetical: "a.",
        none: ""
    };

    const defaultBulletSettings = {
        shape: "disc",
        size: 12,
        color: "#182238",
        indent: 18,
        spacing: 4
    };

    // =====================================
    // 2. STORAGE
    // =====================================

    const user = getCurrentUser();

    const resumeId = new URLSearchParams(
        window.location.search
    ).get("id");

    if (!user || !resumeId) return;

    const storageKey =
        "resumex_text_formatting_" +
        user.id + "_" + resumeId;

    const bulletStorageKey =
        "resumex_bullet_formatting_" +
        user.id + "_" + resumeId;

    function readStorage(key) {

        try {

            const data = JSON.parse(
                localStorage.getItem(key) || "{}"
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

    let formatting = readStorage(storageKey);
    let bulletFormatting = readStorage(bulletStorageKey);

    function saveStorage(key, data) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error(
                "ResumeX formatting storage error:",
                error
            );

            return false;

        }

    }

    function saveFormatting() {

        return saveStorage(
            storageKey,
            formatting
        );

    }

    function saveBulletFormatting() {

        return saveStorage(
            bulletStorageKey,
            bulletFormatting
        );

    }

    // =====================================
    // 3. FIELD IDENTIFICATION
    // =====================================

    function getFieldKey(field) {

        if (!field || !form.contains(field)) return null;

        if (field.closest(".rx-section-editor")) return null;

        if (field.id && fieldMap[field.id]) {

            return field.id;

        }

        const customSection = field.closest(
            ".custom-resume-section"
        );

        const entry = field.closest(".dynamic-item");

        if (customSection && field.dataset.field) {

            const sectionId = customSection.dataset.sectionId;

            if (!entry) {

                return sectionId +
                    ":" + field.dataset.field;

            }

            const entries = Array.from(
                customSection.querySelectorAll(
                    ".custom-section-entry"
                )
            );

            return [
                sectionId,
                entries.indexOf(entry),
                field.dataset.field
            ].join(":");

        }

        if (entry) {

            const parent = entry.parentElement;

            if (!parent || !parent.id) return null;

            const entries = Array.from(
                parent.children
            ).filter(element =>
                element.classList.contains("dynamic-item")
            );

            const fields = Array.from(
                entry.querySelectorAll(
                    "input, textarea, select"
                )
            ).filter(element =>
                !element.closest(".rx-section-editor")
            );

            return [
                parent.id,
                entries.indexOf(entry),
                fields.indexOf(field)
            ].join(":");

        }

        return null;

    }

    // =====================================
    // 4. VALIDATE TEXT FORMATTING
    // =====================================

    function normalizeStyle(style, value) {

        if (booleanStyles.includes(style)) {

            return typeof value === "boolean"
                ? value
                : null;

        }

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {

            return null;

        }

        if (style === "fontFamily") {

            return fontFamilies.includes(value)
                ? value
                : null;

        }

        if (style === "fontSize") {

            const size = Number(value);

            return Number.isFinite(size) &&
                size >= 8 && size <= 72
                ? size
                : null;

        }

        if (style === "fontWeight") {

            const weight = Number(value);

            return [
                100, 200, 300, 400, 500,
                600, 700, 800, 900
            ].includes(weight)
                ? weight
                : null;

        }

        if (style === "color") {

            return /^#[0-9a-fA-F]{6}$/.test(value)
                ? value.toLowerCase()
                : null;

        }

        return null;

    }

    // =====================================
    // 5. GET SAVED TEXT FORMATTING
    // =====================================

    function getFormatting(field) {

        if (!field) {

            return {
                text: "",
                marks: []
            };

        }

        const key = getFieldKey(field);
        const data = formatting[key];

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
    // 6. CHARACTER STYLE ENGINE
    // =====================================

    function getCharacterStyles(data) {

        const characters = Array.from(
            { length: data.text.length },
            () => ({})
        );

        data.marks.forEach(mark => {

            if (!supportedStyles.includes(mark.style)) return;

            const value = normalizeStyle(
                mark.style,
                booleanStyles.includes(mark.style)
                    ? mark.value !== false
                    : mark.value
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

            for (let index = start; index < end; index++) {

                characters[index][mark.style] = value;

            }

        });

        return characters;

    }

    // =====================================
    // 7. CREATE FORMATTING RANGES
    // =====================================

    function createFormattingRanges(characters) {

        const marks = [];

        supportedStyles.forEach(style => {

            let start = 0;
            let currentValue = null;

            for (
                let index = 0;
                index <= characters.length;
                index++
            ) {

                const value = index < characters.length
                    ? normalizeStyle(
                        style,
                        characters[index][style]
                    )
                    : null;

                if (value === currentValue) continue;

                if (currentValue !== null) {

                    const mark = {
                        start: start,
                        end: index,
                        style: style
                    };

                    mark.value = currentValue;

                    marks.push(mark);

                }

                start = index;
                currentValue = value;

            }

        });

        return marks;

    }

    // =====================================
    // 8. APPLY TEXT CSS
    // =====================================

    function applyStyles(element, styles) {

        if (styles.fontFamily) {

            element.style.fontFamily = styles.fontFamily;

        }

        if (styles.fontSize) {

            element.style.fontSize = styles.fontSize + "px";

        }

        if (styles.fontWeight) {

            element.style.setProperty(
                "font-weight",
                String(styles.fontWeight),
                "important"
            );

        }

        if (typeof styles.bold === "boolean") {

            element.style.setProperty(
                "font-weight",
                styles.bold ? "700" : "400",
                "important"
            );

        }

        if (typeof styles.italic === "boolean") {

            element.style.setProperty(
                "font-style",
                styles.italic ? "italic" : "normal",
                "important"
            );

        }

        if (styles.color) {

            element.style.color = styles.color;

        }

        const decorations = [];

        if (styles.underline) {

            decorations.push("underline");

        }

        if (styles.strikethrough) {

            decorations.push("line-through");

        }

        if (decorations.length) {

            element.style.textDecoration =
                decorations.join(" ");

        }

    }

    // =====================================
    // 9. RENDER FORMATTED CONTENT
    // =====================================

    function renderFormattedContent(element, data) {

        if (!element) return;

        const characters = getCharacterStyles(data);

        const fragment =
            document.createDocumentFragment();

        let start = 0;

        while (start < data.text.length) {

            const styles = characters[start];

            const signature = JSON.stringify(styles);

            let end = start + 1;

            while (
                end < data.text.length &&
                JSON.stringify(characters[end]) === signature
            ) {

                end++;

            }

            const text = data.text.slice(start, end);

            if (Object.keys(styles).length) {

                const span = document.createElement("span");

                span.dataset.rxFormatted = "true";

                span.textContent = text;

                applyStyles(span, styles);

                fragment.appendChild(span);

            } else {

                fragment.appendChild(
                    document.createTextNode(text)
                );

            }

            start = end;

        }

        element.replaceChildren(fragment);

    }

    // =====================================
    // 10. SAFE PREVIEW UPDATE
    // =====================================

    function updatePreviewElement(element, data) {

        if (!element) return;

        if (
            !data.marks.length &&
            !element.querySelector("[data-rx-formatted]")
        ) return;

        const walker = document.createTreeWalker(
            element,
            NodeFilter.SHOW_TEXT
        );

        const nodes = [];

        let node;

        while ((node = walker.nextNode())) {

            nodes.push(node);

        }

        const characters = getCharacterStyles(data);

        let position = 0;

        const changes = [];

        nodes.forEach(textNode => {

            const text = textNode.nodeValue;
            const length = text.length;

            const marks = createFormattingRanges(
                characters.slice(
                    position,
                    position + length
                )
            );

            const existingSpan =
                textNode.parentElement.closest(
                    "[data-rx-formatted]"
                );

            const temporary = document.createElement("div");

            renderFormattedContent(temporary, {
                text: text,
                marks: marks
            });

            if (
                existingSpan &&
                existingSpan.childNodes.length === 1 &&
                existingSpan.firstChild === textNode
            ) {

                if (
                    temporary.childNodes.length === 1 &&
                    temporary.firstChild.outerHTML ===
                    existingSpan.outerHTML
                ) {

                    position += length;

                    return;

                }

                changes.push({
                    target: existingSpan,
                    nodes: Array.from(temporary.childNodes)
                });

            } else if (marks.length) {

                changes.push({
                    target: textNode,
                    nodes: Array.from(temporary.childNodes)
                });

            }

            position += length;

        });

        changes.forEach(change => {

            if (change.target.isConnected) {

                change.target.replaceWith(...change.nodes);

            }

        });

    }

    // =====================================
    // 11. FORMAT PREVIEW FIELDS
    // =====================================

    function formatPreviewElement(element, sources) {

        if (!element || !sources.length) return;

        const text = element.textContent;

        if (!text) return;

        const characters = Array.from(
            { length: text.length },
            () => ({})
        );

        let position = 0;

        sources.forEach(field => {

            if (!field || !field.value) return;

            const value = field.value.trim();

            if (!value) return;

            let start = text.indexOf(value, position);

            if (start === -1) {

                start = text.toLowerCase().indexOf(
                    value.toLowerCase(),
                    position
                );

            }

            if (start === -1) return;

            const styles = getCharacterStyles(
                getFormatting(field)
            );

            const offset = field.value.indexOf(value);

            for (
                let index = 0;
                index < value.length;
                index++
            ) {

                characters[start + index] = {
                    ...(styles[offset + index] || {})
                };

            }

            position = start + value.length;

        });

        updatePreviewElement(element, {
            text: text,
            marks: createFormattingRanges(characters)
        });

    }

    // =====================================
    // 12. BULLET FIELD IDENTIFICATION
    // =====================================

    function isBulletField(field) {

        return Boolean(
            field &&
            typeof field.value === "string" &&
            field.matches(
                ".edu-description, " +
                ".exp-description, " +
                ".project-description, " +
                ".cert-name, " +
                '[data-field="description"]'
            )
        );

    }

    function getBulletLines(field) {

        if (!isBulletField(field)) return [];

        const lines = [];

        let position = 0;

        field.value.split("\n").forEach((line, index) => {

            const text = line.replace(
                /^[\s•●○▪■–*·-]+/,
                ""
            ).trim();

            if (text) {

                lines.push({
                    index: index,
                    order: lines.length,
                    start: position,
                    end: position + line.length,
                    text: text
                });

            }

            position += line.length + 1;

        });

        return lines;

    }

    // =====================================
    // 13. VALIDATE BULLET SETTINGS
    // =====================================

    function clampNumber(value, min, max, fallback) {

        const number = Number(value);

        if (!Number.isFinite(number)) return fallback;

        return Math.max(
            min,
            Math.min(max, number)
        );

    }

    function normalizeBulletSettings(data) {

        data = data || {};

        return {

            shape: Object.prototype.hasOwnProperty.call(
                bulletShapes,
                data.shape
            )
                ? data.shape
                : defaultBulletSettings.shape,

            size: clampNumber(
                data.size,
                6,
                32,
                defaultBulletSettings.size
            ),

            color: /^#[0-9a-fA-F]{6}$/.test(data.color)
                ? data.color
                : defaultBulletSettings.color,

            indent: clampNumber(
                data.indent,
                -20,
                60,
                defaultBulletSettings.indent
            ),

            spacing: clampNumber(
                data.spacing,
                -10,
                30,
                defaultBulletSettings.spacing
            )

        };

    }

    // =====================================
    // 14. GET SAVED BULLET SETTINGS
    // =====================================

    function getLineSettings(field, index) {

        const key = getFieldKey(field);

        if (!key) return null;

        const data = bulletFormatting[key];

        if (
            !data ||
            data.text !== field.value ||
            !data.lines ||
            !data.lines[index]
        ) {

            return null;

        }

        return normalizeBulletSettings(
            data.lines[index]
        );

    }

    function getBulletMarker(shape, index) {

        if (shape === "numbered") {

            return (index + 1) + ".";

        }

        if (shape === "alphabetical") {

            let number = index + 1;
            let result = "";

            while (number > 0) {

                number--;

                result = String.fromCharCode(
                    97 + number % 26
                ) + result;

                number = Math.floor(number / 26);

            }

            return result + ".";

        }

        return bulletShapes[shape] || "";

    }

    // =====================================
    // 15. BULLET PREVIEW RENDERING
    // =====================================

    const originalBulletStyles = new WeakMap();

    function restoreBullet(element) {

        const original = originalBulletStyles.get(element);

        if (!original) return;

        Object.entries(original).forEach(
            ([property, value]) => {

                element.style[property] = value;

            }
        );

        element.removeAttribute("data-rx-custom-bullet");

        element.removeAttribute("data-rx-bullet-marker");

        element.style.removeProperty("--rx-bullet-size");

        element.style.removeProperty("--rx-bullet-color");

        element.style.removeProperty("--rx-bullet-spacing");

        originalBulletStyles.delete(element);

    }

    function renderBullet(element, settings, index) {

        if (!element || element.tagName !== "LI") return;

        if (!settings) {

            restoreBullet(element);

            return;

        }

        const data = normalizeBulletSettings(settings);

        if (!originalBulletStyles.has(element)) {

            originalBulletStyles.set(element, {
                listStyleType: element.style.listStyleType,
                paddingLeft: element.style.paddingLeft,
                marginLeft: element.style.marginLeft,
                position: element.style.position
            });

        }

        const marker = getBulletMarker(
            data.shape,
            index
        );

        element.dataset.rxCustomBullet = "true";

        element.dataset.rxBulletMarker = marker;

        element.style.listStyleType = "none";

        element.style.position = "relative";

        const markerWidth =
            data.size * Math.max(1, marker.length) * 0.65;

        element.style.paddingLeft =
            data.shape === "none"
                ? "0px"
                : Math.max(
                    data.indent,
                    markerWidth + 6
                ) + "px";

        // Restore the original margin before calculating
        // the new indentation to prevent cumulative shifts.

        const originalBulletStyle =
            originalBulletStyles.get(element);

        element.style.marginLeft =
            originalBulletStyle.marginLeft;

        const negativeBulletIndent =
            Math.min(0, data.indent);

        if (negativeBulletIndent < 0) {

            const computedMargin =
                parseFloat(
                    getComputedStyle(element).marginLeft
                ) || 0;

            element.style.marginLeft =
                (computedMargin + negativeBulletIndent) + "px";

        }

        element.style.setProperty(
            "--rx-bullet-spacing",
            data.spacing + "px"
        );

        element.style.setProperty(
            "--rx-bullet-size",
            data.size + "px"
        );

        element.style.setProperty(
            "--rx-bullet-color",
            data.color
        );

    }

    // =====================================
    // 16. FORMAT DESCRIPTION AND BULLETS
    // =====================================

    function formatDescription(elements, field) {

        if (!field) return;

        const styles = getCharacterStyles(
            getFormatting(field)
        );

        const bulletLines = getBulletLines(field);

        let position = 0;
        let bulletPosition = 0;

        elements.forEach(element => {

            const text = element.textContent;

            if (!text) {

                restoreBullet(element);

                return;

            }

            const start = field.value.indexOf(
                text,
                position
            );

            if (start !== -1) {

                const characters = styles.slice(
                    start,
                    start + text.length
                );

                updatePreviewElement(element, {
                    text: text,
                    marks: createFormattingRanges(characters)
                });

                position = start + text.length;

            }

            if (
                element.tagName !== "LI" ||
                !isBulletField(field)
            ) return;

            let matchedIndex = -1;

            for (
                let index = bulletPosition;
                index < bulletLines.length;
                index++
            ) {

                if (
                    bulletLines[index].text ===
                    text.trim()
                ) {

                    matchedIndex = index;

                    break;

                }

            }

            if (matchedIndex === -1) {

                restoreBullet(element);

                return;

            }

            const line = bulletLines[matchedIndex];

            renderBullet(
                element,
                getLineSettings(field, line.index),
                line.order
            );

            bulletPosition = matchedIndex + 1;

        });

    }

    // =====================================
    // 17. STANDARD DYNAMIC SECTIONS
    // =====================================

    function formatCertificateBullets() {

        const list = document.getElementById(
            "certificationList"
        );

        const preview = document.getElementById(
            "previewCertifications"
        );

        if (!list || !preview) return;

        const entries = Array.from(
            list.querySelectorAll(".dynamic-item")
        );

        const previewEntries = Array.from(
            preview.querySelectorAll(
                ".rx-certificate-bullet"
            )
        );

        let previewIndex = 0;

        entries.forEach(function (entry) {

            const name = entry.querySelector(
                ".cert-name"
            );

            const fields = Array.from(
                entry.querySelectorAll(
                    "input, textarea, select"
                )
            );

            const hasContent = fields.some(
                function (field) {

                    return field.value.trim() !== "";

                }
            );

            if (!hasContent) return;

            const currentIndex = previewIndex++;

            const previewEntry =
                previewEntries[currentIndex];

            if (!previewEntry) return;

            const settings = name
                ? getLineSettings(name, 0)
                : null;

            renderBullet(

                previewEntry,

                settings,

                currentIndex

            );

        });

    }

    function formatStandardEntries(
        listId,
        previewId,
        selectors
    ) {

        const list = document.getElementById(listId);
        const preview = document.getElementById(previewId);

        if (!list || !preview) return;

        const entries = Array.from(
            list.querySelectorAll(".dynamic-item")
        );

        const previewEntries = Array.from(
            preview.querySelectorAll(".preview-entry")
        );

        let previewIndex = 0;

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

            const hasContent = [
                title,
                ...subtitles,
                ...dates,
                description
            ].some(field =>
                field && field.value.trim()
            );

            if (!hasContent) return;

            const article = previewEntries[previewIndex++];

            if (!article) return;

            const heading = article.querySelector("h3");

            const subtitle = article.querySelector("strong");

            if (title && title.value.trim()) {

                formatPreviewElement(heading, [title]);

                formatPreviewElement(subtitle, subtitles);

            } else {

                formatPreviewElement(heading, subtitles);

            }

            const paragraphs = Array.from(
                article.children
            ).filter(element => element.tagName === "P");

            const hasDate = dates.some(
                field => field.value.trim()
            );

            if (hasDate && paragraphs.length) {

                formatPreviewElement(
                    paragraphs[0],
                    dates
                );

                paragraphs.shift();

            }

            const descriptionElements = Array.from(
                article.querySelectorAll("p, li")
            ).filter(element =>
                element.tagName === "LI" ||
                paragraphs.includes(element)
            );

            formatDescription(
                descriptionElements,
                description
            );

        });

    }

    // =====================================
    // 18. CUSTOM SECTIONS
    // =====================================

    function formatCustomSections() {

        const sections = form.querySelectorAll(
            ".custom-resume-section"
        );

        sections.forEach(section => {

            const preview = document.getElementById(
                section.dataset.sectionId
            );

            if (!preview) return;

            const title = section.querySelector(
                '[data-field="sectionTitle"]'
            );

            formatPreviewElement(
                preview.querySelector("h2"),
                [title]
            );

            const entries = Array.from(
                section.querySelectorAll(
                    ".custom-section-entry"
                )
            );

            const articles = Array.from(
                preview.querySelectorAll(".preview-entry")
            );

            let previewIndex = 0;

            entries.forEach(entry => {

                const fields = Array.from(
                    entry.querySelectorAll("[data-field]")
                );

                if (!fields.some(field => field.value.trim())) {

                    return;

                }

                const article = articles[previewIndex++];

                if (!article) return;

                formatPreviewElement(
                    article.querySelector("h3"),
                    [
                        entry.querySelector(
                            '[data-field="title"]'
                        )
                    ]
                );

                formatPreviewElement(
                    article.querySelector("strong"),
                    [
                        entry.querySelector(
                            '[data-field="subtitle"]'
                        )
                    ]
                );

                formatPreviewElement(
                    article.querySelector("p"),
                    [
                        entry.querySelector(
                            '[data-field="date"]'
                        )
                    ]
                );

                formatDescription(
                    Array.from(
                        article.querySelectorAll("li")
                    ),
                    entry.querySelector(
                        '[data-field="description"]'
                    )
                );

            });

        });

    }

    // =====================================
    // 19. TECHNICAL SKILLS
    // =====================================

    function formatSkills() {

        const field = document.getElementById("skills");
        const preview = document.getElementById("previewSkills");

        if (!field || !preview) return;

        const items = Array.from(
            preview.querySelectorAll(".preview-skill, li")
        );

        if (items.length) {

            formatDescription(items, field);

        } else {

            formatDescription([preview], field);

        }

    }

    // =====================================
    // 20. LANGUAGES
    // =====================================

    function formatLanguages() {

        const list = document.getElementById("languageList");
        const preview = document.getElementById("previewLanguages");

        if (!list || !preview) return;

        const entries = Array.from(
            list.querySelectorAll(".dynamic-item")
        );

        const items = Array.from(
            preview.querySelectorAll("li")
        );

        let index = 0;

        entries.forEach(entry => {

            const name = entry.querySelector(".lang-name");
            const level = entry.querySelector(".lang-level");

            if (!name || !name.value.trim()) return;

            formatPreviewElement(
                items[index++],
                [name, level]
            );

        });

    }

    // =====================================
    // 21. REFRESH LIVE PREVIEW
    // =====================================

    function refreshPreview() {

        const personalFields = {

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

        Object.entries(personalFields).forEach(
            ([previewId, fieldIds]) => {

                const element = document.getElementById(
                    previewId
                );

                const fields = fieldIds.map(
                    id => document.getElementById(id)
                );

                formatPreviewElement(element, fields);

            }
        );

        formatStandardEntries(
            "educationList",
            "previewEducation",
            {
                title: ".edu-degree",
                subtitles: [".edu-school"],
                dates: [".edu-start", ".edu-end"],
                description: ".edu-description"
            }
        );

        formatStandardEntries(
            "experienceList",
            "previewExperience",
            {
                title: ".exp-role",
                subtitles: [".exp-company"],
                dates: [".exp-start", ".exp-end"],
                description: ".exp-description"
            }
        );

        formatStandardEntries(
            "projectList",
            "previewProjects",
            {
                title: ".project-name",
                subtitles: [".project-tech"],
                description: ".project-description"
            }
        );

        formatStandardEntries(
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

        formatCertificateBullets();

        formatSkills();

        formatLanguages();

        formatCustomSections();

    }

    // =====================================
    // 22. SELECTED TEXT OFFSETS
    // =====================================

    function getSelectionOffsets(editor) {

        const selection = window.getSelection();

        if (
            !selection ||
            !selection.rangeCount ||
            selection.isCollapsed
        ) return null;

        const range = selection.getRangeAt(0);

        if (
            !editor.contains(range.startContainer) ||
            !editor.contains(range.endContainer)
        ) return null;

        const before = document.createRange();

        before.selectNodeContents(editor);

        before.setEnd(
            range.startContainer,
            range.startOffset
        );

        const start = before.toString().length;

        const end = start + range.toString().length;

        if (start === end) return null;

        return {
            start: start,
            end: end
        };

    }

    // =====================================
    // 23. RESTORE TEXT SELECTION
    // =====================================

    function selectOffsets(editor, start, end) {

        if (!editor || !editor.isConnected) return;

        const walker = document.createTreeWalker(
            editor,
            NodeFilter.SHOW_TEXT
        );

        let position = 0;

        let startNode = null;
        let endNode = null;

        let startOffset = 0;
        let endOffset = 0;

        let node;

        while ((node = walker.nextNode())) {

            const nextPosition =
                position + node.textContent.length;

            if (
                !startNode &&
                start >= position &&
                start <= nextPosition
            ) {

                startNode = node;

                startOffset = start - position;

            }

            if (
                !endNode &&
                end >= position &&
                end <= nextPosition
            ) {

                endNode = node;

                endOffset = end - position;

            }

            position = nextPosition;

            if (startNode && endNode) break;

        }

        if (!startNode || !endNode) return;

        const range = document.createRange();

        range.setStart(startNode, startOffset);

        range.setEnd(endNode, endOffset);

        editor.focus({
            preventScroll: true
        });

        const selection = window.getSelection();

        selection.removeAllRanges();

        selection.addRange(range);

        richEditor.saveSelection();

    }

    // =====================================
    // 24. ACTIVE FORMATTING FIELDS
    // =====================================

    function getActiveFormattingFields() {

        const fields = sectionEditor.getActiveFields();

        const result = [];

        fields.forEach(field => {

            if (!getFieldKey(field.original)) return;

            const wrapper = field.editor.closest(
                ".rx-section-editor-field"
            ) || field.editor.parentElement;

            if (!wrapper) return;

            const container = field.editor.closest(
                ".rx-rich-text-container"
            ) || wrapper.querySelector(
                ".rx-rich-text-container"
            );

            if (!container) return;

            const editable = container.querySelector(
                ".rx-rich-text-content"
            );

            if (!editable) return;

            result.push({
                original: field.original,
                textarea: field.editor,
                editor: editable
            });

        });

        return result;

    }

    // =====================================
    // 25. GET FORMATTING TARGETS
    // =====================================

    function getFormattingTargets() {

        const fields = getActiveFormattingFields();

        for (const field of fields) {

            const offsets = getSelectionOffsets(
                field.editor
            );

            if (offsets) {

                return [{
                    original: field.original,
                    editor: field.editor,
                    start: offsets.start,
                    end: offsets.end,
                    selected: true
                }];

            }

        }

        return fields.filter(
            field => field.original.value.length
        ).map(field => ({
            original: field.original,
            editor: field.editor,
            start: 0,
            end: field.original.value.length,
            selected: false
        }));

    }

    function validateTargets(targets) {

        const activeFields = getActiveFormattingFields();

        return targets.filter(target =>

            target.original.isConnected &&

            target.editor.isConnected &&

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
    // 26. CHECK TEXT FORMATTING STATE
    // =====================================

    function isStyleApplied(target, style) {

        const characters = getCharacterStyles(
            getFormatting(target.original)
        ).slice(target.start, target.end);

        return characters.length > 0 &&
            characters.every(character => {

                if (style === "bold") {

                    if (typeof character.bold === "boolean") {

                        return character.bold;

                    }

                    return Number(character.fontWeight) >= 600;

                }

                return Boolean(character[style]);

            });

    }

    function getCommonStyle(style, targets) {

        targets = targets || getFormattingTargets();

        const values = [];

        targets.forEach(target => {

            const characters = getCharacterStyles(
                getFormatting(target.original)
            ).slice(target.start, target.end);

            characters.forEach(character => {

                let value = character[style] ?? "";

                if (
                    style === "fontWeight" &&
                    typeof character.bold === "boolean"
                ) {

                    value = character.bold ? 700 : 400;

                }

                values.push(value);

            });

        });

        if (!values.length) return "";

        return values.every(value => value === values[0])
            ? values[0]
            : "mixed";

    }

    // =====================================
    // 27. TEXT FORMATTING STATUS
    // =====================================

    function updateSectionStatus(message) {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        panel.querySelectorAll(
            ".rx-format-status"
        ).forEach(status => {

            status.textContent = message;

        });

    }

    function updateToolbarStates() {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        const targets = getFormattingTargets();

        panel.querySelectorAll(
            "[data-format-style]"
        ).forEach(button => {

            const style = button.dataset.formatStyle;

            if (style === "clear") return;

            const active = targets.length > 0 &&
                targets.every(target =>
                    isStyleApplied(target, style)
                );

            button.classList.toggle("active", active);

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    // =====================================
    // 28. APPLY ADVANCED TEXT FORMATTING
    // =====================================

    function formatSelection(style, value, savedTargets) {

        if (style === "normalBold") {

            style = "bold";
            value = false;

        }

        if (style === "normalItalic") {

            style = "italic";
            value = false;

        }

        if (
            style !== "clear" &&
            !supportedStyles.includes(style)
        ) return false;

        const targets = validateTargets(
            savedTargets || getFormattingTargets()
        );

        if (!targets.length) return false;

        const invalidSelection = targets.some(target =>
            target.selected &&
            target.editor.textContent !== target.original.value
        );

        if (invalidSelection) {

            updateSectionStatus(
                "Select text within a single paragraph."
            );

            return false;

        }

        const isBoolean = booleanStyles.includes(style);

        const removeStyle = isBoolean &&
            (
                typeof value === "boolean"
                    ? value === false
                    : targets.every(target =>
                        isStyleApplied(target, style)
                    )
            );

        const normalizedValue = valueStyles.includes(style)
            ? normalizeStyle(style, value)
            : true;

        if (
            valueStyles.includes(style) &&
            value !== "" &&
            value !== null &&
            normalizedValue === null
        ) return false;

        let selectionToRestore = null;

        targets.forEach(target => {

            const field = target.original;

            const key = getFieldKey(field);

            if (!key) return;

            const characters = getCharacterStyles(
                getFormatting(field)
            );

            const start = Math.max(0, target.start);

            const end = Math.min(
                field.value.length,
                target.end
            );

            for (
                let index = start;
                index < end;
                index++
            ) {

                if (style === "clear") {

                    characters[index] = {};

                    continue;

                }

                const character = characters[index];

                if (style === "bold") {

                    delete character.fontWeight;

                }

                if (style === "fontWeight") {

                    delete character.bold;

                }

                if (
                    removeStyle ||
                    normalizedValue === null
                ) {

                    if (
                        removeStyle &&
                        (style === "bold" || style === "italic")
                    ) {

                        character[style] = false;

                    } else {

                        delete character[style];

                    }

                } else {

                    character[style] = normalizedValue;

                }

            }

            formatting[key] = {
                text: field.value,
                marks: createFormattingRanges(characters)
            };

            renderFormattedContent(
                target.editor,
                formatting[key]
            );

            if (target.selected) {

                selectionToRestore = {
                    editor: target.editor,
                    start: start,
                    end: end
                };

            }

        });

        const saved = saveFormatting();

        if (selectionToRestore) {

            selectOffsets(
                selectionToRestore.editor,
                selectionToRestore.start,
                selectionToRestore.end
            );

        } else {

            const selection = window.getSelection();

            if (selection) selection.removeAllRanges();

        }

        refreshPreview();

        updateToolbarStates();

        updateSectionStatus(
            !saved
                ? "Formatting applied but could not be saved."
                : style === "clear"
                    ? "Formatting cleared."
                    : "Formatting updated."
        );

        document.dispatchEvent(
            new CustomEvent("resumex:formatting-changed")
        );

        return true;

    }

    // =====================================
    // 29. BULLET FORMATTING TARGETS
    // =====================================

    let savedBulletTargets = null;

    function captureBulletTargets() {

        savedBulletTargets = getFormattingTargets()
            .filter(target =>
                isBulletField(target.original)
            )
            .map(target => ({
                ...target,
                savedText: target.original.value
            }));

        return savedBulletTargets;

    }

    function getBulletTargets() {

        const targets = savedBulletTargets === null
            ? captureBulletTargets()
            : savedBulletTargets;

        return validateTargets(targets);

    }

    function getTargetBulletLines(target) {

        return getBulletLines(
            target.original
        ).filter(line =>

            !target.selected ||

            (
                line.start < target.end &&
                line.end > target.start
            )

        );

    }

    // =====================================
    // 30. APPLY BULLET FORMATTING
    // =====================================

    function applyBulletSettings(values, reset = false) {

        const targets = getBulletTargets();

        if (!targets.length) return false;

        if (targets.some(target =>
            target.selected &&
            target.editor.textContent !== target.original.value
        )) return false;

        let changed = false;

        targets.forEach(target => {

            const field = target.original;

            const key = getFieldKey(field);

            if (!key) return;

            const lines = getTargetBulletLines(target);

            if (!lines.length) return;

            if (
                !bulletFormatting[key] ||
                bulletFormatting[key].text !== field.value ||
                !bulletFormatting[key].lines
            ) {

                bulletFormatting[key] = {
                    text: field.value,
                    lines: {}
                };

            }

            const data = bulletFormatting[key];

            lines.forEach(line => {

                if (reset) {

                    delete data.lines[line.index];

                } else {

                    data.lines[line.index] =
                        normalizeBulletSettings({

                            ...defaultBulletSettings,

                            ...data.lines[line.index],

                            ...values

                        });

                }

                changed = true;

            });

            if (!Object.keys(data.lines).length) {

                delete bulletFormatting[key];

            }

        });

        if (!changed) return false;

        const saved = saveBulletFormatting();

        refreshPreview();

        document.dispatchEvent(
            new CustomEvent("resumex:formatting-changed")
        );

        if (!saved) {

            console.warn(
                "Bullet formatting could not be saved."
            );

        }

        return true;

    }

    // =====================================
    // 31. COMMON BULLET SETTINGS
    // =====================================

    function getCommonBulletSettings(targets) {

        const values = [];

        targets.forEach(target => {

            getTargetBulletLines(target).forEach(line => {

                values.push(
                    getLineSettings(
                        target.original,
                        line.index
                    ) || defaultBulletSettings
                );

            });

        });

        const result = {};

        Object.keys(defaultBulletSettings).forEach(key => {

            if (!values.length) {

                result[key] = defaultBulletSettings[key];

                return;

            }

            result[key] = values.every(
                value => value[key] === values[0][key]
            )
                ? values[0][key]
                : "mixed";

        });

        return result;

    }

    // =====================================
    // 32. BULLET TOOLBAR STATE
    // =====================================

    function updateBulletToolbar() {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        const controls = panel.querySelector(
            ".rx-bullet-controls"
        );

        if (!controls) return;

        if (controls.contains(document.activeElement)) {

            return;

        }

        const targets = getBulletTargets();

        const hasLines = targets.some(target =>
            getTargetBulletLines(target).length
        );

        controls.querySelectorAll(
            "input, select, button"
        ).forEach(control => {

            control.disabled = !hasLines;

        });

        const common = getCommonBulletSettings(targets);

        controls.querySelectorAll(
            "[data-bullet]"
        ).forEach(control => {

            const name = control.dataset.bullet;

            const value = common[name];

            if (value === "mixed") {

                if (control.tagName === "SELECT") {

                    control.value = "mixed";

                } else if (control.type !== "color") {

                    control.value = "";

                    control.placeholder = "Mixed";

                }

                return;

            }

            control.value = String(value);

        });

    }

    // =====================================
    // 33. CREATE BULLET TOOLBAR
    // =====================================

    function initializeBulletToolbar() {

        const panel = sectionEditor.getActivePanel();

        if (!panel) return;

        const toolbar = panel.querySelector(
            ".rx-shared-format-toolbar"
        );

        if (!toolbar) return;

        const fields = getActiveFormattingFields()
            .filter(field =>
                isBulletField(field.original)
            );

        const existing = toolbar.querySelector(
            ".rx-bullet-controls"
        );

        if (!fields.length) {

            if (existing) existing.remove();

            return;

        }

        if (existing) return;

        const controls = document.createElement("div");

        controls.className = "rx-bullet-controls";

        controls.innerHTML = `

            <div class="rx-bullet-heading">
                Bullet Formatting
            </div>

            <div class="rx-bullet-grid">

                <label>

                    Bullet Style

                    <select data-bullet="shape">

                        <option value="mixed" disabled>
                            Mixed
                        </option>

                        <option value="disc">
                            • Small Circle
                        </option>

                        <option value="circle">
                            ● Large Circle
                        </option>

                        <option value="hollow">
                            ○ Hollow Circle
                        </option>

                        <option value="square">
                            ▪ Small Square
                        </option>

                        <option value="largeSquare">
                            ■ Large Square
                        </option>

                        <option value="dash">
                            – Dash
                        </option>

                        <option value="check">
                            ✓ Check Mark
                        </option>

                        <option value="arrow">
                            ➜ Arrow
                        </option>

                        <option value="numbered">
                            1. Numbered
                        </option>

                        <option value="alphabetical">
                            a. Alphabetical
                        </option>

                        <option value="none">
                            No Bullet
                        </option>

                    </select>

                </label>

                <label>

                    Bullet Size

                    <input
                        type="number"
                        data-bullet="size"
                        min="6"
                        max="32"
                        value="12"
                    >

                </label>

                <label>

                    Bullet Color

                    <input
                        type="color"
                        data-bullet="color"
                        value="#182238"
                    >

                </label>

                <label>

                    Indentation

                    <input
                        type="number"
                        data-bullet="indent"
                        min="-20"
                        max="60"
                        value="18"
                    >

                </label>

                <label>

                    Bullet Spacing

                    <input
                        type="number"
                        data-bullet="spacing"
                        min="-10"
                        max="30"
                        value="4"
                    >

                </label>

            </div>

            <div class="rx-bullet-actions">

                <button
                    type="button"
                    data-bullet-action="apply"
                >
                    Apply Bullets
                </button>

                <button
                    type="button"
                    data-bullet-action="reset"
                >
                    Reset Bullets
                </button>

            </div>

            <div
                class="rx-bullet-status"
                aria-live="polite"
            ></div>

        `;

        const status = controls.querySelector(
            ".rx-bullet-status"
        );

        const pendingChanges = {};

        function clearPendingChanges() {

            Object.keys(pendingChanges).forEach(key => {

                delete pendingChanges[key];

            });

        }

        controls.addEventListener("pointerdown", () => {

            if (!controls.contains(document.activeElement)) {

                if (savedBulletTargets === null) {

                    captureBulletTargets();

                }

            }

        }, true);

        controls.addEventListener("focusin", () => {

            if (savedBulletTargets === null) {

                captureBulletTargets();

            }

        });

        controls.querySelectorAll(
            "[data-bullet]"
        ).forEach(control => {

            control.addEventListener("input", () => {

                const name = control.dataset.bullet;

                if (control.value === "mixed") return;

                if (control.type === "number") {

                    if (control.value === "") {

                        delete pendingChanges[name];

                        return;

                    }

                    pendingChanges[name] =
                        Number(control.value);

                } else {

                    pendingChanges[name] = control.value;

                }

            });

            control.addEventListener("keydown", event => {

                if (event.key === "Enter") {

                    event.preventDefault();

                }

            });

        });

        controls.querySelector(
            '[data-bullet-action="apply"]'
        ).addEventListener("click", () => {

            const applied = applyBulletSettings(
                pendingChanges
            );

            if (applied) {

                clearPendingChanges();

            }

            status.textContent = applied

                ? "Bullet formatting updated."

                : "Select applicable description text.";

        });

        controls.querySelector(
            '[data-bullet-action="reset"]'
        ).addEventListener("click", () => {

            const applied = applyBulletSettings(
                {},
                true
            );

            clearPendingChanges();

            if (applied) {

                controls.querySelectorAll(
                    "[data-bullet]"
                ).forEach(control => {

                    control.value = String(
                        defaultBulletSettings[
                            control.dataset.bullet
                        ]
                    );

                });

            }

            status.textContent = applied

                ? "Default bullets restored."

                : "No applicable bullet points.";

        });

        controls.addEventListener("focusout", event => {

            if (
                event.relatedTarget &&
                controls.contains(event.relatedTarget)
            ) return;

            clearPendingChanges();

        });

        toolbar.appendChild(controls);

        updateBulletToolbar();

    }

    // =====================================
    // 34. INITIALIZE TEXT FORMATTING
    // =====================================

    const initializedEditors = new WeakSet();

    function initializeToolbars() {

        const fields = getActiveFormattingFields();

        fields.forEach(field => {

            if (initializedEditors.has(field.editor)) {

                return;

            }

            initializedEditors.add(field.editor);

            const data = getFormatting(field.original);

            if (data.marks.length) {

                renderFormattedContent(
                    field.editor,
                    data
                );

            }

            field.editor.addEventListener(
                "mouseup",
                updateToolbarStates
            );

            field.editor.addEventListener(
                "keyup",
                updateToolbarStates
            );

        });

        updateToolbarStates();

        initializeBulletToolbar();

    }

    // =====================================
    // 35. EDITOR EVENTS
    // =====================================

    document.addEventListener(
        "resumex:section-editor-opened",
        () => {

            savedBulletTargets = null;

            initializeToolbars();

            requestAnimationFrame(
                initializeToolbars
            );

        }
    );

    document.addEventListener(
        "selectionchange",
        () => {

            updateToolbarStates();

            const active = document.activeElement;

            if (
                active &&
                active.closest(".rx-shared-format-toolbar")
            ) return;

            savedBulletTargets = null;

            scheduleToolbarRefresh();

        }
    );

    document.addEventListener(
        "pointerdown",
        event => {

            if (!(event.target instanceof Element)) return;

            const controls = event.target.closest(
                ".rx-bullet-controls"
            );

            if (controls) {

                if (!controls.contains(document.activeElement)) {

                    captureBulletTargets();

                }

            } else if (
                event.target.closest(".rx-rich-text-content")
            ) {

                savedBulletTargets = null;

            }

        },
        true
    );

    document.addEventListener(
        "focusin",
        event => {

            if (!(event.target instanceof Element)) return;

            if (
                event.target.closest(".rx-rich-text-content")
            ) {

                savedBulletTargets = null;

                scheduleToolbarRefresh();

            }

        }
    );

    // =====================================
    // 36. HANDLE CONTENT CHANGES
    // =====================================

    form.addEventListener("input", event => {

        const field = event.target;

        const key = getFieldKey(field);

        if (!key) return;

        savedBulletTargets = null;

        const bulletData = bulletFormatting[key];

        if (
            bulletData &&
            bulletData.text !== field.value
        ) {

            delete bulletFormatting[key];

            saveBulletFormatting();

        }

        const data = formatting[key];

        if (!data || data.text === field.value) {

            schedulePreviewRefresh();

            scheduleToolbarRefresh();

            return;

        }

        delete formatting[key];

        saveFormatting();

        getActiveFormattingFields().forEach(item => {

            if (item.original !== field) return;

            const editable = item.editor;

            const selection = window.getSelection();

            let offset = null;

            if (
                selection &&
                selection.rangeCount &&
                editable.contains(selection.anchorNode)
            ) {

                const range = document.createRange();

                range.selectNodeContents(editable);

                range.setEnd(
                    selection.anchorNode,
                    selection.anchorOffset
                );

                offset = range.toString().length;

            }

            editable.textContent = field.value;

            if (offset !== null) {

                const position = Math.min(
                    offset,
                    field.value.length
                );

                selectOffsets(
                    editable,
                    position,
                    position
                );

            }

        });

        updateToolbarStates();

        schedulePreviewRefresh();

        scheduleToolbarRefresh();

    });

    // =====================================
    // 37. PREVIEW REFRESH SCHEDULER
    // =====================================

    let refreshScheduled = false;

    function schedulePreviewRefresh() {

        if (refreshScheduled) return;

        refreshScheduled = true;

        requestAnimationFrame(() => {

            refreshScheduled = false;

            refreshPreview();

        });

    }

    const previewObserver = new MutationObserver(
        schedulePreviewRefresh
    );

    previewObserver.observe(paper, {
        childList: true,
        subtree: true,
        characterData: true
    });

    // =====================================
    // 38. TOOLBAR REFRESH SCHEDULER
    // =====================================

    let toolbarScheduled = false;

    function scheduleToolbarRefresh() {

        if (
            toolbarScheduled ||
            !sectionEditor.getActivePanel()
        ) return;

        toolbarScheduled = true;

        requestAnimationFrame(() => {

            toolbarScheduled = false;

            initializeToolbars();

            updateBulletToolbar();

        });

    }

    const editorObserver = new MutationObserver(
        scheduleToolbarRefresh
    );

    editorObserver.observe(form, {
        childList: true,
        subtree: true
    });

    document.addEventListener(
        "resumex:formatting-changed",
        scheduleToolbarRefresh
    );

    // =====================================
    // 39. TEXT FORMATTING PUBLIC API
    // =====================================

    window.ResumeXTextFormatting = {

        refresh: refreshPreview,

        getFormatting: getFormatting,

        getFieldKey: getFieldKey,

        getCharacterStyles: getCharacterStyles,

        getFormattingTargets: getFormattingTargets,

        getActiveFormattingFields: getActiveFormattingFields,

        updateToolbarStates: updateToolbarStates,

        formatSelection: formatSelection,

        isStyleApplied: isStyleApplied,

        getCommonStyle: getCommonStyle,

        getFontFamilies: () => [...fontFamilies]

    };

    // =====================================
    // 40. BULLET FORMATTING PUBLIC API
    // =====================================

    window.ResumeXBulletFormatting = {

        refresh: refreshPreview,

        isBulletField: isBulletField,

        getLines: getBulletLines,

        getLineSettings: getLineSettings,

        getMarker: getBulletMarker,

        getTargets: getBulletTargets,

        captureTargets: captureBulletTargets,

        apply: applyBulletSettings,

        getDefaultSettings: () => ({
            ...defaultBulletSettings
        }),

        getShapes: () => ({
            ...bulletShapes
        })

    };

    // =====================================
    // 41. INITIALIZATION
    // =====================================

    initializeToolbars();

    refreshPreview();

    scheduleToolbarRefresh();


})();