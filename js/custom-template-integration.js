/* =========================================
   RESUMEX - CUSTOM TEMPLATE INTEGRATION
========================================= */

(function () {

    "use strict";

    if (typeof ResumeXCustomSections === "undefined") {

        console.error("Custom sections module not found.");

        return;

    }


    // =====================================
    // 1. STANDARD RESUME SECTIONS
    // =====================================

    const standardSections = resumeSections.map(function (section) {

        return {

            id: section.id,

            name: section.name

        };

    });


    // =====================================
    // 2. ESCAPE HTML
    // =====================================

    function escapeHTML(value) {

        return String(value)

            .replace(/&/g, "&amp;")

            .replace(/</g, "&lt;")

            .replace(/>/g, "&gt;")

            .replace(/"/g, "&quot;")

            .replace(/'/g, "&#39;");

    }


    // =====================================
    // 3. GET CUSTOM SECTION DEFINITIONS
    // =====================================

    function getCustomDefinitions() {

        const sections = ResumeXCustomSections.getDefinitions();

        return sections.map(function (section) {

            return {

                id: section.id,

                name: escapeHTML(
                    section.name || "Custom Section"
                )

            };

        });

    }


    // =====================================
    // 4. SYNCHRONIZE SECTION MANAGER
    // =====================================

    function synchronizeSections(restoreSettings = false) {

        const customDefinitions = getCustomDefinitions();

        const allSections = [

            ...standardSections,

            ...customDefinitions

        ];


        const validIds = allSections.map(function (section) {

            return section.id;

        });


        // Register standard and custom sections.

        resumeSections.splice(

            0,

            resumeSections.length,

            ...allSections

        );


        // Restore previously saved customization.

        if (restoreSettings) {

            loadCustomization();

        }


        // Remove deleted sections from section order.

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


        // Remove deleted sections from hidden sections.

        customization.hiddenSections =

            customization.hiddenSections.filter(function (id) {

                return validIds.includes(id);

            });


        // Remove deleted section column preferences.

        Object.keys(customization.sectionColumns)

            .forEach(function (key) {

                const separatorIndex = key.indexOf(":");

                const sectionId = key.substring(

                    separatorIndex + 1

                );


                if (!validIds.includes(sectionId)) {

                    delete customization.sectionColumns[key];

                }

            });


        // Apply the current template layout.

        applyLayout();


        // Apply font, color, spacing and visibility.

        applyCustomization();


        // Update section manager.

        renderSectionManager();


        // Save updated customization.

        saveCustomization();

    }


    // =====================================
    // 5. EXPOSE SYNCHRONIZATION FUNCTION
    // =====================================

    window.syncResumeXCustomSections = function () {

        synchronizeSections();

    };


    // =====================================
    // 6. INITIALIZE CUSTOM SECTIONS
    // =====================================

    synchronizeSections(true);



})();