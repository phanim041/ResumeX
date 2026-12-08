/* =========================================================
   RESUMEX - ATS PDF EXPORT WITH PREVIEW
   PHASE 12.1
========================================================= */

(function () {

    "use strict";

    // =========================================
    // 1. DOM ELEMENTS
    // =========================================

    const resumePreview = document.getElementById("resumePreview");
    const resumeTitle = document.getElementById("resumeTitle");
    const downloadButton = document.getElementById("downloadButton");

    if (!resumePreview || !resumeTitle || !downloadButton) {
        return;
    }

    if (document.getElementById("downloadATSPDF")) {
        return;
    }


    // =========================================
    // 2. CREATE ATS DOWNLOAD BUTTON
    // =========================================

    const atsButton = document.createElement("button");

    atsButton.type = "button";
    atsButton.id = "downloadATSPDF";
    atsButton.className = "secondary-button";
    atsButton.textContent = "Download ATS PDF";
    atsButton.title = "Preview and download ATS-friendly resume";

    downloadButton.insertAdjacentElement("afterend", atsButton);


    // =========================================
    // 3. HELPER FUNCTIONS
    // =========================================

    function getValue(id) {

        const element = document.getElementById(id);

        return element ? element.value.trim() : "";

    }


    function cleanText(value) {

        return String(value || "")
            .replace(/\u00A0/g, " ")
            .replace(/[–—]/g, "-")
            .replace(/[‘’]/g, "'")
            .replace(/[“”]/g, '"')
            .replace(/\r\n/g, "\n")
            .trim();

    }


    function joinValues(values, separator = " | ") {

        return values
            .map(cleanText)
            .filter(Boolean)
            .join(separator);

    }


    function getItems(containerId, fields) {

        const container = document.getElementById(containerId);

        if (!container) {
            return [];
        }

        return Array.from(
            container.querySelectorAll(".dynamic-item")
        ).map(function (item) {

            const data = {};

            Object.keys(fields).forEach(function (key) {

                const element = item.querySelector(fields[key]);

                data[key] = element
                    ? cleanText(element.value)
                    : "";

            });

            return data;

        }).filter(function (item) {

            return Object.values(item).some(Boolean);

        });

    }


    function isSectionVisible(sectionId) {

        const section = document.getElementById(sectionId);

        if (!section) {
            return false;
        }

        if (section.hidden || section.closest("[hidden]")) {
            return false;
        }

        return getComputedStyle(section).display !== "none";

    }


    function getLines(value) {

        return cleanText(value)
            .split("\n")
            .map(function (line) {

                return line
                    .replace(/^[\s•\-*·]+/, "")
                    .trim();

            })
            .filter(Boolean);

    }


    // =========================================
    // 4. COLLECT RESUME DATA
    // =========================================

    function getResumeData() {

        return {

            fullName: getValue("fullName"),

            jobTitle: getValue("jobTitle"),

            email: getValue("email"),

            phone: getValue("phone"),

            location: getValue("location"),

            linkedin: getValue("linkedin"),

            portfolio: getValue("portfolio"),

            summary: getValue("summary"),

            skills: getValue("skills"),

            achievements: getLines(
                getValue("achievements")
            ),

            hobbies: getValue("hobbies"),

            education: getItems("educationList", {

                degree: ".edu-degree",
                school: ".edu-school",
                startYear: ".edu-start",
                endYear: ".edu-end",
                description: ".edu-description"

            }),

            experience: getItems("experienceList", {

                role: ".exp-role",
                company: ".exp-company",
                startDate: ".exp-start",
                endDate: ".exp-end",
                description: ".exp-description"

            }),

            projects: getItems("projectList", {

                name: ".project-name",
                technologies: ".project-tech",
                link: ".project-link",
                description: ".project-description"

            }),

            certifications: getItems("certificationList", {

                name: ".cert-name",
                organization: ".cert-organization",
                date: ".cert-date",
                link: ".cert-link"

            }),

            languages: getItems("languageList", {

                name: ".lang-name",
                level: ".lang-level"

            }),

            references: getItems("referenceList", {

                name: ".ref-name",
                position: ".ref-position",
                contact: ".ref-contact"

            })

        };

    }


    // =========================================
    // 5. LOAD PDF LIBRARY
    // =========================================

    async function loadPDFLibrary() {

        if (window.jspdf && window.jspdf.jsPDF) {
            return;
        }

        await new Promise(function (resolve, reject) {

            const script = document.createElement("script");

            script.src =
                "https://unpkg.com/jspdf@2.5.2/dist/jspdf.umd.min.js";

            script.onload = resolve;

            script.onerror = function () {

                script.remove();

                reject(
                    new Error("Unable to load PDF library.")
                );

            };

            document.head.appendChild(script);

        });

        if (!window.jspdf || !window.jspdf.jsPDF) {

            throw new Error("PDF library is unavailable.");

        }

    }


    // =========================================
    // 6. GENERATE ATS PDF
    // =========================================

    async function generateATSPDF() {

        const data = getResumeData();

        if (!data.fullName) {

            alert("Please enter your full name.");

            return;

        }

        await loadPDFLibrary();

        const jsPDF = window.jspdf.jsPDF;

        const pdf = new jsPDF({

            orientation: "portrait",
            unit: "mm",
            format: "a4",
            compress: true

        });


        // =====================================
        // 7. A4 PAGE SETTINGS
        // =====================================

        const PAGE_WIDTH = 210;
        const PAGE_HEIGHT = 297;

        const LEFT_MARGIN = 13;
        const RIGHT_MARGIN = 13;

        const TOP_MARGIN = 10;
        const BOTTOM_MARGIN = 12;

        const CONTENT_WIDTH =
            PAGE_WIDTH - LEFT_MARGIN - RIGHT_MARGIN;

        const RIGHT_EDGE =
            PAGE_WIDTH - RIGHT_MARGIN;

        const BOTTOM_LIMIT =
            PAGE_HEIGHT - BOTTOM_MARGIN;

        const FONT_FAMILY = "times";

        const BODY_SIZE = 10.5;
        const HEADING_SIZE = 11.5;
        const TITLE_SIZE = 21;

        const LINE_HEIGHT = 4.2;

        let y = TOP_MARGIN;


        pdf.setFont(FONT_FAMILY, "normal");

        pdf.setTextColor(0, 0, 0);

        pdf.setDrawColor(0, 0, 0);


        pdf.setProperties({

            title: data.fullName + " - Resume",

            author: data.fullName,

            subject: "Professional ATS Resume",

            creator: "ResumeX"

        });


        // =====================================
        // 8. AUTOMATIC PAGE BREAK
        // =====================================

        function ensureSpace(height) {

            if (y + height > BOTTOM_LIMIT) {

                pdf.addPage();

                y = TOP_MARGIN;

            }

        }


        // =====================================
        // 9. GENERAL TEXT WRITER
        // =====================================

        function writeText(value, options = {}) {

            const text = cleanText(value);

            if (!text) {
                return;
            }

            const fontSize =
                options.fontSize || BODY_SIZE;

            const fontStyle =
                options.fontStyle || "normal";

            const lineHeight =
                options.lineHeight || LINE_HEIGHT;

            const indent =
                options.indent || 0;

            const spacing =
                options.spacing !== undefined
                    ? options.spacing
                    : 0.5;

            const align =
                options.align || "left";

            const width =
                CONTENT_WIDTH - indent;


            pdf.setFont(FONT_FAMILY, fontStyle);

            pdf.setFontSize(fontSize);


            const lines = pdf.splitTextToSize(
                text,
                width
            );


            lines.forEach(function (line) {

                ensureSpace(lineHeight);

                const baseline =
                    y + fontSize * 0.3528;


                if (align === "center") {

                    pdf.text(
                        line,
                        PAGE_WIDTH / 2,
                        baseline,
                        { align: "center" }
                    );

                } else if (align === "right") {

                    pdf.text(
                        line,
                        RIGHT_EDGE,
                        baseline,
                        { align: "right" }
                    );

                } else {

                    pdf.text(
                        line,
                        LEFT_MARGIN + indent,
                        baseline
                    );

                }

                y += lineHeight;

            });

            y += spacing;

        }


        // =====================================
        // 10. SECTION HEADING
        // =====================================

        function writeHeading(heading) {

            ensureSpace(18);

            y += 3;


            writeText(heading.toUpperCase(), {

                fontSize: HEADING_SIZE,

                fontStyle: "bold",

                lineHeight: 4.8,

                spacing: 0

            });


            y += 0.5;

            pdf.setLineWidth(0.25);

            pdf.line(
                LEFT_MARGIN,
                y,
                RIGHT_EDGE,
                y
            );

            y += 1.8;

        }


        // =====================================
        // 11. BULLET POINT WRITER
        // =====================================

        function writeBullet(value) {

            const text = cleanText(value)
                .replace(/^[\s•\-*·]+/, "");

            if (!text) {
                return;
            }

            const bulletIndent = 1.5;

            const textIndent = 5;


            pdf.setFont(FONT_FAMILY, "normal");

            pdf.setFontSize(BODY_SIZE);


            const lines = pdf.splitTextToSize(
                text,
                CONTENT_WIDTH - textIndent
            );


            lines.forEach(function (line, index) {

                ensureSpace(LINE_HEIGHT);

                const baseline =
                    y + BODY_SIZE * 0.3528;


                if (index === 0) {

                    pdf.text(
                        "\u2022",
                        LEFT_MARGIN + bulletIndent,
                        baseline
                    );

                }


                pdf.text(
                    line,
                    LEFT_MARGIN + textIndent,
                    baseline
                );

                y += LINE_HEIGHT;

            });

            y += 0.3;

        }


        function writeDescription(description) {

            getLines(description).forEach(writeBullet);

        }


        // =====================================
        // 12. BOLD LABEL AND NORMAL VALUE
        // =====================================

        function writeLabelValue(label, value) {

            label = cleanText(label);

            value = cleanText(value);


            if (!label && !value) {
                return;
            }


            if (!label) {

                writeText(value);

                return;

            }


            if (!value) {

                writeText(label, {

                    fontStyle: "bold"

                });

                return;

            }


            const labelText = label + ": ";


            pdf.setFontSize(BODY_SIZE);

            pdf.setFont(FONT_FAMILY, "bold");

            const labelWidth =
                pdf.getTextWidth(labelText);


            pdf.setFont(FONT_FAMILY, "normal");

            const valueWidth =
                pdf.getTextWidth(value);


            if (
                labelWidth + valueWidth <= CONTENT_WIDTH
            ) {

                ensureSpace(LINE_HEIGHT);

                const baseline =
                    y + BODY_SIZE * 0.3528;


                pdf.setFont(FONT_FAMILY, "bold");

                pdf.text(
                    labelText,
                    LEFT_MARGIN,
                    baseline
                );


                pdf.setFont(FONT_FAMILY, "normal");

                pdf.text(
                    value,
                    LEFT_MARGIN + labelWidth,
                    baseline
                );

                y += LINE_HEIGHT + 0.4;

            } else {

                writeText(label + ":", {

                    fontStyle: "bold",

                    spacing: 0

                });


                writeText(value, {

                    spacing: 0.4

                });

            }

        }


        // =====================================
        // 13. LEFT AND RIGHT ALIGNED TEXT
        // =====================================

        function writeTwoSided(leftText, rightText) {

            leftText = cleanText(leftText);

            rightText = cleanText(rightText);


            if (!leftText && !rightText) {
                return;
            }


            pdf.setFontSize(BODY_SIZE);

            pdf.setFont(FONT_FAMILY, "bold");

            const leftWidth =
                pdf.getTextWidth(leftText);


            pdf.setFont(FONT_FAMILY, "normal");

            const rightWidth =
                pdf.getTextWidth(rightText);


            if (
                leftWidth + rightWidth + 5 <= CONTENT_WIDTH
            ) {

                ensureSpace(LINE_HEIGHT);

                const baseline =
                    y + BODY_SIZE * 0.3528;


                pdf.setFont(FONT_FAMILY, "bold");

                pdf.text(
                    leftText,
                    LEFT_MARGIN,
                    baseline
                );


                pdf.setFont(FONT_FAMILY, "normal");

                pdf.text(
                    rightText,
                    RIGHT_EDGE,
                    baseline,
                    { align: "right" }
                );

                y += LINE_HEIGHT + 0.5;

            } else {

                writeText(leftText, {

                    fontStyle: "bold",

                    spacing: 0

                });


                writeText(rightText, {

                    align: "right",

                    spacing: 0.5

                });

            }

        }


        // =====================================
        // 14. PERSONAL INFORMATION HEADER
        // =====================================

        writeText(data.fullName.toUpperCase(), {

            fontSize: TITLE_SIZE,

            fontStyle: "bold",

            align: "center",

            lineHeight: 8.5,

            spacing: 1

        });


        if (data.jobTitle) {

            writeText(data.jobTitle, {

                fontSize: 11,

                fontStyle: "bold",

                align: "center",

                spacing: 0.5

            });

        }


        const contactDetails = joinValues([

            data.email,

            data.phone,

            data.location

        ], "     |     ");


        writeText(contactDetails, {

            fontSize: 10,

            align: "center",

            lineHeight: 4,

            spacing: 0.5

        });


        const profileLinks = joinValues([

            data.linkedin,

            data.portfolio

        ], "     |     ");


        writeText(profileLinks, {

            fontSize: 10,

            align: "center",

            lineHeight: 4,

            spacing: 0.5

        });

        y += 2;


        // =====================================
        // 15. CAREER OBJECTIVE
        // =====================================

        if (
            data.summary &&
            isSectionVisible("summaryPreviewSection")
        ) {

            writeHeading("Career Objective");

            writeText(data.summary, {

                spacing: 0.5

            });

        }


        // =====================================
        // 16. TECHNICAL SKILLS
        // =====================================

        if (
            data.skills &&
            isSectionVisible("skillsPreviewSection")
        ) {

            writeHeading("Technical Skills");


            const skillLines = getLines(data.skills);


            skillLines.forEach(function (line) {

                const colonIndex = line.indexOf(":");


                if (colonIndex > 0) {

                    const category =
                        line.substring(0, colonIndex);

                    const skills =
                        line.substring(colonIndex + 1);

                    writeLabelValue(category, skills);

                } else {

                    writeText(line, {

                        spacing: 0.4

                    });

                }

            });

        }


        // =====================================
        // 17. PROJECTS
        // =====================================

        if (
            data.projects.length &&
            isSectionVisible("projectsPreviewSection")
        ) {

            writeHeading("Projects");


            data.projects.forEach(function (project) {

                ensureSpace(14);


                const name = project.name;

                const technologies =
                    project.technologies;


                pdf.setFontSize(BODY_SIZE);

                pdf.setFont(FONT_FAMILY, "bold");

                const nameWidth =
                    pdf.getTextWidth(name);


                pdf.setFont(
                    FONT_FAMILY,
                    "bolditalic"
                );


                const technologyText = technologies
                    ? " | " + technologies
                    : "";


                const technologyWidth =
                    pdf.getTextWidth(technologyText);


                if (
                    name &&
                    nameWidth + technologyWidth <= CONTENT_WIDTH
                ) {

                    ensureSpace(LINE_HEIGHT);

                    const baseline =
                        y + BODY_SIZE * 0.3528;


                    pdf.setFont(FONT_FAMILY, "bold");

                    pdf.text(
                        name,
                        LEFT_MARGIN,
                        baseline
                    );


                    if (technologyText) {

                        pdf.setFont(
                            FONT_FAMILY,
                            "bolditalic"
                        );

                        pdf.text(
                            technologyText,
                            LEFT_MARGIN + nameWidth,
                            baseline
                        );

                    }

                    y += LINE_HEIGHT + 0.3;

                } else {

                    writeText(name, {

                        fontStyle: "bold",

                        spacing: 0

                    });


                    writeText(technologies, {

                        fontStyle: "italic",

                        spacing: 0.3

                    });

                }


                writeDescription(project.description);


                if (project.link) {

                    writeText(project.link, {

                        fontSize: 9.5,

                        spacing: 0.3,

                        indent: 5

                    });

                }

                y += 1;

            });

        }


        // =====================================
        // 18. INTERNSHIPS / WORK EXPERIENCE
        // =====================================

        if (
            data.experience.length &&
            isSectionVisible("experiencePreviewSection")
        ) {

            const allInternships =
                data.experience.every(function (item) {

                    return /intern|trainee|in-plant/i.test(
                        item.role
                    );

                });


            writeHeading(

                allInternships
                    ? "Internships"
                    : "Work Experience"

            );


            data.experience.forEach(function (experience) {

                ensureSpace(14);


                const title = joinValues([

                    experience.role,

                    experience.company

                ], " - ");


                const duration = joinValues([

                    experience.startDate,

                    experience.endDate

                ], " - ");


                writeTwoSided(title, duration);


                writeDescription(
                    experience.description
                );

                y += 1;

            });

        }


        // =====================================
        // 19. EDUCATION
        // =====================================

        if (
            data.education.length &&
            isSectionVisible("educationPreviewSection")
        ) {

            writeHeading("Education");


            data.education.forEach(function (education) {

                ensureSpace(15);


                const duration = joinValues([

                    education.startYear,

                    education.endYear

                ], " - ");


                writeTwoSided(
                    education.degree,
                    duration
                );


                writeText(education.school, {

                    spacing: 0

                });


                writeText(education.description, {

                    spacing: 0.5

                });

                y += 0.8;

            });

        }


        // =====================================
        // 20. CERTIFICATIONS
        // =====================================

        if (
            data.certifications.length &&
            isSectionVisible("certificationsPreviewSection")
        ) {

            writeHeading("Certifications");


            data.certifications.forEach(
                function (certification) {

                    const details = joinValues([

                        certification.name,

                        certification.organization

                    ], " - ");


                    const date = certification.date
                        ? " (" + certification.date + ")"
                        : "";


                    writeBullet(details + date);


                    if (certification.link) {

                        writeText(certification.link, {

                            fontSize: 9.5,

                            indent: 5,

                            spacing: 0.3

                        });

                    }

                }
            );

        }


        // =====================================
        // 21. ACHIEVEMENTS
        // =====================================

        if (
            data.achievements.length &&
            isSectionVisible("achievementsPreviewSection")
        ) {

            writeHeading("Achievements");

            data.achievements.forEach(writeBullet);

        }


        // =====================================
        // 22. LANGUAGES - TWO COLUMNS
        // =====================================

        if (
            data.languages.length &&
            isSectionVisible("languagesPreviewSection")
        ) {

            writeHeading("Languages");


            const columnGap = 8;

            const columnWidth =
                (CONTENT_WIDTH - columnGap) / 2;


            pdf.setFont(FONT_FAMILY, "normal");

            pdf.setFontSize(BODY_SIZE);


            for (
                let index = 0;
                index < data.languages.length;
                index += 2
            ) {

                const first = data.languages[index];

                const second = data.languages[index + 1];


                const firstText = joinValues([

                    first.name,

                    first.level

                ], " - ");


                const secondText = second

                    ? joinValues([

                        second.name,

                        second.level

                    ], " - ")

                    : "";


                const firstLines =
                    pdf.splitTextToSize(
                        firstText,
                        columnWidth
                    );


                const secondLines = secondText

                    ? pdf.splitTextToSize(
                        secondText,
                        columnWidth
                    )

                    : [];


                const rowLines = Math.max(

                    firstLines.length,

                    secondLines.length

                );


                for (
                    let lineIndex = 0;
                    lineIndex < rowLines;
                    lineIndex++
                ) {

                    ensureSpace(LINE_HEIGHT);

                    const baseline =
                        y + BODY_SIZE * 0.3528;


                    if (firstLines[lineIndex]) {

                        pdf.text(
                            firstLines[lineIndex],
                            LEFT_MARGIN,
                            baseline
                        );

                    }


                    if (secondLines[lineIndex]) {

                        pdf.text(
                            secondLines[lineIndex],
                            LEFT_MARGIN +
                            columnWidth +
                            columnGap,
                            baseline
                        );

                    }

                    y += LINE_HEIGHT;

                }

            }

        }


        // =====================================
        // 23. HOBBIES
        // =====================================

        if (
            data.hobbies &&
            isSectionVisible("hobbiesPreviewSection")
        ) {

            writeHeading("Hobbies");

            writeText(data.hobbies);

        }


        // =====================================
        // 24. REFERENCES
        // =====================================

        if (
            data.references.length &&
            isSectionVisible("referencesPreviewSection")
        ) {

            writeHeading("References");


            data.references.forEach(function (reference) {

                ensureSpace(14);


                writeText(reference.name, {

                    fontStyle: "bold",

                    spacing: 0

                });


                writeText(reference.position, {

                    spacing: 0

                });


                writeText(reference.contact, {

                    spacing: 1

                });

            });

        }


        // =====================================
        // 25. PDF FILE NAME
        // =====================================

        const fileName = (

            resumeTitle.value.trim() ||

            data.fullName

        )

            .replace(/[<>:"/\\|?*]/g, "")

            .replace(/\s+/g, "_");


        // =====================================
        // 26. OPEN ATS PDF PREVIEW
        // =====================================

        openATSPDFPreview(

            pdf,

            (fileName || "Resume") + "_ATS.pdf"

        );

    }


    // =========================================
    // 27. ATS PDF PREVIEW MODAL
    // =========================================

    function openATSPDFPreview(pdf, fileName) {

        const existingModal =
            document.getElementById("atsPDFPreviewModal");

        if (existingModal) {
            return;
        }


        // =====================================
        // GENERATE PDF PREVIEW URL
        // =====================================

        const pdfBlob = pdf.output("blob");

        const pdfURL = URL.createObjectURL(pdfBlob);

        const totalPages = pdf.getNumberOfPages();

        const previousOverflow =
            document.body.style.overflow;

        const previousFocus =
            document.activeElement;

        let closed = false;


        // =====================================
        // CREATE PREVIEW MODAL
        // =====================================

        const modal = document.createElement("div");

        modal.id = "atsPDFPreviewModal";

        modal.className = "ats-preview-overlay";

        modal.setAttribute("role", "dialog");

        modal.setAttribute("aria-modal", "true");

        modal.setAttribute(
            "aria-labelledby",
            "atsPreviewTitle"
        );


        modal.innerHTML = `

            <section class="ats-preview-modal">

                <!-- Header -->

                <header class="ats-preview-header">

                    <div class="ats-preview-heading">

                        <span class="ats-preview-tag">
                            ATS COMPATIBLE
                        </span>

                        <h2 id="atsPreviewTitle">
                            ATS Resume Preview
                        </h2>

                        <p>
                            Review your resume before downloading.
                        </p>

                    </div>

                    <button
                        type="button"
                        class="ats-preview-close"
                        id="closeATSPreview"
                        aria-label="Close preview"
                    >
                        &times;
                    </button>

                </header>


                <!-- PDF Information -->

                <div class="ats-preview-info">

                    <div class="ats-preview-details">

                        <span>A4 Document</span>

                        <span>
                            ${totalPages}
                            ${totalPages === 1 ? "Page" : "Pages"}
                        </span>

                        <span>Text-Based PDF</span>

                    </div>

                    <a
                        id="openATSNewTab"
                        class="ats-preview-new-tab"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Open in New Tab &#8599;
                    </a>

                </div>


                <!-- Actual PDF Preview -->

                <main class="ats-preview-body">

                    <iframe
                        id="atsPDFFrame"
                        title="ATS Resume PDF Preview"
                    ></iframe>

                </main>


                <!-- Footer -->

                <footer class="ats-preview-footer">

                    <div class="ats-preview-note">

                        <strong>
                            ATS-Friendly Resume
                        </strong>

                        <p>
                            Selectable text and professional formatting.
                        </p>

                    </div>

                    <div class="ats-preview-actions">

                        <button
                            type="button"
                            id="cancelATSPreview"
                            class="ats-preview-cancel"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            id="confirmATSDownload"
                            class="ats-preview-download"
                        >
                            Download PDF
                        </button>

                    </div>

                </footer>

            </section>

        `;


        document.body.appendChild(modal);

        document.body.style.overflow = "hidden";


        // =====================================
        // GET PREVIEW ELEMENTS
        // =====================================

        const pdfFrame =
            modal.querySelector("#atsPDFFrame");

        const openNewTab =
            modal.querySelector("#openATSNewTab");

        const closeButton =
            modal.querySelector("#closeATSPreview");

        const cancelButton =
            modal.querySelector("#cancelATSPreview");

        const confirmButton =
            modal.querySelector("#confirmATSDownload");


        // =====================================
        // DISPLAY ACTUAL GENERATED PDF
        // =====================================

        pdfFrame.src =
            pdfURL + "#toolbar=0&navpanes=0&view=FitH";

        openNewTab.href = pdfURL;


        // =====================================
        // CLOSE PREVIEW
        // =====================================

        function closePreview() {

            if (closed) {
                return;
            }

            closed = true;

            modal.remove();

            document.body.style.overflow =
                previousOverflow;


            document.removeEventListener(

                "keydown",

                handleKeyboard

            );


            // Allow time for a newly opened PDF tab
            // to finish loading before releasing the URL.

            setTimeout(function () {

                URL.revokeObjectURL(pdfURL);

            }, 60000);


            if (
                previousFocus &&
                document.contains(previousFocus)
            ) {

                previousFocus.focus();

            }

        }


        // =====================================
        // KEYBOARD SUPPORT
        // =====================================

        function handleKeyboard(event) {

            if (event.key === "Escape") {

                closePreview();

            }

        }


        document.addEventListener(

            "keydown",

            handleKeyboard

        );


        // =====================================
        // CLOSE BUTTON EVENTS
        // =====================================

        closeButton.addEventListener(

            "click",

            closePreview

        );


        cancelButton.addEventListener(

            "click",

            closePreview

        );


        // Close when clicking outside the modal.

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {

                closePreview();

            }

        });


        // =====================================
        // DOWNLOAD THE SAME PDF
        // =====================================

        confirmButton.addEventListener("click", function () {

            if (confirmButton.disabled) {
                return;
            }

            confirmButton.disabled = true;


            const downloadURL =
                URL.createObjectURL(pdfBlob);


            const link = document.createElement("a");

            link.href = downloadURL;

            link.download = fileName;

            document.body.appendChild(link);

            link.click();

            link.remove();


            setTimeout(function () {

                URL.revokeObjectURL(downloadURL);

            }, 60000);


            closePreview();

        });


        // Focus the modal close button.

        closeButton.focus();

    }


    // =========================================
    // 28. ATS DOWNLOAD BUTTON EVENT
    // =========================================

    atsButton.addEventListener("click", async function () {

        if (atsButton.disabled) {
            return;
        }

        if (document.getElementById("atsPDFPreviewModal")) {
            return;
        }


        const originalText = atsButton.textContent;

        atsButton.disabled = true;

        atsButton.textContent = "Preparing ATS PDF...";


        try {

            await generateATSPDF();

        } catch (error) {

            console.error(

                "ResumeX ATS PDF Export Error:",

                error

            );

            alert(
                "Unable to generate ATS PDF. Please try again."
            );

        } finally {

            atsButton.disabled = false;

            atsButton.textContent = originalText;

        }

    });


    // =========================================
    // 29. INITIALIZATION COMPLETE
    // =========================================

    console.log(
        "ResumeX ATS PDF Export initialized."
    );

})();