/* =====================================
   RESUMEX - TEMPLATE AND CUSTOMIZATION
   DYNAMIC CUSTOM SECTIONS - PHASE 14.14
===================================== */

const templateUser = getCurrentUser();
const templateParams = new URLSearchParams(window.location.search);
const templateResumeId = templateParams.get("id");

// =====================================
// 1. AVAILABLE TEMPLATES
// =====================================

const resumeTemplates = {
    orange: "Orange Profile",
    navy: "Navy Sidebar",
    teal: "Teal Fresher",
    blue: "Blue Programmer",
    charcoal: "Charcoal Timeline",
    classic: "Classic Lines",
    purple: "Purple Designer",
    paper: "Fresher Navy",
    minimal: "Minimal Orange",
    diagonal: "Dark Diagonal"
};

// =====================================
// 2. TEMPLATE LAYOUTS
// =====================================

const resumeLayouts = {

    orange: {
        side: "right",
        topBlocks: [],
        sideBlocks: ["contactBox", "photoBox"],
        sideSections: [
            "skillsPreviewSection",
            "languagesPreviewSection"
        ],
        mainBlocks: ["previewHeader"],
        skillsList: true
    },

    navy: {
        side: "left",
        topBlocks: [],
        sideBlocks: ["photoBox", "contactBox"],
        sideSections: [
            "educationPreviewSection",
            "certificationsPreviewSection",
            "languagesPreviewSection"
        ],
        mainBlocks: ["previewHeader"],
        skillsList: false
    },

    teal: {
        side: "left",
        topBlocks: [],
        sideBlocks: ["photoBox", "contactBox"],
        sideSections: [
            "skillsPreviewSection",
            "certificationsPreviewSection",
            "languagesPreviewSection"
        ],
        mainBlocks: ["previewHeader"],
        skillsList: true
    },

    blue: {
        side: "left",
        topBlocks: [],
        sideBlocks: ["photoBox", "contactBox"],
        sideSections: [
            "educationPreviewSection",
            "certificationsPreviewSection",
            "languagesPreviewSection"
        ],
        mainBlocks: ["previewHeader"],
        skillsList: true
    },

    charcoal: {
        side: "left",
        topBlocks: [],
        sideBlocks: ["photoBox"],
        sideSections: [
            "summaryPreviewSection",
            "skillsPreviewSection",
            "certificationsPreviewSection",
            "languagesPreviewSection"
        ],
        mainBlocks: ["previewHeader"],
        skillsList: true
    },

    classic: {
        side: "none",
        topBlocks: [],
        sideBlocks: [],
        sideSections: [],
        mainBlocks: ["previewHeader"],
        skillsList: true
    },

    purple: {
        side: "left",
        topBlocks: ["photoBox", "previewHeader"],
        sideBlocks: [],
        sideSections: [
            "summaryPreviewSection",
            "skillsPreviewSection",
            "educationPreviewSection",
            "languagesPreviewSection"
        ],
        mainBlocks: [],
        skillsList: true
    },

    paper: {
        side: "left",
        topBlocks: ["photoBox", "previewHeader"],
        sideBlocks: ["contactBox"],
        sideSections: [
            "skillsPreviewSection",
            "certificationsPreviewSection",
            "languagesPreviewSection"
        ],
        mainBlocks: [],
        skillsList: true
    },

    minimal: {
        side: "none",
        topBlocks: [],
        sideBlocks: [],
        sideSections: [],
        mainBlocks: ["previewHeader"],
        skillsList: false
    },

    diagonal: {
        side: "left",
        topBlocks: [],
        sideBlocks: ["contactBox"],
        sideSections: [
            "skillsPreviewSection",
            "certificationsPreviewSection",
            "languagesPreviewSection"
        ],
        mainBlocks: ["previewHeader"],
        skillsList: false
    }

};

// =====================================
// 3. RESUME ELEMENTS
// =====================================

const movableBlocks = [
    "previewHeader",
    "photoBox",
    "contactBox"
];

const resumePaper = document.getElementById("resumePreview");

const templateCards = document.querySelectorAll(".template-card");

const templateStatus = document.getElementById("templateStatus");

let currentTemplate = "orange";

// =====================================
// 4. STORAGE KEYS
// =====================================

const templateStorageKey = templateUser && templateResumeId
    ? "resumex_template_" + templateUser.id + "_" + templateResumeId
    : null;

const customizationStorageKey = templateUser && templateResumeId
    ? "resumex_custom_" + templateUser.id + "_" + templateResumeId
    : null;

const photoStorageKey = templateUser && templateResumeId
    ? "resumex_photo_" + templateUser.id + "_" + templateResumeId
    : null;

// =====================================
// 5. STANDARD RESUME SECTIONS
// =====================================

const standardResumeSections = [

    {
        id: "summaryPreviewSection",
        name: "Professional Summary"
    },

    {
        id: "educationPreviewSection",
        name: "Education"
    },

    {
        id: "experiencePreviewSection",
        name: "Work Experience"
    },

    {
        id: "skillsPreviewSection",
        name: "Skills"
    },

    {
        id: "projectsPreviewSection",
        name: "Projects"
    },

    {
        id: "certificationsPreviewSection",
        name: "Certifications"
    },

    {
        id: "languagesPreviewSection",
        name: "Languages"
    }

];

const resumeSections = [...standardResumeSections];

// =====================================
// 6. CUSTOM SECTION DEFINITIONS
// =====================================

function getCustomSectionDefinitions() {

    if (typeof ResumeXCustomSections === "undefined") {
        return [];
    }

    if (typeof ResumeXCustomSections.getDefinitions !== "function") {
        return [];
    }

    const definitions = ResumeXCustomSections.getDefinitions();

    if (!Array.isArray(definitions)) {
        return [];
    }

    return definitions.filter(function (section) {

        return section &&
            typeof section.id === "string" &&
            /^custom-section-[a-zA-Z0-9_-]+$/.test(section.id);

    }).map(function (section) {

        return {
            id: section.id,
            name: String(section.name || "Custom Section")
        };

    });

}

// =====================================
// 7. REGISTER CUSTOM SECTIONS
// =====================================

function registerResumeSections() {

    const customDefinitions = getCustomSectionDefinitions();

    const allSections = [
        ...standardResumeSections,
        ...customDefinitions
    ];

    const uniqueSections = [];

    allSections.forEach(function (section) {

        const exists = uniqueSections.some(function (item) {
            return item.id === section.id;
        });

        if (!exists) {
            uniqueSections.push(section);
        }

    });

    resumeSections.splice(
        0,
        resumeSections.length,
        ...uniqueSections
    );

}

registerResumeSections();

// =====================================
// 8. DEFAULT CUSTOMIZATION
// =====================================

function getDefaultCustomization() {

    return {

        fontFamily: null,

        fontSize: null,

        themeColor: null,

        sectionSpacing: null,

        headingSpacing: null,

        globalAlignment: null,

        leftIndent: null,

        rightIndent: null,

        firstLineIndent: null,

        hangingIndent: null,

        entrySpacing: null,

        pageMargin: null,

        sectionOrder: resumeSections.map(function (section) {
            return section.id;
        }),

        hiddenSections: [],

        sectionColumns: {}

    };

}

let customization = getDefaultCustomization();

// =====================================
// 9. SYNCHRONIZE CUSTOM SECTIONS
// =====================================

function synchronizeResumeSections() {

    const previousDefinitions = JSON.stringify(resumeSections);

    registerResumeSections();

    const currentDefinitions = JSON.stringify(resumeSections);

    const validIds = resumeSections.map(function (section) {
        return section.id;
    });

    // Remove deleted sections from the saved order.

    customization.sectionOrder =
        customization.sectionOrder.filter(function (id) {
            return validIds.includes(id);
        });

    // Register newly created sections.

    validIds.forEach(function (id) {

        if (!customization.sectionOrder.includes(id)) {
            customization.sectionOrder.push(id);
        }

    });

    // Remove deleted sections from hidden settings.

    customization.hiddenSections =
        customization.hiddenSections.filter(function (id) {
            return validIds.includes(id);
        });

    // Remove obsolete column settings.

    Object.keys(customization.sectionColumns).forEach(function (key) {

        const separatorIndex = key.indexOf(":");

        const sectionId = key.substring(separatorIndex + 1);

        if (!validIds.includes(sectionId)) {
            delete customization.sectionColumns[key];
        }

    });

    applyLayout();

    applySectionVisibility();

    if (previousDefinitions !== currentDefinitions) {

        renderSectionManager();

        saveCustomization();

    }

}

window.syncResumeXCustomSections = synchronizeResumeSections;

