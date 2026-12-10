/* =========================================
   RESUMEX - PDF RESUME IMPORTER
   Version: 3.1
   Enter-Based Skills and Custom Sections
========================================= */

(function () {

    "use strict";

    const MAX_FILE_SIZE = 10 * 1024 * 1024;

    const PDF_JS_URL =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";

    const PDF_WORKER_URL =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

    let extractedResume = null;
    let extractedText = "";
    let libraryPromise = null;
    let importRequest = 0;


    // =====================================
    // 1. LOAD PDF.JS
    // =====================================

    function loadPDFLibrary() {

        if (window.pdfjsLib) {
            return Promise.resolve();
        }

        if (libraryPromise) {
            return libraryPromise;
        }

        libraryPromise = new Promise(function (resolve, reject) {

            const script = document.createElement("script");

            script.src = PDF_JS_URL;
            script.async = true;
            script.dataset.resumexPdfjs = "true";

            script.onload = function () {

                if (window.pdfjsLib) {
                    resolve();
                } else {
                    reject(new Error("PDF.js loaded incorrectly."));
                }

            };

            script.onerror = function () {

                script.remove();

                reject(new Error(
                    "Unable to load PDF.js. Check your internet connection."
                ));

            };

            document.head.appendChild(script);

        }).catch(function (error) {

            libraryPromise = null;

            throw error;

        });

        return libraryPromise;

    }


    // =====================================
    // 2. CREATE IMPORT PANEL
    // =====================================

    function createImportPanel() {

        if (document.getElementById("resumePdfImportPanel")) {
            return;
        }

        const resumeForm = document.getElementById("resumeForm");

        if (!resumeForm) {

            console.error("ResumeX: resumeForm was not found.");

            return;

        }

        const panel = document.createElement("section");

        panel.id = "resumePdfImportPanel";

        panel.innerHTML = `

            <div class="pdf-import-header">

                <div>

                    <h2>Import Existing Resume</h2>

                    <p>
                        Upload your existing PDF resume and import its
                        details into ResumeX.
                    </p>

                </div>

                <span class="pdf-import-icon">PDF</span>

            </div>

            <div class="pdf-import-upload">

                <label for="resumePdfFile">
                    Select your resume PDF
                </label>

                <input
                    type="file"
                    id="resumePdfFile"
                    accept=".pdf,application/pdf"
                >

                <small>
                    Maximum file size: 10 MB
                </small>

            </div>

            <div
                id="pdfImportStatus"
                class="pdf-import-status"
                aria-live="polite"
            >
                Choose a PDF file to begin.
            </div>

            <div
                id="pdfExtractedPreview"
                class="pdf-extracted-preview"
                style="display:none;"
            >

                <h3>Extracted Resume Details</h3>

                <div id="pdfExtractedSummary"></div>

                <details>

                    <summary>
                        View extracted PDF text
                    </summary>

                    <pre id="pdfExtractedText"></pre>

                </details>

                <div class="pdf-import-actions">

                    <button
                        type="button"
                        id="applyPdfImport"
                    >
                        Import Details into Resume
                    </button>

                    <button
                        type="button"
                        id="clearPdfImport"
                    >
                        Clear
                    </button>

                </div>

            </div>

        `;


        // =====================================
        // IMPORT PANEL STYLES
        // =====================================

        const style = document.createElement("style");

        style.id = "resumePdfImportStyles";

        style.textContent = `

            #resumePdfImportPanel {
                background: #ffffff;
                border: 1px solid #dbe3f0;
                border-radius: 14px;
                padding: 22px;
                margin-bottom: 25px;
                color: #1e293b;
            }

            .pdf-import-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 15px;
                margin-bottom: 20px;
            }

            .pdf-import-header h2 {
                margin: 0 0 7px;
                font-size: 20px;
            }

            .pdf-import-header p {
                margin: 0;
                color: #64748b;
                font-size: 14px;
                line-height: 1.6;
            }

            .pdf-import-icon {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 48px;
                height: 48px;
                flex-shrink: 0;
                border-radius: 10px;
                background: #eff6ff;
                color: #2563eb;
                font-weight: 700;
            }

            .pdf-import-upload {
                padding: 18px;
                border: 1px dashed #93a4bd;
                border-radius: 10px;
                background: #f8fafc;
            }

            .pdf-import-upload label {
                display: block;
                margin-bottom: 10px;
                font-weight: 600;
            }

            .pdf-import-upload input {
                width: 100%;
                max-width: 100%;
            }

            .pdf-import-upload small {
                display: block;
                margin-top: 8px;
                color: #64748b;
            }

            .pdf-import-status {
                margin-top: 15px;
                padding: 11px 13px;
                border-radius: 8px;
                background: #f1f5f9;
                color: #475569;
                font-size: 14px;
            }

            .pdf-import-status.success {
                background: #ecfdf5;
                color: #047857;
            }

            .pdf-import-status.error {
                background: #fef2f2;
                color: #b91c1c;
            }

            .pdf-extracted-preview {
                margin-top: 20px;
                padding-top: 18px;
                border-top: 1px solid #e2e8f0;
            }

            .pdf-extracted-preview h3 {
                margin: 0 0 14px;
                font-size: 17px;
            }

            #pdfExtractedSummary {
                display: grid;
                grid-template-columns: repeat(
                    auto-fit,
                    minmax(140px, 1fr)
                );
                gap: 10px;
                margin-bottom: 15px;
            }

            .pdf-summary-item {
                padding: 12px;
                border-radius: 8px;
                background: #f8fafc;
                border: 1px solid #e2e8f0;
            }

            .pdf-summary-item strong {
                display: block;
                margin-bottom: 5px;
                font-size: 12px;
                color: #64748b;
            }

            .pdf-summary-item span {
                font-size: 14px;
                overflow-wrap: anywhere;
            }

            #pdfExtractedPreview details {
                margin: 15px 0;
            }

            #pdfExtractedPreview summary {
                cursor: pointer;
                font-weight: 600;
            }

            #pdfExtractedText {
                max-height: 250px;
                overflow: auto;
                padding: 12px;
                border-radius: 8px;
                background: #f1f5f9;
                white-space: pre-wrap;
                overflow-wrap: anywhere;
                font-size: 12px;
            }

            .pdf-import-actions {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
                margin-top: 18px;
            }

            .pdf-import-actions button {
                border: 0;
                border-radius: 8px;
                padding: 11px 17px;
                cursor: pointer;
                font-weight: 600;
            }

            #applyPdfImport {
                background: #2563eb;
                color: white;
            }

            #applyPdfImport:hover {
                background: #1d4ed8;
            }

            #clearPdfImport {
                background: #e2e8f0;
                color: #334155;
            }

            @media (max-width: 600px) {

                #resumePdfImportPanel {
                    padding: 15px;
                }

                .pdf-import-header {
                    align-items: flex-start;
                }

                .pdf-import-actions button {
                    width: 100%;
                }

            }

        `;

        document.head.appendChild(style);

        resumeForm.insertBefore(
            panel,
            resumeForm.firstChild
        );

        document.getElementById("resumePdfFile")
            .addEventListener(
                "change",
                handlePDFSelection
            );

        document.getElementById("applyPdfImport")
            .addEventListener(
                "click",
                applyImportedResume
            );

        document.getElementById("clearPdfImport")
            .addEventListener(
                "click",
                clearImport
            );

    }


    // =====================================
    // 3. STATUS MESSAGE
    // =====================================

    function setImportStatus(message, type) {

        const status = document.getElementById(
            "pdfImportStatus"
        );

        if (!status) {
            return;
        }

        status.textContent = message;

        status.className = "pdf-import-status";

        if (type) {
            status.classList.add(type);
        }

    }


    // =====================================
    // 4. READ PDF FILE
    // =====================================

    async function handlePDFSelection(event) {

        const requestId = ++importRequest;

        const file = event.target.files[0];

        extractedResume = null;
        extractedText = "";

        document.getElementById(
            "pdfExtractedPreview"
        ).style.display = "none";

        if (!file) {

            setImportStatus(
                "Choose a PDF file to begin."
            );

            return;

        }

        const isPDF =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPDF) {

            setImportStatus(
                "Please select a valid PDF file.",
                "error"
            );

            event.target.value = "";

            return;

        }

        if (file.size > MAX_FILE_SIZE) {

            setImportStatus(
                "File is too large. Please select a PDF under 10 MB.",
                "error"
            );

            event.target.value = "";

            return;

        }

        if (file.size === 0) {

            setImportStatus(
                "The selected PDF file is empty.",
                "error"
            );

            event.target.value = "";

            return;

        }

        let pdf = null;

        try {

            setImportStatus("Loading PDF reader...");

            await loadPDFLibrary();

            if (requestId !== importRequest) {
                return;
            }

            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
                PDF_WORKER_URL;

            setImportStatus("Reading your PDF...");

            const buffer = await file.arrayBuffer();

            pdf = await window.pdfjsLib.getDocument({

                data: buffer

            }).promise;

            const pagesText = [];

            for (
                let pageNumber = 1;
                pageNumber <= pdf.numPages;
                pageNumber++
            ) {

                if (requestId !== importRequest) {
                    return;
                }

                setImportStatus(

                    "Reading page " +
                    pageNumber +
                    " of " +
                    pdf.numPages + "..."

                );

                const page = await pdf.getPage(pageNumber);

                const content = await page.getTextContent();

                const lines = groupTextIntoLines(
                    content.items
                );

                pagesText.push(lines.join("\n"));

            }

            if (requestId !== importRequest) {
                return;
            }

            extractedText = pagesText.join("\n\n");

            if (!extractedText.trim()) {

                throw new Error(

                    "No readable text was found. This may be a scanned PDF."

                );

            }

            extractedResume = parseResumeText(
                extractedText
            );

            showExtractedPreview();

            setImportStatus(

                "PDF read successfully. Review the extracted details before importing.",

                "success"

            );

        } catch (error) {

            if (requestId !== importRequest) {
                return;
            }

            console.error(
                "ResumeX PDF import error:",
                error
            );

            setImportStatus(

                error.message ||
                "Unable to read this PDF file.",

                "error"

            );

        } finally {

            if (pdf) {

                try {

                    await pdf.destroy();

                } catch (error) {

                    console.warn(
                        "PDF cleanup failed:",
                        error
                    );

                }

            }

        }

    }


    // =====================================
    // 5. GROUP PDF TEXT INTO LINES
    // =====================================

    function groupTextIntoLines(items) {

        const lines = [];

        items.forEach(function (item) {

            if (!item.str || !item.str.trim()) {
                return;
            }

            const y = Math.round(
                item.transform[5]
            );

            let line = lines.find(function (entry) {

                return Math.abs(entry.y - y) <= 3;

            });

            if (!line) {

                line = {

                    y: y,

                    items: []

                };

                lines.push(line);

            }

            line.items.push({

                x: item.transform[4],

                text: item.str.trim()

            });

        });

        lines.sort(function (a, b) {

            return b.y - a.y;

        });

        return lines.map(function (line) {

            line.items.sort(function (a, b) {

                return a.x - b.x;

            });

            return line.items.map(function (item) {

                return item.text;

            }).join(" ").trim();

        }).filter(Boolean);

    }


    // =====================================
    // 6. CLEAN TEXT
    // =====================================

    function cleanText(value) {

        return String(value || "")

            .replace(/\u00a0/g, " ")

            .replace(/[ \t]+/g, " ")

            .replace(/\s+([,.;:])/g, "$1")

            .trim();

    }


    function cleanLines(text, preserveBlankLines = false) {

        const lines = String(text || "")

            .split(/\r?\n/)

            .map(function (line) {

                return cleanText(

                    line.replace(
                        /^[\s•●▪◦\-–—]+/,
                        ""
                    )

                );

            });

        return preserveBlankLines

            ? lines

            : lines.filter(Boolean);

    }


    // =====================================
    // 7. STANDARD SECTION HEADINGS
    // =====================================

    const SECTION_PATTERNS = {

        summary:
            /^(professional\s+)?(summary|profile|career\s+objective|objective|about\s+me)$/i,

        education:
            /^(education|academic\s+background|educational\s+qualifications?|qualifications)$/i,

        experience:
            /^(work\s+experience|professional\s+experience|employment\s+history|experience)$/i,

        skills:
            /^(technical\s+skills|core\s+skills|key\s+skills|skills|technical\s+expertise)$/i,

        projects:
            /^(personal\s+projects|academic\s+projects|key\s+projects|projects|project\s+experience)$/i,

        certifications:
            /^(certifications|certificates|licenses|courses|training)$/i,

        languages:
            /^(languages|language\s+proficiency)$/i

    };


    // =====================================
    // 8. CUSTOM SECTION HEADINGS
    // =====================================

    const CUSTOM_SECTION_PATTERNS = [

        {
            title: "Achievements",
            pattern: /^(achievements?|accomplishments?)$/i
        },

        {
            title: "Awards",
            pattern: /^(awards?|honors?|honours?|awards\s+and\s+honors?)$/i
        },

        {
            title: "Hobbies",
            pattern: /^(hobbies|interests|personal\s+interests|hobbies\s+and\s+interests)$/i
        },

        {
            title: "References",
            pattern: /^(references?|professional\s+references)$/i
        },

        {
            title: "Internships",
            pattern: /^(internships?|internship\s+experience)$/i
        },

        {
            title: "Workshops",
            pattern: /^(workshops?|technical\s+workshops)$/i
        },

        {
            title: "Seminars",
            pattern: /^(seminars?|technical\s+seminars)$/i
        },

        {
            title: "Publications",
            pattern: /^(publications?|research\s+papers?)$/i
        },

        {
            title: "Volunteer Experience",
            pattern: /^(volunteering|volunteer\s+experience|volunteer\s+work)$/i
        },

        {
            title: "Industrial Training",
            pattern: /^(industrial\s+training|industrial\s+visits?)$/i
        },

        {
            title: "Professional Training",
            pattern: /^(professional\s+training|technical\s+training)$/i
        },

        {
            title: "Extracurricular Activities",
            pattern: /^(extracurricular\s+activities|extra[\s-]curricular\s+activities|activities)$/i
        },

        {
            title: "Leadership",
            pattern: /^(leadership|leadership\s+experience|positions\s+of\s+responsibility)$/i
        },

        {
            title: "Memberships",
            pattern: /^(memberships?|professional\s+memberships?|affiliations?)$/i
        },

        {
            title: "Research",
            pattern: /^(research|research\s+experience)$/i
        },

        {
            title: "Conferences",
            pattern: /^(conferences?|conferences\s+attended)$/i
        },

        {
            title: "Personal Details",
            pattern: /^(personal\s+details|personal\s+information)$/i
        },

        {
            title: "Declaration",
            pattern: /^declaration$/i
        },

        {
            title: "Additional Information",
            pattern: /^(additional\s+information|other\s+information)$/i
        }

    ];


    function normalizeHeading(line) {

        return cleanText(line)

            .replace(/[:：]+$/, "")

            .replace(/^\d+[\s.)-]+/, "")

            .trim();

    }


    function detectSection(line) {

        const heading = normalizeHeading(line);

        for (const sectionName in SECTION_PATTERNS) {

            if (
                SECTION_PATTERNS[sectionName].test(heading)
            ) {

                return {

                    type: "standard",

                    key: sectionName

                };

            }

        }

        for (const section of CUSTOM_SECTION_PATTERNS) {

            if (section.pattern.test(heading)) {

                return {

                    type: "custom",

                    title: section.title

                };

            }

        }

        return null;

    }


    // =====================================
    // 9. EXTRACT ALL SECTIONS
    // =====================================

    function extractSections(text) {

        const standard = {};

        const custom = [];

        let currentLines = null;

        cleanLines(text, true).forEach(function (line) {

            const detected = detectSection(line);

            if (detected) {

                if (detected.type === "standard") {

                    if (!standard[detected.key]) {

                        standard[detected.key] = [];

                    }

                    currentLines = standard[detected.key];

                } else {

                    let section = custom.find(

                        function (item) {

                            return item.title.toLowerCase() ===

                                detected.title.toLowerCase();

                        }

                    );

                    if (!section) {

                        section = {

                            title: detected.title,

                            lines: []

                        };

                        custom.push(section);

                    }

                    currentLines = section.lines;

                }

                return;

            }

            if (currentLines) {

                currentLines.push(line);

            }

        });

        return {

            standard: standard,

            custom: custom

        };

    }


    // =====================================
    // 10. CONTACT INFORMATION
    // =====================================

    function extractEmail(text) {

        const match = text.match(

            /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i

        );

        return match ? match[0] : "";

    }


    function extractPhone(text) {

        const matches = text.match(

            /(?:\+?\d[\d\s().-]{7,}\d)/g

        );

        if (!matches) {
            return "";
        }

        for (const value of matches) {

            const digits = value.replace(/\D/g, "");

            if (
                digits.length >= 10 &&
                digits.length <= 15
            ) {

                return cleanText(value);

            }

        }

        return "";

    }


    function extractLinkedIn(text) {

        const match = text.match(

            /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s,|]+/i

        );

        return match

            ? match[0].replace(/[),.;]+$/, "")

            : "";

    }


    function extractWebsite(text) {

        const urls = text.match(

            /(?:https?:\/\/|www\.)[^\s,|]+/gi

        );

        if (!urls) {
            return "";
        }

        const website = urls.find(function (url) {

            return !/linkedin\.com/i.test(url);

        });

        return website

            ? website.replace(/[),.;]+$/, "")

            : "";

    }


    function extractContactText(text) {

        const lines = cleanLines(text);

        const contactLines = [];

        for (const line of lines) {

            if (detectSection(line)) {
                break;
            }

            contactLines.push(line);

        }

        return contactLines.join("\n");

    }


    function extractName(text) {

        const lines = cleanLines(text);

        const excluded =
            /resume|curriculum vitae|\bcv\b|profile|email|phone|mobile|linkedin|github|portfolio|address/i;

        for (const line of lines.slice(0, 12)) {

            if (excluded.test(line)) continue;

            if (line.includes("@")) continue;

            if (/\d/.test(line)) continue;

            if (/https?:\/\//i.test(line)) continue;

            if (detectSection(line)) continue;

            if (
                line.length < 3 ||
                line.length > 55
            ) continue;

            const words = line.split(/\s+/);

            if (
                words.length >= 2 &&
                words.length <= 5
            ) {

                return line;

            }

        }

        return "";

    }


    // =====================================
    // 11. SPLIT SECTION CONTENT INTO BLOCKS
    // =====================================

    function splitIntoBlocks(lines) {

        const blocks = [];

        let current = [];

        lines.forEach(function (line) {

            if (!line.trim()) {

                if (current.length) {

                    blocks.push(current);

                    current = [];

                }

                return;

            }

            current.push(line);

        });

        if (current.length) {

            blocks.push(current);

        }

        return blocks;

    }


    // =====================================
    // 12. DATE EXTRACTION
    // =====================================

    function extractDateRange(text) {

        const match = text.match(

            /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*)?\d{4}\s*(?:-|–|—|to)\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*)?(?:\d{4}|present|current)/i

        );

        return match ? cleanText(match[0]) : "";

    }


    function removeDateRange(text) {

        return cleanText(

            text.replace(

                /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*)?\d{4}\s*(?:-|–|—|to)\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*)?(?:\d{4}|present|current)/ig,

                ""

            )

        );

    }


    function splitDateRange(date) {

        const parts = date

            ? date.split(/-|–|—|\bto\b/i)

            : [];

        return {

            start: cleanText(parts[0]),

            end: cleanText(
                parts.slice(1).join("-")
            )

        };

    }


    // =====================================
    // 13. PARSE EDUCATION
    // =====================================

    function parseEducation(lines) {

        const blocks = splitIntoBlocks(lines);

        const results = [];

        blocks.forEach(function (block) {

            if (!block.length) return;

            const first = block[0];

            const second = block[1] || "";

            const date = extractDateRange(
                block.join(" ")
            );

            const range = splitDateRange(date);

            results.push({

                degree: removeDateRange(first),

                school: removeDateRange(second),

                startYear: range.start,

                endYear: range.end,

                description: block.slice(2).join("\n")

            });

        });

        return results.filter(function (item) {

            return item.degree || item.school;

        });

    }


    // =====================================
    // 14. PARSE EXPERIENCE
    // =====================================

    function parseExperience(lines) {

        const blocks = splitIntoBlocks(lines);

        const results = [];

        blocks.forEach(function (block) {

            if (!block.length) return;

            const first = block[0];

            const second = block[1] || "";

            const date = extractDateRange(
                block.join(" ")
            );

            const range = splitDateRange(date);

            results.push({

                role: removeDateRange(first),

                company: removeDateRange(second),

                startDate: range.start,

                endDate: range.end,

                description: block.slice(2).join("\n")

            });

        });

        return results.filter(function (item) {

            return item.role ||

                item.company ||

                item.description;

        });

    }


    // =====================================
    // 15. PARSE PROJECTS
    // =====================================

    function parseProjects(lines) {

        const blocks = splitIntoBlocks(lines);

        const results = [];

        blocks.forEach(function (block) {

            if (!block.length) return;

            let technologies = "";

            let link = "";

            const description = [];

            block.slice(1).forEach(function (line) {

                const techMatch = line.match(

                    /^(technologies|tech\s*stack|tools\s*used)\s*:\s*(.+)$/i

                );

                const linkMatch = line.match(

                    /^(project\s+link|github|link|demo)\s*:\s*(.+)$/i

                );

                if (techMatch) {

                    technologies = techMatch[2];

                } else if (linkMatch) {

                    link = linkMatch[2];

                } else {

                    description.push(line);

                }

            });

            results.push({

                name: block[0],

                link: link,

                technologies: technologies,

                description: description.join("\n")

            });

        });

        return results.filter(function (item) {

            return item.name;

        });

    }


    // =====================================
    // 16. PARSE CERTIFICATIONS
    // =====================================

    function parseCertifications(lines) {

        return lines.filter(Boolean).map(function (line) {

            return {

                name: line,

                organization: "",

                date: "",

                link: ""

            };

        }).filter(function (item) {

            return item.name;

        });

    }


    // =====================================
    // 17. PARSE LANGUAGES
    // =====================================

    function parseLanguages(lines) {

        return lines.filter(Boolean).map(function (line) {

            const parts = line.split(/[-:|,]/);

            return {

                name: cleanText(parts[0]),

                level: cleanText(parts[1] || "")

            };

        }).filter(function (item) {

            return item.name;

        });

    }


    // =====================================
    // 18. GENERATE CUSTOM SECTION ID
    // =====================================

    function createCustomSectionId() {

        if (
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
        ) {

            return "custom-section-" +

                window.crypto.randomUUID();

        }

        return "custom-section-" +

            Date.now().toString(36) +

            "-" +

            Math.random().toString(36).slice(2);

    }


    // =====================================
    // 19. PARSE CUSTOM SECTIONS
    // =====================================

    function parseCustomSections(sections) {

        const results = [];

        sections.forEach(function (section) {

            const title = cleanText(section.title);

            const lines = section.lines.filter(Boolean);

            if (!title || !lines.length) {
                return;
            }

            let entries = [];


            // List-style custom sections.

            if (

                /^(Achievements|Awards|Hobbies|Declaration|Personal Details|Additional Information|Memberships|Extracurricular Activities)$/i

                    .test(title)

            ) {

                entries.push({

                    title: "",

                    subtitle: "",

                    date: "",

                    description: lines.join("\n")

                });

            }


            // Preserve reference information.

            else if (/^References$/i.test(title)) {

                entries = splitIntoBlocks(section.lines)

                    .map(function (block) {

                        return {

                            title: "",

                            subtitle: "",

                            date: "",

                            description: block.join("\n")

                        };

                    });

            }


            // Entry-based custom sections.

            else {

                const blocks = splitIntoBlocks(
                    section.lines
                );

                entries = blocks.map(function (block) {

                    const first = block[0] || "";

                    const date = extractDateRange(first);

                    return {

                        title: removeDateRange(first),

                        subtitle: "",

                        date: date,

                        description: block.slice(1).join("\n")

                    };

                });

            }

            entries = entries.filter(function (entry) {

                return entry.title ||

                    entry.subtitle ||

                    entry.date ||

                    entry.description;

            });

            if (entries.length > 0) {

                results.push({

                    id: createCustomSectionId(),

                    title: title,

                    entries: entries

                });

            }

        });

        return results;

    }


    // =====================================
    // 20. PARSE COMPLETE RESUME
    // =====================================

    function parseResumeText(text) {

        const extractedSections = extractSections(text);

        const sections = extractedSections.standard;

        const contactText = extractContactText(text);

        const email = extractEmail(contactText);

        const phone = extractPhone(contactText);

        const linkedin = extractLinkedIn(contactText);

        const portfolio = extractWebsite(contactText);

        const name = extractName(contactText);

        const summary = (sections.summary || [])

            .join("\n")

            .trim();


        // =====================================
        // UPDATED ENTER-BASED SKILLS EXTRACTION
        // =====================================
        // Each extracted line is one skill entry.
        // Commas are preserved within each entry.
        // Empty skill entries are ignored.
        // =====================================

        const skills = (sections.skills || [])

            .map(cleanText)

            .filter(Boolean);


        return {

            personalInfo: {

                fullName: name,

                jobTitle: "",

                email: email,

                phone: phone,

                location: "",

                linkedin: linkedin,

                portfolio: portfolio

            },

            summary: summary,

            education: parseEducation(
                sections.education || []
            ),

            experience: parseExperience(
                sections.experience || []
            ),

            skills: skills,

            projects: parseProjects(
                sections.projects || []
            ),

            certifications: parseCertifications(
                sections.certifications || []
            ),

            languages: parseLanguages(
                sections.languages || []
            ),

            customSections: parseCustomSections(
                extractedSections.custom
            )

        };

    }


    // =====================================
    // 21. SHOW EXTRACTED INFORMATION
    // =====================================

    function showExtractedPreview() {

        const preview = document.getElementById(
            "pdfExtractedPreview"
        );

        const summary = document.getElementById(
            "pdfExtractedSummary"
        );

        const textPreview = document.getElementById(
            "pdfExtractedText"
        );

        if (
            !preview ||
            !summary ||
            !textPreview ||
            !extractedResume
        ) {

            return;

        }

        const info = extractedResume.personalInfo;

        const counts = [

            [
                "Name",
                info.fullName || "Not detected"
            ],

            [
                "Email",
                info.email || "Not detected"
            ],

            [
                "Phone",
                info.phone || "Not detected"
            ],

            [
                "Education",
                extractedResume.education.length
            ],

            [
                "Experience",
                extractedResume.experience.length
            ],

            [
                "Projects",
                extractedResume.projects.length
            ],

            [
                "Skills",
                extractedResume.skills.length
            ],

            [
                "Certifications",
                extractedResume.certifications.length
            ],

            [
                "Languages",
                extractedResume.languages.length
            ],

            [
                "Custom Sections",
                extractedResume.customSections.length
            ]

        ];

        extractedResume.customSections.forEach(

            function (section) {

                counts.push([

                    section.title,

                    section.entries.length +

                    (section.entries.length === 1

                        ? " entry"

                        : " entries")

                ]);

            }

        );

        summary.innerHTML = "";

        counts.forEach(function (item) {

            const card = document.createElement("div");

            card.className = "pdf-summary-item";

            const label = document.createElement("strong");

            label.textContent = item[0];

            const value = document.createElement("span");

            value.textContent = item[1];

            card.appendChild(label);

            card.appendChild(value);

            summary.appendChild(card);

        });

        textPreview.textContent = extractedText;

        preview.style.display = "block";

    }


    // =====================================
    // 22. DISPATCH FORM EVENTS
    // =====================================

    function dispatchFieldEvents(element) {

        if (!element) {
            return;
        }

        element.dispatchEvent(

            new Event("input", {

                bubbles: true

            })

        );

        element.dispatchEvent(

            new Event("change", {

                bubbles: true

            })

        );

    }


    // =====================================
    // 23. SET FORM FIELD
    // =====================================

    function setFieldValue(id, value) {

        const field = document.getElementById(id);

        if (!field || !value) {
            return;
        }

        field.value = value;

        dispatchFieldEvents(field);

    }


    // =====================================
    // 24. IMPORT STANDARD DYNAMIC ROWS
    // =====================================

    function replaceDynamicRows(

        buttonId,

        listId,

        entries,

        fieldMappings

    ) {

        if (
            !Array.isArray(entries) ||
            entries.length === 0
        ) {

            return;

        }

        const addButton = document.getElementById(
            buttonId
        );

        const list = document.getElementById(
            listId
        );

        if (!addButton || !list) {

            console.warn(

                "ResumeX: Missing dynamic section:",

                buttonId,

                listId

            );

            return;

        }

        const oldRows = Array.from(

            list.querySelectorAll(".dynamic-item")

        );

        oldRows.forEach(function (row) {

            const removeButton = row.querySelector(
                ".remove-button"
            );

            if (removeButton) {

                removeButton.click();

            } else {

                row.remove();

            }

        });

        entries.forEach(function (entry) {

            addButton.click();

            const rows = list.querySelectorAll(
                ".dynamic-item"
            );

            const newRow = rows[rows.length - 1];

            if (!newRow) {
                return;
            }

            fieldMappings.forEach(function (mapping) {

                const field = newRow.querySelector(
                    mapping.selector
                );

                if (field) {

                    field.value = entry[mapping.property] || "";

                    dispatchFieldEvents(field);

                }

            });

        });

    }


    // =====================================
    // 25. IMPORT CUSTOM SECTIONS
    // =====================================

    function importCustomSections(importedSections) {

        if (
            !Array.isArray(importedSections) ||
            importedSections.length === 0
        ) {

            return;

        }

        if (

            typeof ResumeXCustomSections === "undefined" ||

            typeof ResumeXCustomSections.getData !== "function" ||

            typeof ResumeXCustomSections.load !== "function"

        ) {

            throw new Error(

                "The custom section module is not available."

            );

        }


        // Collect existing custom sections.

        const currentData = ResumeXCustomSections.getData();

        const existingSections = Array.isArray(currentData)

            ? currentData

            : [];

        const mergedSections = existingSections.slice();


        // Replace matching custom sections.
        // Preserve unrelated existing custom sections.

        importedSections.forEach(function (section) {

            const normalizedTitle = cleanText(

                section.title

            ).toLowerCase();

            const existingIndex = mergedSections.findIndex(

                function (item) {

                    return cleanText(item.title)

                        .toLowerCase() === normalizedTitle;

                }

            );

            const newSection = {

                id: existingIndex >= 0

                    ? mergedSections[existingIndex].id

                    : createCustomSectionId(),

                title: section.title,

                entries: section.entries.map(function (entry) {

                    return {

                        title: cleanText(entry.title),

                        subtitle: cleanText(entry.subtitle),

                        date: cleanText(entry.date),

                        description: String(

                            entry.description || ""

                        ).trim()

                    };

                })

            };

            if (existingIndex >= 0) {

                mergedSections[existingIndex] = newSection;

            } else {

                mergedSections.push(newSection);

            }

        });


        // Load merged sections into the builder.

        ResumeXCustomSections.load(mergedSections);


        // Refresh the custom section preview.

        if (

            typeof ResumeXCustomSections.renderPreview === "function"

        ) {

            ResumeXCustomSections.renderPreview();

        }


        // Trigger normal builder save and preview events.

        dispatchFieldEvents(

            document.getElementById("resumeForm")

        );

    }


    // =====================================
    // 26. APPLY IMPORTED RESUME
    // =====================================

    function applyImportedResume() {

        if (!extractedResume) {

            setImportStatus(

                "Please select and read a PDF first.",

                "error"

            );

            return;

        }


        // Check custom module before changing existing data.

        if (

            extractedResume.customSections.length > 0 &&

            (

                typeof ResumeXCustomSections === "undefined" ||

                typeof ResumeXCustomSections.getData !== "function" ||

                typeof ResumeXCustomSections.load !== "function"

            )

        ) {

            setImportStatus(

                "Custom section support is unavailable. Check custom-sections.js.",

                "error"

            );

            return;

        }

        const confirmed = window.confirm(

            "Import the extracted details into your current resume?\n\n" +

            "Existing details in detected sections will be replaced.\n\n" +

            "Detected additional sections will be imported as custom sections.\n\n" +

            "Existing sections not detected in the PDF will remain unchanged."

        );

        if (!confirmed) {
            return;
        }

        try {

            const info = extractedResume.personalInfo;


            // =====================================
            // PERSONAL INFORMATION
            // =====================================

            setFieldValue(
                "fullName",
                info.fullName
            );

            setFieldValue(
                "jobTitle",
                info.jobTitle
            );

            setFieldValue(
                "email",
                info.email
            );

            setFieldValue(
                "phone",
                info.phone
            );

            setFieldValue(
                "location",
                info.location
            );

            setFieldValue(
                "linkedin",
                info.linkedin
            );

            setFieldValue(
                "portfolio",
                info.portfolio
            );


            // =====================================
            // PROFESSIONAL SUMMARY
            // =====================================

            setFieldValue(

                "summary",

                extractedResume.summary

            );


            // =====================================
            // TECHNICAL SKILLS
            // ENTER-BASED SKILLS INSERTION
            // =====================================

            if (extractedResume.skills.length > 0) {

                setFieldValue(

                    "skills",

                    extractedResume.skills.join("\n")

                );

            }


            // =====================================
            // EDUCATION
            // =====================================

            replaceDynamicRows(

                "addEducation",

                "educationList",

                extractedResume.education,

                [

                    {
                        selector: ".edu-degree",
                        property: "degree"
                    },

                    {
                        selector: ".edu-school",
                        property: "school"
                    },

                    {
                        selector: ".edu-start",
                        property: "startYear"
                    },

                    {
                        selector: ".edu-end",
                        property: "endYear"
                    },

                    {
                        selector: ".edu-description",
                        property: "description"
                    }

                ]

            );


            // =====================================
            // EXPERIENCE
            // =====================================

            replaceDynamicRows(

                "addExperience",

                "experienceList",

                extractedResume.experience,

                [

                    {
                        selector: ".exp-role",
                        property: "role"
                    },

                    {
                        selector: ".exp-company",
                        property: "company"
                    },

                    {
                        selector: ".exp-start",
                        property: "startDate"
                    },

                    {
                        selector: ".exp-end",
                        property: "endDate"
                    },

                    {
                        selector: ".exp-description",
                        property: "description"
                    }

                ]

            );


            // =====================================
            // PROJECTS
            // =====================================

            replaceDynamicRows(

                "addProject",

                "projectList",

                extractedResume.projects,

                [

                    {
                        selector: ".project-name",
                        property: "name"
                    },

                    {
                        selector: ".project-link",
                        property: "link"
                    },

                    {
                        selector: ".project-tech",
                        property: "technologies"
                    },

                    {
                        selector: ".project-description",
                        property: "description"
                    }

                ]

            );


            // =====================================
            // CERTIFICATIONS
            // =====================================

            replaceDynamicRows(

                "addCertification",

                "certificationList",

                extractedResume.certifications,

                [

                    {
                        selector: ".cert-name",
                        property: "name"
                    },

                    {
                        selector: ".cert-organization",
                        property: "organization"
                    },

                    {
                        selector: ".cert-date",
                        property: "date"
                    },

                    {
                        selector: ".cert-link",
                        property: "link"
                    }

                ]

            );


            // =====================================
            // LANGUAGES
            // =====================================

            replaceDynamicRows(

                "addLanguage",

                "languageList",

                extractedResume.languages,

                [

                    {
                        selector: ".lang-name",
                        property: "name"
                    },

                    {
                        selector: ".lang-level",
                        property: "level"
                    }

                ]

            );


            // =====================================
            // CUSTOM SECTIONS
            // =====================================

            importCustomSections(

                extractedResume.customSections

            );


            // =====================================
            // SAVE AND REFRESH BUILDER
            // =====================================

            const form = document.getElementById(
                "resumeForm"
            );

            dispatchFieldEvents(form);

            const saveButton = document.getElementById(
                "saveButton"
            );

            if (saveButton) {

                saveButton.click();

            }


            // =====================================
            // IMPORT SUCCESS
            // =====================================

            const customCount =
                extractedResume.customSections.length;

            let message =

                "Resume details imported successfully.";

            if (customCount > 0) {

                message +=

                    " " +

                    customCount +

                    (customCount === 1

                        ? " custom section imported."

                        : " custom sections imported.");

            }

            message +=

                " Review the fields and correct any extraction errors.";

            setImportStatus(

                message,

                "success"

            );

            window.alert(

                message +

                "\n\nPlease review your resume before downloading."

            );

        } catch (error) {

            console.error(

                "ResumeX import application error:",

                error

            );

            setImportStatus(

                "Some details could not be imported. Check the browser console for details.",

                "error"

            );

        }

    }


    // =====================================
    // 27. CLEAR IMPORT
    // =====================================

    function clearImport() {

        importRequest++;

        extractedResume = null;

        extractedText = "";

        const fileInput = document.getElementById(
            "resumePdfFile"
        );

        const preview = document.getElementById(
            "pdfExtractedPreview"
        );

        const summary = document.getElementById(
            "pdfExtractedSummary"
        );

        const textPreview = document.getElementById(
            "pdfExtractedText"
        );

        if (fileInput) {

            fileInput.value = "";

        }

        if (preview) {

            preview.style.display = "none";

        }

        if (summary) {

            summary.innerHTML = "";

        }

        if (textPreview) {

            textPreview.textContent = "";

        }

        setImportStatus(

            "Choose a PDF file to begin."

        );

    }


    // =====================================
    // 28. INITIALIZE PDF IMPORTER
    // =====================================

    function initializePDFImporter() {

        createImportPanel();

    }


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializePDFImporter

        );

    } else {

        initializePDFImporter();

    }

})();