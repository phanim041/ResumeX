/* =========================================
   RESUMEX - INDIVIDUAL SECTION EDITOR
   PHASE 14.3.2 - GROUPED ENTRY EDITOR
========================================= */

(function () {

    "use strict";

    const resumeForm = document.getElementById("resumeForm");

    if (!resumeForm || window.ResumeXSectionEditor) {
        return;
    }

    // =====================================
    // 1. EDITOR STATE
    // =====================================

    let activeSection = null;
    let activePanel = null;
    let activeButton = null;
    let activeFields = [];

    const hiddenElements = new Set();

    // =====================================
    // 2. GET SECTION TITLE
    // =====================================

    function getSectionTitle(section) {

        const customTitle = section.querySelector(
            '[data-field="sectionTitle"]'
        );

        if (customTitle) {

            return customTitle.value.trim() || "Custom Section";

        }

        const heading = section.querySelector("h2");

        return heading
            ? heading.textContent.trim()
            : "Resume Section";

    }

    // =====================================
    // 3. GET RESUME SECTIONS
    // =====================================

    function getSections() {

        return Array.from(
            resumeForm.querySelectorAll(".form-card")
        ).filter(function (section) {

            if (section.querySelector("#addCustomSection")) {
                return false;
            }

            return Boolean(
                section.querySelector("h2") ||
                section.classList.contains("custom-resume-section")
            );

        });

    }

    // =====================================
    // 4. GET EDITABLE FIELDS
    // =====================================

    function getEditableFields(section) {

        return Array.from(
            section.querySelectorAll("input, textarea")
        ).filter(function (field) {

            if (field.closest(".rx-section-editor")) {
                return false;
            }

            if (field.disabled || field.readOnly) {
                return false;
            }

            if (field.hidden || !field.getClientRects().length) {
                return false;
            }

            const allowedTypes = [
                "text",
                "email",
                "tel",
                "url",
                "search"
            ];

            return (
                field.tagName === "TEXTAREA" ||
                allowedTypes.includes(field.type)
            );

        });

    }

    // =====================================
    // 5. GET FIELD LABEL
    // =====================================

    function getFieldLabel(field) {

        if (field.labels && field.labels.length) {

            return field.labels[0].textContent.trim();

        }

        const group = field.closest(".form-group");

        if (group) {

            const label = group.querySelector("label");

            if (label) {

                return label.textContent.trim();

            }

        }

        if (field.dataset.field) {

            return field.dataset.field
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, function (letter) {

                    return letter.toUpperCase();

                });

        }

        return field.placeholder || "Content";

    }

    // =====================================
    // 6. HIDE ORIGINAL ELEMENT
    // =====================================

    function hideElement(element) {

        if (!element) {
            return;
        }

        if (element.classList.contains("rx-original-field-hidden")) {
            return;
        }

        element.classList.add("rx-original-field-hidden");

        hiddenElements.add(element);

    }

    // =====================================
    // 7. RESTORE ORIGINAL ELEMENTS
    // =====================================

    function restoreOriginalFields() {

        hiddenElements.forEach(function (element) {

            element.classList.remove(
                "rx-original-field-hidden"
            );

        });

        hiddenElements.clear();

    }

    // =====================================
    // 8. GET DYNAMIC ENTRIES
    // =====================================

    function getDynamicEntries(section) {

        return Array.from(
            section.querySelectorAll(".dynamic-item")
        ).filter(function (entry) {

            return !entry.closest(".rx-section-editor");

        });

    }

    // =====================================
    // 9. GET ENTRY REMOVE BUTTON
    // =====================================

    function getRemoveButton(entry) {

        const standardButton = entry.querySelector(
            ".remove-button"
        );

        if (standardButton) {
            return standardButton;
        }

        // Custom section entries use their own
        // Remove Entry button.

        return Array.from(
            entry.querySelectorAll("button")
        ).find(function (button) {

            const text = button.textContent
                .trim()
                .toLowerCase();

            return (
                text === "remove" ||
                text === "remove entry"
            );

        }) || null;

    }

    // =====================================
    // 10. CHECK WHETHER ENTRY CAN BE HIDDEN
    // =====================================

    function canHideEntry(entry, fields) {

        const removeButton = getRemoveButton(entry);

        const editableFields = new Set(fields);

        const controls = Array.from(
            entry.querySelectorAll(
                "input, textarea, select, button"
            )
        );

        return controls.every(function (control) {

            return (
                editableFields.has(control) ||
                control === removeButton ||
                control.type === "hidden"
            );

        });

    }

    // =====================================
    // 11. HIDE ORIGINAL FIELDS
    // =====================================

    function hideOriginalFields(fields) {

        const editableFields = new Set(fields);

        const entries = getDynamicEntries(activeSection);

        // Hide complete original entry cards
        // when their controls are represented
        // inside the new editor.

        entries.forEach(function (entry) {

            const entryFields = fields.filter(function (field) {

                return entry.contains(field);

            });

            if (
                entryFields.length &&
                canHideEntry(entry, entryFields)
            ) {

                hideElement(entry);

            }

        });

        // Hide standalone original fields.

        fields.forEach(function (field) {

            if (field.closest(".rx-original-field-hidden")) {
                return;
            }

            const group = field.closest(".form-group");

            if (group && activeSection.contains(group)) {

                const controls = Array.from(
                    group.querySelectorAll(
                        "input, textarea, select, button"
                    )
                );

                const canHideGroup = controls.every(
                    function (control) {

                        return (
                            editableFields.has(control) ||
                            control.type === "hidden"
                        );

                    }
                );

                if (canHideGroup) {

                    hideElement(group);

                    return;

                }

            }

            hideElement(field);

            if (field.labels) {

                Array.from(field.labels).forEach(function (label) {

                    if (!activeSection.contains(label)) {
                        return;
                    }

                    const controls = Array.from(
                        label.querySelectorAll(
                            "input, textarea, select, button"
                        )
                    );

                    const canHideLabel = controls.every(
                        function (control) {

                            return editableFields.has(control);

                        }
                    );

                    if (canHideLabel) {

                        hideElement(label);

                    }

                });

            }

        });

    }

    // =====================================
    // 12. CLOSE SECTION EDITOR
    // =====================================

    function closeEditor() {

        const previousButton = activeButton;

        if (activePanel) {

            activePanel.remove();

        }

        restoreOriginalFields();

        if (activeSection) {

            activeSection.classList.remove(
                "rx-section-editing"
            );

        }

        if (activeButton) {

            activeButton.classList.remove("active");

            activeButton.textContent = "Edit Section";

            activeButton.setAttribute(
                "aria-expanded",
                "false"
            );

        }

        activeSection = null;
        activePanel = null;
        activeButton = null;
        activeFields = [];

        if (previousButton && previousButton.isConnected) {

            previousButton.focus({
                preventScroll: true
            });

        }

    }

    // =====================================
    // 13. UPDATE ORIGINAL FIELD
    // =====================================

    function updateOriginalField(field, value) {

        if (!resumeForm.contains(field)) {
            return;
        }

        if (field.value === value) {
            return;
        }

        field.value = value;

        field.dispatchEvent(
            new Event("input", {
                bubbles: true
            })
        );

    }

    // =====================================
    // 14. CREATE EDITOR FIELD
    // =====================================

    function createEditorField(field, index) {

        const wrapper = document.createElement("div");

        wrapper.className = "rx-section-editor-field";

        const label = document.createElement("label");

        label.textContent = getFieldLabel(field);

        const editor = document.createElement("textarea");

        editor.id = "rxSectionEditorField-" + index;

        label.htmlFor = editor.id;

        editor.value = field.value;

        editor.rows = field.tagName === "TEXTAREA" ? 4 : 2;

        editor.dataset.editorIndex = index;

        editor.spellcheck = true;

        // Synchronize with original resume data.

        editor.addEventListener("input", function (event) {

            event.stopPropagation();

            let value = editor.value;

            if (field.tagName === "INPUT") {

                value = value.replace(/[\r\n]+/g, " ");

                if (editor.value !== value) {

                    editor.value = value;

                }

            }

            updateOriginalField(field, value);

        });

        // Notify formatting modules.

        editor.addEventListener("focus", function () {

            document.dispatchEvent(
                new CustomEvent(
                    "resumex:section-field-selected",
                    {
                        detail: {
                            section: activeSection,
                            originalField: field,
                            editorField: editor,
                            index: index
                        }
                    }
                )
            );

        });

        activeFields.push({
            original: field,
            editor: editor
        });

        wrapper.appendChild(label);

        wrapper.appendChild(editor);

        return wrapper;

    }

    // =====================================
    // 15. REMOVE DYNAMIC ENTRY
    // =====================================

    function removeEntry(entry, originalButton) {

        if (
            !entry.isConnected ||
            !originalButton ||
            !originalButton.isConnected ||
            originalButton.disabled
        ) {
            return;
        }

        const section = activeSection;

        const button = activeButton;

        // Execute the existing Remove functionality.

        originalButton.click();

        // Do not close the editor if removal
        // was cancelled or prevented.

        if (entry.isConnected) {
            return;
        }

        // Rebuild editor using remaining entries.

        closeEditor();

        if (
            section &&
            button &&
            resumeForm.contains(section) &&
            button.isConnected
        ) {

            openEditor(section, button);

        }

    }

    // =====================================
    // 16. CREATE GROUPED ENTRY CARD
    // =====================================

    function createEntryCard(entry, fields, entryIndex) {

        const card = document.createElement("div");

        // Do not use the original dynamic-item class.
        // Builder data collection must only read
        // the original resume entries.

        card.className = "rx-editor-entry";

        // Entry header

        const header = document.createElement("div");

        header.className = "rx-editor-entry-header";

        // Entry title

        const title = document.createElement("h4");

        const originalHeading = entry.querySelector(
            ".dynamic-item-header h3"
        );

        const headingText = originalHeading

            ? originalHeading.textContent.trim()

            : "Entry";

        title.textContent =
            headingText + " " + (entryIndex + 1);

        header.appendChild(title);

        // Entry remove button

        const originalRemoveButton = getRemoveButton(entry);

        if (
            originalRemoveButton &&
            canHideEntry(entry, fields)
        ) {

            const removeButton = document.createElement("button");

            removeButton.type = "button";

            removeButton.className = "rx-editor-entry-remove";

            removeButton.textContent = "Remove";

            removeButton.disabled = originalRemoveButton.disabled;

            removeButton.addEventListener("click", function () {

                removeEntry(entry, originalRemoveButton);

            });

            header.appendChild(removeButton);

        }

        card.appendChild(header);

        // Entry fields

        const body = document.createElement("div");

        body.className = "rx-editor-entry-body";

        fields.forEach(function (field) {

            body.appendChild(
                createEditorField(
                    field,
                    activeFields.length
                )
            );

        });

        card.appendChild(body);

        return card;

    }

    // =====================================
    // 17. RENDER GROUPED SECTION FIELDS
    // =====================================

    function renderSectionFields(panel, section, fields) {

        const entries = getDynamicEntries(section);

        const renderedFields = new Set();

        // Render standalone section fields first.
        // Example: custom section title.

        fields.forEach(function (field) {

            const entry = field.closest(".dynamic-item");

            if (entry && entries.includes(entry)) {
                return;
            }

            panel.appendChild(
                createEditorField(
                    field,
                    activeFields.length
                )
            );

            renderedFields.add(field);

        });

        // Render each dynamic entry separately.

        entries.forEach(function (entry, index) {

            const entryFields = fields.filter(function (field) {

                return (
                    field.closest(".dynamic-item") === entry &&
                    !renderedFields.has(field)
                );

            });

            if (!entryFields.length) {
                return;
            }

            panel.appendChild(
                createEntryCard(
                    entry,
                    entryFields,
                    index
                )
            );

            entryFields.forEach(function (field) {

                renderedFields.add(field);

            });

        });

        // Render any remaining fields.

        fields.forEach(function (field) {

            if (renderedFields.has(field)) {
                return;
            }

            panel.appendChild(
                createEditorField(
                    field,
                    activeFields.length
                )
            );

        });

    }

    // =====================================
    // 18. OPEN SECTION EDITOR
    // =====================================

    function openEditor(section, button) {

        if (activeSection === section) {

            closeEditor();

            return;

        }

        closeEditor();

        // Collect original fields before hiding.

        const fields = getEditableFields(section);

        activeSection = section;

        activeButton = button;

        section.classList.add("rx-section-editing");

        // Create panel.

        const panel = document.createElement("div");

        panel.className = "rx-section-editor";

        activePanel = panel;

        // Editor header

        const header = document.createElement("div");

        header.className = "rx-section-editor-header";

        const title = document.createElement("h3");

        title.textContent = "Edit " + getSectionTitle(section);

        const closeButton = document.createElement("button");

        closeButton.type = "button";

        closeButton.className = "rx-section-editor-close";

        closeButton.textContent = "×";

        closeButton.setAttribute(
            "aria-label",
            "Close section editor"
        );

        closeButton.addEventListener("click", closeEditor);

        header.appendChild(title);

        header.appendChild(closeButton);

        panel.appendChild(header);

        // Render grouped fields.

        if (!fields.length) {

            const empty = document.createElement("p");

            empty.className = "rx-section-editor-empty";

            empty.textContent = "Add an entry to edit this section.";

            panel.appendChild(empty);

        } else {

            renderSectionFields(
                panel,
                section,
                fields
            );

        }

        // Done button

        const doneButton = document.createElement("button");

        doneButton.type = "button";

        doneButton.className = "rx-section-editor-done";

        doneButton.textContent = "Done";

        doneButton.addEventListener("click", closeEditor);

        panel.appendChild(doneButton);

        // Insert editor.

        const heading = section.querySelector(".section-heading");

        if (heading) {

            heading.insertAdjacentElement(
                "afterend",
                panel
            );

        } else {

            section.appendChild(panel);

        }

        // Hide original duplicate fields and cards.

        hideOriginalFields(fields);

        // Update Edit Section button.

        button.classList.add("active");

        button.textContent = "Close Editor";

        button.setAttribute(
            "aria-expanded",
            "true"
        );

        // Initialize existing rich text
        // and formatting modules.

        document.dispatchEvent(
            new CustomEvent(
                "resumex:section-editor-opened",
                {
                    detail: {
                        section: section,
                        panel: panel,
                        fields: activeFields
                    }
                }
            )
        );

    }

    // =====================================
    // 19. ADD INDIVIDUAL EDIT BUTTONS
    // =====================================

    function initializeSections() {

        getSections().forEach(function (section) {

            if (section.querySelector(".rx-section-edit-button")) {
                return;
            }

            const button = document.createElement("button");

            button.type = "button";

            button.className = "rx-section-edit-button";

            button.textContent = "Edit Section";

            button.setAttribute(
                "aria-expanded",
                "false"
            );

            button.addEventListener("click", function () {

                openEditor(section, button);

            });

            const heading = section.querySelector(".section-heading");

            if (heading) {

                heading.appendChild(button);

            } else {

                section.prepend(button);

            }

        });

    }

    // =====================================
    // 20. SYNCHRONIZE EDITOR CONTENT
    // =====================================

    function synchronizeEditor(event) {

        if (!activeSection || !activePanel) {
            return;
        }

        if (activePanel.contains(event.target)) {
            return;
        }

        activeFields.forEach(function (item) {

            if (item.original === event.target) {

                if (item.editor.value !== item.original.value) {

                    item.editor.value = item.original.value;

                }

            }

        });

    }

    resumeForm.addEventListener(
        "input",
        synchronizeEditor,
        true
    );

    // =====================================
    // 21. OBSERVE DYNAMIC SECTIONS
    // =====================================

    let scheduled = false;

    const observer = new MutationObserver(function () {

        if (scheduled) {
            return;
        }

        scheduled = true;

        requestAnimationFrame(function () {

            scheduled = false;

            // Close editor if its section was removed.

            if (
                activeSection &&
                (
                    !resumeForm.contains(activeSection) ||
                    !resumeForm.contains(activePanel) ||
                    !activeButton ||
                    !activeButton.isConnected
                )
            ) {

                closeEditor();

            }

            // Rebuild editor when entries are
            // added or removed externally.

            if (activeSection && activePanel) {

                const removedField = activeFields.some(
                    function (item) {

                        return !activeSection.contains(
                            item.original
                        );

                    }
                );

                const visibleFields = getEditableFields(
                    activeSection
                );

                const addedField = visibleFields.some(
                    function (field) {

                        return !activeFields.some(
                            function (item) {

                                return item.original === field;

                            }
                        );

                    }
                );

                if (removedField || addedField) {

                    const section = activeSection;

                    const button = activeButton;

                    closeEditor();

                    if (
                        resumeForm.contains(section) &&
                        button.isConnected
                    ) {

                        openEditor(section, button);

                    }

                }

            }

            initializeSections();

        });

    });

    observer.observe(resumeForm, {

        childList: true,

        subtree: true

    });

    // =====================================
    // 22. KEYBOARD SUPPORT
    // =====================================

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && activePanel) {

            closeEditor();

        }

    });

    // =====================================
    // 23. PUBLIC EDITOR API
    // =====================================

    window.ResumeXSectionEditor = {

        refresh: initializeSections,

        close: closeEditor,

        getActiveSection: function () {

            return activeSection;

        },

        getActivePanel: function () {

            return activePanel;

        },

        getActiveFields: function () {

            return activeFields.slice();

        }

    };

    // =====================================
    // 24. INITIALIZE
    // =====================================

    initializeSections();


})();