// =====================================
// 10. ESCAPE HTML
// =====================================

function escapeSectionName(value) {

    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

// =====================================
// 11. CREATE CUSTOMIZATION PANEL
// =====================================

function createCustomizationPanel() {

    const editorPanel =
        document.querySelector(".editor-panel");

    if (
        !editorPanel ||
        document.getElementById("customizationPanel")
    ) {
        return;
    }

    const panel = document.createElement("article");

    panel.className = "form-card customization-card";

    panel.id = "customizationPanel";


    // =====================================
    // CREATE NUMERICAL CONTROL
    // =====================================

    function createNumberControl(
        id,
        label,
        valueId,
        min,
        max,
        defaultValue
    ) {

        return [

            '<div class="rx-custom-number-row">',

                '<div class="rx-custom-number-info">',

                    '<label for="' + id + '">',

                        label,

                    '</label>',

                    '<span class="rx-custom-range">',

                        min + ' - ' + max + ' px',

                    '</span>',

                    '<span class="rx-custom-current" id="' +
                        valueId + '">Default</span>',

                '</div>',

                '<div class="rx-custom-stepper">',

                    '<button type="button"',

                        ' class="rx-custom-step"',

                        ' data-control="' + id + '"',

                        ' data-direction="-1"',

                        ' aria-label="Decrease ' + label + '">',

                        '−',

                    '</button>',

                    '<input type="number"',

                        ' id="' + id + '"',

                        ' min="' + min + '"',

                        ' max="' + max + '"',

                        ' step="1"',

                        ' value="' + defaultValue + '"',

                        ' inputmode="numeric"',

                        ' autocomplete="off">',

                    '<button type="button"',

                        ' class="rx-custom-step"',

                        ' data-control="' + id + '"',

                        ' data-direction="1"',

                        ' aria-label="Increase ' + label + '">',

                        '+',

                    '</button>',

                    '<span class="rx-custom-unit">px</span>',

                '</div>',

            '</div>'

        ].join("");

    }


    // =====================================
    // THEME COLOR PRESETS
    // =====================================

    const colors = [

        ["Classic Orange", "#b54d20"],

        ["Royal Blue", "#3157d5"],

        ["Dark Navy", "#182238"],

        ["Professional Teal", "#0f766e"],

        ["Purple", "#7c3aed"],

        ["Charcoal", "#475569"],

        ["Burgundy", "#9f1239"],

        ["Black", "#222222"]

    ];

    const colorButtons = colors.map(function (color) {

        return [

            '<button type="button"',

                ' class="rx-theme-color"',

                ' data-color="' + color[1] + '"',

                ' title="' + color[0] + '"',

                ' aria-label="' + color[0] + '"',

                ' aria-pressed="false"',

                ' style="--swatch-color:' + color[1] + '">',

            '</button>'

        ].join("");

    }).join("");


    // =====================================
    // CUSTOMIZATION PANEL HTML
    // =====================================

    panel.innerHTML = [

        '<div class="section-heading">',

            '<h2>Customize Resume</h2>',

            '<p>Personalize the appearance and layout of your resume.</p>',

        '</div>',

        '<div class="customization-controls">',


            // TYPOGRAPHY

            '<div class="rx-custom-group">',

                '<h3 class="rx-custom-group-title">Typography</h3>',

                '<div class="form-group">',

                    '<label for="customFontFamily">Font Family</label>',

                    '<select id="customFontFamily">',

                        '<option value="">Template default</option>',

                        '<option value="Arial">Arial</option>',

                        '<option value="Calibri">Calibri</option>',

                        '<option value="Georgia">Georgia</option>',

                        '<option value="Verdana">Verdana</option>',

                        '<option value="Tahoma">Tahoma</option>',

                        '<option value="Times New Roman">Times New Roman</option>',

                        '<option value="Courier New">Courier New</option>',

                    '</select>',

                '</div>',

                createNumberControl(

                    "customFontSize",

                    "Font Size",

                    "fontSizeValue",

                    10,

                    16,

                    12

                ),

            '</div>',


            // APPEARANCE

            '<div class="rx-custom-group">',

                '<h3 class="rx-custom-group-title">Appearance</h3>',

                '<label for="customThemeColor">Theme Color</label>',

                '<div class="rx-theme-presets">',

                    colorButtons,

                '</div>',

                '<div class="rx-custom-color-row">',

                    '<input type="color"',

                        ' id="customThemeColor"',

                        ' value="#222222">',

                    '<input type="text"',

                        ' id="customThemeHex"',

                        ' maxlength="7"',

                        ' placeholder="#222222"',

                        ' autocomplete="off"',

                        ' spellcheck="false"',

                        ' aria-label="Custom HEX color">',

                '</div>',

                '<span class="rx-custom-hint">',

                    'Choose a preset or enter your own HEX color.',

                '</span>',

            '</div>',


            // PAGE LAYOUT

            '<div class="rx-custom-group">',

                '<h3 class="rx-custom-group-title">Page Layout</h3>',

                createNumberControl(

                    "customSectionSpacing",

                    "Section Spacing",

                    "sectionSpacingValue",

                    0,

                    35,

                    20

                ),

                createNumberControl(

                    "customHeadingSpacing",

                    "Heading Spacing",

                    "headingSpacingValue",

                    -10,

                    30,

                    10

                ),

                createNumberControl(

                    "customEntrySpacing",

                    "Entry Spacing",

                    "entrySpacingValue",

                    -10,

                    40,

                    12

                ),

                createNumberControl(

                    "customPageMargin",

                    "Page Margin",

                    "pageMarginValue",

                    18,

                    50,

                    35

                ),

            '</div>',

            '<div class="rx-custom-group">',

                '<h3 class="rx-custom-group-title">Alignment &amp; Indentation</h3>',

                '<div class="form-group">',

                    '<label for="customGlobalAlignment">Text Alignment</label>',

                    '<select id="customGlobalAlignment">',

                        '<option value="">Template Default</option>',

                        '<option value="left">Left</option>',

                        '<option value="center">Center</option>',

                        '<option value="right">Right</option>',

                        '<option value="justify">Justify</option>',

                    '</select>',

                '</div>',


                createNumberControl(
                    "customLeftIndent",
                    "Left Indent",
                    "leftIndentValue",
                    -20,
                    60,
                    0
                ),

                createNumberControl(
                    "customRightIndent",
                    "Right Indent",
                    "rightIndentValue",
                    -20,
                    60,
                    0
                ),

                createNumberControl(
                    "customFirstLineIndent",
                    "First-Line Indent",
                    "firstLineIndentValue",
                    -20,
                    60,
                    0
                ),

                createNumberControl(
                    "customHangingIndent",
                    "Hanging Indent",
                    "hangingIndentValue",
                    -20,
                    60,
                    0
                ),

                '<button type="button" id="resetGlobalAlignment">',

                    'Reset Alignment &amp; Indentation',

                '</button>',

                '<span class="rx-custom-hint">',

                    'Applies to the entire resume. Individual formatting takes priority.',

                '</span>',

            '</div>',

            '<div class="rx-custom-information">',

                'Changes are applied instantly to your resume preview',

                ' and saved automatically.',

            '</div>',

        '</div>',


        // EXISTING SECTION MANAGER

        '<div class="section-manager">',

            '<div class="section-manager-heading">',

                '<h3>Manage Resume Sections</h3>',

                '<p>Drag sections to reorder them, show or hide them, and choose a column.</p>',

            '</div>',

            '<div id="sectionManagerList"></div>',

        '</div>',

        '<button type="button"',

            ' id="resetCustomization"',

            ' class="secondary-button">',

            'Reset Customization',

        '</button>',

        '<p id="customizationStatus"',

            ' role="status"',

            ' aria-live="polite">',

            'Customize your resume using these settings.',

        '</p>'

    ].join("");


    const templateCard = editorPanel.querySelector(

        ".template-selection-card"

    );

    if (templateCard) {

        templateCard.insertAdjacentElement(

            "afterend",

            panel

        );

    } else {

        editorPanel.prepend(panel);

    }

    addCustomizationStyles();

}

// =====================================
// 12. CUSTOMIZATION STYLES
// =====================================

function addCustomizationStyles() {

    if (document.getElementById("customizationStyles")) {
        return;
    }

    const style = document.createElement("style");

    style.id = "customizationStyles";

    style.textContent = `

        .customization-card {
            margin-bottom: 25px;
        }

        .customization-controls {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 18px;
        }

        .customization-controls .form-group {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }

        .customization-controls label {
            font-weight: 600;
            font-size: 14px;
        }

        .customization-controls select {
            width: 100%;
            padding: 11px;
            border: 1px solid #dddddd;
            border-radius: 6px;
            background: white;
        }

        

        .customization-controls input[type="color"] {
            width: 100%;
            height: 42px;
            cursor: pointer;
            border: 1px solid #dddddd;
            border-radius: 6px;
            padding: 3px;
            background: white;
        }

        .section-manager {
            margin-top: 25px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
        }

        .section-manager-heading h3 {
            font-size: 16px;
            margin-bottom: 6px;
        }

        .section-manager-heading p {
            color: #777777;
            font-size: 13px;
            margin-bottom: 15px;
        }

        .section-manager-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding: 12px;
            margin-bottom: 9px;
            border: 1px solid #e5e7eb;
            border-radius: 7px;
            background: #ffffff;
        }

        .section-manager-left {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
        }

        .section-drag-handle {
            color: #94a3b8;
            font-size: 16px;
            letter-spacing: -2px;
            cursor: grab;
            user-select: none;
        }

        .section-manager-item.dragging {
            opacity: 0.4;
        }

        .section-manager-item.drop-before {
            box-shadow: 0 -3px 0 #2563eb;
        }

        .section-manager-item.drop-after {
            box-shadow: 0 3px 0 #2563eb;
        }

        .section-column-select {
            padding: 5px 8px;
            border: 1px solid #dddddd;
            border-radius: 5px;
            background: #ffffff;
            font-size: 12px;
            cursor: pointer;
        }

        .section-manager-item.hidden-section {
            background: #f8f8f8;
            opacity: 0.7;
        }

        .section-manager-name {
            display: flex;
            align-items: center;
            gap: 9px;
            font-size: 13px;
            font-weight: 600;
            overflow-wrap: anywhere;
        }

        .section-manager-name input {
            width: 16px;
            height: 16px;
            flex-shrink: 0;
            cursor: pointer;
        }

        .section-manager-actions {
            display: flex;
            align-items: center;
            flex-shrink: 0;
            gap: 5px;
        }

        .section-move-button {
            width: 30px;
            height: 30px;
            border: 1px solid #dddddd;
            background: #ffffff;
            border-radius: 5px;
            cursor: pointer;
            font-size: 15px;
        }

        .section-move-button:hover:not(:disabled) {
            background: #eff6ff;
            border-color: #2563eb;
        }

        .section-move-button:disabled {
            opacity: 0.35;
            cursor: not-allowed;
        }

        #resetCustomization {
            margin-top: 20px;
            cursor: pointer;
        }

        #customizationStatus {
            margin-top: 12px;
            color: #2563eb;
            font-size: 13px;
        }

        @media (max-width: 600px) {

            .customization-controls {
                grid-template-columns: 1fr;
            }

            .section-manager-item {
                align-items: flex-start;
                flex-wrap: wrap;
            }

        }

    

        /* PROFESSIONAL CUSTOMIZATION PANEL */

        #customizationPanel {
            text-align: left;
            padding: 22px;
        }

        #customizationPanel > .section-heading {
            display: block !important;
            text-align: left !important;
            margin-bottom: 20px;
        }

        #customizationPanel > .section-heading h2 {
            margin: 0 0 6px;
            font-size: 20px;
            font-weight: 700;
            color: #182238;
            text-align: left !important;
        }

        #customizationPanel > .section-heading p {
            margin: 0;
            color: #748098;
            font-size: 13px;
            line-height: 1.6;
            text-align: left !important;
        }

        #customizationPanel .customization-controls {
            display: flex;
            flex-direction: column;
            gap: 15px;
        }

        #customizationPanel .rx-custom-group {
            display: flex;
            flex-direction: column;
            gap: 16px;
            padding: 16px;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            background: #f8fafc;
            box-sizing: border-box;
        }

        #customizationPanel .rx-custom-group-title {
            margin: 0;
            font-size: 14px;
            font-weight: 700;
            color: #182238;
            text-align: left;
        }

        #customizationPanel .form-group {
            width: 100%;
            min-width: 0;
            margin: 0;
        }

        #customizationPanel .customization-controls label {
            margin: 0;
            color: #334155;
            font-size: 13px;
            font-weight: 600;
            text-align: left;
        }

        #customizationPanel #customFontFamily {
            width: 100%;
            height: 40px;
            padding: 8px 10px;
            border: 1px solid #cbd5e1;
            border-radius: 7px;
            background: #ffffff;
            color: #182238;
            font-family: inherit;
            font-size: 13px;
            box-sizing: border-box;
        }


        /* NUMERICAL CONTROLS */

        #customizationPanel .rx-custom-number-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
        }

        #customizationPanel .rx-custom-number-info {
            display: flex;
            flex-direction: column;
            gap: 4px;
            flex: 1;
            min-width: 100px;
        }

        #customizationPanel .rx-custom-range {
            color: #94a3b8;
            font-size: 11px;
        }

        #customizationPanel .rx-custom-current {
            color: #64748b;
            font-size: 11px;
        }

        #customizationPanel .rx-custom-stepper {
            display: flex;
            align-items: center;
            gap: 5px;
            flex-shrink: 0;
        }

        #customizationPanel .rx-custom-step {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 34px;
            height: 37px;
            padding: 0;
            margin: 0;
            border: 1px solid #cbd5e1;
            border-radius: 7px;
            background: #ffffff;
            color: #3157d5;
            font-size: 20px;
            font-weight: 500;
            cursor: pointer;
            box-sizing: border-box;
            transition: 0.2s ease;
        }

        #customizationPanel .rx-custom-step:hover:not(:disabled) {
            background: #eef2ff;
            border-color: #3157d5;
        }

        #customizationPanel .rx-custom-step:disabled {
            opacity: 0.4;
            cursor: not-allowed;
        }

        #customizationPanel .rx-custom-stepper input {
            width: 58px !important;
            min-width: 0;
            height: 37px;
            padding: 5px !important;
            margin: 0;
            border: 1px solid #cbd5e1;
            border-radius: 7px;
            background: #ffffff;
            color: #182238;
            font-family: inherit;
            font-size: 14px;
            font-weight: 600;
            text-align: center;
            box-sizing: border-box;
            appearance: textfield;
            -moz-appearance: textfield;
        }

        #customizationPanel .rx-custom-stepper input::-webkit-inner-spin-button,
        #customizationPanel .rx-custom-stepper input::-webkit-outer-spin-button {
            -webkit-appearance: none;
            margin: 0;
        }

        #customizationPanel .rx-custom-unit {
            color: #64748b;
            font-size: 12px;
        }


        /* THEME COLOR PRESETS */

        #customizationPanel .rx-theme-presets {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 11px;
        }

        #customizationPanel .rx-theme-color {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 29px;
            height: 29px;
            padding: 0;
            margin: 0;
            border: 0;
            border-radius: 50%;
            background: var(--swatch-color);
            color: #ffffff;
            font-size: 14px;
            cursor: pointer;
            transition: transform 0.2s ease;
        }

        #customizationPanel .rx-theme-color:hover {
            transform: scale(1.1);
        }

        #customizationPanel .rx-theme-color.active {
            outline: 2px solid #3157d5;
            outline-offset: 3px;
        }

        #customizationPanel .rx-custom-color-row {
            display: flex;
            align-items: center;
            gap: 10px;
        }

        #customizationPanel #customThemeColor {
            width: 44px !important;
            min-width: 44px;
            height: 40px;
            padding: 4px;
            margin: 0;
            border: 1px solid #cbd5e1;
            border-radius: 7px;
            background: #ffffff;
            cursor: pointer;
            box-sizing: border-box;
        }

        #customizationPanel #customThemeHex {
            flex: 1;
            width: 100%;
            min-width: 0;
            height: 40px;
            padding: 8px 10px;
            border: 1px solid #cbd5e1;
            border-radius: 7px;
            background: #ffffff;
            color: #182238;
            font-family: inherit;
            font-size: 13px;
            text-transform: uppercase;
            box-sizing: border-box;
        }

        #customizationPanel .rx-custom-hint {
            color: #64748b;
            font-size: 11px;
            line-height: 1.5;
        }


        /* FOCUS STATES */

        #customizationPanel .rx-custom-stepper input:focus,
        #customizationPanel #customThemeHex:focus,
        #customizationPanel #customFontFamily:focus {
            outline: none;
            border-color: #3157d5;
            box-shadow: 0 0 0 3px rgba(49, 87, 213, 0.1);
        }

        #customizationPanel button:focus-visible {
            outline: 2px solid #3157d5;
            outline-offset: 3px;
        }


        /* INFORMATION */

        #customizationPanel .rx-custom-information {
            padding: 12px 14px;
            border-left: 3px solid #93a8f4;
            border-radius: 0 7px 7px 0;
            background: #eef2ff;
            color: #475569;
            font-size: 12px;
            line-height: 1.6;
        }


        /* SECTION MANAGER */

        #customizationPanel .section-manager-heading h3,
        #customizationPanel .section-manager-heading p {
            text-align: left !important;
        }


        /* RESET BUTTON */

        #customizationPanel #resetCustomization {
            width: 100%;
            min-height: 42px;
            margin-top: 20px;
            padding: 10px 16px;
            border: 1px solid #cbd5e1;
            border-radius: 7px;
            background: #ffffff;
            color: #475569;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
        }

        #customizationPanel #resetCustomization:hover {
            background: #fff1f2;
            border-color: #fda4af;
            color: #dc2626;
        }

        #customizationPanel #customizationStatus {
            text-align: left;
            color: #64748b;
            font-size: 11px;
            line-height: 1.6;
        }


        /* RESPONSIVE */

        @media (max-width: 600px) {

            #customizationPanel {
                padding: 15px;
            }

            #customizationPanel .rx-custom-group {
                padding: 12px;
            }

            #customizationPanel .rx-custom-step {
                width: 31px;
                height: 35px;
            }

            #customizationPanel .rx-custom-stepper input {
                width: 50px !important;
                height: 35px;
            }

        }

        @media (max-width: 350px) {

            #customizationPanel .rx-custom-number-row {
                flex-direction: column;
                align-items: flex-start;
            }

            #customizationPanel .rx-custom-stepper {
                width: 100%;
            }

            #customizationPanel .rx-custom-stepper input {
                flex: 1;
            }

        }


    `;

    // Global heading and entry spacing.

    style.textContent += `

        /* GLOBAL HEADING SPACING */

        #resumePreview.rx-global-heading-spacing
        .preview-section > h2:not(
            [style*="--rx-paragraph-spacing:"]
        ) {

            margin-bottom:
                var(--rx-global-heading-spacing) !important;

        }


        /* GLOBAL ENTRY SPACING */

        #resumePreview.rx-global-entry-spacing
        .preview-section
        .preview-entry:not(:last-child):not(
            [data-rx-entry-spacing="true"]
        ) {

            margin-bottom:
                var(--rx-global-entry-spacing) !important;

        }


        /* INDIVIDUAL ENTRY SPACING PRIORITY */

        #resumePreview.rx-global-entry-spacing
        .preview-section
        .preview-entry[data-rx-entry-spacing="true"] {

            margin-bottom:
                var(--rx-entry-spacing, 0px) !important;

        }

    `;

    style.textContent += `

        #customizationPanel #customGlobalAlignment {

            width: 100%;

            height: 40px;

            padding: 8px 10px;

            border: 1px solid #cbd5e1;

            border-radius: 7px;

            background: white;

            font-size: 13px;

        }

        #customizationPanel #resetGlobalAlignment {

            width: 100%;

            padding: 10px;

            border: 1px solid #cbd5e1;

            border-radius: 7px;

            background: white;

            color: #475569;

            font-size: 12px;

            font-weight: 600;

            cursor: pointer;

        }

        #customizationPanel #resetGlobalAlignment:hover {

            background: #fff1f2;

            color: #dc2626;

            border-color: #fda4af;

        }


        /* GLOBAL ALIGNMENT */

        #resumePreview.rx-global-alignment
        .preview-section:not([data-rx-alignment="true"]),

        #resumePreview.rx-global-alignment
        .preview-section
        :is(h2, h3, h4, p, li, .preview-skill):not(
            [data-rx-alignment="true"]
        ),

        #resumePreview.rx-global-alignment
        :is(
            #previewName,
            #previewJobTitle,
            #previewContact,
            #previewLinks
        ):not([data-rx-alignment="true"]) {

            text-align:
                var(--rx-global-alignment) !important;

            text-align-last: auto;

            word-break: normal;

            overflow-wrap: break-word;

        }


        /* INDIVIDUAL ALIGNMENT PRIORITY */

        #resumePreview.rx-global-alignment
        [data-rx-alignment="true"] {

            text-align:
                var(--rx-text-align, inherit) !important;

        }


        /* GLOBAL INDENTATION */

        #resumePreview.rx-global-indentation
        .preview-section
        :is(h2, h3, h4, p, li, .preview-skill):not(
            [data-rx-indentation="true"]
        ):not(:has(p, li, h2, h3, h4, .preview-skill)),

        #resumePreview.rx-global-indentation
        #previewSummary:not(
            [data-rx-indentation="true"]
        ):not(p):not(:has(p)) {

            position: relative;

            left: calc(

                var(--rx-global-leftIndent, 0px) +

                var(--rx-global-hangingIndent, 0px)

            );

            width: calc(

                100% -

                var(--rx-global-leftIndent, 0px) -

                var(--rx-global-rightIndent, 0px) -

                var(--rx-global-hangingIndent, 0px)

            );

            max-width: none;

            text-indent: calc(

                var(--rx-global-firstLineIndent, 0px) -

                var(--rx-global-hangingIndent, 0px)

            );

            box-sizing: border-box;

            overflow-wrap: break-word;

        }


        /* PRESERVE CUSTOM BULLET MARKERS */

        #resumePreview.rx-global-indentation
        li[data-rx-custom-bullet="true"]::before {

            text-indent: 0 !important;

        }

    `;

    document.head.appendChild(style);

}

// =====================================
// 13. APPLY TEMPLATE
// =====================================

function applyTemplate(templateName) {

    if (!resumePaper || !resumeTemplates[templateName]) {
        return;
    }

    currentTemplate = templateName;

    Object.keys(resumeTemplates).forEach(function (template) {

        resumePaper.classList.remove("template-" + template);

    });

    resumePaper.classList.add("template-" + templateName);

    templateCards.forEach(function (card) {

        const isSelected = card.dataset.template === templateName;

        card.classList.toggle("active", isSelected);

        card.setAttribute("aria-pressed", isSelected);

    });

    if (templateStatus) {

        templateStatus.textContent =
            resumeTemplates[templateName] + " selected";

    }

    applyLayout();

    renderSectionManager();

    applyCustomization();

}

// =====================================
// 14. GET SECTION COLUMN
// =====================================

function getSectionColumn(sectionId) {

    const savedColumn =
        customization.sectionColumns[currentTemplate + ":" + sectionId];

    if (savedColumn === "main" || savedColumn === "side") {
        return savedColumn;
    }

    const layout = resumeLayouts[currentTemplate];

    return layout.sideSections.includes(sectionId)
        ? "side"
        : "main";

}

// =====================================
// 15. APPLY TEMPLATE LAYOUT
// =====================================

function applyLayout() {

    const layout = resumeLayouts[currentTemplate];

    const top = document.getElementById("resumeTop");

    const side = document.getElementById("resumeSide");

    const main = document.getElementById("resumeMain");

    if (!resumePaper || !layout || !top || !side || !main) {
        return;
    }

    movableBlocks.forEach(function (blockId) {

        const block = document.getElementById(blockId);

        if (block) {
            block.hidden = true;
        }

    });

    const places = [

        {
            container: top,
            blocks: layout.topBlocks
        },

        {
            container: side,
            blocks: layout.sideBlocks
        },

        {
            container: main,
            blocks: layout.mainBlocks
        }

    ];

    places.forEach(function (place) {

        place.blocks.forEach(function (blockId) {

            const block = document.getElementById(blockId);

            if (!block) {
                return;
            }

            block.hidden = false;

            place.container.appendChild(block);

        });

    });

    customization.sectionOrder.forEach(function (sectionId) {

        const section = document.getElementById(sectionId);

        if (!section) {
            return;
        }

        if (
            layout.side !== "none" &&
            getSectionColumn(sectionId) === "side"
        ) {

            side.appendChild(section);

        } else {

            main.appendChild(section);

        }

    });

    applySectionVisibility();

    const hasSide = layout.side !== "none" &&
        Array.from(side.children).some(function (element) {

            return !element.hidden &&
                element.style.display !== "none";

        });

    top.hidden = layout.topBlocks.length === 0;

    side.hidden = !hasSide;

    resumePaper.classList.toggle("has-side", hasSide);

    resumePaper.classList.toggle(
        "side-right",
        layout.side === "right"
    );

    resumePaper.classList.toggle(
        "skills-list",
        layout.skillsList
    );

    resumePaper.classList.toggle(
        "contact-in-side",
        layout.sideBlocks.includes("contactBox")
    );

}

// =====================================
// 16. SAVE SELECTED TEMPLATE
// =====================================

function saveSelectedTemplate(templateName) {

    if (!templateStorageKey) {
        return;
    }

    try {

        localStorage.setItem(
            templateStorageKey,
            templateName
        );

    } catch (error) {

        console.error("Unable to save template:", error);

    }

}

// =====================================
// 17. LOAD SELECTED TEMPLATE
// =====================================

function loadSelectedTemplate() {

    let selectedTemplate = "orange";

    if (templateStorageKey) {

        try {

            selectedTemplate =
                localStorage.getItem(templateStorageKey) || "orange";

        } catch (error) {

            console.error("Unable to load template:", error);

        }

    }

    if (!resumeTemplates[selectedTemplate]) {
        selectedTemplate = "orange";
    }

    applyTemplate(selectedTemplate);

}

// =====================================
// 18. SAVE CUSTOMIZATION
// =====================================

function saveCustomization() {

    if (!customizationStorageKey) {
        return;
    }

    try {

        localStorage.setItem(
            customizationStorageKey,
            JSON.stringify(customization)
        );

    } catch (error) {

        console.error("Unable to save customization:", error);

    }

}

// =====================================
// 19. NUMBER VALIDATION
// =====================================

function toNumberOrNull(value) {

    const number = Number(value);

    if (
        value === null ||
        value === undefined ||
        !Number.isFinite(number)
    ) {

        return null;

    }

    return number;

}

// =====================================
// 20. LOAD CUSTOMIZATION
// =====================================

function loadCustomization() {

    registerResumeSections();

    customization = getDefaultCustomization();

    if (!customizationStorageKey) {
        return;
    }

    try {

        const savedSettings = localStorage.getItem(
            customizationStorageKey
        );

        if (!savedSettings) {
            return;
        }

        const parsedSettings = JSON.parse(savedSettings);

        if (!parsedSettings || typeof parsedSettings !== "object") {
            return;
        }

        if (typeof parsedSettings.fontFamily === "string") {

            customization.fontFamily =
                parsedSettings.fontFamily;

        }

        if (/^#[0-9A-Fa-f]{6}$/.test(parsedSettings.themeColor || "")) {

            customization.themeColor =
                parsedSettings.themeColor;

        }

        customization.fontSize =
                    toNumberOrNull(parsedSettings.fontSize);

                if (customization.fontSize !== null) {

                    customization.fontSize = Math.min(
                        16,
                        Math.max(
                            10,
                            Math.round(customization.fontSize)
                        )
                    );

                }

        customization.sectionSpacing =
                    toNumberOrNull(parsedSettings.sectionSpacing);

                if (customization.sectionSpacing !== null) {

                    customization.sectionSpacing = Math.min(
                        35,
                        Math.max(
                            0,
                            Math.round(customization.sectionSpacing)
                        )
                    );

                }

        customization.globalAlignment =

            ["left", "center", "right", "justify"]
                .includes(parsedSettings.globalAlignment)

                ? parsedSettings.globalAlignment

                : null;


        [
            "leftIndent",
            "rightIndent",
            "firstLineIndent",
            "hangingIndent"

        ].forEach(function (property) {

            const value =
                toNumberOrNull(parsedSettings[property]);

            customization[property] = value === null

                ? null

                : Math.max(
                    -20,
                    Math.min(60, Math.round(value))
                );

        });


        // Restore global heading spacing.

        customization.headingSpacing =
            toNumberOrNull(parsedSettings.headingSpacing);

        if (customization.headingSpacing !== null) {

            customization.headingSpacing = Math.max(

                -10,

                Math.min(
                    30,
                    Math.round(customization.headingSpacing)
                )

            );

        }


        // Restore global entry spacing.

        customization.entrySpacing =
            toNumberOrNull(parsedSettings.entrySpacing);

        if (customization.entrySpacing !== null) {

            customization.entrySpacing = Math.max(

                -10,

                Math.min(
                    40,
                    Math.round(customization.entrySpacing)
                )

            );

        }


        customization.pageMargin =
                    toNumberOrNull(parsedSettings.pageMargin);

                if (customization.pageMargin !== null) {

                    customization.pageMargin = Math.min(
                        50,
                        Math.max(
                            18,
                            Math.round(customization.pageMargin)
                        )
                    );

                }

        const validIds = resumeSections.map(function (section) {
            return section.id;
        });

        // Restore section order.

        if (Array.isArray(parsedSettings.sectionOrder)) {

            const validOrder = parsedSettings.sectionOrder.filter(

                function (id) {
                    return validIds.includes(id);
                }

            );

            customization.sectionOrder = [...new Set(validOrder)];

            validIds.forEach(function (id) {

                if (!customization.sectionOrder.includes(id)) {

                    customization.sectionOrder.push(id);

                }

            });

        }

        // Restore hidden sections.

        if (Array.isArray(parsedSettings.hiddenSections)) {

            customization.hiddenSections =
                parsedSettings.hiddenSections.filter(function (id) {

                    return validIds.includes(id);

                });

        }

        // Restore column settings.

        if (
            parsedSettings.sectionColumns &&
            typeof parsedSettings.sectionColumns === "object"
        ) {

            Object.keys(parsedSettings.sectionColumns).forEach(

                function (key) {

                    const separatorIndex = key.indexOf(":");

                    const sectionId = key.substring(separatorIndex + 1);

                    const column = parsedSettings.sectionColumns[key];

                    if (
                        validIds.includes(sectionId) &&
                        (column === "side" || column === "main")
                    ) {

                        customization.sectionColumns[key] = column;

                    }

                }

            );

        }

    } catch (error) {

        console.error("Unable to load customization:", error);

    }

}

// =====================================
// 21. UPDATE CUSTOMIZATION INPUTS
// =====================================

function updateCustomizationInputs() {

    const fontFamily =
        document.getElementById("customFontFamily");

    const themeColor =
        document.getElementById("customThemeColor");

    const themeHex =
        document.getElementById("customThemeHex");

    const panel =
        document.getElementById("customizationPanel");

    if (!fontFamily || !resumePaper || !panel) {
        return;
    }

    fontFamily.value =
        customization.fontFamily || "";


    // =====================================
    // NUMERICAL INPUT SYNCHRONIZATION
    // =====================================

    const controls = [

        {
            id: "customFontSize",
            setting: "fontSize",
            label: "fontSizeValue",
            defaultValue: 12
        },

        {
            id: "customSectionSpacing",
            setting: "sectionSpacing",
            label: "sectionSpacingValue",
            defaultValue: 20
        },

        {
            id: "customHeadingSpacing",
            setting: "headingSpacing",
            label: "headingSpacingValue",
            defaultValue: 10
        },

        {
            id: "customEntrySpacing",
            setting: "entrySpacing",
            label: "entrySpacingValue",
            defaultValue: 12
        },

        {
            id: "customLeftIndent",
            setting: "leftIndent",
            label: "leftIndentValue",
            defaultValue: 0
        },

        {
            id: "customRightIndent",
            setting: "rightIndent",
            label: "rightIndentValue",
            defaultValue: 0
        },

        {
            id: "customFirstLineIndent",
            setting: "firstLineIndent",
            label: "firstLineIndentValue",
            defaultValue: 0
        },

        {
            id: "customHangingIndent",
            setting: "hangingIndent",
            label: "hangingIndentValue",
            defaultValue: 0
        },

        {
            id: "customPageMargin",
            setting: "pageMargin",
            label: "pageMarginValue",
            defaultValue: 35
        }

    ];

    controls.forEach(function (control) {

        const input =
            document.getElementById(control.id);

        const label =
            document.getElementById(control.label);

        if (!input) return;

        const savedValue =
            customization[control.setting];

        const value = savedValue === null

            ? control.defaultValue

            : Math.min(

                Number(input.max),

                Math.max(

                    Number(input.min),

                    Math.round(savedValue)

                )

            );

        if (document.activeElement !== input) {

            input.value = String(value);

        }

        if (label) {

            label.textContent = savedValue === null

                ? "Default"

                : value + " px";

        }

        panel.querySelectorAll(
            ".rx-custom-step"
        ).forEach(function (button) {

            if (button.dataset.control !== control.id) {
                return;
            }

            const direction =
                Number(button.dataset.direction);

            button.disabled =

                direction < 0

                    ? value <= Number(input.min)

                    : value >= Number(input.max);

        });

    });


    // =====================================
    const alignmentInput =
        document.getElementById("customGlobalAlignment");

    if (alignmentInput) {

        alignmentInput.value =
            customization.globalAlignment || "";

    }

    // COLOR SYNCHRONIZATION
    // =====================================

    const currentColor = window.getComputedStyle(
        resumePaper
    ).getPropertyValue("--accent").trim();

    let color = customization.themeColor || currentColor;

    if (/^#[0-9a-fA-F]{3}$/.test(color)) {

        color = "#" +

            color[1] + color[1] +

            color[2] + color[2] +

            color[3] + color[3];

    }

    if (/^#[0-9a-fA-F]{6}$/.test(color)) {

        themeColor.value = color;

    }

    if (
        themeHex &&
        document.activeElement !== themeHex
    ) {

        themeHex.value =
            themeColor.value.toUpperCase();

    }

    panel.querySelectorAll(
        ".rx-theme-color"
    ).forEach(function (button) {

        const selected =

            button.dataset.color.toLowerCase() ===

            themeColor.value.toLowerCase();

        button.classList.toggle(
            "active",
            selected
        );

        button.textContent =
            selected ? "✓" : "";

        button.setAttribute(
            "aria-pressed",
            String(selected)
        );

    });

}

// =====================================
// 22. SET PAPER CSS VARIABLES
// =====================================

function setPaperVariable(name, value) {

    if (!resumePaper) {
        return;
    }

    if (value === null || value === "") {

        resumePaper.style.removeProperty(name);

    } else {

        resumePaper.style.setProperty(name, value);

    }

}

// =====================================
// 23. APPLY CUSTOMIZATION
// =====================================

function applyCustomization() {

    if (!resumePaper) {
        return;
    }

    setPaperVariable(
        "--resume-font",
        customization.fontFamily
            ? '"' + customization.fontFamily + '"'
            : null
    );

    setPaperVariable(
        "--accent",
        customization.themeColor
    );

    setPaperVariable(
        "--section-gap",
        customization.sectionSpacing === null
            ? null
            : customization.sectionSpacing + "px"
    );

    setPaperVariable(
        "--page-margin",
        customization.pageMargin === null
            ? null
            : customization.pageMargin + "px"
    );

    // Global alignment.

    setPaperVariable(
        "--rx-global-alignment",
        customization.globalAlignment
    );

    resumePaper.classList.toggle(
        "rx-global-alignment",
        customization.globalAlignment !== null
    );


    // Global indentation.

    const indentationProperties = [

        "leftIndent",
        "rightIndent",
        "firstLineIndent",
        "hangingIndent"

    ];

    indentationProperties.forEach(function (property) {

        const value = customization[property];

        setPaperVariable(

            "--rx-global-" + property,

            value === null ? null : value + "px"

        );

    });

    resumePaper.classList.toggle(

        "rx-global-indentation",

        indentationProperties.some(function (property) {

            return customization[property] !== null;

        })

    );


    // Apply global heading spacing.

    setPaperVariable(

        "--rx-global-heading-spacing",

        customization.headingSpacing === null
            ? null
            : customization.headingSpacing + "px"

    );

    resumePaper.classList.toggle(

        "rx-global-heading-spacing",

        customization.headingSpacing !== null

    );


    // Apply global entry spacing.

    setPaperVariable(

        "--rx-global-entry-spacing",

        customization.entrySpacing === null
            ? null
            : customization.entrySpacing + "px"

    );

    resumePaper.classList.toggle(

        "rx-global-entry-spacing",

        customization.entrySpacing !== null

    );


    resumePaper.style.fontSize =
        customization.fontSize === null
            ? ""
            : customization.fontSize + "px";

    applySectionVisibility();

    updateCustomizationInputs();

}

// =====================================
// 24. APPLY SECTION VISIBILITY
// =====================================

function applySectionVisibility() {

    resumeSections.forEach(function (sectionInfo) {

        const section = document.getElementById(sectionInfo.id);

        if (!section) {
            return;
        }

        section.hidden = customization.hiddenSections.includes(
            sectionInfo.id
        );

    });

}

// =====================================
// 25. RENDER SECTION MANAGER
// =====================================

function renderSectionManager() {

    const sectionManagerList = document.getElementById(
        "sectionManagerList"
    );

    if (!sectionManagerList) {
        return;
    }

    sectionManagerList.innerHTML = "";

    customization.sectionOrder.forEach(function (sectionId, index) {

        const sectionInfo = resumeSections.find(function (section) {

            return section.id === sectionId;

        });

        if (!sectionInfo) {
            return;
        }

        const sectionName = escapeSectionName(sectionInfo.name);

        const isHidden =
            customization.hiddenSections.includes(sectionId);

        const item = document.createElement("div");

        item.className = "section-manager-item";

        item.draggable = true;

        item.dataset.section = sectionId;

        if (isHidden) {

            item.classList.add("hidden-section");

        }

        const hasColumns =
            resumeLayouts[currentTemplate].side !== "none";

        const currentColumn = getSectionColumn(sectionId);

        const columnSelect = hasColumns ? `

            <select
                class="section-column-select"
                data-section="${sectionId}"
                aria-label="Column for ${sectionName}"
            >

                <option
                    value="main"
                    ${currentColumn === "main" ? "selected" : ""}
                >
                    Main
                </option>

                <option
                    value="side"
                    ${currentColumn === "side" ? "selected" : ""}
                >
                    Side
                </option>

            </select>

        ` : "";

        item.innerHTML = `

            <div class="section-manager-left">

                <span
                    class="section-drag-handle"
                    aria-hidden="true"
                    title="Drag to reorder"
                >
                    ⋮⋮
                </span>

                <label class="section-manager-name">

                    <input
                        type="checkbox"
                        class="section-visibility-checkbox"
                        data-section="${sectionId}"
                        ${isHidden ? "" : "checked"}
                    >

                    <span>${sectionName}</span>

                </label>

            </div>

            <div class="section-manager-actions">

                ${columnSelect}

                <button
                    type="button"
                    class="section-move-button"
                    data-action="up"
                    data-section="${sectionId}"
                    aria-label="Move ${sectionName} up"
                    ${index === 0 ? "disabled" : ""}
                >
                    ↑
                </button>

                <button
                    type="button"
                    class="section-move-button"
                    data-action="down"
                    data-section="${sectionId}"
                    aria-label="Move ${sectionName} down"
                    ${
                        index === customization.sectionOrder.length - 1
                            ? "disabled"
                            : ""
                    }
                >
                    ↓
                </button>

            </div>

        `;

        sectionManagerList.appendChild(item);

    });

}

// =====================================
// 26. CUSTOMIZATION STATUS
// =====================================

function showCustomizationStatus(message) {

    const status = document.getElementById("customizationStatus");

    if (status) {

        status.textContent = message;

    }

}

// =====================================
// 27. MOVE SECTION UP OR DOWN
// =====================================

function moveResumeSection(sectionId, direction) {

    const currentIndex =
        customization.sectionOrder.indexOf(sectionId);

    if (currentIndex === -1) {
        return;
    }

    const newIndex = direction === "up"
        ? currentIndex - 1
        : currentIndex + 1;

    if (
        newIndex < 0 ||
        newIndex >= customization.sectionOrder.length
    ) {

        return;

    }

    const sections = [...customization.sectionOrder];

    const temporary = sections[currentIndex];

    sections[currentIndex] = sections[newIndex];

    sections[newIndex] = temporary;

    customization.sectionOrder = sections;

    applyLayout();

    applySectionVisibility();

    renderSectionManager();

    saveCustomization();

    showCustomizationStatus("Resume section order updated.");

}

// =====================================
// 28. DRAG AND DROP SECTION MOVEMENT
// =====================================

function moveSectionNextTo(draggedId, targetId, placeAfter) {

    if (
        draggedId === targetId ||
        !customization.sectionOrder.includes(draggedId)
    ) {

        return;

    }

    const sections = customization.sectionOrder.filter(

        function (id) {
            return id !== draggedId;
        }

    );

    let newIndex = sections.indexOf(targetId);

    if (newIndex === -1) {
        return;
    }

    if (placeAfter) {

        newIndex = newIndex + 1;

    }

    sections.splice(newIndex, 0, draggedId);

    customization.sectionOrder = sections;

    applyLayout();

    applySectionVisibility();

    renderSectionManager();

    saveCustomization();

    showCustomizationStatus("Resume section order updated.");

}

// =====================================
// 29. MOVE SECTION TO COLUMN
// =====================================

function moveSectionToColumn(sectionId, column) {

    if (column !== "main" && column !== "side") {
        return;
    }

    if (!customization.sectionOrder.includes(sectionId)) {
        return;
    }

    customization.sectionColumns[
        currentTemplate + ":" + sectionId
    ] = column;

    applyLayout();

    applySectionVisibility();

    renderSectionManager();

    applyCustomization();

    saveCustomization();

    showCustomizationStatus(
        "Section moved to the " + column + " column."
    );

}

// =====================================
// 30. CLEAR DRAG MARKS
// =====================================

function clearDropMarks(list) {

    list.querySelectorAll(".section-manager-item").forEach(

        function (item) {

            item.classList.remove(
                "drop-before",
                "drop-after",
                "dragging"
            );

        }

    );

}

// =====================================
// 31. DRAG AND DROP EVENTS
// =====================================

function setupSectionDragEvents(list) {

    let draggedSectionId = null;

    list.addEventListener("dragstart", function (event) {

        const item = event.target.closest(".section-manager-item");

        if (!item) {
            return;
        }

        draggedSectionId = item.dataset.section;

        item.classList.add("dragging");

        event.dataTransfer.effectAllowed = "move";

        event.dataTransfer.setData(
            "text/plain",
            draggedSectionId
        );

    });

    list.addEventListener("dragover", function (event) {

        const item = event.target.closest(".section-manager-item");

        if (!item || !draggedSectionId) {
            return;
        }

        event.preventDefault();

        const box = item.getBoundingClientRect();

        const isLowerHalf =
            event.clientY > box.top + box.height / 2;

        list.querySelectorAll(".section-manager-item").forEach(

            function (row) {

                row.classList.remove(
                    "drop-before",
                    "drop-after"
                );

            }

        );

        if (item.dataset.section !== draggedSectionId) {

            item.classList.add(
                isLowerHalf ? "drop-after" : "drop-before"
            );

        }

    });

    list.addEventListener("drop", function (event) {

        const item = event.target.closest(".section-manager-item");

        if (!item || !draggedSectionId) {
            return;
        }

        event.preventDefault();

        const box = item.getBoundingClientRect();

        const isLowerHalf =
            event.clientY > box.top + box.height / 2;

        const droppedId = draggedSectionId;

        draggedSectionId = null;

        moveSectionNextTo(
            droppedId,
            item.dataset.section,
            isLowerHalf
        );

        clearDropMarks(list);

    });

    list.addEventListener("dragend", function () {

        draggedSectionId = null;

        clearDropMarks(list);

    });

}

// =====================================
// 32. TOGGLE SECTION VISIBILITY
// =====================================

function toggleResumeSection(sectionId, isVisible) {

    if (!customization.sectionOrder.includes(sectionId)) {
        return;
    }

    if (isVisible) {

        customization.hiddenSections =
            customization.hiddenSections.filter(function (id) {

                return id !== sectionId;

            });

    } else if (!customization.hiddenSections.includes(sectionId)) {

        customization.hiddenSections.push(sectionId);

    }

    applySectionVisibility();

    applyLayout();

    renderSectionManager();

    saveCustomization();

    showCustomizationStatus(
        isVisible
            ? "Resume section is now visible."
            : "Resume section has been hidden."
    );

}

// =====================================
// 33. BIND CUSTOMIZATION CONTROL
// =====================================

function bindControl(
    inputId,
    eventName,
    settingName,
    isNumber
) {

    const input =
        document.getElementById(inputId);

    if (!input) return;


    function saveValue(value) {

        customization[settingName] = value;

        applyCustomization();

        saveCustomization();

        showCustomizationStatus(

            "Customization saved successfully."

        );

    }


    // FONT FAMILY AND THEME COLOR

    if (!isNumber) {

        input.addEventListener(

            eventName,

            function () {

                saveValue(input.value || null);

            }

        );

        return;

    }


    // NUMERICAL VALIDATION

    const min = Number(input.min);

    const max = Number(input.max);

    const defaultValue = Number(
        input.defaultValue
    );


    function normalize(value) {

        if (
            value === "" ||
            !Number.isFinite(Number(value))
        ) {

            return null;

        }

        return Math.min(

            max,

            Math.max(

                min,

                Math.round(Number(value))

            )

        );

    }


    // REAL-TIME MANUAL INPUT

    input.addEventListener("input", function () {

        if (
            input.value === "" ||
            input.validity.badInput
        ) {

            return;

        }

        const value = Number(input.value);

        if (
            !Number.isFinite(value) ||
            value < min ||
            value > max ||
            !Number.isInteger(value)
        ) {

            return;

        }

        saveValue(value);

    });


    // VALIDATE AFTER EDITING

    function commitValue() {

        let value = normalize(input.value);

        if (value === null) {

            input.value = String(

                customization[settingName] === null

                    ? defaultValue

                    : customization[settingName]

            );

            return;

        }

        input.value = String(value);

        if (customization[settingName] !== value) {

            saveValue(value);

        }

    }

    input.addEventListener(
        "change",
        commitValue
    );

    input.addEventListener("blur", function () {

        if (
            input.value === "" ||
            input.validity.badInput ||
            Number(input.value) < min ||
            Number(input.value) > max ||
            !Number.isInteger(Number(input.value))
        ) {

            commitValue();

        }

    });


    // KEYBOARD SUPPORT

    input.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            commitValue();

            input.blur();

        }

        if (event.key === "Escape") {

            event.preventDefault();

            input.value = String(

                customization[settingName] === null

                    ? defaultValue

                    : customization[settingName]

            );

            input.blur();

        }

    });


    // PLUS AND MINUS BUTTONS

    const panel =
        document.getElementById("customizationPanel");

    if (!panel) return;

    panel.querySelectorAll(
        ".rx-custom-step"
    ).forEach(function (button) {

        if (button.dataset.control !== inputId) {
            return;
        }

        button.addEventListener("click", function () {

            const currentValue =

                customization[settingName] === null

                    ? defaultValue

                    : customization[settingName];

            const direction =
                Number(button.dataset.direction);

            const value = normalize(

                currentValue + direction

            );

            if (value === null) return;

            input.value = String(value);

            saveValue(value);

        });

    });

}

