
/* =========================================================
   RESUMEX - STABLE A4 PAGINATION
   PHASE 14.12.2
========================================================= */

(function () {

    "use strict";

    const paper = document.getElementById("resumePreview");

    if (!paper) return;

    const A4_RATIO = 297 / 210;
    const SHIFT_ATTRIBUTE = "data-pg-shift";
    const TOLERANCE = 1;

    const originalMargins = new Map();

    let observer = null;
    let scheduled = false;
    let frameId = null;
    let paginating = false;
    let printing = false;

    let lastWidth = 0;
    let pageCount = 1;
    let pageHeight = 0;


    // =====================================
    // 1. PAGE PADDING
    // =====================================

    function getPagePadding() {

        const value = parseFloat(
            getComputedStyle(paper)
                .getPropertyValue("--page-margin")
        );

        return Number.isFinite(value)
            ? Math.max(0, Math.min(value, 60))
            : 32;

    }


    // =====================================
    // 2. ELEMENT VISIBILITY
    // =====================================

    function isVisible(element) {

        if (!element) return false;

        if (
            element.hidden ||
            element.closest("[hidden]")
        ) return false;

        const style = getComputedStyle(element);

        if (
            style.display === "none" ||
            style.visibility === "hidden"
        ) return false;

        return element.getClientRects().length > 0;

    }


    // =====================================
    // 3. BLOCK ELEMENT DETECTION
    // =====================================

    function isBlockLike(display) {

        return [
            "block",
            "list-item",
            "flex",
            "grid",
            "table",
            "flow-root"
        ].includes(display);

    }


    // =====================================
    // 4. COLLECT PAGINATION ELEMENTS
    // =====================================

    function collectAtoms(column) {

        const atoms = [];

        function visit(element) {

            if (!isVisible(element)) return;

            const style = getComputedStyle(element);

            if (
                style.position === "absolute" ||
                style.position === "fixed"
            ) return;

            const rect =
                element.getBoundingClientRect();

            if (rect.height < TOLERANCE) return;

            const tag = element.tagName;

            const isContentBlock = [
                "H1",
                "H2",
                "H3",
                "H4",
                "H5",
                "H6",
                "P",
                "LI",
                "IMG",
                "TABLE"
            ].includes(tag);

            const isSkillRow =
                element.classList.contains(
                    "preview-skills"
                );

            if (isContentBlock || isSkillRow) {

                atoms.push(element);

                return;

            }

            const children = Array.from(
                element.children
            ).filter(isVisible);

            const blockChildren = children.filter(
                child => {

                    const display =
                        getComputedStyle(child).display;

                    return (
                        isBlockLike(display) ||
                        display === "contents" ||
                        child.tagName === "IMG"
                    );

                }
            );

            if (
                isBlockLike(style.display) &&
                !blockChildren.length
            ) {

                atoms.push(element);

                return;

            }

            children.forEach(visit);

        }

        Array.from(column.children).forEach(visit);

        return atoms;

    }


    // =====================================
    // 5. RESTORE ORIGINAL MARGINS
    // =====================================

    function clearShifts() {

        originalMargins.forEach(
            (original, element) => {

                if (original.value) {

                    element.style.setProperty(
                        "margin-top",
                        original.value,
                        original.priority
                    );

                } else {

                    element.style.removeProperty(
                        "margin-top"
                    );

                }

                element.removeAttribute(
                    SHIFT_ATTRIBUTE
                );

            }
        );

        originalMargins.clear();

        paper.querySelectorAll(
            "[" + SHIFT_ATTRIBUTE + "]"
        ).forEach(element => {

            element.style.removeProperty(
                "margin-top"
            );

            element.removeAttribute(
                SHIFT_ATTRIBUTE
            );

        });

        paper.style.removeProperty("height");

        paper.style.removeProperty("min-height");

        paper.style.removeProperty("aspect-ratio");

        paper.style.removeProperty("--page-h");

    }


    // =====================================
    // 6. RELATIVE ELEMENT POSITION
    // =====================================

    function getPosition(element) {

        const paperRect =
            paper.getBoundingClientRect();

        const rect =
            element.getBoundingClientRect();

        return {

            top: rect.top - paperRect.top,

            bottom: rect.bottom - paperRect.top,

            height: rect.height

        };

    }


    // =====================================
    // 7. PRESERVE ORIGINAL MARGIN
    // =====================================

    function rememberMargin(element) {

        if (originalMargins.has(element)) return;

        originalMargins.set(element, {

            value: element.style.getPropertyValue(
                "margin-top"
            ),

            priority: element.style.getPropertyPriority(
                "margin-top"
            )

        });

    }


    // =====================================
    // 8. RESTORE INDIVIDUAL ELEMENT
    // =====================================

    function restoreMargin(element) {

        const original =
            originalMargins.get(element);

        if (!original) return;

        if (original.value) {

            element.style.setProperty(
                "margin-top",
                original.value,
                original.priority
            );

        } else {

            element.style.removeProperty(
                "margin-top"
            );

        }

        element.removeAttribute(SHIFT_ATTRIBUTE);

        originalMargins.delete(element);

    }


    // =====================================
    // 9. MOVE ELEMENT SAFELY
    // =====================================

    function pushToNextPage(element, targetTop) {

        const originalPosition =
            getPosition(element);

        const requiredShift =
            targetTop - originalPosition.top;

        if (requiredShift <= TOLERANCE) {

            return true;

        }

        if (requiredShift > pageHeight) {

            return false;

        }

        rememberMargin(element);

        const computedMargin = parseFloat(
            getComputedStyle(element).marginTop
        ) || 0;

        let newMargin =
            computedMargin + requiredShift;

        // Use bounded corrections.
        // Never keep adding margins without checking
        // whether the element actually moved.

        for (let attempt = 0; attempt < 3; attempt++) {

            element.style.setProperty(
                "margin-top",
                newMargin + "px",
                "important"
            );

            const position = getPosition(element);

            const remaining =
                targetTop - position.top;

            if (
                Math.abs(remaining) <= TOLERANCE
            ) {

                element.setAttribute(
                    SHIFT_ATTRIBUTE,
                    "1"
                );

                return true;

            }

            if (
                position.top <=
                originalPosition.top + TOLERANCE
            ) {

                break;

            }

            newMargin += remaining;

            if (
                Math.abs(newMargin - computedMargin) >
                pageHeight
            ) {

                break;

            }

        }

        // Do not leave an unsuccessful artificial gap.

        restoreMargin(element);

        return false;

    }


    // =====================================
    // 10. HEADING DETECTION
    // =====================================

    function isHeading(element) {

        return /^H[1-6]$/.test(
            element.tagName
        );

    }


    // =====================================
    // 11. PAGINATE INDIVIDUAL COLUMN
    // =====================================

    function paginateColumn(
        column,
        pagePadding,
        state
    ) {

        const atoms = collectAtoms(column);

        const availableHeight =
            pageHeight - pagePadding * 2;

        for (
            let index = 0;
            index < atoms.length;
            index++
        ) {

            const atom = atoms[index];

            if (!isVisible(atom)) continue;

            let position = getPosition(atom);

            if (
                position.height >
                availableHeight + TOLERANCE
            ) {

                state.maxBottom = Math.max(
                    state.maxBottom,
                    position.bottom
                );

                continue;

            }

            const pageIndex = Math.max(
                0,
                Math.floor(
                    (position.top + 0.01) /
                    pageHeight
                )
            );

            const pageStart =
                pageIndex * pageHeight;

            const contentStart =
                pageStart + pagePadding;

            const contentEnd =
                pageStart +
                pageHeight -
                pagePadding;

            let requiredBottom =
                position.bottom;

            // Keep headings with the following content
            // only when the complete group can fit.

            if (
                isHeading(atom) &&
                atoms[index + 1]
            ) {

                const nextPosition = getPosition(
                    atoms[index + 1]
                );

                const groupHeight =
                    nextPosition.bottom -
                    position.top;

                if (
                    groupHeight > 0 &&
                    groupHeight <= availableHeight
                ) {

                    requiredBottom = Math.max(
                        requiredBottom,
                        nextPosition.bottom
                    );

                }

            }

            let targetTop = null;

            // Content must not start inside the
            // top margin of a continuation page.

            if (
                pageIndex > 0 &&
                position.top <
                contentStart - TOLERANCE
            ) {

                const adjustment =
                    contentStart - position.top;

                if (
                    requiredBottom + adjustment <=
                    contentEnd + TOLERANCE
                ) {

                    targetTop = contentStart;

                } else {

                    targetTop =
                        (pageIndex + 1) *
                        pageHeight +
                        pagePadding;

                }

            } else if (
                requiredBottom >
                contentEnd + TOLERANCE
            ) {

                targetTop =
                    (pageIndex + 1) *
                    pageHeight +
                    pagePadding;

            }

            if (targetTop !== null) {

                pushToNextPage(
                    atom,
                    targetTop
                );

                position = getPosition(atom);

            }

            state.maxBottom = Math.max(
                state.maxBottom,
                position.bottom
            );

        }

    }


    // =====================================
    // 12. UPDATE PAGE COUNTER
    // =====================================

    function updatePageCounter() {

        const counter =
            document.getElementById(
                "pageCountLabel"
            );

        if (!counter) return;

        const text =
            pageCount +
            (pageCount === 1
                ? " page"
                : " pages");

        if (counter.textContent !== text) {

            counter.textContent = text;

        }

    }


    // =====================================
    // 13. MAIN PAGINATION ENGINE
    // =====================================

    function paginate() {

        if (paginating || printing) return;

        if (frameId !== null) {

            cancelAnimationFrame(frameId);

            frameId = null;

        }

        scheduled = false;

        paginating = true;

        if (observer) {

            observer.disconnect();

        }

        try {

            // Always calculate from the original layout.

            clearShifts();

            paper.style.setProperty(
                "aspect-ratio",
                "auto",
                "important"
            );

            paper.style.setProperty(
                "min-height",
                "0",
                "important"
            );

            paper.style.setProperty(
                "height",
                "auto",
                "important"
            );

            const width =
                paper.getBoundingClientRect().width;

            if (!width) return;

            lastWidth = width;

            pageHeight = width * A4_RATIO;

            const pagePadding = getPagePadding();

            const state = {

                maxBottom: 0

            };

            // Header content.

            const top =
                document.getElementById(
                    "resumeTop"
                );

            if (isVisible(top)) {

                state.maxBottom = Math.max(
                    state.maxBottom,
                    getPosition(top).bottom
                );

            }

            // Paginate both template columns.

            ["resumeSide", "resumeMain"].forEach(
                id => {

                    const column =
                        document.getElementById(id);

                    if (!isVisible(column)) return;

                    paginateColumn(
                        column,
                        pagePadding,
                        state
                    );

                }
            );

            // Calculate the required number of A4 pages.

            pageCount = Math.max(

                1,

                Math.ceil(
                    Math.max(
                        0,
                        state.maxBottom - TOLERANCE
                    ) / pageHeight
                )

            );

            const totalHeight =
                pageCount * pageHeight;

            paper.style.setProperty(
                "--page-h",
                pageHeight + "px"
            );

            paper.style.setProperty(
                "height",
                totalHeight + "px",
                "important"
            );

            paper.style.setProperty(
                "min-height",
                totalHeight + "px",
                "important"
            );

            paper.classList.add("is-paginated");

            paper.dataset.pages =
                String(pageCount);

            updatePageCounter();

        } finally {

            paginating = false;

            connectObserver();

        }

    }


    // =====================================
    // 14. REFRESH SCHEDULER
    // =====================================

    function schedule() {

        if (
            scheduled ||
            paginating ||
            printing
        ) return;

        scheduled = true;

        frameId = requestAnimationFrame(() => {

            frameId = null;

            scheduled = false;

            paginate();

        });

    }


    // =====================================
    // 15. PREVIEW OBSERVER
    // =====================================

    function connectObserver() {

        if (printing) return;

        if (!observer) {

            observer = new MutationObserver(() => {

                if (!paginating) {

                    schedule();

                }

            });

        }

        observer.observe(paper, {

            childList: true,

            subtree: true,

            characterData: true,

            attributes: true,

            attributeFilter: [
                "class",
                "hidden",
                "style"
            ]

        });

    }


    // =====================================
    // 16. FORMATTING CHANGE EVENTS
    // =====================================

    document.addEventListener(
        "resumex:formatting-changed",
        schedule
    );

    document.addEventListener(
        "input",
        schedule
    );

    document.addEventListener(
        "change",
        schedule
    );


    // =====================================
    // 17. FONT LOADING EVENTS
    // =====================================

    if (document.fonts) {

        document.fonts.ready.then(schedule);

        if (document.fonts.addEventListener) {

            document.fonts.addEventListener(
                "loadingdone",
                schedule
            );

            document.fonts.addEventListener(
                "loadingerror",
                schedule
            );

        }

    }


    // =====================================
    // 18. WINDOW RESIZE
    // =====================================

    window.addEventListener("resize", () => {

        const width =
            paper.getBoundingClientRect().width;

        if (
            Math.abs(width - lastWidth) >
            TOLERANCE
        ) {

            schedule();

        }

    });


    if (window.ResizeObserver) {

        const resizeObserver =
            new ResizeObserver(() => {

                if (paginating || printing) return;

                const width =
                    paper.getBoundingClientRect().width;

                if (
                    Math.abs(width - lastWidth) >
                    TOLERANCE
                ) {

                    schedule();

                }

            });

        resizeObserver.observe(paper);

    }


    // =====================================
    // 19. IMAGE LOADING
    // =====================================

    paper.addEventListener(
        "load",
        schedule,
        true
    );


    // =====================================
    // 20. PRINT COMPATIBILITY
    // =====================================

    window.addEventListener(
        "beforeprint",
        () => {

            printing = true;

            if (observer) {

                observer.disconnect();

            }

            if (frameId !== null) {

                cancelAnimationFrame(frameId);

                frameId = null;

            }

            scheduled = false;

            clearShifts();

            paper.classList.remove(
                "is-paginated"
            );

        }
    );


    window.addEventListener(
        "afterprint",
        () => {

            printing = false;

            paginate();

        }
    );


    // =====================================
    // 21. PUBLIC API
    // =====================================

    window.ResumeXPagination = {

        refresh: paginate,

        getInfo: function () {

            return {

                pages: pageCount,

                pageHeight: pageHeight

            };

        }

    };


    // =====================================
    // 22. INITIALIZATION
    // =====================================

    window.addEventListener(
        "load",
        schedule
    );

    connectObserver();

    schedule();

})();
