/* =========================================================
   RESUMEX - MOBILE BUILDER NAVIGATION
========================================================= */

(function () {

    "use strict";

    const editorPanel = document.querySelector(".editor-panel");

    const previewPanel = document.getElementById("previewPanel");

    if (!editorPanel || !previewPanel) {

        return;

    }


    const mobileNavigation = document.createElement("nav");

    mobileNavigation.className = "mobile-builder-navigation";

    mobileNavigation.setAttribute(
        "aria-label",
        "Mobile builder navigation"
    );


    mobileNavigation.innerHTML = `

        <button
            type="button"
            id="mobileEditButton"
            class="mobile-builder-button"
        >
            Edit Resume
        </button>

        <button
            type="button"
            id="mobilePreviewButton"
            class="mobile-builder-button"
        >
            Preview
        </button>

    `;


    document.body.appendChild(mobileNavigation);


    const editButton = document.getElementById("mobileEditButton");

    const previewButton = document.getElementById(
        "mobilePreviewButton"
    );


    editButton.addEventListener("click", function () {

        editorPanel.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    });


    previewButton.addEventListener("click", function () {

        previewPanel.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    });

})();