// =====================================
// 34. CUSTOMIZATION EVENTS
// =====================================

function setupCustomizationEvents() {

    const resetButton = document.getElementById(
        "resetCustomization"
    );

    const sectionManagerList = document.getElementById(
        "sectionManagerList"
    );

    bindControl(
        "customFontFamily",
        "change",
        "fontFamily",
        false
    );

    bindControl(
        "customFontSize",
        "input",
        "fontSize",
        true
    );

    bindControl(
        "customThemeColor",
        "input",
        "themeColor",
        false
    );

    bindControl(
        "customSectionSpacing",
        "input",
        "sectionSpacing",
        true
    );

    bindControl(
        "customHeadingSpacing",
        "input",
        "headingSpacing",
        true
    );

    bindControl(
        "customEntrySpacing",
        "input",
        "entrySpacing",
        true
    );

    bindControl(
        "customPageMargin",
        "input",
        "pageMargin",
        true
    );



    bindControl(
        "customLeftIndent",
        "input",
        "leftIndent",
        true
    );

    bindControl(
        "customRightIndent",
        "input",
        "rightIndent",
        true
    );

    bindControl(
        "customFirstLineIndent",
        "input",
        "firstLineIndent",
        true
    );

    bindControl(
        "customHangingIndent",
        "input",
        "hangingIndent",
        true
    );


    const globalAlignmentInput =
        document.getElementById("customGlobalAlignment");

    if (globalAlignmentInput) {

        globalAlignmentInput.addEventListener(
            "change",
            function () {

                customization.globalAlignment =
                    this.value || null;

                applyCustomization();

                saveCustomization();

                showCustomizationStatus(
                    "Global alignment updated."
                );

            }
        );

    }


    const resetGlobalAlignment =
        document.getElementById("resetGlobalAlignment");

    if (resetGlobalAlignment) {

        resetGlobalAlignment.addEventListener(
            "click",
            function () {

                customization.globalAlignment = null;

                customization.leftIndent = null;

                customization.rightIndent = null;

                customization.firstLineIndent = null;

                customization.hangingIndent = null;

                applyCustomization();

                saveCustomization();

                showCustomizationStatus(
                    "Global alignment and indentation reset."
                );

            }
        );

    }


    // PROFESSIONAL THEME COLOR CONTROLS

    const colorPanel =
        document.getElementById("customizationPanel");

    const colorPicker =
        document.getElementById("customThemeColor");

    const hexInput =
        document.getElementById("customThemeHex");

    if (colorPanel && colorPicker && hexInput) {


        function normalizeThemeHex(value) {

            let color = String(value || "").trim();

            if (!color.startsWith("#")) {

                color = "#" + color;

            }

            if (/^#[0-9a-fA-F]{3}$/.test(color)) {

                color = "#" +

                    color[1] + color[1] +

                    color[2] + color[2] +

                    color[3] + color[3];

            }

            return /^#[0-9a-fA-F]{6}$/.test(color)

                ? color.toLowerCase()

                : null;

        }


        function applyThemeHex(value) {

            const color = normalizeThemeHex(value);

            if (!color) return false;

            colorPicker.value = color;

            hexInput.setCustomValidity("");

            colorPicker.dispatchEvent(

                new Event("input", {

                    bubbles: true

                })

            );

            return true;

        }


        // PRESET COLORS

        colorPanel.querySelectorAll(
            ".rx-theme-color"
        ).forEach(function (button) {

            button.addEventListener("click", function () {

                applyThemeHex(button.dataset.color);

                hexInput.value =
                    colorPicker.value.toUpperCase();

            });

        });


        // REAL-TIME HEX INPUT

        hexInput.addEventListener("input", function () {

            hexInput.setCustomValidity("");

            const value = hexInput.value.trim();

            if (/^#?[0-9a-fA-F]{6}$/.test(value)) {

                applyThemeHex(value);

            }

        });


        // HEX VALIDATION

        hexInput.addEventListener("change", function () {

            if (!applyThemeHex(hexInput.value)) {

                hexInput.value =
                    colorPicker.value.toUpperCase();

            } else {

                hexInput.value =
                    colorPicker.value.toUpperCase();

            }

        });


        // KEYBOARD SUPPORT

        hexInput.addEventListener("keydown", function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                if (!applyThemeHex(hexInput.value)) {

                    hexInput.setCustomValidity(

                        "Enter a valid HEX color."

                    );

                    hexInput.reportValidity();

                    return;

                }

                hexInput.value =
                    colorPicker.value.toUpperCase();

                hexInput.blur();

            }

            if (event.key === "Escape") {

                event.preventDefault();

                hexInput.setCustomValidity("");

                hexInput.value =
                    colorPicker.value.toUpperCase();

                hexInput.blur();

            }

        });


        // NATIVE COLOR PICKER

        colorPicker.addEventListener("input", function () {

            if (document.activeElement !== hexInput) {

                hexInput.value =
                    colorPicker.value.toUpperCase();

            }

        });

    }


    if (sectionManagerList) {

        sectionManagerList.addEventListener("change", function (event) {

            if (
                event.target.classList.contains(
                    "section-visibility-checkbox"
                )
            ) {

                toggleResumeSection(
                    event.target.dataset.section,
                    event.target.checked
                );

            }

            if (
                event.target.classList.contains(
                    "section-column-select"
                )
            ) {

                moveSectionToColumn(
                    event.target.dataset.section,
                    event.target.value
                );

            }

        });

        setupSectionDragEvents(sectionManagerList);

        sectionManagerList.addEventListener("click", function (event) {

            const button = event.target.closest(
                ".section-move-button"
            );

            if (!button || button.disabled) {
                return;
            }

            moveResumeSection(
                button.dataset.section,
                button.dataset.action
            );

        });

    }

    if (resetButton) {

        resetButton.addEventListener("click", function () {

            registerResumeSections();

            customization = getDefaultCustomization();

            applyLayout();

            applyCustomization();

            renderSectionManager();

            saveCustomization();

            showCustomizationStatus(
                "All customization settings have been reset."
            );

        });

    }

}

