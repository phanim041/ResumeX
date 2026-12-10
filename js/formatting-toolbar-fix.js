
/* =========================================
   RESUMEX - ADVANCED SECTION TOOLBAR
   PHASE 14.7
========================================= */

(function () {

    "use strict";

    const formatting = window.ResumeXTextFormatting;
    const sectionEditor = window.ResumeXSectionEditor;
    const form = document.getElementById("resumeForm");

    if (!formatting || !sectionEditor || !form) return;
    if (window.ResumeXToolbarFix) return;

    // =====================================
    // 1. CONFIGURATION
    // =====================================

    const tools = [
        { label: "B", style: "bold", title: "Bold" },
        { label: "I", style: "italic", title: "Italic" },
        { label: "U", style: "underline", title: "Underline" },
        { label: "S", style: "strikethrough", title: "Strikethrough" },
        {
            label: "Remove Bold",
            style: "normalBold",
            title: "Remove bold including template-default bold"
        },
        {
            label: "Remove Italic",
            style: "normalItalic",
            title: "Remove italic including template-default italic"
        },
        {
            label: "Clear",
            style: "clear",
            title: "Clear formatting"
        }
    ];

    const fontSizes = [
        8, 9, 10, 11, 12, 13, 14, 15,
        16, 18, 20, 22, 24, 26, 28,
        30, 32, 36, 40, 48, 60, 72
    ];

    const fontWeights = [
        { value: "300", label: "Light" },
        { value: "400", label: "Regular" },
        { value: "500", label: "Medium" },
        { value: "600", label: "Semi-bold" },
        { value: "700", label: "Bold" },
        { value: "800", label: "Extra Bold" },
        { value: "900", label: "Black" }
    ];

    let activePanel = null;
    let sharedToolbar = null;
    let savedTargets = null;
    let scheduled = false;
    let applying = false;


    // =====================================
    // 2. IDENTIFY BULLET CONTROLS
    // =====================================

    function isBulletControl(element) {

        return element instanceof Element &&
            Boolean(element.closest(".rx-bullet-controls"));

    }


    // =====================================
    // 3. PRESERVE FORMATTING TARGETS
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

        const fields = formatting.getActiveFormattingFields();

        if (savedTargets) {

            const valid = savedTargets.every(target =>

                target.original.isConnected &&
                target.editor.isConnected &&
                target.original.value === target.savedText &&

                fields.some(field =>
                    field.original === target.original &&
                    field.editor === target.editor
                )

            );

            if (valid) return savedTargets;

            savedTargets = null;

        }

        return formatting.getFormattingTargets();

    }


    // =====================================
    // 4. APPLY TEXT FORMATTING
    // =====================================

    function applyFormatting(style, value) {

        const targets = getTargets();

        applying = true;

        try {

            const result = formatting.formatSelection(
                style,
                value,
                targets
            );

            if (!result) return false;

            savedTargets = null;

            updateToolbarStates();

            return true;

        } finally {

            applying = false;

            scheduleUpdate();

        }

    }


    // =====================================
    // 5. CREATE FORMATTING BUTTONS
    // =====================================

    function createButton(tool) {

        const button = document.createElement("button");

        button.type = "button";

        button.className =
            "rx-shared-format-button " +
            "rx-shared-format-" + tool.style;

        button.dataset.rxSharedStyle = tool.style;

        button.textContent = tool.label;

        button.title = tool.title;

        button.setAttribute(
            "aria-label",
            tool.title
        );

        if (
            !["clear", "normalBold", "normalItalic"]
                .includes(tool.style)
        ) {

            button.setAttribute(
                "aria-pressed",
                "false"
            );

        }

        button.addEventListener("mousedown", event => {

            event.preventDefault();

            captureTargets();

        });

        button.addEventListener("click", () => {

            applyFormatting(tool.style);

        });

        return button;

    }


    // =====================================
    // 6. CREATE FONT DROPDOWNS
    // =====================================

    function createSelect(label, style, options) {

        const group = document.createElement("label");

        group.className = "rx-format-control-group";

        const caption = document.createElement("span");

        caption.className = "rx-format-control-label";

        caption.textContent = label;

        const select = document.createElement("select");

        select.className = "rx-format-select";

        select.dataset.rxFontControl = style;

        select.setAttribute("aria-label", label);

        const defaultOption = document.createElement("option");

        defaultOption.value = "";

        defaultOption.textContent = "Default";

        const mixedOption = document.createElement("option");

        mixedOption.value = "mixed";

        mixedOption.textContent = "Mixed";

        mixedOption.disabled = true;

        select.append(defaultOption, mixedOption);

        options.forEach(option => {

            const item = document.createElement("option");

            item.value = option.value;

            item.textContent = option.label;

            select.appendChild(item);

        });

        select.addEventListener("pointerdown", () => {

            if (
                !sharedToolbar.contains(document.activeElement) ||
                !savedTargets
            ) {

                captureTargets();

            }

        });

        select.addEventListener("change", () => {

            if (select.value === "mixed") return;

            applyFormatting(style, select.value);

        });

        group.append(caption, select);

        return group;

    }


    // =====================================
    // 7. CREATE TEXT COLOR CONTROLS
    // =====================================

    function createColorControls() {

        const group = document.createElement("div");

        group.className = "rx-format-color-group";

        const colorLabel = document.createElement("label");

        colorLabel.className = "rx-format-control-label";

        colorLabel.textContent = "Text Color";

        const picker = document.createElement("input");

        picker.type = "color";

        picker.className = "rx-format-color-picker";

        picker.value = "#182238";

        picker.dataset.rxColorPicker = "true";

        picker.setAttribute(
            "aria-label",
            "Text color picker"
        );

        const hexInput = document.createElement("input");

        hexInput.type = "text";

        hexInput.className = "rx-format-hex-input";

        hexInput.value = "";

        hexInput.placeholder = "#000000";

        hexInput.maxLength = 7;

        hexInput.dataset.rxHexInput = "true";

        hexInput.setAttribute(
            "aria-label",
            "HEX text color"
        );

        const applyButton = document.createElement("button");

        applyButton.type = "button";

        applyButton.className = "rx-format-color-apply";

        applyButton.textContent = "Apply";

        const resetButton = document.createElement("button");

        resetButton.type = "button";

        resetButton.className = "rx-format-color-reset";

        resetButton.textContent = "Default";


        function applyHexColor() {

            let value = hexInput.value.trim();

            if (!value.startsWith("#")) {

                value = "#" + value;

            }

            if (!/^#[0-9a-fA-F]{6}$/.test(value)) {

                hexInput.setCustomValidity(
                    "Enter a valid HEX color, for example #2563eb."
                );

                hexInput.reportValidity();

                return;

            }

            hexInput.setCustomValidity("");

            applyFormatting("color", value);

        }


        picker.addEventListener("pointerdown", () => {

            captureTargets();

        });

        picker.addEventListener("input", () => {

            hexInput.value = picker.value;

        });

        picker.addEventListener("change", () => {

            applyFormatting("color", picker.value);

        });

        hexInput.addEventListener("pointerdown", () => {

            if (!savedTargets) {

                captureTargets();

            }

        });

        hexInput.addEventListener("input", () => {

            hexInput.setCustomValidity("");

        });

        hexInput.addEventListener("keydown", event => {

            if (event.key === "Enter") {

                event.preventDefault();

                applyHexColor();

            }

        });

        applyButton.addEventListener("mousedown", event => {

            event.preventDefault();

            if (!savedTargets) {

                captureTargets();

            }

        });

        applyButton.addEventListener(
            "click",
            applyHexColor
        );

        resetButton.addEventListener("mousedown", event => {

            event.preventDefault();

            if (!savedTargets) {

                captureTargets();

            }

        });

        resetButton.addEventListener("click", () => {

            applyFormatting("color", "");

        });

        group.append(
            colorLabel,
            picker,
            hexInput,
            applyButton,
            resetButton
        );

        return group;

    }


    // =====================================
    // 8. UPDATE TEXT TOOLBAR STATES
    // =====================================

    function updateToolbarStates() {

        if (
            !sharedToolbar ||
            !sharedToolbar.isConnected
        ) {

            return;

        }

        const targets = getTargets();

        const hasContent = targets.length > 0;


        // Only manage text formatting controls.
        // Bullet controls are managed independently
        // by text-formatting.js.

        sharedToolbar.querySelectorAll(
            "button, select, input"
        ).forEach(control => {

            if (isBulletControl(control)) return;

            control.disabled = !hasContent;

        });


        // Update Bold, Italic, Underline
        // and Strikethrough buttons.

        sharedToolbar.querySelectorAll(
            "[data-rx-shared-style]"
        ).forEach(button => {

            const style = button.dataset.rxSharedStyle;

            if (
                ["clear", "normalBold", "normalItalic"]
                    .includes(style)
            ) return;

            const active = hasContent &&
                targets.every(target =>

                    formatting.isStyleApplied(
                        target,
                        style
                    )

                );

            button.classList.toggle(
                "active",
                active
            );

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });


        // Update font family, size and weight.

        sharedToolbar.querySelectorAll(
            "[data-rx-font-control]"
        ).forEach(select => {

            if (document.activeElement === select) return;

            const style = select.dataset.rxFontControl;

            const value = String(
                formatting.getCommonStyle(
                    style,
                    targets
                )
            );

            const exists = Array.from(
                select.options
            ).some(option =>

                option.value === value

            );

            select.value = exists ? value : "";

        });


        // Update text color.

        const color = formatting.getCommonStyle(
            "color",
            targets
        );

        const picker = sharedToolbar.querySelector(
            "[data-rx-color-picker]"
        );

        const hexInput = sharedToolbar.querySelector(
            "[data-rx-hex-input]"
        );

        if (
            picker &&
            document.activeElement !== picker
        ) {

            picker.value = /^#[0-9a-f]{6}$/i.test(color)

                ? color

                : "#182238";

        }

        if (
            hexInput &&
            document.activeElement !== hexInput
        ) {

            hexInput.value = color === "mixed"

                ? ""

                : color;

            hexInput.placeholder = color === "mixed"

                ? "Mixed"

                : "#000000";

        }

    }


    // =====================================
    // 9. CREATE SHARED TOOLBAR
    // =====================================

    function createSharedToolbar(panel) {

        const existing = panel.querySelector(
            ".rx-shared-format-toolbar"
        );

        if (existing) {

            sharedToolbar = existing;

            return;

        }

        const toolbar = document.createElement("div");

        toolbar.className = "rx-shared-format-toolbar";

        toolbar.setAttribute(
            "role",
            "toolbar"
        );

        toolbar.setAttribute(
            "aria-label",
            "Advanced section formatting"
        );


        // FONT CONTROLS

        const fontRow = document.createElement("div");

        fontRow.className = "rx-format-font-row";

        const fontOptions = formatting
            .getFontFamilies()
            .map(font => ({
                value: font,
                label: font
            }));

        fontRow.appendChild(

            createSelect(
                "Font Family",
                "fontFamily",
                fontOptions
            )

        );

        fontRow.appendChild(

            createSelect(
                "Size (px)",
                "fontSize",

                fontSizes.map(size => ({
                    value: String(size),
                    label: String(size)
                }))
            )

        );

        fontRow.appendChild(

            createSelect(
                "Font Weight",
                "fontWeight",
                fontWeights
            )

        );


        // BASIC FORMATTING BUTTONS

        const buttonRow = document.createElement("div");

        buttonRow.className = "rx-format-button-row";

        tools.forEach(tool => {

            buttonRow.appendChild(
                createButton(tool)
            );

        });


        // TEXT COLOR CONTROLS

        const colorRow = document.createElement("div");

        colorRow.className = "rx-format-color-row";

        colorRow.appendChild(
            createColorControls()
        );


        // ASSEMBLE TOOLBAR

        toolbar.append(
            fontRow,
            buttonRow,
            colorRow
        );


        // INSERT BELOW SECTION HEADER

        const header = panel.querySelector(
            ".rx-section-editor-header"
        );

        if (header) {

            header.insertAdjacentElement(
                "afterend",
                toolbar
            );

        } else {

            panel.prepend(toolbar);

        }

        sharedToolbar = toolbar;

        // Bullet controls are added automatically
        // by the Phase 14.7 formatting engine.

    }


    // =====================================
    // 10. INITIALIZE TOOLBAR
    // =====================================

    function initializeToolbar() {

        const panel = sectionEditor.getActivePanel();

        if (
            !panel ||
            !panel.isConnected
        ) {

            activePanel = null;

            sharedToolbar = null;

            savedTargets = null;

            return;

        }

        if (activePanel !== panel) {

            activePanel = panel;

            sharedToolbar = null;

            savedTargets = null;

        }

        const fields =
            formatting.getActiveFormattingFields();

        if (!fields.length) return;


        // Hide old individual formatting toolbars.

        panel.querySelectorAll(
            ".rx-format-toolbar, .rx-format-status"
        ).forEach(element => {

            element.hidden = true;

            element.classList.add(
                "rx-original-format-toolbar"
            );

        });

        createSharedToolbar(panel);

        updateToolbarStates();

    }


    // =====================================
    // 11. SAFE REFRESH
    // =====================================

    function scheduleUpdate() {

        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {

            scheduled = false;

            initializeToolbar();

        });

    }


    // =====================================
    // 12. SECTION EDITOR EVENTS
    // =====================================

    document.addEventListener(

        "resumex:section-editor-opened",

        () => {

            savedTargets = null;

            initializeToolbar();

            scheduleUpdate();

        }

    );


    // =====================================
    // 13. SELECTION CHANGE
    // =====================================

    document.addEventListener(

        "selectionchange",

        () => {

            if (applying || !activePanel) return;

            if (
                sharedToolbar &&
                sharedToolbar.contains(
                    document.activeElement
                )
            ) {

                return;

            }

            savedTargets = null;

            updateToolbarStates();

        }

    );


    // =====================================
    // 14. POINTER EVENTS
    // =====================================

    document.addEventListener(

        "pointerdown",

        event => {

            if (!activePanel) return;

            if (!(event.target instanceof Element)) return;


            // Bullet selection is handled by
            // ResumeXBulletFormatting.

            if (isBulletControl(event.target)) {

                savedTargets = null;

                return;

            }


            if (
                sharedToolbar &&
                sharedToolbar.contains(event.target)
            ) {

                if (!savedTargets) {

                    captureTargets();

                }

            } else {

                savedTargets = null;

            }

        },

        true

    );


    // =====================================
    // 15. EDITOR FOCUS
    // =====================================

    document.addEventListener("focusin", event => {

        if (!activePanel) return;

        if (!(event.target instanceof Element)) return;

        if (isBulletControl(event.target)) return;

        if (
            event.target.closest(
                ".rx-rich-text-content"
            )
        ) {

            if (!applying) {

                savedTargets = null;

            }

            scheduleUpdate();

        }

    });


    // =====================================
    // 16. MOUSE SELECTION
    // =====================================

    document.addEventListener("mouseup", event => {

        if (!(event.target instanceof Element)) return;

        if (
            event.target.closest(
                ".rx-rich-text-content"
            )
        ) {

            savedTargets = null;

            scheduleUpdate();

        }

    });


    // =====================================
    // 17. KEYBOARD SELECTION
    // =====================================

    document.addEventListener("keyup", event => {

        if (!(event.target instanceof Element)) return;

        if (
            event.target.closest(
                ".rx-rich-text-content"
            )
        ) {

            savedTargets = null;

            scheduleUpdate();

        }

    });


    // =====================================
    // 18. FORM INPUT EVENTS
    // =====================================

    form.addEventListener("input", event => {

        if (
            sharedToolbar &&
            sharedToolbar.contains(event.target)
        ) {

            return;

        }

        savedTargets = null;

        scheduleUpdate();

    });


    // =====================================
    // 19. FORMATTING CHANGE EVENTS
    // =====================================

    document.addEventListener(

        "resumex:formatting-changed",

        scheduleUpdate

    );


    // =====================================
    // 20. DYNAMIC ENTRY SUPPORT
    // =====================================

    const observer = new MutationObserver(
        scheduleUpdate
    );

    observer.observe(form, {

        childList: true,

        subtree: true

    });


    // =====================================
    // 21. PUBLIC API
    // =====================================

    window.ResumeXToolbarFix = {

        refresh: initializeToolbar,

        updateToolbarStates: updateToolbarStates,

        getToolbar: () => sharedToolbar

    };


    // =====================================
    // 22. INITIALIZATION
    // =====================================

    initializeToolbar();


})();
