
/* =========================================
   RESUMEX - ADVANCED DASHBOARD ANALYTICS
   PHASE 11.1
========================================= */

(function () {

    "use strict";

    // =====================================
    // 1. GET CURRENT USER
    // =====================================

    function getDashboardUser() {

        try {

            const session =
                localStorage.getItem("resumex_session") ||
                sessionStorage.getItem("resumex_session");

            return session ? JSON.parse(session) : null;

        } catch (error) {

            console.error("Unable to read user session:", error);

            return null;

        }

    }


    // =====================================
    // 2. GET USER RESUMES
    // =====================================

    function getDashboardResumes(user) {

        try {

            const storageKey =
                "resumex_resumes_" + user.id;

            const savedResumes =
                localStorage.getItem(storageKey);

            const resumes = savedResumes
                ? JSON.parse(savedResumes)
                : [];

            return Array.isArray(resumes)
                ? resumes
                : [];

        } catch (error) {

            console.error("Unable to load resumes:", error);

            return [];

        }

    }


    // =====================================
    // 3. HELPER FUNCTIONS
    // =====================================

    function formatAnalyticsDate(dateValue) {

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Unknown date";
        }

        return date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    }


    function getDateValue(dateValue) {

        const date = new Date(dateValue);

        return Number.isNaN(date.getTime())
            ? 0
            : date.getTime();

    }


    function getElement(id) {

        return document.getElementById(id);

    }


    function setText(id, value) {

        const element = getElement(id);

        if (element) {
            element.textContent = value;
        }

    }


    // =====================================
    // 4. RESUME COMPLETENESS
    // =====================================

    function calculateResumeCompleteness(resume) {

        const personalInfo = resume.personalInfo || {};

        const sections = [

            Boolean(personalInfo.fullName),

            Boolean(personalInfo.email),

            Boolean(resume.summary),

            Array.isArray(resume.education) &&
                resume.education.length > 0,

            Array.isArray(resume.experience) &&
                resume.experience.length > 0,

            Array.isArray(resume.skills) &&
                resume.skills.length > 0,

            Array.isArray(resume.projects) &&
                resume.projects.length > 0,

            Array.isArray(resume.certifications) &&
                resume.certifications.length > 0

        ];

        const completedSections =
            sections.filter(Boolean).length;

        return Math.round(
            (completedSections / sections.length) * 100
        );

    }


    // =====================================
    // 5. GET TEMPLATE NAME
    // =====================================

    function getResumeTemplate(userId, resumeId) {

        const templateKey =
            "resumex_template_" + userId + "_" + resumeId;

        try {

            const savedTemplate =
                localStorage.getItem(templateKey);

            if (!savedTemplate) {
                return "Not selected";
            }

            let template = savedTemplate;

            try {

                template = JSON.parse(savedTemplate);

            } catch (error) {

                // The stored value may already be a plain string.

            }

            if (typeof template === "string") {
                return template.trim() || "Not selected";
            }

            if (template && typeof template === "object") {

                return (
                    template.template ||
                    template.name ||
                    template.id ||
                    template.templateName ||
                    "Not selected"
                );

            }

            return "Not selected";

        } catch (error) {

            console.warn(
                "Unable to read template for resume:",
                resumeId
            );

            return "Not selected";

        }

    }


    function formatTemplateName(templateName) {

        if (!templateName) {
            return "Not selected";
        }

        return String(templateName)
            .replace(/[-_]/g, " ")
            .replace(/\b\w/g, function (letter) {
                return letter.toUpperCase();
            });

    }


    // =====================================
    // 6. STORAGE USAGE
    // =====================================

    function calculateStorageUsage(userId) {

        const prefixes = [

            "resumex_resumes_" + userId,

            "resumex_template_" + userId + "_",

            "resumex_custom_" + userId + "_",

            "resumex_photo_" + userId + "_",

            "resumex_versions_" + userId + "_"

        ];

        let totalBytes = 0;
        let storageItems = 0;

        try {

            for (let i = 0; i < localStorage.length; i++) {

                const key = localStorage.key(i);

                if (!key) {
                    continue;
                }

                const belongsToUser = prefixes.some(
                    function (prefix) {
                        return key.startsWith(prefix);
                    }
                );

                if (!belongsToUser) {
                    continue;
                }

                const value = localStorage.getItem(key) || "";

                // Approximate UTF-16 storage size.
                totalBytes += (key.length + value.length) * 2;

                storageItems++;

            }

        } catch (error) {

            console.error("Unable to calculate storage:", error);

        }

        return {
            bytes: totalBytes,
            items: storageItems
        };

    }


    function formatStorageSize(bytes) {

        if (bytes < 1024) {
            return bytes + " Bytes";
        }

        if (bytes < 1024 * 1024) {
            return (bytes / 1024).toFixed(2) + " KB";
        }

        return (bytes / (1024 * 1024)).toFixed(2) + " MB";

    }


    // =====================================
    // 7. CREATE ANALYTICS PANEL
    // =====================================

    function createAnalyticsPanel() {

        const panel = document.createElement("section");

        panel.className = "analytics-section";

        panel.id = "dashboardAnalytics";

        panel.innerHTML = `

            <div class="analytics-heading">

                <div>
                    <span class="analytics-eyebrow">
                        PERFORMANCE OVERVIEW
                    </span>

                    <h2>Resume Analytics</h2>

                    <p>
                        Understand your resume progress and activity.
                    </p>
                </div>

                <button
                    type="button"
                    class="analytics-refresh"
                    id="refreshAnalytics">
                    ↻ Refresh
                </button>

            </div>


            <!-- Summary Cards -->

            <div class="analytics-grid">

                <article class="analytics-card">

                    <div class="analytics-card-top">
                        <span>Average Completion</span>
                        <span class="analytics-icon blue">%</span>
                    </div>

                    <h3 id="analyticsCompletionRate">0%</h3>

                    <div class="analytics-progress">
                        <div id="analyticsCompletionBar"></div>
                    </div>

                    <p>Average completeness of active resumes</p>

                </article>


                <article class="analytics-card">

                    <div class="analytics-card-top">
                        <span>Created This Month</span>
                        <span class="analytics-icon purple">＋</span>
                    </div>

                    <h3 id="analyticsMonthlyCount">0</h3>

                    <p>Resumes created during this month</p>

                </article>


                <article class="analytics-card">

                    <div class="analytics-card-top">
                        <span>Active Resumes</span>
                        <span class="analytics-icon green">▤</span>
                    </div>

                    <h3 id="analyticsActiveCount">0</h3>

                    <p>Resumes currently in your workspace</p>

                </article>


                <article class="analytics-card">

                    <div class="analytics-card-top">
                        <span>Archived Resumes</span>
                        <span class="analytics-icon orange">▣</span>
                    </div>

                    <h3 id="analyticsArchivedCount">0</h3>

                    <p>Resumes saved in your archive</p>

                </article>


                <article class="analytics-card">

                    <div class="analytics-card-top">
                        <span>Content Sections</span>
                        <span class="analytics-icon teal">▦</span>
                    </div>

                    <h3 id="analyticsSectionCount">0</h3>

                    <p>Sections across active resumes</p>

                </article>

            </div>


            <!-- Monthly Chart and Template Usage -->

            <div class="analytics-lower-grid">

                <article class="analytics-box">

                    <div class="analytics-box-heading">
                        <div>
                            <h3>Resume Creation Trend</h3>
                            <p>Your resume creation activity over six months</p>
                        </div>
                    </div>

                    <div
                        class="monthly-chart"
                        id="analyticsMonthlyChart">

                    </div>

                </article>


                <article class="analytics-box">

                    <div class="analytics-box-heading">
                        <div>
                            <h3>Most Used Templates</h3>
                            <p>Template usage across your active resumes</p>
                        </div>
                    </div>

                    <div
                        class="template-usage-list"
                        id="analyticsTemplateUsage">

                    </div>

                </article>

            </div>


            <!-- Status and Activity -->

            <div class="analytics-lower-grid">

                <article class="analytics-box">

                    <div class="analytics-box-heading">
                        <div>
                            <h3>Resume Status</h3>
                            <p>Active draft and completed resumes</p>
                        </div>
                    </div>

                    <div class="status-summary">

                        <div class="status-summary-row">
                            <span>
                                <i class="status-dot completed-dot"></i>
                                Completed
                            </span>

                            <strong id="analyticsCompletedCount">0</strong>
                        </div>

                        <div class="status-bar">
                            <div id="analyticsCompletedBar"></div>
                        </div>


                        <div class="status-summary-row">
                            <span>
                                <i class="status-dot draft-dot"></i>
                                Drafts
                            </span>

                            <strong id="analyticsDraftCount">0</strong>
                        </div>

                        <div class="status-bar">
                            <div id="analyticsDraftBar"></div>
                        </div>

                    </div>

                </article>


                <article class="analytics-box">

                    <div class="analytics-box-heading">
                        <div>
                            <h3>Recent Activity</h3>
                            <p>Your latest resume updates</p>
                        </div>
                    </div>

                    <div
                        class="analytics-activity-list"
                        id="analyticsActivityList">

                    </div>

                </article>

            </div>


            <!-- Storage Overview -->

            <article class="analytics-box analytics-storage-box">

                <div class="analytics-box-heading">
                    <div>
                        <h3>Storage Overview</h3>
                        <p>Estimated browser storage used by your ResumeX data</p>
                    </div>
                </div>

                <div class="storage-overview">

                    <div class="storage-icon">▤</div>

                    <div class="storage-details">
                        <strong id="analyticsStorageSize">0 Bytes</strong>
                        <span>Estimated data size</span>
                    </div>

                    <div class="storage-details">
                        <strong id="analyticsStorageItems">0</strong>
                        <span>Stored data items</span>
                    </div>

                </div>

                <p class="storage-note">
                    This is an estimate of your ResumeX data stored in this browser.
                    It is not a measurement of your browser's total storage quota.
                </p>

            </article>

        `;

        return panel;

    }


    // =====================================
    // 8. MONTHLY CREATION CHART
    // =====================================

    function displayMonthlyChart(resumes) {

        const chart = getElement("analyticsMonthlyChart");

        if (!chart) {
            return;
        }

        chart.replaceChildren();

        const now = new Date();

        const months = [];

        for (let i = 5; i >= 0; i--) {

            const date = new Date(
                now.getFullYear(),
                now.getMonth() - i,
                1
            );

            months.push({

                year: date.getFullYear(),

                month: date.getMonth(),

                label: date.toLocaleDateString("en-IN", {
                    month: "short"
                }),

                count: 0

            });

        }


        resumes.forEach(function (resume) {

            const createdDate = new Date(resume.createdAt);

            if (Number.isNaN(createdDate.getTime())) {
                return;
            }

            const matchingMonth = months.find(function (month) {

                return month.month === createdDate.getMonth() &&
                    month.year === createdDate.getFullYear();

            });

            if (matchingMonth) {
                matchingMonth.count++;
            }

        });


        const highestCount = Math.max(
            1,
            ...months.map(function (month) {
                return month.count;
            })
        );


        months.forEach(function (month) {

            const column = document.createElement("div");

            column.className = "chart-column";


            const count = document.createElement("span");

            count.className = "chart-count";

            count.textContent = month.count;


            const barArea = document.createElement("div");

            barArea.className = "chart-bar-area";


            const bar = document.createElement("div");

            bar.className = "chart-bar";

            const barHeight = month.count === 0
                ? 3
                : Math.max(8, (month.count / highestCount) * 100);

            bar.style.height = barHeight + "%";

            bar.setAttribute(
                "aria-label",
                month.count + " resumes created"
            );


            const label = document.createElement("span");

            label.className = "chart-month";

            label.textContent = month.label;


            barArea.appendChild(bar);

            column.append(count, barArea, label);

            chart.appendChild(column);

        });

    }


    // =====================================
    // 9. TEMPLATE USAGE
    // =====================================

    function displayTemplateUsage(resumes, userId) {

        const container = getElement("analyticsTemplateUsage");

        if (!container) {
            return;
        }

        container.replaceChildren();

        const templateCounts = {};

        resumes.forEach(function (resume) {

            const template = getResumeTemplate(
                userId,
                resume.id
            );

            templateCounts[template] =
                (templateCounts[template] || 0) + 1;

        });


        const templateEntries = Object.entries(templateCounts)
            .sort(function (a, b) {
                return b[1] - a[1];
            })
            .slice(0, 5);


        if (templateEntries.length === 0) {

            const empty = document.createElement("p");

            empty.className = "analytics-empty";

            empty.textContent =
                "Create a resume to see template statistics.";

            container.appendChild(empty);

            return;

        }


        const highestCount = templateEntries[0][1];


        templateEntries.forEach(function (entry) {

            const templateName = entry[0];

            const count = entry[1];

            const row = document.createElement("div");

            row.className = "template-usage-row";


            const details = document.createElement("div");

            details.className = "template-usage-details";


            const name = document.createElement("strong");

            name.textContent = formatTemplateName(templateName);


            const number = document.createElement("span");

            number.textContent = count + (
                count === 1 ? " resume" : " resumes"
            );


            details.append(name, number);


            const track = document.createElement("div");

            track.className = "template-usage-track";


            const fill = document.createElement("div");

            fill.className = "template-usage-fill";

            fill.style.width =
                (count / highestCount) * 100 + "%";


            track.appendChild(fill);

            row.append(details, track);

            container.appendChild(row);

        });

    }


    // =====================================
    // 10. RECENT ACTIVITY
    // =====================================

    function displayRecentActivity(resumes) {

        const activityList =
            getElement("analyticsActivityList");

        if (!activityList) {
            return;
        }

        activityList.replaceChildren();


        const recentResumes = resumes
            .slice()
            .sort(function (a, b) {

                return getDateValue(b.updatedAt) -
                    getDateValue(a.updatedAt);

            })
            .slice(0, 5);


        if (recentResumes.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.className = "analytics-empty";

            emptyMessage.textContent =
                "Create your first resume to see activity here.";

            activityList.appendChild(emptyMessage);

            return;

        }


        recentResumes.forEach(function (resume) {

            const item = document.createElement("div");

            item.className = "analytics-activity-item";


            const icon = document.createElement("div");

            icon.className = "activity-item-icon";

            icon.textContent = "📄";


            const details = document.createElement("div");

            details.className = "activity-item-details";


            const title = document.createElement("strong");

            title.textContent =
                resume.title || "Untitled Resume";


            const description = document.createElement("span");

            const wasCreated =
                resume.createdAt === resume.updatedAt;

            description.textContent = wasCreated
                ? "Resume created " + formatAnalyticsDate(resume.createdAt)
                : "Updated " + formatAnalyticsDate(resume.updatedAt);


            details.append(title, description);


            const status = document.createElement("span");

            status.className =
                "activity-status " +
                (resume.status === "completed"
                    ? "activity-completed"
                    : "activity-draft");

            status.textContent =
                resume.status === "completed"
                    ? "Completed"
                    : "Draft";


            item.append(icon, details, status);

            activityList.appendChild(item);

        });

    }


    // =====================================
    // 11. UPDATE ALL ANALYTICS
    // =====================================

    function updateAnalytics() {

        const user = getDashboardUser();

        if (!user || !user.id) {
            return;
        }


        const allResumes = getDashboardResumes(user);


        // Separate active and archived resumes.

        const activeResumes = allResumes.filter(
            function (resume) {
                return resume.archived !== true;
            }
        );

        const archivedResumes = allResumes.filter(
            function (resume) {
                return resume.archived === true;
            }
        );


        const totalActive = activeResumes.length;

        const totalArchived = archivedResumes.length;


        // Monthly creation count.

        const now = new Date();

        const monthlyResumes = activeResumes.filter(
            function (resume) {

                const createdDate = new Date(resume.createdAt);

                return !Number.isNaN(createdDate.getTime()) &&
                    createdDate.getMonth() === now.getMonth() &&
                    createdDate.getFullYear() === now.getFullYear();

            }
        ).length;


        // Average completion.

        let totalCompleteness = 0;

        activeResumes.forEach(function (resume) {

            totalCompleteness +=
                calculateResumeCompleteness(resume);

        });


        const averageCompleteness = totalActive > 0
            ? Math.round(totalCompleteness / totalActive)
            : 0;


        // Count content sections.

        let totalSections = 0;

        activeResumes.forEach(function (resume) {

            const sectionNames = [

                "education",
                "experience",
                "skills",
                "projects",
                "certifications",
                "languages",
                "achievements",
                "hobbies",
                "references"

            ];


            sectionNames.forEach(function (section) {

                if (Array.isArray(resume[section])) {

                    totalSections += resume[section].length;

                } else if (resume[section]) {

                    totalSections++;

                }

            });


            if (resume.summary) {
                totalSections++;
            }

        });


        // Draft and completed counts.

        const completedCount = activeResumes.filter(
            function (resume) {
                return resume.status === "completed";
            }
        ).length;


        const draftCount = activeResumes.filter(
            function (resume) {
                return resume.status === "draft";
            }
        ).length;


        // Update summary cards.

        setText("analyticsCompletionRate", averageCompleteness + "%");

        setText("analyticsMonthlyCount", monthlyResumes);

        setText("analyticsActiveCount", totalActive);

        setText("analyticsArchivedCount", totalArchived);

        setText("analyticsSectionCount", totalSections);


        const completionBar = getElement("analyticsCompletionBar");

        if (completionBar) {
            completionBar.style.width = averageCompleteness + "%";
        }


        // Update status summary.

        setText("analyticsCompletedCount", completedCount);

        setText("analyticsDraftCount", draftCount);


        const completedPercentage = totalActive > 0
            ? (completedCount / totalActive) * 100
            : 0;

        const draftPercentage = totalActive > 0
            ? (draftCount / totalActive) * 100
            : 0;


        const completedBar = getElement("analyticsCompletedBar");

        const draftBar = getElement("analyticsDraftBar");


        if (completedBar) {
            completedBar.style.width = completedPercentage + "%";
        }

        if (draftBar) {
            draftBar.style.width = draftPercentage + "%";
        }


        // Update chart, templates and activity.

        displayMonthlyChart(activeResumes);

        displayTemplateUsage(activeResumes, user.id);

        displayRecentActivity(activeResumes);


        // Update storage information.

        const storage = calculateStorageUsage(user.id);

        setText(
            "analyticsStorageSize",
            formatStorageSize(storage.bytes)
        );

        setText(
            "analyticsStorageItems",
            storage.items
        );

    }


    // =====================================
    // 12. INITIALIZE ANALYTICS
    // =====================================

    function initializeAnalytics() {

        const statsGrid = document.querySelector(".stats-grid");

        if (!statsGrid) {
            return;
        }


        // Prevent duplicate analytics panels.

        if (!getElement("dashboardAnalytics")) {

            const analyticsPanel = createAnalyticsPanel();

            statsGrid.insertAdjacentElement(
                "afterend",
                analyticsPanel
            );

        }


        updateAnalytics();


        // Manual refresh button.

        const refreshButton = getElement("refreshAnalytics");

        if (refreshButton) {

            refreshButton.addEventListener(
                "click",
                updateAnalytics
            );

        }

    }


    // =====================================
    // 13. REFRESH WHEN DASHBOARD IS ACTIVE
    // =====================================

    function refreshWhenDashboardOpens() {

        const dashboardPage = getElement("dashboardPage");

        if (!dashboardPage) {
            return;
        }

        if (!dashboardPage.hidden) {
            updateAnalytics();
        }

    }


    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeAnalytics
        );

    } else {

        initializeAnalytics();

    }


    window.addEventListener("pageshow", updateAnalytics);

    window.addEventListener("focus", refreshWhenDashboardOpens);

    window.addEventListener("storage", updateAnalytics);

    document.addEventListener(
        "visibilitychange",
        refreshWhenDashboardOpens
    );


    // Refresh after dashboard navigation.

    document.addEventListener("click", function (event) {

        const navItem = event.target.closest(".nav-item");

        if (!navItem) {
            return;
        }

        if (navItem.dataset.page === "dashboard" ||
            navItem.dataset.page === "resumes") {

            setTimeout(updateAnalytics, 150);

        }

    });


    // Allow other scripts to refresh analytics after data changes.

    window.refreshResumeAnalytics = updateAnalytics;


    console.log("ResumeX Advanced Dashboard Analytics initialized.");

})();