// =====================================
// 35. RESIZE PROFILE PHOTO
// =====================================

function resizePhoto(file, callback) {

    const reader = new FileReader();

    reader.onload = function () {

        const image = new Image();

        image.onload = function () {

            const size = 300;

            const squareSize = Math.min(
                image.width,
                image.height
            );

            const startX = (image.width - squareSize) / 2;

            const startY = (image.height - squareSize) / 2;

            const canvas = document.createElement("canvas");

            canvas.width = size;

            canvas.height = size;

            const context = canvas.getContext("2d");

            if (!context) {
                return;
            }

            context.drawImage(
                image,
                startX,
                startY,
                squareSize,
                squareSize,
                0,
                0,
                size,
                size
            );

            callback(
                canvas.toDataURL("image/jpeg", 0.85)
            );

        };

        image.src = reader.result;

    };

    reader.readAsDataURL(file);

}

// =====================================
// 36. SHOW PROFILE PHOTO
// =====================================

function showPhoto(photoData) {

    const photoBox = document.getElementById("photoBox");

    const previewPhoto = document.getElementById("previewPhoto");

    if (!photoBox || !previewPhoto) {
        return;
    }

    if (photoData) {

        previewPhoto.src = photoData;

    } else {

        previewPhoto.removeAttribute("src");

    }

    photoBox.classList.toggle(
        "has-photo",
        Boolean(photoData)
    );

}

