/* =========================================================
   RESUMEX - COMPACT FORMATTING TOOLBAR
   PHASE 14.8.3
========================================================= */

(function () {

    "use strict";


    // =====================================
    // 1. INITIALIZATION
    // =====================================

    const form = document.getElementById("resumeForm");

    if (!form) return;

    if (window.ResumeXCompactToolbar) return;

    const toolbarStates = new WeakMap();

    let scheduled = false;


    // =====================================
    // 2. AVAILABLE PANELS
    // =====================================

    const panelDefinitions = [

        {
            id: "font",
            label: "Font Color",
            selectors: [
                ".rx-font-color-row",
                ".rx-format-color-row",
                ".rx-color-row",
                ".rx-shared-color-row"
            ]
        },

        {
            id: "bullets",
            label: "Bullets",
            selectors: [
                ".rx-bullet-controls"
            ]
        },

        {
            id: "spacing",
            label: "Spacing",
            selectors: [
                ".rx-spacing-controls"
            ]
        },

        {
            id: "alignment",
            label: "Alignment",
            selectors: [
                ".rx-alignment-controls"
            ]
        }

    ];


    // =====================================
    // 3. FIND EXISTING PANEL
    // =====================================

    function findPanel(toolbar, definition) {

        for (const selector of definition.selectors) {

            const panel = toolbar.querySelector(selector);

            if (panel) {

                return panel;

            }

        }


        // Find the existing font color row
        // using its original color picker.

        if (definition.id === "font") {

            const colorPicker = toolbar.querySelector(
                "[data-rx-color-picker]"
            );

            if (colorPicker) {

                let parent = colorPicker.parentElement;

                while (
                    parent &&
                    parent.parentElement !== toolbar
                ) {

                    parent = parent.parentElement;

                }

                if (
                    parent &&
                    parent !== toolbar &&
                    parent.parentElement === toolbar
                ) {

                    return parent;

                }

            }

        }

        return null;

    }


    // =====================================
    // 4. TOOLBAR STATE
    // =====================================

    function getToolbarState(toolbar) {

        if (toolbarStates.has(toolbar)) {

            return toolbarStates.get(toolbar);

        }

        const state = {

            activePanel: null,

            panels: new Map(),

            buttons: new Map(),

            navigation: null

        };

        toolbarStates.set(toolbar, state);

        return state;

    }


    // =====================================
    // 5. UPDATE PANEL VISIBILITY
    // =====================================

    function updatePanelVisibility(toolbar) {

        const state = getToolbarState(toolbar);

        state.panels.forEach((panel, id) => {

            const isOpen = state.activePanel === id;

            panel.classList.toggle(
                "rx-panel-collapsed",
                !isOpen
            );

            panel.setAttribute(
                "aria-hidden",
                String(!isOpen)
            );

        });


        state.buttons.forEach((button, id) => {

            const isOpen = state.activePanel === id;

            button.classList.toggle(
                "active",
                isOpen
            );

            button.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

        });

    }


    // =====================================
    // 6. PRESERVE TEXT SELECTION
    // =====================================

    function preserveSelection() {

        const richEditor = window.ResumeXRichTextEditor;

        if (
            richEditor &&
            typeof richEditor.saveSelection === "function"
        ) {

            richEditor.saveSelection();

        }

    }


    // =====================================
    // 7. TOGGLE PANEL
    // =====================================

    function togglePanel(toolbar, panelId) {

        const state = getToolbarState(toolbar);

        if (state.activePanel === panelId) {

            state.activePanel = null;

        } else {

            state.activePanel = panelId;

        }

        updatePanelVisibility(toolbar);

    }


    // =====================================
    // 8. CREATE NAVIGATION BUTTON
    // =====================================

    function createTab(toolbar, definition) {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "rx-compact-tab";

        button.dataset.compactPanel = definition.id;

        button.setAttribute(
            "aria-expanded",
            "false"
        );


        const label = document.createElement("span");

        label.textContent = definition.label;


        const arrow = document.createElement("span");

        arrow.className = "rx-compact-tab-arrow";

        arrow.textContent = "▼";

        arrow.setAttribute("aria-hidden", "true");


        button.append(label, arrow);


        // Keep the current text selection
        // when opening or closing a panel.

        button.addEventListener("mousedown", event => {

            preserveSelection();

            event.preventDefault();

        });


        button.addEventListener("click", () => {

            togglePanel(
                toolbar,
                definition.id
            );

        });

        return button;

    }


    // =====================================
    // 9. CREATE NAVIGATION
    // =====================================

    function createNavigation(toolbar) {

        const state = getToolbarState(toolbar);

        if (
            state.navigation &&
            state.navigation.isConnected
        ) {

            return state.navigation;

        }

        const navigation = document.createElement("div");

        navigation.className = "rx-compact-navigation";

        navigation.setAttribute(
            "aria-label",
            "Advanced formatting panels"
        );

        state.navigation = navigation;

        return navigation;

    }


    // =====================================
    // 10. REGISTER EXISTING PANELS
    // =====================================

    function registerPanels(toolbar) {

        const state = getToolbarState(toolbar);

        const navigation = createNavigation(toolbar);


        panelDefinitions.forEach(definition => {

            const panel = findPanel(
                toolbar,
                definition
            );


            // Remove references to old panels
            // if the section editor was rebuilt.

            const previous = state.panels.get(
                definition.id
            );

            if (
                previous &&
                previous !== panel
            ) {

                previous.classList.remove(
                    "rx-compact-panel",
                    "rx-panel-collapsed"
                );

                previous.removeAttribute(
                    "aria-hidden"
                );

                state.panels.delete(
                    definition.id
                );

            }


            // Remove navigation for unavailable panels.

            if (!panel) {

                const oldButton = state.buttons.get(
                    definition.id
                );

                if (oldButton) {

                    oldButton.remove();

                    state.buttons.delete(
                        definition.id
                    );

                }

                if (
                    state.activePanel === definition.id
                ) {

                    state.activePanel = null;

                }

                return;

            }


            // Keep the original formatting controls.

            panel.classList.add(
                "rx-compact-panel"
            );

            panel.dataset.compactPanel = definition.id;

            state.panels.set(
                definition.id,
                panel
            );


            // Create one navigation button per panel.

            if (!state.buttons.has(definition.id)) {

                const button = createTab(
                    toolbar,
                    definition
                );

                state.buttons.set(
                    definition.id,
                    button
                );

                navigation.appendChild(button);

            }

        });


        // Do not display empty navigation.

        if (!state.panels.size) {

            navigation.remove();

            return;

        }


        // Place navigation before the first
        // advanced formatting panel.

        const firstPanel = Array.from(
            toolbar.children
        ).find(element => {

            return element.classList.contains(
                "rx-compact-panel"
            );

        });


        if (!navigation.isConnected) {

            if (firstPanel) {

                toolbar.insertBefore(
                    navigation,
                    firstPanel
                );

            } else {

                toolbar.appendChild(navigation);

            }

        }

        updatePanelVisibility(toolbar);

    }


    // =====================================
    // 11. INITIALIZE COMPACT TOOLBAR
    // =====================================

    function initializeToolbar() {

        const toolbars = form.querySelectorAll(
            ".rx-shared-format-toolbar"
        );

        toolbars.forEach(toolbar => {

            toolbar.classList.add(
                "rx-compact-toolbar"
            );


            // Explicitly disable sticky positioning.

            toolbar.style.setProperty(
                "position",
                "relative",
                "important"
            );

            toolbar.style.setProperty(
                "top",
                "auto",
                "important"
            );

            registerPanels(toolbar);

        });

    }


    // =====================================
    // 12. COLLAPSE ALL PANELS
    // =====================================

    function collapseAll() {

        const toolbars = form.querySelectorAll(
            ".rx-shared-format-toolbar"
        );

        toolbars.forEach(toolbar => {

            const state = getToolbarState(toolbar);

            state.activePanel = null;

            updatePanelVisibility(toolbar);

        });

    }


    // =====================================
    // 13. SCHEDULE TOOLBAR REFRESH
    // =====================================

    function scheduleRefresh() {

        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {

            scheduled = false;

            initializeToolbar();

        });

    }


    // =====================================
    // 14. SECTION EDITOR EVENTS
    // =====================================

    document.addEventListener(

        "resumex:section-editor-opened",

        () => {

            collapseAll();

            scheduleRefresh();

        }

    );


    // =====================================
    // 15. WATCH DYNAMIC CONTROLS
    // =====================================

    const observer = new MutationObserver(records => {

        const changed = records.some(record => {

            return record.type === "childList";

        });

        if (changed) {

            scheduleRefresh();

        }

    });


    observer.observe(form, {

        childList: true,

        subtree: true

    });


    // =====================================
    // 16. PUBLIC API
    // =====================================

    window.ResumeXCompactToolbar = {

        refresh: initializeToolbar,

        collapseAll: collapseAll

    };


    // =====================================
    // 17. START
    // =====================================

    initializeToolbar();


})();