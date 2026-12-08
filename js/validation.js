
/* =====================================
   RESUMEX - FORM VALIDATION
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const resumeForm = document.getElementById("resumeForm");

    if (!resumeForm) {
        return;
    }

    // Use our custom inline validation messages.
    resumeForm.noValidate = true;

    const MAX_PHOTO_SIZE = 2 * 1024 * 1024;


    // =====================================
    // 1. ERROR MESSAGE HELPERS
    // =====================================

    function getErrorElement(input) {

        const parent = input.closest(".form-group") || input.parentElement;

        let error = parent.querySelector(
            '.validation-error[data-for="' + input.id + '"]'
        );

        if (!error) {

            error = document.createElement("small");

            error.className = "validation-error";

            error.dataset.for = input.id;

            error.setAttribute("role", "alert");

            parent.appendChild(error);
        }

        return error;
    }


    function showError(input, message) {

        const error = getErrorElement(input);

        error.textContent = message;

        input.classList.add("validation-invalid");

        input.setAttribute("aria-invalid", "true");

        input.setAttribute("aria-describedby", error.id ||
            (error.id = "validation-" + Math.random().toString(36).slice(2, 9))
        );
    }


    function clearError(input) {

        const parent = input.closest(".form-group") || input.parentElement;

        const error = parent.querySelector(
            '.validation-error[data-for="' + input.id + '"]'
        );

        if (error) {
            error.remove();
        }

        input.classList.remove("validation-invalid");

        input.removeAttribute("aria-invalid");

        input.removeAttribute("aria-describedby");
    }


    function clearAllErrors() {

        resumeForm.querySelectorAll(".validation-error").forEach(
            function (error) {
                error.remove();
            }
        );

        resumeForm.querySelectorAll(".validation-invalid").forEach(
            function (input) {

                input.classList.remove("validation-invalid");

                input.removeAttribute("aria-invalid");

                input.removeAttribute("aria-describedby");
            }
        );
    }


    // =====================================
    // 2. VALIDATION HELPERS
    // =====================================

    function isValidEmail(email) {

        const emailPattern =
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        return emailPattern.test(email);
    }


    function isValidPhone(phone) {

        const cleanedPhone = phone.replace(/[\s\-().+]/g, "");

        return /^\d{10,15}$/.test(cleanedPhone);
    }


    function isValidURL(value) {

        try {

            const url = new URL(value);

            return (
                url.protocol === "http:" ||
                url.protocol === "https:"
            );

        } catch (error) {

            return false;
        }
    }


    function isFilled(value) {

        return String(value || "").trim() !== "";
    }


    // =====================================
    // 3. PERSONAL INFORMATION
    // =====================================

    function validatePersonalInformation() {

        let valid = true;

        const fullName = document.getElementById("fullName");

        const email = document.getElementById("email");

        const phone = document.getElementById("phone");

        const linkedin = document.getElementById("linkedin");

        const portfolio = document.getElementById("portfolio");


        // Full name
        const nameValue = fullName.value.trim();

        if (nameValue.length < 2) {

            showError(
                fullName,
                "Please enter your full name (at least 2 characters)."
            );

            valid = false;

        } else {

            clearError(fullName);
        }


        // Email
        const emailValue = email.value.trim();

        if (!emailValue) {

            showError(email, "Email address is required.");

            valid = false;

        } else if (!isValidEmail(emailValue)) {

            showError(email, "Please enter a valid email address.");

            valid = false;

        } else {

            clearError(email);
        }


        // Phone (optional)
        const phoneValue = phone.value.trim();

        if (phoneValue && !isValidPhone(phoneValue)) {

            showError(
                phone,
                "Enter a valid phone number with 10 to 15 digits."
            );

            valid = false;

        } else {

            clearError(phone);
        }


        // LinkedIn URL (optional)
        const linkedinValue = linkedin.value.trim();

        if (linkedinValue && !isValidURL(linkedinValue)) {

            showError(
                linkedin,
                "Enter a valid LinkedIn URL starting with https:// or http://."
            );

            valid = false;

        } else {

            clearError(linkedin);
        }


        // Portfolio URL (optional)
        const portfolioValue = portfolio.value.trim();

        if (portfolioValue && !isValidURL(portfolioValue)) {

            showError(
                portfolio,
                "Enter a valid portfolio or GitHub URL."
            );

            valid = false;

        } else {

            clearError(portfolio);
        }

        return valid;
    }


    // =====================================
    // 4. DYNAMIC SECTION VALIDATION
    // =====================================

    function validateDynamicSection(
        listId,
        requiredFields,
        sectionName
    ) {

        let valid = true;

        const list = document.getElementById(listId);

        if (!list) {
            return true;
        }

        const items = list.querySelectorAll(".dynamic-item");

        items.forEach(function (item, index) {

            const allFields = item.querySelectorAll(
                "input, textarea, select"
            );

            const hasContent = Array.from(allFields).some(
                function (field) {
                    return isFilled(field.value);
                }
            );

            // An entirely empty row is allowed.
            if (!hasContent) {
                return;
            }

            requiredFields.forEach(function (fieldClass) {

                const field = item.querySelector("." + fieldClass);

                if (!field) {
                    return;
                }

                if (!isFilled(field.value)) {

                    showError(
                        field,
                        "Please enter " +
                        field.dataset.label +
                        " for " +
                        sectionName +
                        " entry " +
                        (index + 1) +
                        "."
                    );

                    valid = false;

                } else {

                    clearError(field);
                }
            });


            // Validate optional URLs in project entries.
            const projectLink = item.querySelector(".project-link");

            if (projectLink && isFilled(projectLink.value)) {

                if (!isValidURL(projectLink.value.trim())) {

                    showError(
                        projectLink,
                        "Enter a valid project URL."
                    );

                    valid = false;

                } else {

                    clearError(projectLink);
                }
            }


            // Validate optional certificate URLs.
            const certificateLink = item.querySelector(".cert-link");

            if (certificateLink && isFilled(certificateLink.value)) {

                if (!isValidURL(certificateLink.value.trim())) {

                    showError(
                        certificateLink,
                        "Enter a valid certificate URL."
                    );

                    valid = false;

                } else {

                    clearError(certificateLink);
                }
            }
        });

        return valid;
    }


    // =====================================
    // 5. PROFILE PHOTO VALIDATION
    // =====================================

    function validateProfilePhoto() {

        const photoInput = document.getElementById("photoInput");

        if (!photoInput || !photoInput.files.length) {
            return true;
        }

        const photo = photoInput.files[0];

        if (!photo.type.startsWith("image/")) {

            showError(
                photoInput,
                "Please select a valid image file."
            );

            photoInput.value = "";

            return false;
        }

        if (photo.size > MAX_PHOTO_SIZE) {

            showError(
                photoInput,
                "Profile photo must be smaller than 2 MB."
            );

            photoInput.value = "";

            return false;
        }

        clearError(photoInput);

        return true;
    }


    // =====================================
    // 6. COMPLETE FORM VALIDATION
    // =====================================

    function validateResumeForm() {

        clearAllErrors();

        let valid = true;

        if (!validatePersonalInformation()) {
            valid = false;
        }

        if (!validateDynamicSection(
            "educationList",
            ["edu-degree", "edu-school"],
            "education"
        )) {
            valid = false;
        }

        if (!validateDynamicSection(
            "experienceList",
            ["exp-role", "exp-company"],
            "experience"
        )) {
            valid = false;
        }

        if (!validateDynamicSection(
            "projectList",
            ["project-name"],
            "project"
        )) {
            valid = false;
        }

        if (!validateDynamicSection(
            "certificationList",
            ["cert-name"],
            "certification"
        )) {
            valid = false;
        }

        if (!validateProfilePhoto()) {
            valid = false;
        }

        if (!valid) {

            const firstError = resumeForm.querySelector(
                ".validation-invalid"
            );

            if (firstError) {

                firstError.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

                firstError.focus({
                    preventScroll: true
                });
            }

            return false;
        }

        return true;
    }


    // =====================================
    // 7. VALIDATE DYNAMIC FIELD LABELS
    // =====================================

    function setDynamicFieldLabels() {

        const labels = {

            "edu-degree": "a degree or course",

            "edu-school": "an institution name",

            "exp-role": "a job title",

            "exp-company": "a company name",

            "project-name": "a project name",

            "cert-name": "a certificate name"

        };

        Object.keys(labels).forEach(function (className) {

            resumeForm.querySelectorAll("." + className).forEach(
                function (field) {

                    field.dataset.label = labels[className];
                }
            );
        });
    }


    // =====================================
    // 8. LIVE ERROR CLEARING
    // =====================================

    resumeForm.addEventListener("input", function (event) {

        const field = event.target;

        if (
            field.matches("input, textarea, select") &&
            field.classList.contains("validation-invalid")
        ) {

            clearError(field);
        }

        setDynamicFieldLabels();
    });


    resumeForm.addEventListener("change", function (event) {

        const field = event.target;

        if (
            field.matches("input, textarea, select") &&
            field.classList.contains("validation-invalid")
        ) {

            clearError(field);
        }

        setDynamicFieldLabels();
    });


    // =====================================
    // 9. PROFILE PHOTO CHANGE
    // =====================================

    const photoInput = document.getElementById("photoInput");

    if (photoInput) {

        photoInput.addEventListener("change", function () {

            validateProfilePhoto();
        });
    }


    // =====================================
    // 10. SAVE AND DOWNLOAD PROTECTION
    // =====================================

    document.addEventListener("click", function (event) {

        const saveButton = event.target.closest("#saveButton");

        const downloadButton = event.target.closest("#downloadButton");

        if (!saveButton && !downloadButton) {
            return;
        }

        if (!validateResumeForm()) {

            event.preventDefault();

            event.stopImmediatePropagation();

            alert(
                "Please correct the highlighted errors before " +
                (saveButton ? "saving your resume." : "downloading your PDF.")
            );
        }

    }, true);


    // Also validate normal form submission.
    resumeForm.addEventListener("submit", function (event) {

        if (!validateResumeForm()) {

            event.preventDefault();

            event.stopImmediatePropagation();
        }
    }, true);


    // =====================================
    // 11. INITIAL SETUP
    // =====================================

    setDynamicFieldLabels();

});