// =====================================
// 37. SAVE PROFILE PHOTO
// =====================================

function savePhoto(photoData) {

    if (!photoStorageKey) {
        return;
    }

    try {

        if (photoData) {

            localStorage.setItem(
                photoStorageKey,
                photoData
            );

        } else {

            localStorage.removeItem(photoStorageKey);

        }

    } catch (error) {

        console.error("Unable to save photo:", error);

    }

}

// =====================================
// 38. LOAD PROFILE PHOTO
// =====================================

function loadPhoto() {

    if (!photoStorageKey) {
        return;
    }

    try {

        showPhoto(
            localStorage.getItem(photoStorageKey)
        );

    } catch (error) {

        console.error("Unable to load photo:", error);

    }

}

// =====================================
// 39. PROFILE PHOTO EVENTS
// =====================================

function setupPhotoEvents() {

    const photoInput = document.getElementById("photoInput");

    const removePhotoButton = document.getElementById("removePhoto");

    if (!photoInput || !removePhotoButton) {
        return;
    }

    photoInput.addEventListener("change", function () {

        const file = photoInput.files[0];

        if (!file || !file.type.startsWith("image/")) {
            return;
        }

        resizePhoto(file, function (photoData) {

            showPhoto(photoData);

            savePhoto(photoData);

        });

    });

    removePhotoButton.addEventListener("click", function () {

        photoInput.value = "";

        showPhoto("");

        savePhoto("");

    });

}

