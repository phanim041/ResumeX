/* =========================================================
   RESUMEX - A4 PAGINATION
   Makes the live preview behave like real A4 paper:
   - the sheet is always a whole number of A4 pages tall
   - a line or bullet that would cross the bottom of a page is
     moved to the top of the next page
   - a thin gap marks where one page ends and the next begins
========================================================= */

(function () {
    "use strict";

    const paper = document.getElementById("resumePreview");

    if (!paper) {
        return;
    }

    const A4_RATIO = 297 / 210;
    const SHIFT_ATTRIBUTE = "data-pg-shift";

    let observer = null;
    let scheduled = false;
    let paginating = false;
    let lastWidth = 0;
    let pageCount = 1;
    let pageHeight = 0;


    function getPagePadding() {

        const value = parseFloat(
            getComputedStyle(paper).getPropertyValue("--page-margin")
        );

        return Math.min(Math.max(value || 32, 20), 48);

    }


    function isBlockLike(display) {

        return (
            display === "block" ||
            display === "list-item" ||
            display === "flex" ||
            display === "grid" ||
            display === "table"
        );

    }


    // An "atom" is the smallest block that should never be split:
    // a heading, a paragraph, a single bullet, a skills row, a photo.
    function collectAtoms(column) {

        const atoms = [];

        column.querySelectorAll("*").forEach(function (element) {

            if (element.hidden || element.closest("[hidden]")) {
                return;
            }

            const style = getComputedStyle(element);

            if (style.display === "none" || style.display === "contents") {
                return;
            }

            if (!isBlockLike(style.display) && element.tagName !== "IMG") {
                return;
            }

            // Children of a flex/grid row move together with their row.
            const parentDisplay = getComputedStyle(element.parentElement).display;

            if (
                element.parentElement !== column &&
                (parentDisplay === "flex" || parentDisplay === "grid")
            ) {
                return;
            }

            // Rows made with flex or grid are moved as one piece.
            const isRow = style.display === "flex" || style.display === "grid";

            const hasBlockChild = !isRow && Array.from(element.children).some(
                function (child) {
                    return isBlockLike(getComputedStyle(child).display);
                }
            );

            if (hasBlockChild) {
                return;
            }

            if (element.getBoundingClientRect().height < 1) {
                return;
            }

            atoms.push(element);

        });

        return atoms;

    }


    function clearShifts() {

        paper.querySelectorAll("[" + SHIFT_ATTRIBUTE + "]").forEach(
            function (element) {
                element.style.removeProperty("margin-top");
                element.removeAttribute(SHIFT_ATTRIBUTE);
            }
        );

        paper.style.removeProperty("height");
        paper.style.removeProperty("min-height");
        paper.style.removeProperty("aspect-ratio");
        paper.style.removeProperty("--page-h");

    }


    function relativeTop(element, paperTop) {
        return element.getBoundingClientRect().top - paperTop;
    }


    function pushToNextPage(element, targetTop, paperTop) {

        // Margins can collapse with a parent, so check the result
        // and add what is still missing (up to a few times).
        for (let attempt = 0; attempt < 4; attempt++) {

            const missing = targetTop - relativeTop(element, paperTop);

            if (missing < 0.5) {
                return;
            }

            const current = parseFloat(element.style.marginTop) || 0;

            element.style.setProperty("margin-top", (current + missing) + "px");

            element.setAttribute(SHIFT_ATTRIBUTE, "1");

        }

    }


    function paginateColumn(column, pagePadding, state) {

        const atoms = collectAtoms(column);

        for (let index = 0; index < atoms.length; index++) {

            const atom = atoms[index];

            const paperTop = paper.getBoundingClientRect().top;

            let rect = atom.getBoundingClientRect();
            let top = rect.top - paperTop;
            let height = rect.height;

            const pageIndex = Math.floor((top + 0.5) / pageHeight);

            const limit = (pageIndex + 1) * pageHeight - pagePadding;

            let bottom = top + height;

            // Keep a section heading together with the line after it.
            const isHeading = /^H[1-4]$/.test(atom.tagName);

            if (isHeading && atoms[index + 1]) {

                const nextRect = atoms[index + 1].getBoundingClientRect();

                bottom = Math.max(bottom, nextRect.bottom - paperTop);

            }

            const fitsOnOnePage = height <= pageHeight - (pagePadding * 2);

            if (bottom > limit && fitsOnOnePage) {

                pushToNextPage(
                    atom,
                    (pageIndex + 1) * pageHeight + pagePadding,
                    paperTop
                );

                rect = atom.getBoundingClientRect();

            }

            state.maxBottom = Math.max(state.maxBottom, rect.bottom - paperTop);

        }

    }


    function paginate() {

        if (paginating) {
            return;
        }

        paginating = true;

        if (observer) {
            observer.disconnect();
        }

        try {

            clearShifts();

            // Let the sheet take its natural height first.
            paper.style.setProperty("aspect-ratio", "auto", "important");
            paper.style.setProperty("min-height", "0", "important");
            paper.style.setProperty("height", "auto", "important");

            const width = paper.getBoundingClientRect().width;

            if (!width) {
                return;
            }

            lastWidth = width;
            pageHeight = width * A4_RATIO;

            const pagePadding = getPagePadding();

            const state = { maxBottom: 0 };

            const paperTop = paper.getBoundingClientRect().top;

            // The header row only appears on page 1.
            const top = document.getElementById("resumeTop");

            if (top && !top.hidden) {
                state.maxBottom = Math.max(
                    state.maxBottom,
                    top.getBoundingClientRect().bottom - paperTop
                );
            }

            // Each column is paginated on its own.
            ["resumeSide", "resumeMain"].forEach(function (id) {

                const column = document.getElementById(id);

                if (column && !column.hidden) {
                    paginateColumn(column, pagePadding, state);
                }

            });

            pageCount = Math.max(1, Math.ceil((state.maxBottom + 1) / pageHeight));

            paper.style.setProperty("--page-h", pageHeight + "px");

            paper.style.setProperty(
                "height", (pageCount * pageHeight) + "px", "important"
            );

            paper.style.setProperty(
                "min-height", (pageCount * pageHeight) + "px", "important"
            );

            paper.classList.add("is-paginated");

            paper.dataset.pages = String(pageCount);

            const counter = document.getElementById("pageCountLabel");

            if (counter) {
                counter.textContent =
                    pageCount + (pageCount === 1 ? " page" : " pages");
            }

        } finally {

            paginating = false;

            connectObserver();

        }

    }


    function schedule() {

        if (scheduled) {
            return;
        }

        scheduled = true;

        requestAnimationFrame(function () {
            scheduled = false;
            paginate();
        });

    }


    function connectObserver() {

        if (!observer) {
            observer = new MutationObserver(schedule);
        }

        observer.observe(paper, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ["class", "hidden", "style"]
        });

    }


    // =========================================
    // PRINTING
    // =========================================

    window.addEventListener("beforeprint", function () {

        // Stop automatic pagination while printing
        if (observer) {
            observer.disconnect();
        }

        // Remove artificial page-positioning margins
        clearShifts();

        // Remove preview-only page guides and pagination
        paper.classList.remove("is-paginated");

    });

    window.addEventListener("afterprint", function () {

        // Restore pagination after printing
        paginate();

    });
    // Triggers
    window.addEventListener("resize", function () {

        if (Math.abs(paper.getBoundingClientRect().width - lastWidth) > 1) {
            schedule();
        }

    });

    if (window.ResizeObserver) {

        new ResizeObserver(function () {

            if (!paginating &&
                Math.abs(paper.getBoundingClientRect().width - lastWidth) > 1) {
                schedule();
            }

        }).observe(paper);

    }

    paper.addEventListener("load", schedule, true);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(schedule);
    }

    document.addEventListener("input", schedule);
    document.addEventListener("change", schedule);
    document.addEventListener("click", function () {
        setTimeout(schedule, 60);
    });

    window.addEventListener("load", function () {
        schedule();
        setTimeout(schedule, 300);
    });

    // Used by the PDF export to cut the image exactly at page ends
    window.ResumeXPagination = {
        refresh: paginate,
        getInfo: function () {
            return { pages: pageCount, pageHeight: pageHeight };
        }
    };

    schedule();
    connectObserver();

})();