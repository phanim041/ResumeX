/* =========================================================
   RESUMEX PHASE 9 - TEMPLATE GALLERY
   Works with the existing dashboard and resume builder.
========================================================= */

(function () {
    "use strict";

    const galleryGrid = document.getElementById("templateGalleryGrid");

    if (!galleryGrid) {
        return;
    }

    const searchInput = document.getElementById("templateSearch");
    const categorySelect = document.getElementById("templateCategory");
    const templateCount = document.getElementById("templateCount");
    const noResults = document.getElementById("templateNoResults");

    const previewModal = document.getElementById("templatePreviewModal");
    const previewTitle = document.getElementById("galleryModalTitle");
    const previewDescription = document.getElementById("galleryModalDescription");
    const previewContainer = document.getElementById("galleryModalPreview");

    const usePreviewButton = document.getElementById("usePreviewTemplate");
    const closePreviewButton = document.getElementById("closeGalleryPreview");
    const closePreviewBottom = document.getElementById("closeGalleryPreviewBottom");

    const cards = Array.from(galleryGrid.querySelectorAll(".gallery-card"));

    const templateDescriptions = {
        orange: ["Orange Profile", "Right column with photo"],
        navy: ["Navy Sidebar", "Dark left column"],
        teal: ["Teal Fresher", "Teal column, orange name box"],
        blue: ["Blue Programmer", "Light blue column"],
        charcoal: ["Charcoal Timeline", "Dark column, timeline"],
        classic: ["Classic Lines", "Simple black and white"],
        purple: ["Purple Designer", "Script name, rounded panel"],
        paper: ["Fresher Navy", "Navy corners, round photo"],
        minimal: ["Minimal Orange", "Clean one column"],
        diagonal: ["Dark Diagonal", "Dark column, bold name"]
    };

    let previewingTemplate = null;

    // Remove a stale pending selection whenever the dashboard is freshly loaded.
    // A new value is written only when the user presses "Use template".
    try {
        sessionStorage.removeItem("resumex_pending_template");
    } catch (error) {
        console.warn("Unable to clear previous template selection:", error);
    }

    function filterTemplates() {
        const searchTerm = searchInput.value.trim().toLowerCase();
        const category = categorySelect.value;
        let visibleCount = 0;

        cards.forEach(function (card) {
            const searchableText = (
                card.dataset.search + " " +
                card.querySelector("h3").textContent
            ).toLowerCase();

            const matchesSearch = searchableText.includes(searchTerm);
            const matchesCategory =
                category === "all" || card.dataset.category === category;

            const isVisible = matchesSearch && matchesCategory;

            card.hidden = !isVisible;

            if (isVisible) {
                visibleCount += 1;
            }
        });

        templateCount.textContent =
            visibleCount + (visibleCount === 1 ? " template" : " templates");

        noResults.hidden = visibleCount !== 0;
    }

    function openPreview(templateName) {
        const details = templateDescriptions[templateName];
        const card = cards.find(function (item) {
            return item.dataset.template === templateName;
        });

        if (!details || !card) {
            return;
        }

        previewingTemplate = templateName;
        previewTitle.textContent = details[0];
        previewDescription.textContent = details[1];

        const preview = card.querySelector(".gallery-preview").cloneNode(true);
        previewContainer.replaceChildren(preview);
        previewModal.hidden = false;

        closePreviewButton.focus();
    }

    function closePreview() {
        previewModal.hidden = true;
        previewingTemplate = null;
    }

    function useTemplate(templateName) {
        if (!templateDescriptions[templateName]) {
            return;
        }

        try {
            sessionStorage.setItem("resumex_pending_template", templateName);
        } catch (error) {
            alert("Your browser could not save the template selection. Please enable session storage and try again.");
            return;
        }

        closePreview();

        // Reuse the existing create-resume modal and save workflow.
        const createButton = document.getElementById("createResumeButton");

        if (createButton) {
            createButton.click();
        } else {
            window.location.href = "dashboard.html";
        }
    }

    searchInput.addEventListener("input", filterTemplates);
    categorySelect.addEventListener("change", filterTemplates);

    galleryGrid.addEventListener("click", function (event) {
        const previewButton = event.target.closest("[data-preview]");
        const useButton = event.target.closest("[data-use-template]");

        if (previewButton) {
            openPreview(previewButton.dataset.preview);
        }

        if (useButton) {
            useTemplate(useButton.dataset.useTemplate);
        }
    });

    usePreviewButton.addEventListener("click", function () {
        if (previewingTemplate) {
            useTemplate(previewingTemplate);
        }
    });

    closePreviewButton.addEventListener("click", closePreview);
    closePreviewBottom.addEventListener("click", closePreview);

    previewModal.addEventListener("click", function (event) {
        if (event.target.matches("[data-close-gallery-modal]")) {
            closePreview();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !previewModal.hidden) {
            closePreview();
        }
    });

    // Clear the pending choice if the user cancels resume creation.
    ["cancelModal", "closeModal"].forEach(function (id) {
        const button = document.getElementById(id);

        if (button) {
            button.addEventListener("click", function () {
                sessionStorage.removeItem("resumex_pending_template");
            });
        }
    });

    filterTemplates();
})();
