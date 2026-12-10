/* =========================================================
   RESUMEX - ADVANCED ATS PDF EXPORT
   PHASE 15.1.7 - COMPLETE ATS FORMATTING
========================================================= */

(function () {

    "use strict";

    const preview = document.getElementById("resumePreview");
    const title = document.getElementById("resumeTitle");
    const download = document.getElementById("downloadButton");

    if (!preview || !title || !download) return;
    if (document.getElementById("downloadATSPDF")) return;

    const button = document.createElement("button");

    button.type = "button";
    button.id = "downloadATSPDF";
    button.className = "secondary-button";
    button.textContent = "Download ATS PDF";

    download.insertAdjacentElement("afterend", button);

    const sections = [
        ["summaryPreviewSection", "Career Objective", "summary"],
        ["skillsPreviewSection", "Technical Skills", "skills"],
        ["projectsPreviewSection", "Projects", "projects"],
        ["experiencePreviewSection", "Work Experience", "experience"],
        ["educationPreviewSection", "Education", "education"],
        ["certificationsPreviewSection", "Certifications", "certifications"],
        ["languagesPreviewSection", "Languages", "languages"]
    ];

    function richText(value, styles = {}) {
        return Array.from(String(value || ""), character => ({
            character,
            styles: { ...styles }
        }));
    }

    function plainText(value) {
        return value.map(item => item.character).join("");
    }

    function trimText(value) {
        let start = 0;
        let end = value.length;

        while (start < end && /\s/.test(value[start].character)) {
            start++;
        }

        while (end > start && /\s/.test(value[end - 1].character)) {
            end--;
        }

        return value.slice(start, end);
    }

    function hasText(value) {
        return Array.isArray(value) && plainText(value).trim() !== "";
    }

    // =====================================
    // READ TEXT AND BULLET FORMATTING
    // =====================================

    function readField(field) {

        if (!field) return [];

        const value = field.value || "";
        const engine = window.ResumeXTextFormatting;
        const bullets = window.ResumeXBulletFormatting;

        const spacingEngine = window.ResumeXTextSpacing;

        const alignmentEngine = window.ResumeXTextAlignment;

        const alignmentStyles = alignmentEngine
            ? alignmentEngine.getCharacterAlignment(field)
            : [];

        const spacingStyles = spacingEngine
            ? spacingEngine.getCharacterSpacing(field)
            : [];

        let styles = [];

        if (engine) {
            styles = engine.getCharacterStyles(
                engine.getFormatting(field)
            );
        }

        const bulletLines = new Map();

        if (bullets && bullets.isBulletField(field)) {

            bullets.getLines(field).forEach(line => {

                const settings = bullets.getLineSettings(
                    field,
                    line.index
                );

                if (settings) {
                    bulletLines.set(line.index, {
                        settings,
                        order: line.order
                    });
                }

            });

        }

        const result = [];
        let lineIndex = 0;

        for (let index = 0; index < value.length; index++) {

            let character = value[index];

            if (character === "\r") continue;

            character = character
                .replace(/\u00A0/g, " ")
                .replace(/[–—]/g, "-")
                .replace(/[‘’]/g, "'")
                .replace(/[“”]/g, '"')
                .replace(/\t/g, " ");

            result.push({
                character,
                styles: {
                    ...(styles[index] || {}),
                    ...(spacingStyles[index] || {}),
                    ...(alignmentStyles[index] || {})
                },
                bullet: bulletLines.get(lineIndex) || null
            });

            if (character === "\n") lineIndex++;

        }

        return trimText(result);

    }

    function getValue(id) {
        return readField(document.getElementById(id));
    }

    function applyDefaultStyle(value, defaults) {

        return value.map(item => {

            const styles = {
                ...defaults,
                ...item.styles
            };

            if (
                item.styles.fontWeight !== undefined &&
                item.styles.bold === undefined
            ) {
                delete styles.bold;
            }

            return { ...item, styles };

        });

    }

    function uppercase(value) {
        return value.flatMap(item =>
            richText(item.character.toUpperCase(), item.styles)
        );
    }

    function joinValues(values, separator = " | ") {

        const result = [];

        values.filter(hasText).forEach((value, index) => {

            if (index) result.push(...richText(separator));

            result.push(...value);

        });

        return result;

    }

    function getLines(value) {

        const lines = [];
        let current = [];

        value.forEach(item => {

            if (item.character === "\n") {
                lines.push(current);
                current = [];
            } else {
                current.push(item);
            }

        });

        lines.push(current);

        return lines.map(line => {

            let result = trimText(line);

            while (
                result.length &&
                /^[\s•●○▪■–*·-]$/.test(result[0].character)
            ) {
                result = result.slice(1);
            }

            return trimText(result);

        }).filter(hasText);

    }

    function getItems(id, fields) {

        const container = document.getElementById(id);

        if (!container) return [];

        return Array.from(
            container.querySelectorAll(".dynamic-item")
        ).map(item => {

            const data = {};

            Object.entries(fields).forEach(([key, selector]) => {
                data[key] = readField(item.querySelector(selector));
            });

            return data;

        }).filter(item => Object.values(item).some(hasText));

    }

    // =====================================
    // CUSTOM SECTIONS
    // =====================================

    function getCustomSections() {

        return Array.from(
            document.querySelectorAll(
                "#resumeForm .custom-resume-section"
            )
        ).map(section => ({

            id: section.dataset.sectionId,

            title: readField(
                section.querySelector('[data-field="sectionTitle"]')
            ),

            entries: Array.from(
                section.querySelectorAll(".custom-section-entry")
            ).map(entry => ({

                title: readField(
                    entry.querySelector('[data-field="title"]')
                ),

                subtitle: readField(
                    entry.querySelector('[data-field="subtitle"]')
                ),

                date: readField(
                    entry.querySelector('[data-field="date"]')
                ),

                description: readField(
                    entry.querySelector('[data-field="description"]')
                )

            })).filter(item => Object.values(item).some(hasText))

        })).filter(section => section.id);

    }

    // =====================================
    // RESUME DATA
    // =====================================

    function getResumeData() {

        return {

            fullName: getValue("fullName"),
            jobTitle: getValue("jobTitle"),
            email: getValue("email"),
            phone: getValue("phone"),
            location: getValue("location"),
            linkedin: getValue("linkedin"),
            portfolio: getValue("portfolio"),
            summary: getValue("summary"),
            skills: getValue("skills"),

            education: getItems("educationList", {
                degree: ".edu-degree",
                school: ".edu-school",
                startYear: ".edu-start",
                endYear: ".edu-end",
                description: ".edu-description"
            }),

            experience: getItems("experienceList", {
                role: ".exp-role",
                company: ".exp-company",
                startDate: ".exp-start",
                endDate: ".exp-end",
                description: ".exp-description"
            }),

            projects: getItems("projectList", {
                name: ".project-name",
                technologies: ".project-tech",
                link: ".project-link",
                description: ".project-description"
            }),

            certifications: getItems("certificationList", {
                name: ".cert-name",
                organization: ".cert-organization",
                date: ".cert-date",
                link: ".cert-link"
            }),

            languages: getItems("languageList", {
                name: ".lang-name",
                level: ".lang-level"
            }),

            customSections: getCustomSections()

        };

    }

    function allInternships(data) {

        return data.experience.length > 0 &&
            data.experience.every(item =>
                /intern|trainee|in-plant/i.test(
                    plainText(item.role)
                )
            );

    }

    function getAvailableSections(data = getResumeData()) {

        const result = sections.map(([id, name, key]) => ({

            id,
            key,

            name: key === "experience" && allInternships(data)
                ? "Internships"
                : name,

            hasContent: key === "summary" || key === "skills"
                ? hasText(data[key])
                : data[key].length > 0

        }));

        data.customSections.forEach(section => {

            result.push({
                id: section.id,
                key: "custom",
                name: plainText(section.title) || "Untitled Section",
                hasContent: hasText(section.title) &&
                    section.entries.length > 0
            });

        });

        return result;

    }

    // =====================================
    // INDEPENDENT ATS SETTINGS
    // =====================================

    function getStorageKey() {

        const user = typeof getCurrentUser === "function"
            ? getCurrentUser()
            : null;

        const userId = user?.id || "guest";

        const resumeId = new URLSearchParams(
            window.location.search
        ).get("id") || "current";

        return "resumex_ats_settings_" + userId + "_" + resumeId;

    }

    function isSectionVisible(id) {

        const element = document.getElementById(id);

        return Boolean(
            element &&
            !element.hidden &&
            !element.closest("[hidden]") &&
            getComputedStyle(element).display !== "none"
        );

    }

    function getDefaultSettings() {

        const available = getAvailableSections();

        return {

            sectionOrder: available.map(section => section.id),

            hiddenSections: available.filter(section =>
                section.hasContent &&
                !isSectionVisible(section.id)
            ).map(section => section.id)

        };

    }

    function loadATSSettings() {

        const defaults = getDefaultSettings();

        try {

            const saved = JSON.parse(
                localStorage.getItem(getStorageKey()) || "null"
            );

            if (!saved) return defaults;

            const valid = new Set(defaults.sectionOrder);

            const order = Array.isArray(saved.sectionOrder)
                ? saved.sectionOrder
                : defaults.sectionOrder;

            const hidden = Array.isArray(saved.hiddenSections)
                ? saved.hiddenSections
                : defaults.hiddenSections;

            return {

                sectionOrder: Array.from(new Set([
                    ...order.filter(id => valid.has(id)),
                    ...defaults.sectionOrder
                ])),

                hiddenSections: Array.from(new Set(
                    hidden.filter(id => valid.has(id))
                ))

            };

        } catch (error) {
            return defaults;
        }

    }

    let atsSettings = loadATSSettings();

    function saveATSSettings() {

        try {

            localStorage.setItem(
                getStorageKey(),
                JSON.stringify(atsSettings)
            );

            return true;

        } catch (error) {
            return false;
        }

    }

    // =====================================
    // LOAD JSPDF
    // =====================================

    let libraryPromise = null;

    async function loadPDFLibrary() {

        if (window.jspdf?.jsPDF) return;

        if (!libraryPromise) {

            libraryPromise = new Promise((resolve, reject) => {

                const script = document.createElement("script");

                script.src =
                    "https://unpkg.com/jspdf@2.5.2/dist/jspdf.umd.min.js";

                script.onload = () => {

                    if (window.jspdf?.jsPDF) {
                        resolve();
                    } else {
                        reject(new Error("PDF library unavailable."));
                    }

                };

                script.onerror = () => {
                    script.remove();
                    reject(new Error("Unable to load PDF library."));
                };

                document.head.appendChild(script);

            }).catch(error => {

                libraryPromise = null;
                throw error;

            });

        }

        await libraryPromise;

    }

    // =====================================
    // GENERATE ATS PDF
    // =====================================

    function getGlobalCustomization() {

        const user = typeof getCurrentUser === "function"
            ? getCurrentUser()
            : null;

        const resumeId = new URLSearchParams(
            window.location.search
        ).get("id") || "current";

        try {

            const key = "resumex_custom_" +
                (user?.id || "guest") + "_" + resumeId;

            return JSON.parse(
                localStorage.getItem(key) || "{}"
            ) || {};

        } catch (error) {

            return {};

        }

    }


    async function generateATSPDF(settings) {

        const data = getResumeData();

        if (!hasText(data.fullName)) {
            throw new Error("Please enter your full name.");
        }

        await loadPDFLibrary();

        const pdf = new window.jspdf.jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4",
            compress: true
        });

        const globalSettings =
            getGlobalCustomization();

        const POINT_TO_MM = 25.4 / 72;
        const PIXEL_TO_MM = 25.4 / 96;

        function hasSetting(value) {

            return value !== undefined &&
                value !== null &&
                value !== "";

        }

        function globalNumber(
            property,
            minimum,
            maximum,
            fallback
        ) {

            const value = globalSettings[property];

            return hasSetting(value)
                ? clamp(value, minimum, maximum, fallback)
                : fallback;

        }

        const PAGE_WIDTH = 210;

        const customMargin = hasSetting(
            globalSettings.pageMargin
        )
            ? globalNumber("pageMargin", 18, 50, 35) *
                PIXEL_TO_MM
            : null;

        const LEFT_MARGIN = customMargin ?? 13;

        const RIGHT_EDGE =
            PAGE_WIDTH - LEFT_MARGIN;

        const TOP_MARGIN = customMargin ?? 10;

        const BOTTOM_LIMIT =
            297 - (customMargin ?? 12);

        const CONTENT_WIDTH =
            RIGHT_EDGE - LEFT_MARGIN;

        const BODY_SIZE = hasSetting(
            globalSettings.fontSize
        )
            ? globalNumber("fontSize", 10, 16, 12) * 0.75
            : 10.5;

        const HEADING_SIZE = BODY_SIZE + 1;

        const LINE_HEIGHT = Math.max(
            3,
            BODY_SIZE * POINT_TO_MM * 1.15
        );

        function advanceGap(gap) {

            y = Math.max(
                TOP_MARGIN,
                y + gap
            );

        }

        function getEntryGap(
            sectionId,
            fallback = 1
        ) {

            const engine = window.ResumeXTextSpacing;

            const local = engine?.getEntrySpacing?.(
                sectionId
            );

            if (hasSetting(local)) {

                return clamp(
                    local, -10, 40, 0
                ) * PIXEL_TO_MM;

            }

            if (hasSetting(globalSettings.entrySpacing)) {

                return globalNumber(
                    "entrySpacing", -10, 40, 12
                ) * PIXEL_TO_MM;

            }

            return fallback;

        }

        function applyEntryGap(
            sectionId,
            index,
            total,
            fallback = 1
        ) {

            if (index < total - 1) {

                advanceGap(
                    getEntryGap(sectionId, fallback)
                );

            }

        }

        let y = TOP_MARGIN;

        pdf.setProperties({
            title: plainText(data.fullName) + " - Resume",
            author: plainText(data.fullName),
            subject: "Professional ATS Resume",
            creator: "ResumeX"
        });

        function ensureSpace(height) {

            if (y + height > BOTTOM_LIMIT && y > TOP_MARGIN) {
                pdf.addPage();
                y = TOP_MARGIN;
            }

        }

        // =================================
        // ADVANCED FONT FORMATTING
        // =================================

        function getFontFamily(styles) {

            const family = String(
                styles.fontFamily ||
                globalSettings.fontFamily ||
                ""
            ).trim().toLowerCase();

            const map = {
                "arial": "helvetica",
                "times new roman": "times",
                "calibri": "helvetica",
                "georgia": "times",
                "verdana": "helvetica",
                "tahoma": "helvetica",
                "courier new": "courier",
                "trebuchet ms": "helvetica",
                "segoe ui": "helvetica",
                "inter": "helvetica"
            };

            const primaryFamily = family
                .split(",")[0]
                .replace(/["']/g, "")
                .trim();

            return map[primaryFamily] ||
                (
                    primaryFamily.includes("mono")
                        ? "courier"
                        : primaryFamily.includes("sans")
                            ? "helvetica"
                            : "times"
                );

        }

        function getFontSize(styles, defaultSize = BODY_SIZE) {

            const size = Number(styles.fontSize);

            return Number.isFinite(size) &&
                size >= 8 && size <= 72
                ? size * 0.75
                : defaultSize;

        }

        function getFontStyle(styles) {

            const bold = styles.bold === false
                ? false
                : styles.bold === true ||
                    Number(styles.fontWeight) >= 600;

            const italic = Boolean(styles.italic);

            if (bold && italic) return "bolditalic";
            if (bold) return "bold";
            if (italic) return "italic";

            return "normal";

        }

        function getColor(value) {

            const color = String(value || "");

            if (!/^#[0-9a-f]{6}$/i.test(color)) {
                return [0, 0, 0];
            }

            return [
                parseInt(color.slice(1, 3), 16),
                parseInt(color.slice(3, 5), 16),
                parseInt(color.slice(5, 7), 16)
            ];

        }

        function applyFont(styles, defaultSize) {

            const size = getFontSize(styles, defaultSize);

            pdf.setFont(
                getFontFamily(styles),
                getFontStyle(styles)
            );

            pdf.setFontSize(size);

            return size;

        }

        function getRuns(value) {

            const runs = [];

            value.forEach(item => {

                const styles = item.styles || {};

                const signature = JSON.stringify([
                    styles.fontFamily,
                    styles.fontSize,
                    styles.fontWeight,
                    styles.color,
                    styles.bold,
                    styles.italic,
                    Boolean(styles.underline),
                    Boolean(styles.strikethrough),
                    styles.letterSpacing,
                    styles.wordSpacing,
                    styles.lineHeight,
                    styles.paragraphSpacing
                ]);

                const last = runs[runs.length - 1];

                if (last && last.signature === signature) {

                    last.text += item.character;

                } else {

                    runs.push({
                        text: item.character,
                        styles,
                        signature
                    });

                }

            });

            return runs;

        }

        function getLetterGap(styles = {}) {

            return clamp(
                styles.letterSpacing,
                -3,
                5,
                0
            ) * PIXEL_TO_MM;

        }

        function getWordGap(styles = {}) {

            const existing = clamp(
                styles.wordSpacing,
                -5,
                12,
                0
            ) * PIXEL_TO_MM;

            const justification = Number(
                styles.justificationGap || 0
            );

            return existing + Math.max(
                0,
                justification
            );

        }

        function getParagraphGap(value, fallback = 0) {

            const values = value
                .map(item => item.styles?.paragraphSpacing)
                .filter(item =>
                    item !== undefined &&
                    item !== null &&
                    item !== "" &&
                    Number.isFinite(Number(item))
                );

            if (!values.length) return fallback;

            return Math.max(
                ...values.map(item =>
                    clamp(item, -10, 30, 0)
                )
            ) * PIXEL_TO_MM;

        }

        function measureRun(text, styles = {}) {

            pdf.setCharSpace(0);

            const characters = Array.from(text);

            const spaces = characters.filter(
                character => character === " "
            ).length;

            const width =
                pdf.getTextWidth(text) +
                Math.max(0, characters.length - 1) *
                    getLetterGap(styles) +
                spaces * getWordGap(styles);

            return Math.max(0, width);

        }

        function drawSpacedRun(text, x, baseline, styles) {

            const letterGap = getLetterGap(styles);
            const wordGap = getWordGap(styles);

            pdf.setCharSpace(0);

            if (!wordGap) {

                pdf.setCharSpace(letterGap);

                pdf.text(text, x, baseline);

                pdf.setCharSpace(0);

                return;

            }

            const parts = text.match(/ +|[^ ]+/g) || [];

            let position = x;

            parts.forEach((part, index) => {

                const width = measureRun(part, styles);

                pdf.setCharSpace(letterGap);

                pdf.text(part, position, baseline);

                pdf.setCharSpace(0);

                position += width;

                if (index < parts.length - 1) {

                    position += letterGap;

                }

            });

        }

        function measureText(value, defaultSize = BODY_SIZE) {

            let width = 0;

            getRuns(value).forEach(run => {

                applyFont(run.styles, defaultSize);

                width += measureRun(
                    run.text,
                    run.styles
                );

            });

            return width;

        }

        function getLineMetrics(
            value,
            defaultSize = BODY_SIZE,
            minimumHeight = LINE_HEIGHT
        ) {

            let maximum = 0;

            value.forEach(item => {

                maximum = Math.max(
                    maximum,
                    getFontSize(item.styles, defaultSize)
                );

            });

            const height = (maximum || defaultSize) * POINT_TO_MM;

            const customHeights = value
                .filter(item =>
                    item.styles?.lineHeight !== undefined &&
                    item.styles?.lineHeight !== null &&
                    item.styles?.lineHeight !== ""
                )
                .map(item => {

                    const fontHeight = getFontSize(
                        item.styles,
                        defaultSize
                    ) * POINT_TO_MM;

                    return fontHeight * clamp(
                        item.styles.lineHeight,
                        0.8,
                        3,
                        1.25
                    );

                });

            const lineHeight = customHeights.length
                ? Math.max(
                    height * 0.8,
                    ...customHeights
                )
                : Math.max(
                    minimumHeight,
                    height * 1.25 + 0.4
                );

            return {
                baselineOffset: height,
                lineHeight
            };

        }

        // =================================
        // FORMATTED TEXT WRAPPING
        // =================================



        // =====================================
        // PHASE 14.9.3 - ALIGNMENT AND INDENTATION
        // =====================================

        function getParagraphAlignment(
            value,
            fallback = "left"
        ) {

            const properties = [
                "alignment",
                "leftIndent",
                "rightIndent",
                "firstLineIndent",
                "hangingIndent"
            ];

            const settings = {

                alignment: globalSettings.globalAlignment,

                leftIndent: globalSettings.leftIndent,

                rightIndent: globalSettings.rightIndent,

                firstLineIndent:
                    globalSettings.firstLineIndent,

                hangingIndent:
                    globalSettings.hangingIndent

            };

            properties.forEach(property => {

                const item = value.find(character =>

                    character.styles &&
                    character.styles[property] !== undefined &&
                    character.styles[property] !== null &&
                    character.styles[property] !== ""

                );

                if (item) {

                    settings[property] =
                        item.styles[property];

                }

            });

            const alignment = [
                "left",
                "center",
                "right",
                "justify"
            ].includes(settings.alignment)

                ? settings.alignment

                : fallback;

            return {

                alignment,

                leftIndent: clamp(
                    settings.leftIndent, -20, 60, 0
                ) * PIXEL_TO_MM,

                rightIndent: clamp(
                    settings.rightIndent, -20, 60, 0
                ) * PIXEL_TO_MM,

                firstLineIndent: clamp(
                    settings.firstLineIndent, -20, 60, 0
                ) * PIXEL_TO_MM,

                hangingIndent: clamp(
                    settings.hangingIndent, -20, 60, 0
                ) * PIXEL_TO_MM

            };

        }


        function hasParagraphAlignment(value) {

            const globalActive = [

                globalSettings.globalAlignment,

                globalSettings.leftIndent,

                globalSettings.rightIndent,

                globalSettings.firstLineIndent,

                globalSettings.hangingIndent

            ].some(hasSetting);

            if (globalActive) return true;

            return value.some(item => {

                const styles = item.styles || {};

                return [
                    "alignment",
                    "leftIndent",
                    "rightIndent",
                    "firstLineIndent",
                    "hangingIndent"
                ].some(property =>

                    styles[property] !== undefined &&
                    styles[property] !== null &&
                    styles[property] !== ""

                );

            });

        }


        function getParagraphLayout(
            value,
            options = {}
        ) {

            const settings = getParagraphAlignment(
                value,
                options.align || "left"
            );

            const baseIndent = options.indent ?? 0;

            const baseLeft =
                options.left ?? LEFT_MARGIN;

            const baseRight =
                options.right ?? RIGHT_EDGE;

            const normalLeft = Math.max(
                1,
                baseLeft +
                baseIndent +
                settings.leftIndent +
                settings.hangingIndent
            );

            const right = Math.min(
                PAGE_WIDTH - 1,
                baseRight - settings.rightIndent
            );

            let firstLeft =
                normalLeft +
                settings.firstLineIndent -
                settings.hangingIndent;

            firstLeft = Math.max(
                1,
                Math.min(right - 5, firstLeft)
            );

            return {

                alignment: settings.alignment,

                normalLeft,

                firstLeft,

                right,

                normalWidth: Math.max(
                    5,
                    right - normalLeft
                ),

                firstWidth: Math.max(
                    5,
                    right - firstLeft
                )

            };

        }


        // =====================================
        // CONTROLLED WORD JUSTIFICATION
        // =====================================

        function getJustificationGap(
            line,
            availableWidth,
            fontSize
        ) {

            const spaces = line.filter(
                item => item.character === " "
            ).length;

            if (spaces < 2) return 0;

            const width = measureText(
                line,
                fontSize
            );

            const remaining =
                availableWidth - width;

            if (remaining <= 0) return 0;

            const extraGap =
                remaining / spaces;

            // Maximum additional spacing:
            // 2 CSS pixels per space.

            const maximumGap =
                2 * PIXEL_TO_MM;

            // Keep the line naturally left aligned
            // if justification requires large gaps.

            return extraGap <= maximumGap
                ? extraGap
                : 0;

        }


        function drawAlignedLine(
            line,
            layout,
            lineIndex,
            lineCount,
            baseline,
            fontSize = BODY_SIZE
        ) {

            const left = lineIndex === 0

                ? layout.firstLeft

                : layout.normalLeft;

            const availableWidth = lineIndex === 0

                ? layout.firstWidth

                : layout.normalWidth;

            const textWidth = measureText(
                line,
                fontSize
            );

            let x = left;

            let extraGap = 0;

            if (layout.alignment === "center") {

                x += Math.max(
                    0,
                    (availableWidth - textWidth) / 2
                );

            }

            if (layout.alignment === "right") {

                x += Math.max(
                    0,
                    availableWidth - textWidth
                );

            }

            if (
                layout.alignment === "justify" &&
                lineIndex < lineCount - 1
            ) {

                extraGap = getJustificationGap(
                    line,
                    availableWidth,
                    fontSize
                );

            }

            drawLine(
                line,
                x,
                baseline,
                fontSize,
                extraGap
            );

        }


        function wrapText(
            value,
            maxWidth,
            defaultSize = BODY_SIZE,
            firstWidth = maxWidth
        ) {

            const lines = [];
            let current = [];

            value.forEach(item => {

                if (item.character === "\n") {

                    lines.push(trimText(current));
                    current = [];
                    return;

                }

                if (!current.length && /\s/.test(item.character)) {
                    return;
                }

                current.push(item);

                while (
                    current.length > 1 &&
                    measureText(current, defaultSize) >
                        (lines.length === 0 ? firstWidth : maxWidth)
                ) {

                    let lastSpace = -1;

                    for (let i = current.length - 1; i > 0; i--) {

                        if (/\s/.test(current[i].character)) {
                            lastSpace = i;
                            break;
                        }

                    }

                    if (lastSpace >= 0) {

                        lines.push(
                            trimText(current.slice(0, lastSpace))
                        );

                        current = trimText(
                            current.slice(lastSpace + 1)
                        );

                    } else {

                        const last = current.pop();

                        lines.push(trimText(current));

                        current = [last];

                    }

                }

            });

            if (current.length) {
                lines.push(trimText(current));
            }

            return lines;

        }

        // =================================
        // DRAW SELECTABLE PDF TEXT
        // =================================

        function drawLine(
            value,
            x,
            baseline,
            defaultSize = BODY_SIZE,
            justificationGap = 0
        ) {

            getRuns(value).forEach(run => {

                run.styles = {
                    ...run.styles,
                    justificationGap
                };

                const size = applyFont(run.styles, defaultSize);
                const color = getColor(run.styles.color);
                const width = measureRun(
                    run.text,
                    run.styles
                );

                pdf.setTextColor(...color);
                pdf.setDrawColor(...color);

                drawSpacedRun(
                    run.text,
                    x,
                    baseline,
                    run.styles
                );

                const height = size * POINT_TO_MM;

                pdf.setLineWidth(
                    Math.max(0.12, height * 0.045)
                );

                if (run.styles.underline) {

                    const lineY = baseline + height * 0.12;

                    pdf.line(x, lineY, x + width, lineY);

                }

                if (run.styles.strikethrough) {

                    const lineY = baseline - height * 0.28;

                    pdf.line(x, lineY, x + width, lineY);

                }

                x += width;

            });

            pdf.setTextColor(0, 0, 0);
            pdf.setDrawColor(0, 0, 0);

        }



        function writeText(value, options = {}) {

            if (typeof value === "string") {

                value = richText(value);

            }

            if (!hasText(value)) return;

            const size =
                options.fontSize || BODY_SIZE;

            const minimum =
                options.lineHeight || LINE_HEIGHT;

            const spacing =
                options.spacing ?? 0.5;

            const defaults = {};

            if (options.fontStyle?.includes("bold")) {

                defaults.bold = true;

            }

            if (options.fontStyle?.includes("italic")) {

                defaults.italic = true;

            }

            const formatted = applyDefaultStyle(
                value,
                defaults
            );

            const paragraphs = [];

            let paragraph = [];

            formatted.forEach(item => {

                if (item.character === "\n") {

                    paragraphs.push(paragraph);

                    paragraph = [];

                } else {

                    paragraph.push(item);

                }

            });

            paragraphs.push(paragraph);

            paragraphs.forEach(
                (paragraph, paragraphIndex) => {

                    const layout = getParagraphLayout(
                        paragraph,
                        options
                    );

                    const lines = wrapText(
                        paragraph,
                        layout.normalWidth,
                        size,
                        layout.firstWidth
                    );

                    if (!lines.length) {

                        ensureSpace(minimum);

                        y += minimum;

                    }

                    lines.forEach((line, lineIndex) => {

                        const metrics = getLineMetrics(
                            line,
                            size,
                            minimum
                        );

                        ensureSpace(metrics.lineHeight);

                        const baseline =
                            y + metrics.baselineOffset;

                        drawAlignedLine(
                            line,
                            layout,
                            lineIndex,
                            lines.length,
                            baseline,
                            size
                        );

                        y += metrics.lineHeight;

                    });

                    const fallback =
                        paragraphIndex === paragraphs.length - 1
                            ? spacing
                            : 0;

                    advanceGap(
                        getParagraphGap(
                            paragraph,
                            fallback
                        )
                    );

                }
            );

        }

        function writeHeading(value) {

            if (typeof value === "string") {
                value = richText(value);
            }

            const formatted = applyDefaultStyle(
                uppercase(value),
                {
                    bold: true,
                    color: globalSettings.themeColor ||
                        "#000000"
                }
            );

            const lines = wrapText(
                formatted,
                CONTENT_WIDTH,
                HEADING_SIZE
            );

            const height = lines.reduce(
                (total, line) => total +
                    getLineMetrics(line, HEADING_SIZE, 4.8).lineHeight,
                0
            );

            ensureSpace(
                Math.min(height + 10, BOTTOM_LIMIT - TOP_MARGIN)
            );

            advanceGap(

                hasSetting(globalSettings.sectionSpacing)

                    ? globalNumber(
                        "sectionSpacing", 0, 35, 20
                    ) * PIXEL_TO_MM

                    : 3

            );

            writeText(formatted, {
                fontSize: HEADING_SIZE,
                lineHeight: 4.8,
                spacing: 0
            });

            ensureSpace(2.3);

            y += 0.5;

            pdf.setDrawColor(
                ...getColor(globalSettings.themeColor)
            );

            pdf.setLineWidth(0.25);

            pdf.line(
                LEFT_MARGIN,
                y,
                RIGHT_EDGE,
                y
            );

            advanceGap(

                hasSetting(globalSettings.headingSpacing)

                    ? globalNumber(
                        "headingSpacing", -10, 30, 10
                    ) * PIXEL_TO_MM

                    : 1.8

            );

            pdf.setDrawColor(0, 0, 0);

        }

        // =================================
        // PHASE 14.7 - CUSTOM BULLETS
        // =================================

        function clamp(value, min, max, fallback) {

            const number = Number(value);

            return Number.isFinite(number)
                ? Math.min(max, Math.max(min, number))
                : fallback;

        }

        function alphabetical(index) {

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

        function getMarker(shape, order) {

            if (shape === "numbered") {
                return String(order + 1) + ".";
            }

            if (shape === "alphabetical") {
                return alphabetical(order);
            }

            return "";

        }

        function drawCustomMarker(settings, order, x, baseline) {

            const shape = settings.shape;

            if (shape === "none") return;

            const size = clamp(settings.size, 6, 32, 12);
            const diameter = size * PIXEL_TO_MM;
            const color = getColor(settings.color);

            const centerX = x + diameter / 2;
            const centerY = baseline - diameter * 0.35;

            pdf.setDrawColor(...color);
            pdf.setFillColor(...color);
            pdf.setTextColor(...color);

            pdf.setLineWidth(
                Math.max(0.15, diameter * 0.07)
            );

            switch (shape) {

                case "disc":

                    pdf.circle(
                        centerX,
                        centerY,
                        diameter * 0.16,
                        "F"
                    );

                    break;

                case "circle":

                    pdf.circle(
                        centerX,
                        centerY,
                        diameter * 0.32,
                        "F"
                    );

                    break;

                case "hollow":

                    pdf.circle(
                        centerX,
                        centerY,
                        diameter * 0.29,
                        "S"
                    );

                    break;

                case "square":

                    pdf.rect(
                        centerX - diameter * 0.18,
                        centerY - diameter * 0.18,
                        diameter * 0.36,
                        diameter * 0.36,
                        "F"
                    );

                    break;

                case "largeSquare":

                    pdf.rect(
                        centerX - diameter * 0.32,
                        centerY - diameter * 0.32,
                        diameter * 0.64,
                        diameter * 0.64,
                        "F"
                    );

                    break;

                case "dash":

                    pdf.line(
                        x,
                        centerY,
                        x + diameter * 0.8,
                        centerY
                    );

                    break;

                case "check":

                    pdf.line(
                        x,
                        centerY,
                        x + diameter * 0.3,
                        centerY + diameter * 0.25
                    );

                    pdf.line(
                        x + diameter * 0.3,
                        centerY + diameter * 0.25,
                        x + diameter * 0.85,
                        centerY - diameter * 0.35
                    );

                    break;

                case "arrow":

                    pdf.line(
                        x,
                        centerY,
                        x + diameter * 0.85,
                        centerY
                    );

                    pdf.line(
                        x + diameter * 0.55,
                        centerY - diameter * 0.25,
                        x + diameter * 0.85,
                        centerY
                    );

                    pdf.line(
                        x + diameter * 0.55,
                        centerY + diameter * 0.25,
                        x + diameter * 0.85,
                        centerY
                    );

                    break;

                case "numbered":
                case "alphabetical":

                    pdf.setFont("helvetica", "normal");
                    pdf.setFontSize(size * 0.75);

                    pdf.text(
                        getMarker(shape, order),
                        x,
                        baseline
                    );

                    break;

                default:

                    pdf.circle(
                        centerX,
                        centerY,
                        diameter * 0.16,
                        "F"
                    );

            }

            pdf.setTextColor(0, 0, 0);
            pdf.setDrawColor(0, 0, 0);
            pdf.setFillColor(0, 0, 0);

        }

        function writeBullet(
            value,
            index = 0,
            forceOrder = false
        ) {

            if (!hasText(value)) return;

            const custom = value.find(item => item.bullet)?.bullet;

            const settings = custom?.settings || null;

            const order = forceOrder
                ? index
                : Number.isInteger(custom?.order)
                    ? custom.order
                    : index;

            let textIndent = 5;
            let markerIndent = 1.5;
            let markerHeight = 0;
            let spacing = 0.3;

            if (settings) {

                const size = clamp(settings.size, 6, 32, 12);
                const indent = clamp(settings.indent, -20, 60, 18);

                markerHeight = settings.shape === "none"
                    ? 0
                    : size * PIXEL_TO_MM;

                spacing = clamp(
                    settings.spacing,
                    -10,
                    30,
                    4
                ) * PIXEL_TO_MM;

                markerIndent =
                    Math.min(0, indent) * PIXEL_TO_MM;

                if (settings.shape === "none") {

                    textIndent = markerIndent;

                } else {

                    let markerWidth = markerHeight;

                    if (
                        settings.shape === "numbered" ||
                        settings.shape === "alphabetical"
                    ) {

                        pdf.setFont("helvetica", "normal");
                        pdf.setFontSize(size * 0.75);

                        markerWidth = pdf.getTextWidth(
                            getMarker(settings.shape, order)
                        );

                    }

                    textIndent = markerIndent + Math.max(
                        Math.max(0, indent) * PIXEL_TO_MM,
                        markerWidth + 1.6
                    );

                }

            }

            const layout = getParagraphLayout(
                value,
                {
                    indent: textIndent
                }
            );

            const bulletAlignment =
                getParagraphAlignment(value);

            const lines = wrapText(
                value,
                layout.normalWidth,
                BODY_SIZE,
                layout.firstWidth
            );

            lines.forEach((line, lineIndex) => {

                const metrics = getLineMetrics(
                    line,
                    BODY_SIZE,
                    LINE_HEIGHT
                );

                const baselineOffset = Math.max(
                    metrics.baselineOffset,
                    lineIndex === 0 ? markerHeight : 0
                );

                const hasCustomHeight = line.some(
                    item =>
                        item.styles?.lineHeight !== undefined
                );

                const lineHeight = Math.max(
                    metrics.lineHeight,
                    hasCustomHeight
                        ? Math.max(
                            baselineOffset * 0.8,
                            lineIndex === 0 ? markerHeight : 0
                        )
                        : baselineOffset * 1.25 + 0.4
                );

                ensureSpace(lineHeight);

                const baseline = y + baselineOffset;

                if (lineIndex === 0) {

                    if (settings) {

                        drawCustomMarker(
                            settings,
                            order,
                            LEFT_MARGIN +
                                markerIndent +
                                bulletAlignment.leftIndent,
                            baseline
                        );

                    } else {

                        drawLine(
                            richText("\u2022"),
                            LEFT_MARGIN +
                                markerIndent +
                                bulletAlignment.leftIndent,
                            baseline,
                            BODY_SIZE
                        );

                    }

                }

                drawAlignedLine(
                    line,
                    layout,
                    lineIndex,
                    lines.length,
                    baseline,
                    BODY_SIZE
                );

                y += lineHeight;

            });

            const bulletGap = settings
                ? spacing + getParagraphGap(value, 0)
                : getParagraphGap(value, spacing);

            y = Math.max(
                TOP_MARGIN,
                y + bulletGap
            );

        }

        function writeDescription(value) {

            getLines(value).forEach((line, index) => {
                writeBullet(line, index);
            });

        }

        // =================================
        // LABEL AND VALUE
        // =================================

        function writeLabelValue(label, value) {

            label = trimText(label);
            value = trimText(value);

            const formatted = applyDefaultStyle(
                label,
                { bold: true }
            );

            if (!hasText(label)) {
                writeText(value);
                return;
            }

            if (!hasText(value)) {
                writeText(formatted);
                return;
            }

            writeText([
                ...formatted,
                ...richText(": ", { bold: true }),
                ...value
            ], {
                spacing: 0.4
            });

        }

        function writeTwoSided(leftText, rightText) {

            const left = applyDefaultStyle(
                leftText,
                { bold: true }
            );

            if (!hasText(left) && !hasText(rightText)) return;

            if (
                hasParagraphAlignment(left) ||
                hasParagraphAlignment(rightText)
            ) {

                writeText(left, {
                    spacing: 0
                });

                writeText(rightText, {
                    align: "right",
                    spacing: 0.5
                });

                return;

            }

            const leftWidth = measureText(left);
            const rightWidth = measureText(rightText);

            if (
                leftWidth + rightWidth + 5 <= CONTENT_WIDTH &&
                !plainText(left).includes("\n") &&
                !plainText(rightText).includes("\n")
            ) {

                const metrics = getLineMetrics([
                    ...left,
                    ...rightText
                ]);

                ensureSpace(metrics.lineHeight);

                const baseline = y + metrics.baselineOffset;

                drawLine(left, LEFT_MARGIN, baseline);

                drawLine(
                    rightText,
                    RIGHT_EDGE - rightWidth,
                    baseline
                );

                y += metrics.lineHeight;

                advanceGap(
                    getParagraphGap(
                        [...left, ...rightText],
                        0.5
                    )
                );

            } else {

                writeText(left, { spacing: 0 });

                writeText(rightText, {
                    align: "right",
                    spacing: 0.5
                });

            }

        }

        // =================================
        // PERSONAL INFORMATION
        // =================================

        writeText(uppercase(data.fullName), {
            fontSize: 21,
            fontStyle: "bold",
            align: "center",
            lineHeight: 8.5,
            spacing: 1
        });

        writeText(data.jobTitle, {
            fontSize: 11,
            fontStyle: "bold",
            align: "center"
        });

        writeText(joinValues([
            data.email,
            data.phone,
            data.location
        ], "     |     "), {
            fontSize: 10,
            align: "center",
            lineHeight: 4
        });

        writeText(joinValues([
            data.linkedin,
            data.portfolio
        ], "     |     "), {
            fontSize: 10,
            align: "center",
            lineHeight: 4
        });

        y += 2;

        // =================================
        // CAREER OBJECTIVE
        // =================================

        function renderSummary() {

            if (!hasText(data.summary)) return;

            writeHeading("Career Objective");
            writeText(data.summary);

        }

        // =================================
        // TECHNICAL SKILLS
        // =================================

        function renderSkills() {

            if (!hasText(data.skills)) return;

            writeHeading("Technical Skills");

            getLines(data.skills).forEach(line => {

                const colon = line.findIndex(
                    item => item.character === ":"
                );

                if (colon > 0) {

                    writeLabelValue(
                        line.slice(0, colon),
                        line.slice(colon + 1)
                    );

                } else {

                    writeText(line, { spacing: 0.4 });

                }

            });

        }

        // =================================
        // PROJECTS
        // =================================

        function renderProjects() {

            if (!data.projects.length) return;

            writeHeading("Projects");

            data.projects.forEach((project, index) => {

                ensureSpace(14);

                const name = applyDefaultStyle(
                    project.name,
                    { bold: true }
                );

                const technologies = applyDefaultStyle(
                    project.technologies,
                    { bold: true, italic: true }
                );

                const heading = joinValues([
                    name,
                    technologies
                ]);

                if (
                    hasText(name) &&
                    !hasParagraphAlignment(name) &&
                    !hasParagraphAlignment(technologies) &&
                    !plainText(heading).includes("\n") &&
                    measureText(heading) <= CONTENT_WIDTH
                ) {

                    writeText(heading, { spacing: 0.3 });

                } else {

                    writeText(name, { spacing: 0 });

                    writeText(project.technologies, {
                        fontStyle: "italic",
                        spacing: 0.3
                    });

                }

                writeDescription(project.description);

                writeText(project.link, {
                    fontSize: 9.5,
                    spacing: 0.3,
                    indent: 5
                });

                applyEntryGap(
                    "previewProjects",
                    index,
                    data.projects.length,
                    1
                );

            });

        }

        // =================================
        // WORK EXPERIENCE
        // =================================

        function renderExperience() {

            if (!data.experience.length) return;

            writeHeading(
                allInternships(data)
                    ? "Internships"
                    : "Work Experience"
            );

            data.experience.forEach((item, index) => {

                ensureSpace(14);

                writeTwoSided(
                    joinValues([
                        item.role,
                        item.company
                    ], " - "),
                    joinValues([
                        item.startDate,
                        item.endDate
                    ], " - ")
                );

                writeDescription(item.description);

                applyEntryGap(
                    "previewExperience",
                    index,
                    data.experience.length,
                    1
                );

            });

        }

        // =================================
        // EDUCATION
        // =================================

        function renderEducation() {

            if (!data.education.length) return;

            writeHeading("Education");

            data.education.forEach((item, index) => {

                ensureSpace(15);

                writeTwoSided(
                    item.degree,
                    joinValues([
                        item.startYear,
                        item.endYear
                    ], " - ")
                );

                writeText(item.school, { spacing: 0 });

                const lines = getLines(item.description);

                if (
                    lines.some(line =>
                        line.some(character => character.bullet)
                    )
                ) {

                    lines.forEach((line, index) => {

                        if (line.some(character => character.bullet)) {
                            writeBullet(line, index);
                        } else {
                            writeText(line, { spacing: 0.5 });
                        }

                    });

                } else {

                    writeText(item.description, { spacing: 0.5 });

                }

                applyEntryGap(
                    "previewEducation",
                    index,
                    data.education.length,
                    0.8
                );

            });

        }

        // =================================
        // CERTIFICATIONS
        // =================================

        function renderCertifications() {

            if (!data.certifications.length) return;

            writeHeading("Certifications");

            data.certifications.forEach((item, index) => {

                const details = joinValues([
                    item.name,
                    item.organization
                ], " - ");

                if (hasText(item.date)) {

                    details.push(
                        ...richText(" ("),
                        ...item.date,
                        ...richText(")")
                    );

                }

                const certificateBullet =
                    item.name.find(character =>
                        character.bullet
                    )?.bullet;

                const formattedDetails = details.map(
                    character => ({

                        ...character,

                        bullet: certificateBullet
                            ? {
                                settings: certificateBullet.settings,
                                order: index
                            }
                            : null

                    })
                );

                writeBullet(
                    formattedDetails,
                    index,
                    true
                );

                writeText(item.link, {
                    fontSize: 9.5,
                    indent: 5,
                    spacing: 0.3
                });

                applyEntryGap(
                    "previewCertifications",
                    index,
                    data.certifications.length,
                    0
                );

            });

        }

        // =================================
        // LANGUAGES
        // =================================

        function renderLanguages() {

            if (!data.languages.length) return;

            writeHeading("Languages");

            const customAlignment = data.languages.some(item =>

                hasParagraphAlignment(item.name) ||
                hasParagraphAlignment(item.level)

            );

            if (customAlignment) {

                data.languages.forEach(item => {

                    writeText(
                        joinValues(
                            [item.name, item.level],
                            " - "
                        ),
                        {
                            spacing: 0.4
                        }
                    );

                });

                return;

            }

            const gap = 8;
            const width = (CONTENT_WIDTH - gap) / 2;

            for (let i = 0; i < data.languages.length; i += 2) {

                const first = data.languages[i];
                const second = data.languages[i + 1];

                const left = wrapText(
                    joinValues([first.name, first.level], " - "),
                    width
                );

                const right = second
                    ? wrapText(
                        joinValues([second.name, second.level], " - "),
                        width
                    )
                    : [];

                const count = Math.max(left.length, right.length);

                for (let j = 0; j < count; j++) {

                    const leftLine = left[j] || [];
                    const rightLine = right[j] || [];

                    const metrics = getLineMetrics([
                        ...leftLine,
                        ...rightLine
                    ]);

                    ensureSpace(metrics.lineHeight);

                    const baseline = y + metrics.baselineOffset;

                    drawLine(leftLine, LEFT_MARGIN, baseline);

                    drawLine(
                        rightLine,
                        LEFT_MARGIN + width + gap,
                        baseline
                    );

                    y += metrics.lineHeight;

                }

                advanceGap(
                    getParagraphGap(
                        [...left.flat(), ...right.flat()],
                        0
                    )
                );

            }

        }

        // =================================
        // CUSTOM SECTIONS
        // =================================

        function renderCustomSection(id) {

            const section = data.customSections.find(
                item => item.id === id
            );

            if (
                !section ||
                !hasText(section.title) ||
                !section.entries.length
            ) return;

            writeHeading(section.title);

            section.entries.forEach((entry, index) => {

                ensureSpace(14);

                writeTwoSided(entry.title, entry.date);

                writeText(entry.subtitle, {
                    spacing: 0.3
                });

                writeDescription(entry.description);

                applyEntryGap(
                    section.id,
                    index,
                    section.entries.length,
                    1
                );

            });

        }

        // =================================
        // SECTION ORDER AND VISIBILITY
        // =================================

        const renderers = {
            summaryPreviewSection: renderSummary,
            skillsPreviewSection: renderSkills,
            projectsPreviewSection: renderProjects,
            experiencePreviewSection: renderExperience,
            educationPreviewSection: renderEducation,
            certificationsPreviewSection: renderCertifications,
            languagesPreviewSection: renderLanguages
        };

        const available = new Map(
            getAvailableSections(data).map(
                section => [section.id, section]
            )
        );

        const hidden = new Set(settings.hiddenSections);

        settings.sectionOrder.forEach(id => {

            const section = available.get(id);

            if (!section || !section.hasContent || hidden.has(id)) {
                return;
            }

            if (renderers[id]) {
                renderers[id]();
            } else if (section.key === "custom") {
                renderCustomSection(id);
            }

        });

        const fileName = (
            title.value.trim() ||
            plainText(data.fullName)
        ).replace(/[<>:"/\\|?*]/g, "")
            .replace(/\s+/g, "_");

        return {
            pdf,
            fileName: (fileName || "Resume") + "_ATS.pdf"
        };

    }

    // =====================================
    // ATS PREVIEW STYLES
    // =====================================

    function addATSManagerStyles() {

        if (document.getElementById("atsManagerStyles")) return;

        const style = document.createElement("style");

        style.id = "atsManagerStyles";

        style.textContent = `

            #atsPDFPreviewModal {
                position: fixed !important;
                inset: 0 !important;
                width: 100% !important;
                height: 100vh !important;
                height: 100dvh !important;
                z-index: 99999 !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                padding: 16px !important;
                margin: 0 !important;
                transform: none !important;
                overflow: hidden !important;
                background: rgba(15,23,42,.65);
                box-sizing: border-box;
            }

            #atsPDFPreviewModal * {
                box-sizing: border-box;
            }

            #atsPDFPreviewModal .ats-preview-modal {
                position: relative !important;
                inset: auto !important;
                transform: none !important;
                width: 100% !important;
                max-width: 1450px !important;
                height: 100% !important;
                max-height: 100% !important;
                min-width: 0 !important;
                min-height: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
                display: flex !important;
                flex-direction: column !important;
                overflow: hidden !important;
                background: #ffffff;
                border-radius: 12px;
                box-shadow: 0 20px 60px rgba(0,0,0,.2);
            }

            #atsPDFPreviewModal .ats-preview-header,
            #atsPDFPreviewModal .ats-preview-info,
            #atsPDFPreviewModal .ats-preview-footer {
                position: relative !important;
                inset: auto !important;
                display: flex !important;
                justify-content: space-between;
                align-items: center;
                flex: 0 0 auto !important;
                width: 100%;
                margin: 0;
                padding: 14px 20px;
                background: #ffffff;
                border-bottom: 1px solid #e2e8f0;
            }

            #atsPDFPreviewModal .ats-preview-heading {
                min-width: 0;
            }

            #atsPDFPreviewModal .ats-preview-heading h2 {
                margin: 5px 0;
                font-size: 21px;
                color: #182238;
            }

            #atsPDFPreviewModal .ats-preview-heading p,
            #atsPDFPreviewModal .ats-preview-note p {
                margin: 4px 0;
                font-size: 12px;
                color: #64748b;
            }

            #atsPDFPreviewModal .ats-preview-tag {
                font-size: 11px;
                color: #16845b;
                font-weight: 700;
            }

            #atsPDFPreviewModal .ats-preview-close {
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
                width: 36px;
                height: 36px;
                padding: 0;
                border: none;
                border-radius: 6px;
                background: #f1f5f9;
                color: #334155;
                font-size: 26px;
                cursor: pointer;
            }

            #atsPDFPreviewModal .ats-preview-close:hover {
                background: #fee2e2;
                color: #dc2626;
            }

            #atsPDFPreviewModal .ats-preview-info {
                padding: 12px 20px;
                font-size: 12px;
            }

            #atsPDFPreviewModal .ats-preview-details {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 14px;
            }

            #atsPDFPreviewModal .ats-preview-new-tab {
                color: #2563eb;
                text-decoration: none;
                font-weight: 600;
                white-space: nowrap;
            }

            #atsPDFPreviewModal .ats-editor-layout {
                position: relative !important;
                inset: auto !important;
                display: grid !important;
                grid-template-columns: 310px minmax(0,1fr);
                grid-template-rows: minmax(0,1fr);
                flex: 1 1 0 !important;
                width: 100% !important;
                height: auto !important;
                min-width: 0 !important;
                min-height: 0 !important;
                margin: 0 !important;
                padding: 0 !important;
                overflow: hidden !important;
                background: #eef2f7;
            }

            #atsPDFPreviewModal .ats-section-manager {
                position: relative !important;
                inset: auto !important;
                transform: none !important;
                display: block !important;
                width: 100% !important;
                height: 100% !important;
                min-width: 0 !important;
                min-height: 0 !important;
                max-width: 100% !important;
                max-height: none !important;
                margin: 0 !important;
                padding: 18px !important;
                overflow-x: hidden !important;
                overflow-y: auto !important;
                background: #ffffff;
                border-right: 1px solid #e2e8f0;
                color: #1e293b;
            }

            #atsPDFPreviewModal .ats-manager-heading h3 {
                margin: 0 0 6px;
                font-size: 16px;
            }

            #atsPDFPreviewModal .ats-manager-heading p {
                margin: 0 0 16px;
                color: #64748b;
                font-size: 12px;
                line-height: 1.6;
            }

            #atsPDFPreviewModal .ats-manager-fixed {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 12px;
                margin-bottom: 14px;
                border: 1px solid #e2e8f0;
                background: #f8fafc;
                border-radius: 8px;
                font-size: 12px;
                font-weight: 600;
            }

            #atsPDFPreviewModal .ats-manager-fixed small {
                color: #64748b;
                font-weight: 400;
            }

            #atsPDFPreviewModal #atsSectionList {
                display: flex;
                flex-direction: column;
                width: 100%;
                min-width: 0;
                gap: 8px;
            }

            #atsPDFPreviewModal .ats-manager-item {
                display: flex;
                align-items: center;
                width: 100%;
                min-width: 0;
                gap: 8px;
                padding: 10px 8px;
                border: 1px solid #e2e8f0;
                border-radius: 8px;
                background: #ffffff;
            }

            #atsPDFPreviewModal .ats-manager-item.is-hidden {
                background: #f8fafc;
                opacity: .7;
            }

            #atsPDFPreviewModal .ats-manager-item.is-dragging {
                opacity: .4;
            }

            #atsPDFPreviewModal .ats-manager-item.drag-over {
                border-color: #2563eb;
                background: #eff6ff;
            }

            #atsPDFPreviewModal .ats-manager-grip {
                flex-shrink: 0;
                color: #94a3b8;
                cursor: grab;
                font-size: 18px;
                user-select: none;
            }

            #atsPDFPreviewModal .ats-manager-label {
                flex: 1;
                min-width: 0;
                overflow-wrap: anywhere;
            }

            #atsPDFPreviewModal .ats-manager-label strong {
                display: block;
                font-size: 12px;
                color: #334155;
            }

            #atsPDFPreviewModal .ats-manager-label small {
                display: block;
                margin-top: 3px;
                font-size: 10px;
                color: #64748b;
            }

            #atsPDFPreviewModal .ats-manager-controls {
                display: flex;
                flex-shrink: 0;
                gap: 4px;
            }

            #atsPDFPreviewModal .ats-manager-control {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 27px;
                height: 28px;
                padding: 0;
                border: 1px solid #dbe3ef;
                border-radius: 5px;
                background: #ffffff;
                color: #334155;
                cursor: pointer;
            }

            #atsPDFPreviewModal .ats-manager-control:hover {
                background: #eff6ff;
                border-color: #93c5fd;
            }

            #atsPDFPreviewModal button:disabled {
                opacity: .4;
                cursor: not-allowed;
            }

            #atsPDFPreviewModal .ats-manager-visibility {
                flex-shrink: 0;
                width: 16px;
                height: 16px;
                accent-color: #2563eb;
            }

            #atsPDFPreviewModal .ats-manager-actions {
                display: flex;
                flex-direction: column;
                gap: 8px;
                margin-top: 18px;
            }

            #atsPDFPreviewModal .ats-manager-action {
                width: 100%;
                padding: 10px 12px;
                border: 1px solid #dbe3ef;
                border-radius: 7px;
                background: #ffffff;
                color: #334155;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
            }

            #atsPDFPreviewModal .ats-manager-action:hover {
                background: #f1f5f9;
            }

            #atsPDFPreviewModal .ats-manager-action.primary,
            #atsPDFPreviewModal .ats-preview-download {
                background: #2563eb;
                border-color: #2563eb;
                color: #ffffff;
            }

            #atsPDFPreviewModal #atsSettingsStatus {
                margin: 12px 0 0;
                font-size: 11px;
                line-height: 1.5;
                color: #16845b;
            }

            #atsPDFPreviewModal #atsSettingsStatus.error {
                color: #dc2626;
            }

            #atsPDFPreviewModal .ats-preview-body {
                position: relative !important;
                inset: auto !important;
                transform: none !important;
                display: flex !important;
                flex-direction: column !important;
                width: 100% !important;
                height: 100% !important;
                min-width: 0 !important;
                min-height: 0 !important;
                max-width: 100% !important;
                max-height: 100% !important;
                padding: 0 !important;
                margin: 0 !important;
                overflow: hidden !important;
                background: #e2e8f0;
            }

            #atsPDFPreviewModal #atsPDFFrame {
                position: relative !important;
                inset: auto !important;
                display: block !important;
                flex: 1 1 0 !important;
                width: 100% !important;
                height: 100% !important;
                min-width: 0 !important;
                min-height: 0 !important;
                max-width: 100% !important;
                max-height: 100% !important;
                padding: 0 !important;
                margin: 0 !important;
                border: none !important;
                border-radius: 0 !important;
                background: #e2e8f0;
            }

            #atsPDFPreviewModal #atsPreviewLoading {
                position: absolute !important;
                inset: 0 !important;
                z-index: 5;
                display: flex;
                align-items: center;
                justify-content: center;
                background: rgba(241,245,249,.94);
                color: #334155;
                font-size: 14px;
                font-weight: 600;
                padding: 20px;
                text-align: center;
            }

            #atsPDFPreviewModal #atsPreviewLoading[hidden] {
                display: none !important;
            }

            #atsPDFPreviewModal .ats-preview-footer {
                border-top: 1px solid #e2e8f0;
                border-bottom: none;
            }

            #atsPDFPreviewModal .ats-preview-note {
                min-width: 0;
            }

            #atsPDFPreviewModal .ats-preview-note strong {
                font-size: 13px;
            }

            #atsPDFPreviewModal .ats-preview-actions {
                display: flex;
                align-items: center;
                flex-shrink: 0;
                gap: 10px;
            }

            #atsPDFPreviewModal .ats-preview-cancel,
            #atsPDFPreviewModal .ats-preview-download {
                padding: 10px 16px;
                border-radius: 7px;
                border: 1px solid #dbe3ef;
                font-size: 13px;
                font-weight: 600;
                cursor: pointer;
            }

            #atsPDFPreviewModal .ats-preview-cancel {
                background: #ffffff;
                color: #334155;
            }

            #atsPDFPreviewModal .ats-preview-download {
                border-color: #2563eb;
            }

            @media (max-width: 1000px) {

                #atsPDFPreviewModal {
                    padding: 10px !important;
                }

                #atsPDFPreviewModal .ats-editor-layout {
                    grid-template-columns: 260px minmax(0,1fr);
                }

            }

            @media (max-width: 650px) {

                #atsPDFPreviewModal {
                    padding: 5px !important;
                }

                #atsPDFPreviewModal .ats-editor-layout {
                    display: flex !important;
                    flex-direction: column;
                }

                #atsPDFPreviewModal .ats-section-manager {
                    flex: 0 0 35%;
                    max-height: 35% !important;
                    padding: 12px !important;
                    border-right: none;
                    border-bottom: 1px solid #e2e8f0;
                }

                #atsPDFPreviewModal .ats-preview-body {
                    flex: 1 1 0 !important;
                    min-height: 0 !important;
                }

                #atsPDFPreviewModal .ats-preview-note {
                    display: none;
                }

                #atsPDFPreviewModal .ats-preview-header,
                #atsPDFPreviewModal .ats-preview-info,
                #atsPDFPreviewModal .ats-preview-footer {
                    padding: 10px;
                }

                #atsPDFPreviewModal .ats-preview-heading h2 {
                    font-size: 16px;
                }

                #atsPDFPreviewModal .ats-preview-heading p {
                    display: none;
                }

                #atsPDFPreviewModal .ats-preview-actions {
                    margin-left: auto;
                }

            }

        `;

        document.head.appendChild(style);

    }

    // =====================================
    // ATS PREVIEW STATE
    // =====================================

    let modal = null;
    let currentBlob = null;
    let currentURL = null;
    let currentFileName = "";
    let previewTimer = null;
    let generation = 0;
    let previousOverflow = "";
    let previousFocus = null;
    let draggedId = null;

    function getElement(id) {
        return modal?.querySelector("#" + id);
    }

    function releaseURL(url) {

        if (!url) return;

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 60000);

    }

    function setStatus(message, error = false) {

        const status = getElement("atsSettingsStatus");

        if (!status) return;

        status.textContent = message;
        status.classList.toggle("error", error);

    }

    // =====================================
    // SECTION MANAGER
    // =====================================

    function moveSection(id, direction) {

        const order = atsSettings.sectionOrder;
        const index = order.indexOf(id);
        const target = index + direction;

        if (
            index < 0 ||
            target < 0 ||
            target >= order.length
        ) return;

        [order[index], order[target]] = [
            order[target],
            order[index]
        ];

        settingsChanged();

    }

    function createControl(text, label, handler) {

        const control = document.createElement("button");

        control.type = "button";
        control.className = "ats-manager-control";
        control.textContent = text;
        control.title = label;
        control.setAttribute("aria-label", label);

        control.addEventListener("click", handler);

        return control;

    }

    function renderSectionManager() {

        const list = getElement("atsSectionList");

        if (!list) return;

        list.replaceChildren();

        const available = new Map(
            getAvailableSections().map(
                section => [section.id, section]
            )
        );

        atsSettings.sectionOrder.forEach((id, index) => {

            const section = available.get(id);

            if (!section) return;

            const hidden = atsSettings.hiddenSections.includes(id);

            const row = document.createElement("div");

            row.className = "ats-manager-item";
            row.dataset.sectionId = id;
            row.classList.toggle("is-hidden", hidden);

            const grip = document.createElement("span");

            grip.className = "ats-manager-grip";
            grip.textContent = "⠿";
            grip.title = "Drag to reorder";
            grip.draggable = true;

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.className = "ats-manager-visibility";
            checkbox.checked = !hidden;

            checkbox.setAttribute(
                "aria-label",
                "Show " + section.name
            );

            checkbox.addEventListener("change", () => {

                if (checkbox.checked) {

                    atsSettings.hiddenSections =
                        atsSettings.hiddenSections.filter(
                            item => item !== id
                        );

                } else {

                    if (!atsSettings.hiddenSections.includes(id)) {
                        atsSettings.hiddenSections.push(id);
                    }

                }

                settingsChanged();

            });

            const label = document.createElement("div");

            label.className = "ats-manager-label";

            const name = document.createElement("strong");

            name.textContent = section.name;

            const description = document.createElement("small");

            description.textContent = !section.hasContent
                ? "No content"
                : hidden
                    ? "Hidden from ATS PDF"
                    : "Included in ATS PDF";

            label.append(name, description);

            const controls = document.createElement("div");

            controls.className = "ats-manager-controls";

            const up = createControl(
                "↑",
                "Move section up",
                () => moveSection(id, -1)
            );

            const down = createControl(
                "↓",
                "Move section down",
                () => moveSection(id, 1)
            );

            up.disabled = index === 0;

            down.disabled =
                index === atsSettings.sectionOrder.length - 1;

            controls.append(up, down);

            row.append(grip, checkbox, label, controls);

            // Drag and drop section order.

            grip.addEventListener("dragstart", event => {

                draggedId = id;

                row.classList.add("is-dragging");

                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", id);

            });

            grip.addEventListener("dragend", () => {

                draggedId = null;

                list.querySelectorAll(".ats-manager-item")
                    .forEach(item => {

                        item.classList.remove(
                            "is-dragging",
                            "drag-over"
                        );

                    });

            });

            row.addEventListener("dragover", event => {

                if (!draggedId || draggedId === id) return;

                event.preventDefault();

                row.classList.add("drag-over");

            });

            row.addEventListener("dragleave", () => {

                row.classList.remove("drag-over");

            });

            row.addEventListener("drop", event => {

                event.preventDefault();

                row.classList.remove("drag-over");

                if (!draggedId || draggedId === id) return;

                const order = atsSettings.sectionOrder;

                const from = order.indexOf(draggedId);
                const to = order.indexOf(id);

                if (from < 0 || to < 0) return;

                const moved = order.splice(from, 1)[0];

                order.splice(to, 0, moved);

                draggedId = null;

                settingsChanged();

            });

            list.appendChild(row);

        });

    }

    function settingsChanged() {

        const saved = saveATSSettings();

        renderSectionManager();

        setStatus(
            saved
                ? "ATS settings saved."
                : "Settings could not be saved.",
            !saved
        );

        schedulePreview();

    }

    // =====================================
    // COPY NORMAL RESUME ORDER
    // =====================================

    function copyNormalResumeOrder() {

        const user = typeof getCurrentUser === "function"
            ? getCurrentUser()
            : null;

        const resumeId = new URLSearchParams(
            window.location.search
        ).get("id") || "current";

        let normalOrder = [];

        try {

            const key = "resumex_custom_" +
                (user?.id || "guest") + "_" + resumeId;

            const custom = JSON.parse(
                localStorage.getItem(key) || "null"
            );

            if (Array.isArray(custom?.sectionOrder)) {
                normalOrder = custom.sectionOrder;
            }

        } catch (error) {
            normalOrder = [];
        }

        const valid = new Set(
            getAvailableSections().map(section => section.id)
        );

        const aliases = {
            summary: "summaryPreviewSection",
            education: "educationPreviewSection",
            experience: "experiencePreviewSection",
            skills: "skillsPreviewSection",
            projects: "projectsPreviewSection",
            certifications: "certificationsPreviewSection",
            languages: "languagesPreviewSection"
        };

        normalOrder = normalOrder.map(
            id => aliases[id] || id
        ).filter(id => valid.has(id));

        if (!normalOrder.length) {

            normalOrder = Array.from(
                preview.querySelectorAll(".preview-section[id]")
            ).map(element => element.id)
                .filter(id => valid.has(id));

        }

        atsSettings.sectionOrder = Array.from(new Set([
            ...normalOrder,
            ...atsSettings.sectionOrder
        ]));

        settingsChanged();

    }

    // =====================================
    // GENERATE LIVE ATS PREVIEW
    // =====================================

    function schedulePreview() {

        if (!modal) return;

        clearTimeout(previewTimer);

        const request = ++generation;

        const loading = getElement("atsPreviewLoading");
        const confirm = getElement("confirmATSDownload");
        const newTab = getElement("openATSNewTab");

        confirm.disabled = true;

        loading.hidden = false;
        loading.textContent = "Preparing ATS PDF preview...";

        newTab.removeAttribute("href");

        previewTimer = setTimeout(async () => {

            try {

                const settings = {
                    sectionOrder: [...atsSettings.sectionOrder],
                    hiddenSections: [...atsSettings.hiddenSections]
                };

                const result = await generateATSPDF(settings);

                if (!modal || request !== generation) return;

                const blob = result.pdf.output("blob");
                const url = URL.createObjectURL(blob);

                releaseURL(currentURL);

                currentBlob = blob;
                currentURL = url;
                currentFileName = result.fileName;

                getElement("atsPDFFrame").src = url;

                getElement("openATSNewTab").href = url;

                const count = result.pdf.getNumberOfPages();

                getElement("atsPageCount").textContent =
                    count + (count === 1 ? " Page" : " Pages");

                loading.hidden = true;

                confirm.disabled = false;

            } catch (error) {

                if (!modal || request !== generation) return;

                loading.hidden = false;

                loading.textContent =
                    error.message || "Unable to generate ATS PDF.";

                confirm.disabled = true;

                console.error("ResumeX ATS PDF:", error);

            }

        }, 250);

    }

    // =====================================
    // DOWNLOAD EXACT PREVIEW PDF
    // =====================================

    function downloadCurrentPDF() {

        if (!currentBlob || !currentURL) return;

        const anchor = document.createElement("a");

        anchor.href = currentURL;
        anchor.download = currentFileName || "Resume_ATS.pdf";

        document.body.appendChild(anchor);

        anchor.click();
        anchor.remove();

        setStatus("ATS PDF download started.");

    }

    // =====================================
    // CLOSE PREVIEW
    // =====================================

    function closePreview() {

        if (!modal) return;

        generation++;

        clearTimeout(previewTimer);

        releaseURL(currentURL);

        currentURL = null;
        currentBlob = null;
        currentFileName = "";

        modal.remove();
        modal = null;

        document.body.style.overflow = previousOverflow;

        document.removeEventListener("keydown", handleEscape);

        if (previousFocus?.isConnected) {
            previousFocus.focus();
        }

    }

    function handleEscape(event) {

        if (event.key === "Escape" && modal) {
            closePreview();
        }

    }

    // =====================================
    // OPEN ATS PREVIEW
    // =====================================

    function openPreview() {

        if (modal) return;

        if (!hasText(getValue("fullName"))) {

            alert("Please enter your full name.");

            return;

        }

        atsSettings = loadATSSettings();

        addATSManagerStyles();

        previousOverflow = document.body.style.overflow;
        previousFocus = document.activeElement;

        document.body.style.overflow = "hidden";

        modal = document.createElement("div");

        modal.id = "atsPDFPreviewModal";
        modal.className = "ats-preview-overlay";

        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-labelledby", "atsPreviewTitle");

        modal.innerHTML = `

            <section class="ats-preview-modal">

                <header class="ats-preview-header">

                    <div class="ats-preview-heading">

                        <span class="ats-preview-tag">
                            RESUMEX ATS EXPORT
                        </span>

                        <h2 id="atsPreviewTitle">
                            ATS PDF Preview
                        </h2>

                        <p>
                            Customize your ATS resume before downloading.
                        </p>

                    </div>

                    <button
                        type="button"
                        id="closeATSPreview"
                        class="ats-preview-close"
                        aria-label="Close preview"
                    >
                        &times;
                    </button>

                </header>

                <div class="ats-preview-info">

                    <div class="ats-preview-details">

                        <span>A4 Document</span>

                        <span id="atsPageCount">
                            Preparing...
                        </span>

                        <span>Text-Based PDF</span>

                    </div>

                    <a
                        id="openATSNewTab"
                        class="ats-preview-new-tab"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Open in New Tab
                    </a>

                </div>

                <div class="ats-editor-layout">

                    <aside class="ats-section-manager">

                        <div class="ats-manager-heading">

                            <h3>ATS Section Manager</h3>

                            <p>
                                Reorder sections or hide sections
                                independently from your normal resume.
                            </p>

                        </div>

                        <div class="ats-manager-fixed">

                            <span>Personal Information</span>

                            <small>Fixed</small>

                        </div>

                        <div id="atsSectionList"></div>

                        <div class="ats-manager-actions">

                            <button
                                type="button"
                                id="copyNormalSectionOrder"
                                class="ats-manager-action"
                            >
                                Copy Normal Resume Order
                            </button>

                            <button
                                type="button"
                                id="showAllATSSections"
                                class="ats-manager-action"
                            >
                                Show All Sections
                            </button>

                            <button
                                type="button"
                                id="resetATSSectionOrder"
                                class="ats-manager-action"
                            >
                                Reset ATS Settings
                            </button>

                            <button
                                type="button"
                                id="refreshATSPreview"
                                class="ats-manager-action primary"
                            >
                                Refresh Preview
                            </button>

                        </div>

                        <p id="atsSettingsStatus"></p>

                    </aside>

                    <main class="ats-preview-body">

                        <div id="atsPreviewLoading">
                            Preparing ATS PDF preview...
                        </div>

                        <iframe
                            id="atsPDFFrame"
                            title="ATS Resume PDF Preview"
                        ></iframe>

                    </main>

                </div>

                <footer class="ats-preview-footer">

                    <div class="ats-preview-note">

                        <strong>Selectable Text PDF</strong>

                        <p>
                            Includes advanced text formatting
                            and custom bullet styles.
                        </p>

                    </div>

                    <div class="ats-preview-actions">

                        <button
                            type="button"
                            id="cancelATSPreview"
                            class="ats-preview-cancel"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            id="confirmATSDownload"
                            class="ats-preview-download"
                            disabled
                        >
                            Download ATS PDF
                        </button>

                    </div>

                </footer>

            </section>

        `;

        document.body.appendChild(modal);

        getElement("closeATSPreview")
            .addEventListener("click", closePreview);

        getElement("cancelATSPreview")
            .addEventListener("click", closePreview);

        getElement("confirmATSDownload")
            .addEventListener("click", downloadCurrentPDF);

        getElement("copyNormalSectionOrder")
            .addEventListener("click", copyNormalResumeOrder);

        getElement("showAllATSSections")
            .addEventListener("click", () => {

                atsSettings.hiddenSections = [];

                settingsChanged();

            });

        getElement("resetATSSectionOrder")
            .addEventListener("click", () => {

                atsSettings = getDefaultSettings();

                settingsChanged();

            });

        getElement("refreshATSPreview")
            .addEventListener("click", schedulePreview);

        modal.addEventListener("click", event => {

            if (event.target === modal) {
                closePreview();
            }

        });

        document.addEventListener("keydown", handleEscape);

        renderSectionManager();

        setStatus("ATS settings loaded.");

        schedulePreview();

        getElement("closeATSPreview").focus();

    }

    // =====================================
    // FORMATTING CHANGE SUPPORT
    // =====================================

    document.addEventListener(
        "resumex:formatting-changed",
        () => {

            if (modal) schedulePreview();

        }
    );

    // =====================================
    // INITIALIZATION
    // =====================================

    button.addEventListener("click", openPreview);


})();