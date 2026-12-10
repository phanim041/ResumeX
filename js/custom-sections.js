/* =========================================
   RESUMEX - CUSTOM RESUME SECTIONS
   PHASE 14.3.3 - CONSISTENT SECTION UI
========================================= */

const ResumeXCustomSections = (function () {

    "use strict";

    const container = document.getElementById("customResumeSections");
    const form = document.getElementById("resumeForm");
    const paper = document.getElementById("resumePreview");
    const main = document.getElementById("resumeMain");


    // =====================================
    // 1. NOTIFY BUILDER
    // =====================================

    function notify() {

        form.dispatchEvent(
            new Event("input", {
                bubbles: true
            })
        );

    }


    // =====================================
    // 2. CREATE BUTTON
    // =====================================

    function button(label, handler, className = "secondary-button") {

        const element = document.createElement("button");

        element.type = "button";

        element.className = className;

        element.textContent = label;

        element.addEventListener("click", handler);

        return element;

    }


    // =====================================
    // 3. CREATE INPUT FIELD
    // =====================================

    function field(parent, label, key, value, multiline = false) {

        const group = document.createElement("label");

        group.className = "form-group custom-section-field";

        group.append(
            document.createTextNode(label)
        );

        const input = document.createElement(
            multiline ? "textarea" : "input"
        );

        input.dataset.field = key;

        input.value = typeof value === "string"
            ? value
            : "";

        if (multiline) {

            input.rows = 4;

        } else {

            input.type = "text";

        }

        group.appendChild(input);

        parent.appendChild(group);

        return input;

    }


    // =====================================
    // 4. GET SECTION NAME
    // =====================================

    function getSectionName(section) {

        const input = section.querySelector(
            '[data-field="sectionTitle"]'
        );

        return input && input.value.trim()
            ? input.value.trim()
            : "Untitled Section";

    }


    // =====================================
    // 5. UPDATE SECTION AND ENTRY HEADINGS
    // =====================================

    function updateSectionHeadings(section) {

        const sectionName = getSectionName(section);

        const heading = section.querySelector(
            ".custom-section-heading-title"
        );

        if (heading) {

            heading.textContent = sectionName;

        }


        // Update original entry headings.

        section.querySelectorAll(
            ".custom-entry-heading"
        ).forEach(function (entryHeading) {

            entryHeading.textContent =
                sectionName + " Details";

        });


        // Update opened section editor heading.

        const editorHeading = section.querySelector(
            ".rx-section-editor-header h3"
        );

        if (editorHeading) {

            editorHeading.textContent =
                "Edit " + sectionName;

        }


        // Update opened editor entry headings.

        section.querySelectorAll(
            ".rx-editor-entry-header h4"
        ).forEach(function (entryHeading, index) {

            entryHeading.textContent =
                sectionName + " Details " + (index + 1);

        });

    }


    // =====================================
    // 6. ADD SECTION ENTRY
    // =====================================

    function addEntry(parent, data = {}) {

        const section = parent.closest(
            ".custom-resume-section"
        );

        const entry = document.createElement("div");

        entry.className =
            "dynamic-item custom-section-entry";


        // =================================
        // ENTRY HEADER
        // =================================

        const header = document.createElement("div");

        header.className =
            "dynamic-item-header custom-entry-header";


        const heading = document.createElement("h3");

        heading.className = "custom-entry-heading";

        heading.textContent =

            (section ? getSectionName(section) : "Entry") +

            " Details";


        // Remove entry button.

        const removeButton = button(

            "Remove",

            function () {

                entry.remove();

                if (section) {

                    updateSectionHeadings(section);

                }

                notify();

            },

            "remove-button custom-entry-remove"

        );


        header.appendChild(heading);

        header.appendChild(removeButton);

        entry.appendChild(header);


        // =================================
        // ENTRY INFORMATION
        // =================================

        field(

            entry,

            "Title / Role",

            "title",

            data.title

        );


        field(

            entry,

            "Organization / Subtitle",

            "subtitle",

            data.subtitle

        );


        field(

            entry,

            "Date / Duration",

            "date",

            data.date

        );


        field(

            entry,

            "Description (one bullet per line)",

            "description",

            data.description,

            true

        );


        parent.appendChild(entry);

        if (section) {

            updateSectionHeadings(section);

        }

    }


    // =====================================
    // 7. ADD CUSTOM SECTION
    // =====================================

    function addSection(data = {}) {

        const section = document.createElement("article");

        section.className =
            "form-card custom-resume-section";


        // =================================
        // SECTION ID
        // =================================

        const validId =

            /^custom-section-[a-zA-Z0-9-]+$/.test(
                data.id || ""
            ) &&

            !document.getElementById(data.id) &&

            !Array.from(container.children).some(
                function (element) {

                    return element.dataset.sectionId === data.id;

                }
            );


        section.dataset.sectionId = validId

            ? data.id

            : "custom-section-" + crypto.randomUUID();


        // =================================
        // SECTION HEADER
        // =================================

        const header = document.createElement("div");

        header.className =
            "section-heading custom-section-heading";


        const headingContent = document.createElement("div");

        headingContent.className =
            "custom-section-heading-content";


        const heading = document.createElement("h2");

        heading.className =
            "custom-section-heading-title";

        heading.textContent =

            typeof data.title === "string" && data.title.trim()

                ? data.title.trim()

                : "New Section";


        headingContent.appendChild(heading);

        header.appendChild(headingContent);

        section.appendChild(header);


        // The existing section-editor.js will
        // automatically insert Edit Section
        // inside this section-heading container.


        // =================================
        // SECTION TITLE INPUT
        // =================================

        const titleInput = field(

            section,

            "Section Heading",

            "sectionTitle",

            data.title ?? "New Section"

        );


        // Update heading when section is renamed.

        titleInput.addEventListener("input", function () {

            updateSectionHeadings(section);

        });


        // =================================
        // SECTION ENTRIES
        // =================================

        const entries = document.createElement("div");

        entries.className = "custom-section-entries";

        section.appendChild(entries);


        // =================================
        // SECTION ACTIONS
        // =================================

        const actions = document.createElement("div");

        actions.className = "custom-section-actions";


        // Add entry button.

        const addEntryButton = button(

            "+ Add Entry",

            function () {

                addEntry(entries);

                notify();

            },

            "secondary-button custom-add-entry"

        );


        // Delete section button.

        const deleteSectionButton = button(

            "Delete Section",

            function () {

                if (!confirm("Delete this resume section?")) {

                    return;

                }

                section.remove();

                notify();

            },

            "secondary-button custom-delete-section"

        );


        actions.append(

            addEntryButton,

            deleteSectionButton

        );


        section.appendChild(actions);


        // =================================
        // LOAD SAVED ENTRIES
        // =================================

        const savedEntries = Array.isArray(data.entries)

            ? data.entries

            : [{}];


        savedEntries.forEach(function (entry) {

            addEntry(entries, entry || {});

        });


        container.appendChild(section);


        // Synchronize section headings.

        updateSectionHeadings(section);

    }


    // =====================================
    // 8. GET CUSTOM SECTION DATA
    // =====================================

    function getData() {

        return Array.from(container.children).map(
            function (section) {

                return {

                    id: section.dataset.sectionId,

                    title: section.querySelector(

                        '[data-field="sectionTitle"]'

                    ).value,


                    entries: Array.from(

                        section.querySelectorAll(
                            ".custom-section-entry"
                        )

                    ).map(function (entry) {

                        return Object.fromEntries(

                            Array.from(

                                entry.querySelectorAll(
                                    "[data-field]"
                                )

                            ).map(function (input) {

                                return [

                                    input.dataset.field,

                                    input.value

                                ];

                            })

                        );

                    })

                };

            }
        );

    }


    // =====================================
    // 9. SECTION MANAGER DEFINITIONS
    // =====================================

    function getDefinitions() {

        return getData().map(function (section) {

            return {

                id: section.id,

                name: section.title.trim() || "Untitled Section"

            };

        });

    }


    // =====================================
    // 10. LOAD SAVED CUSTOM SECTIONS
    // =====================================

    function load(data) {

        container.replaceChildren();

        if (Array.isArray(data)) {

            data.forEach(function (section) {

                addSection(section || {});

            });

        }

    }


    // =====================================
    // 11. RENDER LIVE PREVIEW
    // =====================================

    function renderPreview() {

        const data = getData();

        const ids = new Set(

            data.map(function (section) {

                return section.id;

            })

        );


        // Remove deleted preview sections.

        paper.querySelectorAll(

            ".custom-preview-section"

        ).forEach(function (section) {

            if (!ids.has(section.id)) {

                section.remove();

            }

        });


        data.forEach(function (section) {

            let preview = document.getElementById(
                section.id
            );


            if (!preview) {

                preview = document.createElement("section");

                preview.id = section.id;

                preview.className =
                    "preview-section custom-preview-section";

                main.appendChild(preview);

            }


            preview.replaceChildren();


            // =================================
            // SECTION HEADING
            // =================================

            const heading = document.createElement("h2");

            heading.textContent = section.title.trim();

            preview.appendChild(heading);


            // Ignore completely empty entries.

            const entries = section.entries.filter(
                function (entry) {

                    return Object.values(entry).some(
                        function (value) {

                            return value.trim();

                        }
                    );

                }
            );


            // =================================
            // RENDER SECTION ENTRIES
            // =================================

            entries.forEach(function (entry) {

                const article = document.createElement("article");

                article.className = "preview-entry";


                const fields = [

                    ["h3", entry.title],

                    ["strong", entry.subtitle],

                    ["p", entry.date]

                ];


                fields.forEach(function ([tag, value]) {

                    if (!value.trim()) {

                        return;

                    }

                    const element = document.createElement(tag);

                    element.textContent = value;

                    article.appendChild(element);

                });


                // =================================
                // DESCRIPTION BULLET POINTS
                // =================================

                const lines = entry.description

                    .split("\n")

                    .map(function (line) {

                        return line.replace(

                            /^[\s•*·-]+/,

                            ""

                        ).trim();

                    })

                    .filter(Boolean);


                if (lines.length) {

                    const list = document.createElement("ul");

                    list.className = "preview-bullets";


                    lines.forEach(function (line) {

                        const listItem = document.createElement("li");

                        listItem.textContent = line;

                        list.appendChild(listItem);

                    });


                    article.appendChild(list);

                }


                preview.appendChild(article);

            });


            // Show only sections containing content.

            preview.style.display =

                section.title.trim() && entries.length

                    ? "block"

                    : "none";

        });


        // Synchronize custom sections
        // with the existing template engine.

        if (window.syncResumeXCustomSections) {

            window.syncResumeXCustomSections();

        }

    }


    // =====================================
    // 12. ADD NEW SECTION BUTTON
    // =====================================

    document.getElementById(

        "addCustomSection"

    ).addEventListener(

        "click",

        function () {

            addSection();

            notify();

        }

    );


    // =====================================
    // 13. PUBLIC METHODS
    // =====================================

    return {

        load,

        getData,

        getDefinitions,

        renderPreview

    };

})();