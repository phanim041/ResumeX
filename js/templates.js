/* =====================================
   RESUMEX - TEMPLATE AND CUSTOMIZATION
===================================== */

// Get current user and resume ID
const templateUser = getCurrentUser();
const templateParams = new URLSearchParams(window.location.search);
const templateResumeId = templateParams.get("id");

// Available templates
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

// Layout of every template
//   side         : "left", "right" or "none" (one column)
//   topBlocks    : blocks placed in the top row
//   sideBlocks   : blocks placed at the start of the side column
//   sideSections : resume sections that go in the side column
//   mainBlocks   : blocks placed at the start of the main column
//   skillsList   : show skills as a bullet list
// Every other section goes in the main column.
const resumeLayouts = {
    orange: {
        side: "right",
        topBlocks: [],
        sideBlocks: ["contactBox", "photoBox"],
        sideSections: ["skillsPreviewSection", "languagesPreviewSection", "hobbiesPreviewSection"],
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
            "languagesPreviewSection",
            "hobbiesPreviewSection"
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
            "languagesPreviewSection",
            "hobbiesPreviewSection"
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
            "languagesPreviewSection",
            "hobbiesPreviewSection"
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
            "languagesPreviewSection",
            "hobbiesPreviewSection",
            "referencesPreviewSection"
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
            "languagesPreviewSection",
            "hobbiesPreviewSection"
        ],
        mainBlocks: [],
        skillsList: true
    },
    paper: {

    side: "left",

    topBlocks: [
        "photoBox",
        "previewHeader"
    ],

    sideBlocks: [
        "contactBox"
    ],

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

    sideBlocks: [
        "contactBox"
    ],

    sideSections: [
        "skillsPreviewSection",
        "certificationsPreviewSection",
        "languagesPreviewSection",
        "hobbiesPreviewSection"
    ],

    mainBlocks: [
        "previewHeader"
    ],

    skillsList: false

}
};

// Blocks that can move between the top, side and main columns
const movableBlocks = ["previewHeader", "photoBox", "contactBox"];

// Resume elements
const resumePaper = document.getElementById("resumePreview");
const templateCards = document.querySelectorAll(".template-card");
const templateStatus = document.getElementById("templateStatus");

let currentTemplate = "orange";

// Storage keys
const templateStorageKey = templateUser && templateResumeId
    ? "resumex_template_" + templateUser.id + "_" + templateResumeId
    : null;

const customizationStorageKey = templateUser && templateResumeId
    ? "resumex_custom_" + templateUser.id + "_" + templateResumeId
    : null;

const photoStorageKey = templateUser && templateResumeId
    ? "resumex_photo_" + templateUser.id + "_" + templateResumeId
    : null;

// Section information
const resumeSections = [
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
    },
    {
        id: "achievementsPreviewSection",
        name: "Achievements"
    },
    {
        id: "hobbiesPreviewSection",
        name: "Hobbies"
    },
    {
        id: "referencesPreviewSection",
        name: "References"
    }
];


