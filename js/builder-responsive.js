/* =========================================================
   RESUMEX - MOBILE NAVIGATION & PREVIEW SCROLL STABILITY
   PHASE 14.15
========================================================= */

(function () {

    "use strict";

    const editorPanel = document.querySelector(".editor-panel");

    const previewPanel = document.getElementById("previewPanel");

    const resumePreview = document.getElementById("resumePreview");

    if (!editorPanel || !previewPanel) {
        return;
    }


    // =====================================
    // 1. PREVENT PREVIEW SCROLL ANCHORING
    // =====================================

    const style = document.createElement("style");

    style.id = "resumeXScrollStability";

    style.textContent = `

        #previewPanel,
        #previewPanel *,
        #resumePreview {

            overflow-anchor: none;

        }

    `;

    if (!document.getElementById(style.id)) {

        document.head.appendChild(style);

    }


    // =====================================
    // 2. GET PREVIEW SCROLL CONTAINERS
    // =====================================

    function getScrollContainers() {

        const containers = new Set();

        containers.add(previewPanel);

        if (resumePreview) {

            let element = resumePreview.parentElement;

            while (element) {

                const computedStyle =
                    window.getComputedStyle(element);

                const overflowY =
                    computedStyle.overflowY;

                if (
                    overflowY === "auto" ||
                    overflowY === "scroll" ||
                    overflowY === "overlay"
                ) {

                    containers.add(element);

                }

                if (element === previewPanel) {
                    break;
                }

                element = element.parentElement;

            }

        }

        return Array.from(containers);

    }


    // =====================================
    // 3. SAVE PREVIEW SCROLL POSITION
    // =====================================

    function savePreviewPosition() {

        return getScrollContainers().map(function (element) {

            return {

                element: element,

                top: element.scrollTop,

                left: element.scrollLeft

            };

        });

    }


    // =====================================
    // 4. RESTORE PREVIEW SCROLL POSITION
    // =====================================

    function restorePreviewPosition(positions) {

        positions.forEach(function (position) {

            const element = position.element;

            if (!element.isConnected) {
                return;
            }

            const maxTop = Math.max(

                0,

                element.scrollHeight - element.clientHeight

            );

            const maxLeft = Math.max(

                0,

                element.scrollWidth - element.clientWidth

            );

            element.scrollTo({

                top: Math.min(position.top, maxTop),

                left: Math.min(position.left, maxLeft),

                behavior: "instant"

            });

        });

    }


    // =====================================
    // 5. EDITOR OPEN / CLOSE STABILITY
    // =====================================

    let restoreFrame = null;

    let restoreVersion = 0;

    function preservePreviewPosition() {

        const positions = savePreviewPosition();

        const version = ++restoreVersion;

        if (restoreFrame !== null) {

            cancelAnimationFrame(restoreFrame);

        }

        restoreFrame = requestAnimationFrame(function () {

            if (version !== restoreVersion) {
                return;
            }

            restorePreviewPosition(positions);

            restoreFrame = requestAnimationFrame(function () {

                if (version !== restoreVersion) {
                    return;
                }

                restorePreviewPosition(positions);

                restoreFrame = null;

            });

        });

    }


    // =====================================
    // 6. CANCEL AUTOMATIC RESTORATION
    // =====================================

    function cancelRestoration() {

        restoreVersion++;

        if (restoreFrame !== null) {

            cancelAnimationFrame(restoreFrame);

            restoreFrame = null;

        }

    }


    // =====================================
    // 7. SECTION EDITOR BUTTON EVENTS
    // =====================================

    document.addEventListener("click", function (event) {

        const button = event.target.closest(

            ".rx-section-edit-button, " +

            ".rx-section-editor-close, " +

            ".rx-section-editor-done"

        );

        if (!button) {
            return;
        }

        preservePreviewPosition();

    }, true);


    // =====================================
    // 8. ESCAPE KEY SUPPORT
    // =====================================

    document.addEventListener("keydown", function (event) {

        if (event.key !== "Escape") {
            return;
        }

        const sectionEditor =
            window.ResumeXSectionEditor;

        if (
            sectionEditor &&
            sectionEditor.getActivePanel()
        ) {

            preservePreviewPosition();

        }

    }, true);


    // =====================================
    // 9. ALLOW NORMAL MANUAL SCROLLING
    // =====================================

    previewPanel.addEventListener(

        "wheel",

        cancelRestoration,

        { passive: true }

    );

    previewPanel.addEventListener(

        "touchstart",

        cancelRestoration,

        { passive: true }

    );

    previewPanel.addEventListener(

        "pointerdown",

        cancelRestoration

    );


    // =====================================
    // 10. MOBILE BUILDER NAVIGATION
    // =====================================

    const mobileNavigation =
        document.createElement("nav");

    mobileNavigation.className =
        "mobile-builder-navigation";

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


    // =====================================
    // 11. MOBILE NAVIGATION BUTTONS
    // =====================================

    const editButton =
        document.getElementById("mobileEditButton");

    const previewButton =
        document.getElementById("mobilePreviewButton");

    editButton.addEventListener("click", function () {

        cancelRestoration();

        editorPanel.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    });

    previewButton.addEventListener("click", function () {

        cancelRestoration();

        previewPanel.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    });


})();