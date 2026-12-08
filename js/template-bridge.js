/* =========================================================
   RESUMEX PHASE 9 - SELECTED TEMPLATE BRIDGE
   Applies a gallery choice to the newly created resume.
========================================================= */

(function () {
    "use strict";

    let pendingTemplate = null;

    try {
        pendingTemplate = sessionStorage.getItem("resumex_pending_template");
        sessionStorage.removeItem("resumex_pending_template");
    } catch (error) {
        console.warn("Unable to read the selected gallery template:", error);
    }

    if (!pendingTemplate) {
        return;
    }

    // templates.js is loaded before this file and exposes these functions.
    if (
        typeof applyTemplate === "function" &&
        typeof saveSelectedTemplate === "function"
    ) {
        applyTemplate(pendingTemplate);
        saveSelectedTemplate(pendingTemplate);
    } else {
        console.warn("ResumeX could not apply the selected template.");
    }
})();
