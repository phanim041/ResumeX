/* =========================================================
   RESUMEX - EXPORT & SHARING CENTER
   PHASE 12.2 - UNIFIED EXPORT CENTER
========================================================= */

(function () {

    "use strict";


    // =========================================
    // 1. DOM ELEMENTS
    // =========================================

    const resumeForm = document.getElementById("resumeForm");
    const resumePreview = document.getElementById("resumePreview");
    const resumeTitle = document.getElementById("resumeTitle");
    const previewPanel = document.getElementById("previewPanel");

    const headerActions = document.querySelector(
        ".builder-header-actions"
    );

    const downloadButton = document.getElementById(
        "downloadButton"
    );


    if (
        !resumeForm ||
        !resumePreview ||
        !resumeTitle ||
        !headerActions ||
        !previewPanel
    ) {

        console.warn(
            "ResumeX Export Center could not initialize."
        );

        return;

    }


    // Prevent duplicate initialization.

    if (document.getElementById("exportCenterPanel")) {
        return;
    }


    // =========================================
    // 2. CREATE EXPORT CENTER BUTTON
    // =========================================

    const exportButton = document.createElement("button");

    exportButton.type = "button";

    exportButton.id = "openExportCenter";

    exportButton.className = "secondary-button";

    exportButton.textContent = "Export Center";


    if (
        downloadButton &&
        downloadButton.parentElement === headerActions
    ) {

        headerActions.insertBefore(
            exportButton,
            downloadButton
        );

    } else {

        headerActions.appendChild(exportButton);

    }


    // =========================================
    // 3. CREATE EXPORT CENTER PANEL
    // =========================================

    const exportPanel = document.createElement("section");

    exportPanel.id = "exportCenterPanel";

    exportPanel.className = "export-center-panel";

    exportPanel.hidden = true;


    exportPanel.innerHTML = `

        <div class="export-header">

            <div>

                <p class="export-eyebrow">
                    RESUMEX WORKSPACE
                </p>

                <h2>Export Center</h2>

                <p>
                    Review your resume and choose how you want
                    to export it.
                </p>

            </div>

            <button
                type="button"
                id="closeExportCenter"
                class="export-close-button"
                aria-label="Close export center"
            >
                &times;
            </button>

        </div>


        <!-- Export Settings -->

        <div class="export-settings-grid">

            <div class="export-setting">

                <label for="exportFileName">
                    TXT file name
                </label>

                <input
                    type="text"
                    id="exportFileName"
                    maxlength="80"
                    placeholder="My_Resume"
                >

                <small>
                    PDF filenames use your current resume title.
                </small>

            </div>


            <div class="export-setting">

                <label for="exportPageSize">
                    PDF page size
                </label>

                <select id="exportPageSize" disabled>

                    <option value="A4" selected>
                        A4
                    </option>

                </select>

                <small>
                    Both PDF exports use standard A4 paper.
                </small>

            </div>


            <div class="export-setting">

                <label for="exportMargin">
                    Page layout
                </label>

                <select id="exportMargin" disabled>

                    <option value="automatic" selected>
                        Automatic
                    </option>

                </select>

                <small>
                    Design PDF follows your selected template.
                    ATS PDF uses professional margins.
                </small>

            </div>

        </div>


        <!-- Export Quality Check -->

        <div class="export-quality-card">

            <div class="export-quality-heading">

                <div>

                    <h3>Export Quality Check</h3>

                    <p>
                        Check your resume before downloading.
                    </p>

                </div>

                <button
                    type="button"
                    id="runExportCheck"
                    class="export-check-button"
                >
                    Check Resume
                </button>

            </div>

            <div
                id="exportCheckResults"
                class="export-check-results"
                aria-live="polite"
            >

                <p>
                    Click Check Resume to review your resume.
                </p>

            </div>

        </div>


        <!-- Export Options -->

        <div class="export-options">


            <!-- Design PDF -->

            <article class="export-option-card">

                <div class="export-option-icon">
                    PDF
                </div>

                <span class="export-format-label">
                    DESIGN TEMPLATE
                </span>

                <h3>Design PDF</h3>

                <p>
                    Download your customized resume with the
                    selected template, colors, fonts, photo
                    and formatting.
                </p>

                <div class="export-format-features">

                    <span>Multi-page A4</span>

                    <span>Custom templates</span>

                    <span>Matches live preview</span>

                </div>

                <button
                    type="button"
                    id="exportPdfButton"
                    class="export-action-button"
                >
                    Download Design PDF
                </button>

            </article>


            <!-- ATS PDF -->

            <article class="export-option-card ats-export-card">

                <div class="export-option-icon ats-format-icon">
                    ATS
                </div>

                <span class="export-format-label">
                    ATS-FRIENDLY FORMAT
                </span>

                <h3>ATS PDF</h3>

                <p>
                    Download a professional text-based resume
                    designed for applicant tracking systems
                    and online job applications.
                </p>

                <div class="export-format-features">

                    <span>Selectable text</span>

                    <span>Professional formatting</span>

                    <span>Preview before download</span>

                </div>

                <button
                    type="button"
                    id="exportATSPdfButton"
                    class="export-action-button ats-export-action"
                >
                    Preview ATS PDF
                </button>

            </article>


            <!-- Editable Text -->

            <article class="export-option-card">

                <div class="export-option-icon text-icon">
                    TXT
                </div>

                <span class="export-format-label">
                    PLAIN TEXT FORMAT
                </span>

                <h3>Editable Text</h3>

                <p>
                    Download your resume content as a plain
                    text file that you can edit or copy into
                    online application forms.
                </p>

                <div class="export-format-features">

                    <span>Easy to edit</span>

                    <span>Lightweight file</span>

                    <span>Copy and paste</span>

                </div>

                <button
                    type="button"
                    id="exportTextButton"
                    class="export-action-button secondary-export-button"
                >
                    Download TXT
                </button>

            </article>

        </div>


        <!-- Export Information -->

        <div class="export-format-guide">

            <h3>Which format should I choose?</h3>

            <div class="export-guide-item">

                <strong>Design PDF</strong>

                <p>
                    Suitable for direct applications, email
                    submissions and professional networking.
                </p>

            </div>

            <div class="export-guide-item">

                <strong>ATS PDF</strong>

                <p>
                    Suitable for company career portals,
                    job websites and automated resume screening.
                </p>

            </div>

            <div class="export-guide-item">

                <strong>Editable TXT</strong>

                <p>
                    Suitable for copying resume information
                    into online forms and text editors.
                </p>

            </div>

        </div>


        <p class="export-footer-note">

            Your resume is stored in your browser.
            Exported files are downloaded to your device.

        </p>

    `;


    previewPanel.insertBefore(

        exportPanel,

        previewPanel.firstChild

    );


    // =========================================
    // 4. EXPORT CENTER ELEMENTS
    // =========================================

    const closeExportButton = document.getElementById(
        "closeExportCenter"
    );

    const fileNameInput = document.getElementById(
        "exportFileName"
    );

    const checkResults = document.getElementById(
        "exportCheckResults"
    );

    const qualityCheckButton = document.getElementById(
        "runExportCheck"
    );

    const exportPdfButton = document.getElementById(
        "exportPdfButton"
    );

    const exportATSPdfButton = document.getElementById(
        "exportATSPdfButton"
    );

    const exportTextButton = document.getElementById(
        "exportTextButton"
    );


    // =========================================
    // 5. OPEN AND CLOSE EXPORT CENTER
    // =========================================

    exportButton.setAttribute(
        "aria-expanded",
        "false"
    );

    exportButton.setAttribute(
        "aria-controls",
        "exportCenterPanel"
    );


    function openExportCenter() {

        exportPanel.hidden = false;

        exportButton.setAttribute(
            "aria-expanded",
            "true"
        );


        if (!fileNameInput.dataset.edited) {

            fileNameInput.value = getCleanFileName();

        }


        runQualityCheck();

        exportPanel.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    }


    function closeExportCenter() {

        exportPanel.hidden = true;

        exportButton.setAttribute(
            "aria-expanded",
            "false"
        );

    }


    exportButton.addEventListener("click", function () {

        if (exportPanel.hidden) {

            openExportCenter();

        } else {

            closeExportCenter();

        }

    });


    closeExportButton.addEventListener(
        "click",
        closeExportCenter
    );


    // =========================================
    // 6. FILE NAME FUNCTIONS
    // =========================================

    function sanitizeFileName(value) {

        const name = String(value || "")

            .trim()

            .replace(/\.(pdf|txt)$/i, "")

            .replace(/[<>:"/\\|?*]/g, "")

            .replace(/\s+/g, "_")

            .replace(/_+/g, "_")

            .replace(/^[._]+|[._]+$/g, "");


        return name || "Resume";

    }


    function getCleanFileName() {

        return sanitizeFileName(
            resumeTitle.value
        );

    }


    function getFinalFileName() {

        return sanitizeFileName(
            fileNameInput.value
        );

    }


    fileNameInput.value = getCleanFileName();


    // =========================================
    // 7. HELPER FUNCTIONS
    // =========================================

    function getValue(id) {

        const element = document.getElementById(id);

        return element
            ? element.value.trim()
            : "";

    }


    function escapeHTML(value) {

        return String(value).replace(

            /[&<>"']/g,

            function (character) {

                const entities = {

                    "&": "&amp;",

                    "<": "&lt;",

                    ">": "&gt;",

                    '"': "&quot;",

                    "'": "&#039;"

                };

                return entities[character];

            }

        );

    }


    function saveResumeBeforeExport() {

        resumeForm.dispatchEvent(

            new Event("submit", {

                bubbles: true,

                cancelable: true

            })

        );

    }


    // =========================================
    // 8. QUALITY CHECK HELPER
    // =========================================

    function addCheckResult(results, passed, message) {

        results.push({

            passed: Boolean(passed),

            message: message

        });

    }


    function hasDynamicContent(containerId, selectors) {

        const container = document.getElementById(
            containerId
        );


        if (!container) {
            return false;
        }


        const items = container.querySelectorAll(
            ".dynamic-item"
        );


        return Array.from(items).some(function (item) {

            return selectors.some(function (selector) {

                const element = item.querySelector(
                    selector
                );

                return Boolean(
                    element && element.value.trim()
                );

            });

        });

    }


    // =========================================
    // 9. RUN EXPORT QUALITY CHECK
    // =========================================

    function runQualityCheck() {

        const results = [];


        const fullName = getValue("fullName");

        const email = getValue("email");

        const phone = getValue("phone");

        const summary = getValue("summary");

        const skills = getValue("skills");


        // Full Name

        addCheckResult(

            results,

            Boolean(fullName),

            fullName
                ? "Full name is available."
                : "Add your full name."

        );


        // Email

        addCheckResult(

            results,

            Boolean(email),

            email
                ? "Email address is available."
                : "Add your email address."

        );


        // Phone

        addCheckResult(

            results,

            Boolean(phone),

            phone
                ? "Phone number is available."
                : "Add your phone number."

        );


        // Professional Summary

        addCheckResult(

            results,

            Boolean(summary),

            summary
                ? "Professional summary is available."
                : "Consider adding a professional summary."

        );


        // Skills

        addCheckResult(

            results,

            Boolean(skills),

            skills
                ? "Skills section contains information."
                : "Add relevant technical or professional skills."

        );


        // Education

        const hasEducation = hasDynamicContent(

            "educationList",

            [

                ".edu-degree",

                ".edu-school"

            ]

        );


        addCheckResult(

            results,

            hasEducation,

            hasEducation
                ? "Education details are available."
                : "Add at least one education entry."

        );


        // Projects

        const hasProjects = hasDynamicContent(

            "projectList",

            [

                ".project-name"

            ]

        );


        addCheckResult(

            results,

            hasProjects,

            hasProjects
                ? "Project information is available."
                : "Consider adding a relevant project."

        );


        // Experience

        const hasExperience = hasDynamicContent(

            "experienceList",

            [

                ".exp-role",

                ".exp-company"

            ]

        );


        addCheckResult(

            results,

            hasExperience,

            hasExperience
                ? "Experience details are available."
                : "No experience entry found. This is optional for freshers."

        );


        // Resume Preview Content

        const visibleText = resumePreview.innerText.trim();


        addCheckResult(

            results,

            visibleText.length > 50,

            visibleText.length > 50
                ? "Resume preview contains content."
                : "Your resume preview appears to be empty."

        );


        // Resume Images

        const images = resumePreview.querySelectorAll("img");


        const brokenImages = Array.from(images).filter(

            function (image) {

                return (

                    !image.complete ||

                    image.naturalWidth === 0

                );

            }

        );


        addCheckResult(

            results,

            brokenImages.length === 0,

            brokenImages.length === 0
                ? "Resume images are ready."
                : "One or more resume images may not load correctly."

        );


        // Display Quality Results

        displayQualityResults(results);

    }


    // =========================================
    // 10. DISPLAY QUALITY CHECK RESULTS
    // =========================================

    function displayQualityResults(results) {

        const passedCount = results.filter(

            function (item) {

                return item.passed;

            }

        ).length;


        const score = results.length

            ? Math.round(
                (passedCount / results.length) * 100
            )

            : 0;


        let html = `

            <div class="export-check-summary">

                <strong>${score}%</strong>

                <span>

                    ${passedCount} of
                    ${results.length} checks passed

                </span>

            </div>

            <div class="export-check-list">

        `;


        results.forEach(function (item) {

            html += `

                <div class="export-check-item
                    ${item.passed
                        ? "check-passed"
                        : "check-warning"}">

                    <span>

                        ${item.passed ? "✓" : "!"}

                    </span>

                    <p>

                        ${escapeHTML(item.message)}

                    </p>

                </div>

            `;

        });


        html += "</div>";


        checkResults.innerHTML = html;

    }


    qualityCheckButton.addEventListener(

        "click",

        runQualityCheck

    );


    // =========================================
    // 11. DESIGN PDF EXPORT
    // =========================================

    exportPdfButton.addEventListener("click", function () {

        const mainDownloadButton = document.getElementById(

            "downloadButton"

        );


        if (!mainDownloadButton) {

            alert(
                "Design PDF export is currently unavailable."
            );

            return;

        }


        if (mainDownloadButton.disabled) {

            return;

        }


        // Reuse the original working Design PDF export.
        // No duplicate PDF generation logic.

        mainDownloadButton.click();

    });


    // =========================================
    // 12. ATS PDF EXPORT
    // =========================================

    exportATSPdfButton.addEventListener("click", function () {

        const mainATSButton = document.getElementById(

            "downloadATSPDF"

        );


        if (!mainATSButton) {

            alert(

                "ATS PDF export is unavailable. " +

                "Please check that ats-export.js is loaded."

            );

            return;

        }


        if (mainATSButton.disabled) {

            return;

        }


        if (document.getElementById("atsPDFPreviewModal")) {

            return;

        }


        // Reuse the original working ATS PDF export.
        // The existing ATS preview modal will open.

        mainATSButton.click();

    });


    // =========================================
    // 13. EDITABLE TEXT EXPORT
    // =========================================

    exportTextButton.addEventListener("click", function () {

        saveResumeBeforeExport();


        const resumeText = resumePreview.innerText.trim();


        if (!resumeText) {

            alert(

                "Please add resume information before exporting."

            );

            return;

        }


        const fileContent =

            "RESUME\n" +

            "====================================\n\n" +

            resumeText +

            "\n\n====================================\n" +

            "Created with ResumeX";


        const file = new Blob(

            [fileContent],

            {

                type: "text/plain;charset=utf-8"

            }

        );


        const fileUrl = URL.createObjectURL(file);


        const downloadLink = document.createElement("a");


        downloadLink.href = fileUrl;

        downloadLink.download = getFinalFileName() + ".txt";


        document.body.appendChild(downloadLink);


        downloadLink.click();


        downloadLink.remove();


        setTimeout(function () {

            URL.revokeObjectURL(fileUrl);

        }, 1000);

    });


    // =========================================
    // 14. SYNCHRONIZE EXPORT BUTTON STATUS
    // =========================================

    function synchronizeButtonStatus(

        sourceButtonId,

        targetButton,

        defaultText,

        busyText

    ) {

        const sourceButton = document.getElementById(

            sourceButtonId

        );


        if (!sourceButton) {

            return;

        }


        function updateStatus() {

            targetButton.disabled = sourceButton.disabled;

            targetButton.textContent = sourceButton.disabled

                ? busyText

                : defaultText;

        }


        updateStatus();


        const observer = new MutationObserver(

            updateStatus

        );


        observer.observe(sourceButton, {

            attributes: true,

            attributeFilter: ["disabled"]

        });

    }


    function initializeButtonSynchronization() {

        synchronizeButtonStatus(

            "downloadButton",

            exportPdfButton,

            "Download Design PDF",

            "Preparing Design PDF..."

        );


        synchronizeButtonStatus(

            "downloadATSPDF",

            exportATSPdfButton,

            "Preview ATS PDF",

            "Preparing ATS PDF..."

        );

    }


    // Wait until all builder scripts have initialized.

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeButtonSynchronization,

            { once: true }

        );

    } else {

        initializeButtonSynchronization();

    }


    // =========================================
    // 15. REFRESH QUALITY CHECK
    // =========================================

    resumeForm.addEventListener("input", function () {

        if (!exportPanel.hidden) {

            runQualityCheck();

        }

    });


    resumeForm.addEventListener("change", function () {

        if (!exportPanel.hidden) {

            runQualityCheck();

        }

    });


    // =========================================
    // 16. SYNCHRONIZE FILE NAME
    // =========================================

    resumeTitle.addEventListener("input", function () {

        if (!fileNameInput.dataset.edited) {

            fileNameInput.value = getCleanFileName();

        }

    });


    fileNameInput.addEventListener("input", function () {

        fileNameInput.dataset.edited = "true";

    });


    fileNameInput.addEventListener("blur", function () {

        fileNameInput.value = getFinalFileName();

    });


    // =========================================
    // 17. INITIALIZATION COMPLETE
    // =========================================

    console.log(

        "ResumeX Unified Export Center initialized."

    );

})();