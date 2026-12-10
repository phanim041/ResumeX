/* =========================================================
   RESUMEX - REAL-TIME BULLET CUSTOMIZATION
   PHASE 14.7.1
========================================================= */

(function () {

    "use strict";

    const engine = window.ResumeXBulletFormatting;

    const form = document.getElementById("resumeForm");

    if (!engine || !form) return;

    if (window.ResumeXRealtimeBullets) return;

    const initializedControls = new WeakSet();

    let scheduled = false;


    // =====================================
    // 1. READ CONTROL VALUE
    // =====================================

    function getControlValue(control) {

        if (
            control.value === "" ||
            control.value === "mixed"
        ) {

            return null;

        }

        if (control.type === "number") {

            if (control.validity.badInput) {

                return null;

            }

            const value = Number(control.value);

            const min = Number(control.min);

            const max = Number(control.max);

            if (!Number.isFinite(value)) {

                return null;

            }

            if (value < min || value > max) {

                return null;

            }

            return value;

        }

        return control.value;

    }


    // =====================================
    // 2. APPLY BULLET CHANGES
    // =====================================

    function applyControl(control, container) {

        const property = control.dataset.bullet;

        const value = getControlValue(control);

        if (!property || value === null) {

            return;

        }

        const applied = engine.apply({

            [property]: value

        });

        const status = container.querySelector(
            ".rx-bullet-status"
        );

        if (status) {

            status.textContent = applied

                ? "Bullet formatting updated."

                : "Select applicable description text.";

        }

    }


    // =====================================
    // 3. INITIALIZE REAL-TIME CONTROLS
    // =====================================

    function initializeControls() {

        const containers = form.querySelectorAll(
            ".rx-bullet-controls"
        );

        containers.forEach(container => {

            if (initializedControls.has(container)) {

                return;

            }

            initializedControls.add(container);


            // Remove the old Apply button

            const applyButton = container.querySelector(
                '[data-bullet-action="apply"]'
            );

            if (applyButton) {

                applyButton.remove();

            }


            // Keep existing Reset functionality

            const controls = container.querySelectorAll(
                "[data-bullet]"
            );

            controls.forEach(control => {


                // Apply changes immediately

                control.addEventListener("input", () => {

                    applyControl(control, container);

                });


                // Validate final numeric values

                control.addEventListener("change", () => {

                    if (control.type === "number") {

                        if (
                            control.value === "" ||
                            control.validity.badInput
                        ) {

                            engine.refresh();

                            return;

                        }

                        const value = Number(control.value);

                        const min = Number(control.min);

                        const max = Number(control.max);

                        if (!Number.isFinite(value)) {

                            return;

                        }

                        control.value = String(

                            Math.min(
                                max,
                                Math.max(min, value)
                            )

                        );

                    }

                    applyControl(control, container);

                });


                // Prevent accidental form submission

                control.addEventListener("keydown", event => {

                    if (event.key === "Enter") {

                        event.preventDefault();

                        control.blur();

                    }

                });

            });

        });

    }


    // =====================================
    // 4. SCHEDULE INITIALIZATION
    // =====================================

    function scheduleRefresh() {

        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {

            scheduled = false;

            initializeControls();

        });

    }


    // =====================================
    // 5. SECTION EDITOR EVENTS
    // =====================================

    document.addEventListener(

        "resumex:section-editor-opened",

        scheduleRefresh

    );


    // =====================================
    // 6. WATCH DYNAMIC TOOLBAR
    // =====================================

    const observer = new MutationObserver(() => {

        scheduleRefresh();

    });

    observer.observe(form, {

        childList: true,

        subtree: true

    });


    // =====================================
    // 7. PUBLIC API
    // =====================================

    window.ResumeXRealtimeBullets = {

        refresh: initializeControls

    };


    // =====================================
    // 8. INITIALIZE
    // =====================================

    initializeControls();


})();