// Default customization settings
// null means "use the template design"
function getDefaultCustomization() {

    return {
        fontFamily: null,
        fontSize: null,
        themeColor: null,
        sectionSpacing: null,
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
// CREATE CUSTOMIZATION PANEL
// =====================================

function createCustomizationPanel() {

    const editorPanel = document.querySelector(".editor-panel");

    if (!editorPanel || document.getElementById("customizationPanel")) {
        return;
    }

    const panel = document.createElement("article");

    panel.className = "form-card customization-card";
    panel.id = "customizationPanel";

    panel.innerHTML = `
        <div class="section-heading">
            <h2>Customize Resume</h2>
            <p>Personalize the appearance and layout of your resume.</p>
        </div>

        <div class="customization-controls">

            <div class="form-group">
                <label for="customFontFamily">Font Family</label>
                <select id="customFontFamily">
                    <option value="">Template default</option>
                    <option value="Arial">Arial</option>
                    <option value="Calibri">Calibri</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Verdana">Verdana</option>
                    <option value="Tahoma">Tahoma</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Courier New">Courier New</option>
                </select>
            </div>

            <div class="form-group">
                <label for="customFontSize">
                    Font Size: <span id="fontSizeValue">Default</span>
                </label>
                <input
                    type="range"
                    id="customFontSize"
                    min="10"
                    max="16"
                    value="12"
                >
            </div>

            <div class="form-group">
                <label for="customThemeColor">Theme Color</label>
                <input
                    type="color"
                    id="customThemeColor"
                    value="#222222"
                >
            </div>

            <div class="form-group">
                <label for="customSectionSpacing">
                    Section Spacing:
                    <span id="sectionSpacingValue">Default</span>
                </label>
                <input
                    type="range"
                    id="customSectionSpacing"
                    min="10"
                    max="35"
                    value="20"
                >
            </div>

            <div class="form-group">
                <label for="customPageMargin">
                    Page Margin:
                    <span id="pageMarginValue">Default</span>
                </label>
                <input
                    type="range"
                    id="customPageMargin"
                    min="18"
                    max="50"
                    value="35"
                >
            </div>

        </div>

        <div class="section-manager">

            <div class="section-manager-heading">
                <h3>Manage Resume Sections</h3>
                <p>Drag sections to reorder them, show or hide them, and choose a column.</p>
            </div>

            <div id="sectionManagerList"></div>

        </div>

        <button
            type="button"
            id="resetCustomization"
            class="secondary-button"
        >
            Reset Customization
        </button>

        <p
            id="customizationStatus"
            role="status"
            aria-live="polite"
        >
            Customize your resume using these settings.
        </p>
    `;

    const templateCard = editorPanel.querySelector(
        ".template-selection-card"
    );

    if (templateCard) {
        templateCard.insertAdjacentElement("afterend", panel);
    } else {
        editorPanel.prepend(panel);
    }

    addCustomizationStyles();
}


// =====================================
// ADD CUSTOMIZATION STYLES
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

        .customization-controls input[type="range"] {
            width: 100%;
            cursor: pointer;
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

        .section-manager-actions {
            align-items: center;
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
        }

        .section-manager-name input {
            width: 16px;
            height: 16px;
            cursor: pointer;
        }

        .section-manager-actions {
            display: flex;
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
            }
        }
    `;

    document.head.appendChild(style);
}


// =====================================
// APPLY TEMPLATE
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
// GET SECTION COLUMN
// Uses the column chosen by the user,
// or the default column of the template
// =====================================

function getSectionColumn(sectionId) {

    const savedColumn =
        customization.sectionColumns[currentTemplate + ":" + sectionId];

    if (savedColumn) {
        return savedColumn;
    }

    const layout = resumeLayouts[currentTemplate];

    return layout.sideSections.includes(sectionId) ? "side" : "main";
}


// =====================================
// APPLY LAYOUT
// Moves the header, photo, contact box
// and sections into the right columns
// =====================================

function applyLayout() {

    const layout = resumeLayouts[currentTemplate];

    const top = document.getElementById("resumeTop");
    const side = document.getElementById("resumeSide");
    const main = document.getElementById("resumeMain");

    if (!resumePaper || !layout || !top || !side || !main) {
        return;
    }

    // Hide every movable block, then show the ones this layout uses
    movableBlocks.forEach(function (blockId) {

        const block = document.getElementById(blockId);

        if (block) {
            block.hidden = true;
        }

    });

    const places = [
        { container: top, blocks: layout.topBlocks },
        { container: side, blocks: layout.sideBlocks },
        { container: main, blocks: layout.mainBlocks }
    ];

    places.forEach(function (place) {

        place.blocks.forEach(function (blockId) {

            const block = document.getElementById(blockId);

            if (!block) return;

            block.hidden = false;
            place.container.appendChild(block);

        });

    });

    // Sections follow the order chosen in the section manager
    customization.sectionOrder.forEach(function (sectionId) {

        const section = document.getElementById(sectionId);

        if (!section) return;

        if (layout.side !== "none" && getSectionColumn(sectionId) === "side") {
            side.appendChild(section);
        } else {
            main.appendChild(section);
        }

    });

    // The side column only exists when something visible is inside it
    const hasSide = layout.side !== "none" &&
        Array.from(side.children).some(function (element) {
            return !element.hidden;
        });

    top.hidden = layout.topBlocks.length === 0;
    side.hidden = !hasSide;

    resumePaper.classList.toggle("has-side", hasSide);
    resumePaper.classList.toggle("side-right", layout.side === "right");
    resumePaper.classList.toggle("skills-list", layout.skillsList);

    resumePaper.classList.toggle(
        "contact-in-side",
        layout.sideBlocks.includes("contactBox")
    );
}


// =====================================
// SAVE AND LOAD TEMPLATE
// =====================================

function saveSelectedTemplate(templateName) {

    if (!templateStorageKey) return;

    try {
        localStorage.setItem(templateStorageKey, templateName);
    } catch (error) {
        console.error("Unable to save template:", error);
    }
}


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
// SAVE CUSTOMIZATION
// =====================================

function saveCustomization() {

    if (!customizationStorageKey) return;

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
// LOAD CUSTOMIZATION
// =====================================

function toNumberOrNull(value) {

    const number = Number(value);

    if (value === null || value === undefined || isNaN(number)) {
        return null;
    }

    return number;
}


function loadCustomization() {

    customization = getDefaultCustomization();

    if (!customizationStorageKey) return;

    try {

        const savedSettings = localStorage.getItem(
            customizationStorageKey
        );

        if (!savedSettings) return;

        const parsedSettings = JSON.parse(savedSettings);

        if (typeof parsedSettings.fontFamily === "string") {
            customization.fontFamily = parsedSettings.fontFamily;
        }

        if (/^#[0-9A-Fa-f]{6}$/.test(parsedSettings.themeColor || "")) {
            customization.themeColor = parsedSettings.themeColor;
        }

        customization.fontSize = toNumberOrNull(parsedSettings.fontSize);
        customization.sectionSpacing =
            toNumberOrNull(parsedSettings.sectionSpacing);
        customization.pageMargin = toNumberOrNull(parsedSettings.pageMargin);

        // Restore valid section order
        if (Array.isArray(parsedSettings.sectionOrder)) {

            const validOrder = parsedSettings.sectionOrder.filter(
                function (id) {
                    return resumeSections.some(function (section) {
                        return section.id === id;
                    });
                }
            );

            resumeSections.forEach(function (section) {
                if (!validOrder.includes(section.id)) {
                    validOrder.push(section.id);
                }
            });

            customization.sectionOrder = validOrder;
        }

        // Restore hidden sections
        if (Array.isArray(parsedSettings.hiddenSections)) {

            customization.hiddenSections =
                parsedSettings.hiddenSections.filter(function (id) {
                    return resumeSections.some(function (section) {
                        return section.id === id;
                    });
                });

        }

        // Restore sections moved between columns
        if (
            parsedSettings.sectionColumns &&
            typeof parsedSettings.sectionColumns === "object"
        ) {

            Object.keys(parsedSettings.sectionColumns).forEach(function (key) {

                const column = parsedSettings.sectionColumns[key];

                if (column === "side" || column === "main") {
                    customization.sectionColumns[key] = column;
                }

            });

        }

    } catch (error) {

        console.error("Unable to load customization:", error);

    }
}


// =====================================
// UPDATE CUSTOMIZATION INPUTS
// =====================================

function updateCustomizationInputs() {

    const fontFamily = document.getElementById("customFontFamily");
    const fontSize = document.getElementById("customFontSize");
    const themeColor = document.getElementById("customThemeColor");
    const sectionSpacing = document.getElementById("customSectionSpacing");
    const pageMargin = document.getElementById("customPageMargin");

    if (!fontFamily || !resumePaper) return;

    fontFamily.value = customization.fontFamily || "";

    if (customization.fontSize !== null) {
        fontSize.value = customization.fontSize;
    }

    if (customization.sectionSpacing !== null) {
        sectionSpacing.value = customization.sectionSpacing;
    }

    if (customization.pageMargin !== null) {
        pageMargin.value = customization.pageMargin;
    }

    // Show the color the template is using right now
    const currentColor = window.getComputedStyle(resumePaper)
        .getPropertyValue("--accent")
        .trim();

    if (/^#[0-9A-Fa-f]{6}$/.test(currentColor)) {
        themeColor.value = currentColor;
    }

    document.getElementById("fontSizeValue").textContent =
        customization.fontSize === null
            ? "Default"
            : customization.fontSize + " px";

    document.getElementById("sectionSpacingValue").textContent =
        customization.sectionSpacing === null
            ? "Default"
            : customization.sectionSpacing + " px";

    document.getElementById("pageMarginValue").textContent =
        customization.pageMargin === null
            ? "Default"
            : customization.pageMargin + " px";
}


// =====================================
// APPLY CUSTOMIZATION
// Settings are sent to the template CSS
// using CSS variables. A value of null
// keeps the original template design.
// =====================================

function setPaperVariable(name, value) {

    if (value === null || value === "") {
        resumePaper.style.removeProperty(name);
    } else {
        resumePaper.style.setProperty(name, value);
    }

}


function applyCustomization() {

    if (!resumePaper) return;

    setPaperVariable(
        "--resume-font",
        customization.fontFamily ? '"' + customization.fontFamily + '"' : null
    );

    setPaperVariable("--accent", customization.themeColor);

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

    resumePaper.style.fontSize = customization.fontSize === null
        ? ""
        : customization.fontSize + "px";

    applySectionVisibility();
    updateCustomizationInputs();
}


// =====================================
// APPLY SECTION VISIBILITY
// =====================================

function applySectionVisibility() {

    resumeSections.forEach(function (sectionInfo) {

        const section = document.getElementById(sectionInfo.id);

        if (!section) return;

        const shouldHide =
            customization.hiddenSections.includes(sectionInfo.id);

        // Use the hidden attribute so builder.js (which sets display
        // for empty sections) and this code do not overwrite each other
        section.hidden = shouldHide;

    });
}


// =====================================
// RENDER SECTION MANAGER
// =====================================

function renderSectionManager() {

    const sectionManagerList = document.getElementById(
        "sectionManagerList"
    );

    if (!sectionManagerList) return;

    sectionManagerList.innerHTML = "";

    customization.sectionOrder.forEach(function (sectionId, index) {

        const sectionInfo = resumeSections.find(function (section) {
            return section.id === sectionId;
        });

        if (!sectionInfo) return;

        const isHidden =
            customization.hiddenSections.includes(sectionId);

        const item = document.createElement("div");

        item.className = "section-manager-item";

        item.draggable = true;

        item.dataset.section = sectionId;

        if (isHidden) {
            item.classList.add("hidden-section");
        }

        // The column choice is only shown for templates with a side column
        const hasColumns = resumeLayouts[currentTemplate].side !== "none";

        const currentColumn = getSectionColumn(sectionId);

        const columnSelect = hasColumns ? `
                <select
                    class="section-column-select"
                    data-section="${sectionId}"
                    aria-label="Column for ${sectionInfo.name}"
                >
                    <option value="main" ${currentColumn === "main" ? "selected" : ""}>Main</option>
                    <option value="side" ${currentColumn === "side" ? "selected" : ""}>Side</option>
                </select>
        ` : "";

        item.innerHTML = `
            <div class="section-manager-left">

                <span class="section-drag-handle" aria-hidden="true" title="Drag to reorder">⋮⋮</span>

                <label class="section-manager-name">
                    <input
                        type="checkbox"
                        class="section-visibility-checkbox"
                        data-section="${sectionId}"
                        ${isHidden ? "" : "checked"}
                    >
                    <span>${sectionInfo.name}</span>
                </label>

            </div>

            <div class="section-manager-actions">

                ${columnSelect}

                <button
                    type="button"
                    class="section-move-button"
                    data-action="up"
                    data-section="${sectionId}"
                    aria-label="Move ${sectionInfo.name} up"
                    ${index === 0 ? "disabled" : ""}
                >
                    ↑
                </button>

                <button
                    type="button"
                    class="section-move-button"
                    data-action="down"
                    data-section="${sectionId}"
                    aria-label="Move ${sectionInfo.name} down"
                    ${index === customization.sectionOrder.length - 1
                        ? "disabled"
                        : ""}
                >
                    ↓
                </button>

            </div>
        `;

        sectionManagerList.appendChild(item);

    });

}


// =====================================
// SHOW CUSTOMIZATION STATUS
// =====================================

function showCustomizationStatus(message) {

    const status = document.getElementById("customizationStatus");

    if (status) {
        status.textContent = message;
    }

}


// =====================================
// MOVE RESUME SECTION
// =====================================

function moveResumeSection(sectionId, direction) {

    const currentIndex =
        customization.sectionOrder.indexOf(sectionId);

    if (currentIndex === -1) return;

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
// DRAG AND DROP SECTIONS
// =====================================

// Puts a section before or after another section
function moveSectionNextTo(draggedId, targetId, placeAfter) {

    if (draggedId === targetId) return;

    const sections = customization.sectionOrder.filter(function (id) {
        return id !== draggedId;
    });

    let newIndex = sections.indexOf(targetId);

    if (newIndex === -1) return;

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


// Moves a section to the main or side column
function moveSectionToColumn(sectionId, column) {

    customization.sectionColumns[currentTemplate + ":" + sectionId] = column;

    applyLayout();
    applySectionVisibility();
    renderSectionManager();
    applyCustomization();
    saveCustomization();

    showCustomizationStatus(
        "Section moved to the " + column + " column."
    );
}


function clearDropMarks(list) {

    list.querySelectorAll(".section-manager-item").forEach(function (item) {
        item.classList.remove("drop-before", "drop-after", "dragging");
    });

}


function setupSectionDragEvents(list) {

    let draggedSectionId = null;

    list.addEventListener("dragstart", function (event) {

        const item = event.target.closest(".section-manager-item");

        if (!item) return;

        draggedSectionId = item.dataset.section;

        item.classList.add("dragging");

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", draggedSectionId);

    });

    list.addEventListener("dragover", function (event) {

        const item = event.target.closest(".section-manager-item");

        if (!item || !draggedSectionId) return;

        event.preventDefault();

        const box = item.getBoundingClientRect();
        const isLowerHalf = event.clientY > box.top + box.height / 2;

        list.querySelectorAll(".section-manager-item").forEach(function (row) {
            row.classList.remove("drop-before", "drop-after");
        });

        if (item.dataset.section !== draggedSectionId) {
            item.classList.add(isLowerHalf ? "drop-after" : "drop-before");
        }

    });

    list.addEventListener("drop", function (event) {

        const item = event.target.closest(".section-manager-item");

        if (!item || !draggedSectionId) return;

        event.preventDefault();

        const box = item.getBoundingClientRect();
        const isLowerHalf = event.clientY > box.top + box.height / 2;

        const droppedId = draggedSectionId;

        draggedSectionId = null;

        moveSectionNextTo(droppedId, item.dataset.section, isLowerHalf);

    });

    list.addEventListener("dragend", function () {

        draggedSectionId = null;

        clearDropMarks(list);

    });

}


// =====================================
// HANDLE SECTION VISIBILITY
// =====================================

function toggleResumeSection(sectionId, isVisible) {

    if (isVisible) {

        customization.hiddenSections =
            customization.hiddenSections.filter(function (id) {
                return id !== sectionId;
            });

    } else if (!customization.hiddenSections.includes(sectionId)) {

        customization.hiddenSections.push(sectionId);

    }

    applySectionVisibility();
    renderSectionManager();
    saveCustomization();

    showCustomizationStatus(
        isVisible ? "Resume section is now visible." :
            "Resume section has been hidden."
    );

}


// =====================================
// CUSTOMIZATION EVENTS
// =====================================

// Connects one control to one customization setting
function bindControl(inputId, eventName, settingName, isNumber) {

    const input = document.getElementById(inputId);

    if (!input) return;

    input.addEventListener(eventName, function () {

        if (isNumber) {
            customization[settingName] = Number(input.value);
        } else {
            customization[settingName] = input.value || null;
        }

        applyCustomization();
        saveCustomization();

        showCustomizationStatus("Customization saved successfully.");

    });

}


function setupCustomizationEvents() {

    const resetButton = document.getElementById("resetCustomization");
    const sectionManagerList = document.getElementById("sectionManagerList");

    bindControl("customFontFamily", "change", "fontFamily", false);
    bindControl("customFontSize", "input", "fontSize", true);
    bindControl("customThemeColor", "input", "themeColor", false);
    bindControl("customSectionSpacing", "input", "sectionSpacing", true);
    bindControl("customPageMargin", "input", "pageMargin", true);

    // Section visibility and movement
    sectionManagerList.addEventListener("change", function (event) {

        if (event.target.classList.contains("section-visibility-checkbox")) {

            const sectionId = event.target.dataset.section;

            toggleResumeSection(sectionId, event.target.checked);

        }

        if (event.target.classList.contains("section-column-select")) {

            moveSectionToColumn(
                event.target.dataset.section,
                event.target.value
            );

        }

    });

    setupSectionDragEvents(sectionManagerList);

    sectionManagerList.addEventListener("click", function (event) {

        const button = event.target.closest(".section-move-button");

        if (!button || button.disabled) return;

        moveResumeSection(
            button.dataset.section,
            button.dataset.action
        );

    });

    // Reset all customization
    resetButton.addEventListener("click", function () {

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


// =====================================
// PROFILE PHOTO
// =====================================

// Crop the photo to a square and make it small
// so it fits easily in localStorage
function resizePhoto(file, callback) {

    const reader = new FileReader();

    reader.onload = function () {

        const image = new Image();

        image.onload = function () {

            const size = 300;
            const squareSize = Math.min(image.width, image.height);
            const startX = (image.width - squareSize) / 2;
            const startY = (image.height - squareSize) / 2;

            const canvas = document.createElement("canvas");

            canvas.width = size;
            canvas.height = size;

            canvas.getContext("2d").drawImage(
                image,
                startX, startY, squareSize, squareSize,
                0, 0, size, size
            );

            callback(canvas.toDataURL("image/jpeg", 0.85));
        };

        image.src = reader.result;
    };

    reader.readAsDataURL(file);
}


function showPhoto(photoData) {

    const photoBox = document.getElementById("photoBox");
    const previewPhoto = document.getElementById("previewPhoto");

    if (!photoBox || !previewPhoto) return;

    if (photoData) {
        previewPhoto.src = photoData;
    } else {
        previewPhoto.removeAttribute("src");
    }

    photoBox.classList.toggle("has-photo", Boolean(photoData));
}


function savePhoto(photoData) {

    if (!photoStorageKey) return;

    try {

        if (photoData) {
            localStorage.setItem(photoStorageKey, photoData);
        } else {
            localStorage.removeItem(photoStorageKey);
        }

    } catch (error) {

        console.error("Unable to save photo:", error);

    }
}


function loadPhoto() {

    if (!photoStorageKey) return;

    try {
        showPhoto(localStorage.getItem(photoStorageKey));
    } catch (error) {
        console.error("Unable to load photo:", error);
    }
}


function setupPhotoEvents() {

    const photoInput = document.getElementById("photoInput");
    const removePhotoButton = document.getElementById("removePhoto");

    if (!photoInput || !removePhotoButton) return;

    photoInput.addEventListener("change", function () {

        const file = photoInput.files[0];

        if (!file || !file.type.startsWith("image/")) return;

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
// CONTACT LIST (SIDE COLUMN)
// Builds a stacked list from the contact
// line "Email | Phone | Location" and the
// links line, so side columns look like
// the reference designs.
// =====================================

function getContactIcon(text) {

    const lowerText = text.toLowerCase();

    if (lowerText.includes("@")) return "✉\uFE0E";
    if (/^[+\d(]/.test(text)) return "☎\uFE0E";

    if (
        lowerText.includes("http") ||
        lowerText.includes("linkedin") ||
        lowerText.includes("github")
    ) {
        return "↗";
    }

    return "●";
}


function updateContactList() {

    const contactList = document.getElementById("sideContactList");
    const contactLine = document.getElementById("previewContact");
    const linksLine = document.getElementById("previewLinks");

    if (!contactList || !contactLine || !linksLine) return;

    const items = (contactLine.textContent + "|" + linksLine.textContent)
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
// TEMPLATE SELECTION EVENTS
// =====================================

templateCards.forEach(function (card) {

    card.addEventListener("click", function () {

        const selectedTemplate = card.dataset.template;

        applyTemplate(selectedTemplate);
        saveSelectedTemplate(selectedTemplate);

    });

});


// =====================================
// INITIALIZE RESUMEX CUSTOMIZATION
// =====================================

createCustomizationPanel();

loadCustomization();

renderSectionManager();

loadSelectedTemplate();

loadPhoto();

watchContactDetails();

setupCustomizationEvents();

setupPhotoEvents();