// =====================================
// 40. CONTACT ICONS
// =====================================

function getContactIcon(text) {

    const lowerText = text.toLowerCase();

    if (lowerText.includes("@")) {

        return "✉\uFE0E";

    }

    if (/^[+\d(]/.test(text)) {

        return "☎\uFE0E";

    }

    if (
        lowerText.includes("http") ||
        lowerText.includes("linkedin") ||
        lowerText.includes("github")
    ) {

        return "↗";

    }

    return "●";

}

// =====================================
// 41. UPDATE SIDE CONTACT LIST
// =====================================

function updateContactList() {

    const contactList = document.getElementById("sideContactList");

    const contactLine = document.getElementById("previewContact");

    const linksLine = document.getElementById("previewLinks");

    if (!contactList || !contactLine || !linksLine) {
        return;
    }

    const items = (
        contactLine.textContent + "|" + linksLine.textContent
    )

        .split("|")

        .map(function (item) {

            return item.trim();

        })

        .filter(function (item) {

            return item !== "";

        });

    contactList.innerHTML = "";

    items.forEach(function (itemText) {

        const listItem = document.createElement("li");

        const icon = document.createElement("span");

        const text = document.createElement("span");

        icon.className = "contact-icon";

        icon.textContent = getContactIcon(itemText);

        text.textContent = itemText;

        listItem.appendChild(icon);

        listItem.appendChild(text);

        contactList.appendChild(listItem);

    });

}

// =====================================
// 42. WATCH CONTACT DETAILS
// =====================================

function watchContactDetails() {

    const observer = new MutationObserver(updateContactList);

    ["previewContact", "previewLinks"].forEach(function (id) {

        const element = document.getElementById(id);

        if (element) {

            observer.observe(element, {

                childList: true,

                characterData: true,

                subtree: true

            });

        }

    });

    updateContactList();

}

// =====================================
// 43. TEMPLATE SELECTION EVENTS
// =====================================

templateCards.forEach(function (card) {

    card.addEventListener("click", function () {

        const selectedTemplate = card.dataset.template;

        applyTemplate(selectedTemplate);

        saveSelectedTemplate(selectedTemplate);

    });

});

// =====================================
// 44. INITIALIZE CUSTOMIZATION
// =====================================

createCustomizationPanel();

registerResumeSections();

loadCustomization();

renderSectionManager();

loadSelectedTemplate();

loadPhoto();

watchContactDetails();

setupCustomizationEvents();

setupPhotoEvents();

