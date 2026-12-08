/* =========================================
   RESUMEX - PDF RESUME IMPORTER
   Version: 2.0
   Works with the existing builder.js
========================================= */

(function () {
    "use strict";

    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    const PDF_JS_URL =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";

    let extractedResume = null;
    let extractedText = "";

    // =========================================
    // 1. LOAD PDF.JS
    // =========================================

    function loadPDFLibrary() {
        return new Promise(function (resolve, reject) {
            if (window.pdfjsLib) {
                resolve();
                return;
            }

            const existingScript = document.querySelector(
                'script[data-resumex-pdfjs="true"]'
            );

            if (existingScript) {
                existingScript.addEventListener("load", function () {
                    window.pdfjsLib
                        ? resolve()
                        : reject(new Error("PDF library could not load."));
                }, { once: true });

                existingScript.addEventListener("error", function () {
                    reject(new Error("Unable to load PDF.js."));
                }, { once: true });

                return;
            }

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
                reject(new Error(
                    "Unable to load PDF.js. Check your internet connection."
                ));
            };

            document.head.appendChild(script);
        });
    }


    // =========================================
    // 2. CREATE IMPORT PANEL
    // =========================================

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
                    <summary>View extracted PDF text</summary>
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

        // Place the import panel before the existing resume form fields.
        resumeForm.insertBefore(panel, resumeForm.firstChild);

        document.getElementById("resumePdfFile").addEventListener(
            "change",
            handlePDFSelection
        );

        document.getElementById("applyPdfImport").addEventListener(
            "click",
            applyImportedResume
        );

        document.getElementById("clearPdfImport").addEventListener(
            "click",
            clearImport
        );
    }


    // =========================================
    // 3. STATUS MESSAGE
    // =========================================

    function setImportStatus(message, type) {
        const status = document.getElementById("pdfImportStatus");

        if (!status) return;

        status.textContent = message;
        status.className = "pdf-import-status";

        if (type) {
            status.classList.add(type);
        }
    }


    // =========================================
    // 4. READ PDF FILE
    // =========================================

    async function handlePDFSelection(event) {
        const file = event.target.files[0];

        extractedResume = null;
        extractedText = "";

        document.getElementById(
            "pdfExtractedPreview"
        ).style.display = "none";

        if (!file) {
            setImportStatus("Choose a PDF file to begin.");
            return;
        }

        const isPDF =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPDF) {
            setImportStatus("Please select a valid PDF file.", "error");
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
            setImportStatus("The selected PDF file is empty.", "error");
            event.target.value = "";
            return;
        }

        try {
            setImportStatus("Loading PDF reader...");

            await loadPDFLibrary();

            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
                "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

            setImportStatus("Reading your PDF...");

            const buffer = await file.arrayBuffer();

            const pdf = await window.pdfjsLib.getDocument({
                data: buffer
            }).promise;

            let pagesText = [];

            for (let pageNumber = 1;
                pageNumber <= pdf.numPages;
                pageNumber++
            ) {
                const page = await pdf.getPage(pageNumber);

                const content = await page.getTextContent();

                const lines = groupTextIntoLines(content.items);

                pagesText.push(lines.join("\n"));
            }

            extractedText = pagesText.join("\n\n");

            if (!extractedText.trim()) {
                throw new Error(
                    "No readable text was found. This may be a scanned PDF."
                );
            }

            extractedResume = parseResumeText(extractedText);

            showExtractedPreview();

            setImportStatus(
                "PDF read successfully. Review the extracted details before importing.",
                "success"
            );

        } catch (error) {
            console.error("ResumeX PDF import error:", error);

            setImportStatus(
                error.message || "Unable to read this PDF file.",
                "error"
            );
        }
    }


    // =========================================
    // 5. GROUP PDF TEXT INTO LINES
    // =========================================

    function groupTextIntoLines(items) {
        const lines = [];

        items.forEach(function (item) {
            if (!item.str || !item.str.trim()) return;

            const y = Math.round(item.transform[5]);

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


    // =========================================
    // 6. CLEAN TEXT
    // =========================================

    function cleanText(value) {
        return String(value || "")
            .replace(/\u00a0/g, " ")
            .replace(/[ \t]+/g, " ")
            .replace(/\s+([,.;:])/g, "$1")
            .trim();
    }


    function cleanLines(text) {
        return text
            .split(/\r?\n/)
            .map(function (line) {
                return cleanText(
                    line.replace(/^[\s•●▪◦\-–—]+/, "")
                );
            })
            .filter(Boolean);
    }


    // =========================================
    // 7. SECTION HEADING DETECTION
    // =========================================

    const SECTION_PATTERNS = {
        summary: /^(professional\s+)?(summary|profile|career\s+objective|objective|about\s+me)$/i,

        education: /^(education|academic\s+background|educational\s+qualification|qualifications)$/i,

        experience: /^(work\s+experience|professional\s+experience|employment\s+history|experience|internship|internships)$/i,

        skills: /^(technical\s+skills|core\s+skills|key\s+skills|skills|technical\s+expertise)$/i,

        projects: /^(personal\s+projects|academic\s+projects|key\s+projects|projects|project\s+experience)$/i,

        certifications: /^(certifications|certificates|licenses|courses|training)$/i,

        achievements: /^(achievements|awards|accomplishments|honors)$/i,

        languages: /^(languages|language\s+proficiency)$/i,

        hobbies: /^(hobbies|interests|personal\s+interests)$/i
    };


    function normalizeHeading(line) {
        return cleanText(line)
            .replace(/[:：]+$/, "")
            .replace(/^\d+[\s.)-]+/, "")
            .trim();
    }


    function detectSection(line) {
        const heading = normalizeHeading(line);

        for (const sectionName in SECTION_PATTERNS) {
            if (SECTION_PATTERNS[sectionName].test(heading)) {
                return sectionName;
            }
        }

        return null;
    }


    function extractSections(text) {
        const sections = {};
        let currentSection = null;

        cleanLines(text).forEach(function (line) {
            const detected = detectSection(line);

            if (detected) {
                currentSection = detected;

                if (!sections[currentSection]) {
                    sections[currentSection] = [];
                }

                return;
            }

            if (currentSection) {
                sections[currentSection].push(line);
            }
        });

        return sections;
    }


    // =========================================
    // 8. CONTACT INFORMATION
    // =========================================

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

        if (!matches) return "";

        for (const value of matches) {
            const digits = value.replace(/\D/g, "");

            if (digits.length >= 10 && digits.length <= 15) {
                return cleanText(value);
            }
        }

        return "";
    }


    function extractLinkedIn(text) {
        const match = text.match(
            /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/[^\s,|]+/i
        );

        if (!match) return "";

        return match[0].replace(/[),.;]+$/, "");
    }


    function extractWebsite(text) {
        const urls = text.match(
            /(?:https?:\/\/|www\.)[^\s,|]+/gi
        );

        if (!urls) return "";

        const website = urls.find(function (url) {
            return !/linkedin\.com/i.test(url);
        });

        return website
            ? website.replace(/[),.;]+$/, "")
            : "";
    }


    function extractName(text, email, phone) {
        const lines = cleanLines(text);

        const excluded = /resume|curriculum vitae|cv|profile|email|phone|mobile|linkedin|github|portfolio|address/i;

        for (const line of lines.slice(0, 12)) {
            if (excluded.test(line)) continue;
            if (line.includes("@")) continue;
            if (/\d{5,}/.test(line)) continue;
            if (/https?:\/\//i.test(line)) continue;
            if (line.length < 3 || line.length > 55) continue;

            const words = line.split(/\s+/);

            if (words.length >= 2 && words.length <= 5) {
                return line;
            }
        }

        return "";
    }


    // =========================================
    // 9. PARSE SECTION ENTRIES
    // =========================================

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

        // If the PDF has no blank lines, keep the lines together.
        if (blocks.length === 0 && lines.length) {
            blocks.push(lines);
        }

        return blocks;
    }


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


    function parseEducation(lines) {
        const blocks = splitIntoBlocks(lines);
        const results = [];

        blocks.forEach(function (block) {
            if (!block.length) return;

            const first = block[0];
            const second = block[1] || "";

            const date = extractDateRange(block.join(" "));

            results.push({
                degree: removeDateRange(first),
                school: second,
                startYear: date ? date.split(/-|–|—|to/i)[0].trim() : "",
                endYear: date ? date.split(/-|–|—|to/i).slice(1).join("-").trim() : "",
                description: block.slice(2).join("\n")
            });
        });

        return results.filter(function (item) {
            return item.degree || item.school;
        });
    }


    function parseExperience(lines) {
        const blocks = splitIntoBlocks(lines);
        const results = [];

        blocks.forEach(function (block) {
            if (!block.length) return;

            const first = block[0];
            const second = block[1] || "";
            const date = extractDateRange(block.join(" "));

            results.push({
                role: removeDateRange(first),
                company: removeDateRange(second),
                startDate: date ? date.split(/-|–|—|to/i)[0].trim() : "",
                endDate: date ? date.split(/-|–|—|to/i).slice(1).join("-").trim() : "",
                description: block.slice(2).join("\n")
            });
        });

        return results.filter(function (item) {
            return item.role || item.company || item.description;
        });
    }


    function parseProjects(lines) {
        const blocks = splitIntoBlocks(lines);
        const results = [];

        blocks.forEach(function (block) {
            if (!block.length) return;

            let technologies = "";
            let description = [];

            block.slice(1).forEach(function (line) {
                const techMatch = line.match(
                    /^(technologies|tech\s*stack|tools\s*used)\s*:\s*(.+)$/i
                );

                if (techMatch) {
                    technologies = techMatch[2];
                } else {
                    description.push(line);
                }
            });

            results.push({
                name: block[0],
                link: "",
                technologies: technologies,
                description: description.join("\n")
            });
        });

        return results.filter(function (item) {
            return item.name;
        });
    }


    function parseCertifications(lines) {
        return lines.map(function (line) {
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


    function parseLanguages(lines) {
        return lines.map(function (line) {
            const parts = line.split(/[-:|,]/);

            return {
                name: cleanText(parts[0]),
                level: cleanText(parts[1] || "")
            };
        }).filter(function (item) {
            return item.name;
        });
    }


    // =========================================
    // 10. PARSE COMPLETE RESUME
    // =========================================

    function parseResumeText(text) {
        const sections = extractSections(text);

        const email = extractEmail(text);
        const phone = extractPhone(text);
        const linkedin = extractLinkedIn(text);
        const portfolio = extractWebsite(text);

        const allLines = cleanLines(text);

        const name = extractName(text, email, phone);

        const summary = (sections.summary || []).join("\n");

        const skills = (sections.skills || [])
            .join(", ")
            .split(/[,;|•]/)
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

            education: parseEducation(sections.education || []),

            experience: parseExperience(sections.experience || []),

            skills: skills,

            projects: parseProjects(sections.projects || []),

            certifications: parseCertifications(
                sections.certifications || []
            ),

            languages: parseLanguages(sections.languages || []),

            achievements: sections.achievements || [],

            hobbies: sections.hobbies || []
        };
    }


    // =========================================
    // 11. SHOW EXTRACTED INFORMATION
    // =========================================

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

        if (!preview || !summary || !textPreview) return;

        const info = extractedResume.personalInfo;

        const counts = [
            ["Name", info.fullName || "Not detected"],
            ["Email", info.email || "Not detected"],
            ["Phone", info.phone || "Not detected"],
            ["Education", extractedResume.education.length],
            ["Experience", extractedResume.experience.length],
            ["Projects", extractedResume.projects.length],
            ["Skills", extractedResume.skills.length],
            ["Certifications", extractedResume.certifications.length]
        ];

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


    // =========================================
    // 12. SET FORM FIELD
    // =========================================

    function setFieldValue(id, value) {
        const field = document.getElementById(id);

        if (!field || !value) return;

        field.value = value;

        field.dispatchEvent(new Event("input", {
            bubbles: true
        }));

        field.dispatchEvent(new Event("change", {
            bubbles: true
        }));
    }


    // =========================================
    // 13. IMPORT DYNAMIC ROWS
    // =========================================

    function replaceDynamicRows(
        buttonId,
        listId,
        entries,
        fieldMappings
    ) {
        // Never clear a section when the PDF parser found no entries.
        if (!Array.isArray(entries) || entries.length === 0) {
            return;
        }

        const addButton = document.getElementById(buttonId);
        const list = document.getElementById(listId);

        if (!addButton || !list) {
            console.warn(
                "ResumeX: Missing dynamic section:",
                buttonId,
                listId
            );

            return;
        }

        // Remove old rows only when there is actual imported data.
        const oldRows = Array.from(
            list.querySelectorAll(".dynamic-item")
        );

        oldRows.forEach(function (row) {
            const removeButton = row.querySelector(".remove-button");

            if (removeButton) {
                removeButton.click();
            } else {
                row.remove();
            }
        });

        entries.forEach(function (entry) {
            // Use the existing builder.js add-button functionality.
            addButton.click();

            const rows = list.querySelectorAll(".dynamic-item");
            const newRow = rows[rows.length - 1];

            if (!newRow) return;

            fieldMappings.forEach(function (mapping) {
                const field = newRow.querySelector(mapping.selector);

                if (field) {
                    field.value = entry[mapping.property] || "";

                    field.dispatchEvent(new Event("input", {
                        bubbles: true
                    }));

                    field.dispatchEvent(new Event("change", {
                        bubbles: true
                    }));
                }
            });
        });
    }


    // =========================================
    // 14. APPLY IMPORTED RESUME
    // =========================================

    function applyImportedResume() {
        if (!extractedResume) {
            setImportStatus(
                "Please select and read a PDF first.",
                "error"
            );

            return;
        }

        const confirmed = window.confirm(
            "Import the extracted details into your current resume?\n\n" +
            "Existing details in sections with detected PDF content " +
            "will be replaced. Sections not detected in the PDF will " +
            "be left unchanged."
        );

        if (!confirmed) return;

        try {
            const info = extractedResume.personalInfo;

            setFieldValue("fullName", info.fullName);
            setFieldValue("jobTitle", info.jobTitle);
            setFieldValue("email", info.email);
            setFieldValue("phone", info.phone);
            setFieldValue("location", info.location);
            setFieldValue("linkedin", info.linkedin);
            setFieldValue("portfolio", info.portfolio);

            setFieldValue("summary", extractedResume.summary);

            if (extractedResume.skills.length > 0) {
                setFieldValue(
                    "skills",
                    extractedResume.skills.join(", ")
                );
            }

            if (extractedResume.achievements.length > 0) {
                setFieldValue(
                    "achievements",
                    extractedResume.achievements.join("\n")
                );
            }

            if (extractedResume.hobbies.length > 0) {
                setFieldValue(
                    "hobbies",
                    extractedResume.hobbies.join(", ")
                );
            }

            replaceDynamicRows(
                "addEducation",
                "educationList",
                extractedResume.education,
                [
                    { selector: ".edu-degree", property: "degree" },
                    { selector: ".edu-school", property: "school" },
                    { selector: ".edu-start", property: "startYear" },
                    { selector: ".edu-end", property: "endYear" },
                    { selector: ".edu-description", property: "description" }
                ]
            );

            replaceDynamicRows(
                "addExperience",
                "experienceList",
                extractedResume.experience,
                [
                    { selector: ".exp-role", property: "role" },
                    { selector: ".exp-company", property: "company" },
                    { selector: ".exp-start", property: "startDate" },
                    { selector: ".exp-end", property: "endDate" },
                    { selector: ".exp-description", property: "description" }
                ]
            );

            replaceDynamicRows(
                "addProject",
                "projectList",
                extractedResume.projects,
                [
                    { selector: ".project-name", property: "name" },
                    { selector: ".project-link", property: "link" },
                    { selector: ".project-tech", property: "technologies" },
                    { selector: ".project-description", property: "description" }
                ]
            );

            replaceDynamicRows(
                "addCertification",
                "certificationList",
                extractedResume.certifications,
                [
                    { selector: ".cert-name", property: "name" },
                    { selector: ".cert-organization", property: "organization" },
                    { selector: ".cert-date", property: "date" },
                    { selector: ".cert-link", property: "link" }
                ]
            );

            replaceDynamicRows(
                "addLanguage",
                "languageList",
                extractedResume.languages,
                [
                    { selector: ".lang-name", property: "name" },
                    { selector: ".lang-level", property: "level" }
                ]
            );

            // Trigger the existing builder's normal save and preview events.
            const form = document.getElementById("resumeForm");

            if (form) {
                form.dispatchEvent(new Event("input", {
                    bubbles: true
                }));

                form.dispatchEvent(new Event("change", {
                    bubbles: true
                }));
            }

            const saveButton = document.getElementById("saveButton");

            if (saveButton) {
                saveButton.click();
            }

            setImportStatus(
                "Resume details imported. Review the fields and correct anything that was extracted incorrectly.",
                "success"
            );

            window.alert(
                "PDF details imported successfully!\n\n" +
                "Please review the imported information before downloading your resume."
            );

        } catch (error) {
            console.error("ResumeX import application error:", error);

            setImportStatus(
                "Some details could not be imported. Check the browser console for details.",
                "error"
            );
        }
    }


    // =========================================
    // 15. CLEAR IMPORT
    // =========================================

    function clearImport() {
        extractedResume = null;
        extractedText = "";

        const fileInput = document.getElementById("resumePdfFile");

        const preview = document.getElementById(
            "pdfExtractedPreview"
        );

        if (fileInput) {
            fileInput.value = "";
        }

        if (preview) {
            preview.style.display = "none";
        }

        setImportStatus("Choose a PDF file to begin.");
    }


    // =========================================
    // 16. INITIALIZE
    // =========================================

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