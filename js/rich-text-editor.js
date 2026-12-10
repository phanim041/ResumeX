/* =========================================
   RESUMEX - RICH TEXT EDITOR
   PHASE 14.2 - FOUNDATION
========================================= */

(function () {

    "use strict";

    const sectionEditor = window.ResumeXSectionEditor;

    if (!sectionEditor || window.ResumeXRichTextEditor) {
        return;
    }


    // =====================================
    // 1. EDITOR STATE
    // =====================================

    let activeEditor = null;

    let savedRange = null;

    const editorFields = new Map();


    // =====================================
    // 2. GET EDITOR TEXT
    // =====================================

    function getEditorText(editor) {

        return editor.innerText.replace(/\r\n/g, "\n");

    }


    // =====================================
    // 3. SAVE TEXT SELECTION
    // =====================================

    function saveSelection() {

        const selection = window.getSelection();

        if (!selection || !selection.rangeCount) {
            return;
        }

        const range = selection.getRangeAt(0);

        if (
            !activeEditor ||
            !activeEditor.isConnected ||
            !activeEditor.contains(range.startContainer) ||
            !activeEditor.contains(range.endContainer)
        ) {
            return;
        }

        savedRange = range.cloneRange();

        updateSelectionStatus();

    }


    // =====================================
    // 4. RESTORE TEXT SELECTION
    // =====================================

    function restoreSelection() {

        if (
            !activeEditor ||
            !activeEditor.isConnected ||
            !savedRange ||
            !activeEditor.contains(savedRange.startContainer) ||
            !activeEditor.contains(savedRange.endContainer)
        ) {
            return false;
        }

        activeEditor.focus();

        const selection = window.getSelection();

        selection.removeAllRanges();

        selection.addRange(savedRange);

        return true;

    }


    // =====================================
    // 5. GET SELECTED TEXT
    // =====================================

    function getSelectedText() {

        if (!savedRange || !activeEditor) {
            return "";
        }

        return savedRange.toString();

    }


    // =====================================
    // 6. UPDATE SELECTION STATUS
    // =====================================

    function updateSelectionStatus() {

        editorFields.forEach(function (item) {

            if (item.editor !== activeEditor) {

                item.status.textContent = "Select text to edit.";

                return;

            }

            const selectedText = getSelectedText();

            item.status.textContent = selectedText.length

                ? selectedText.length + " characters selected"

                : "Ready to edit";

        });

    }


    // =====================================
    // 7. SYNCHRONIZE ORIGINAL CONTENT
    // =====================================

    function synchronizeContent(item) {

        let value = getEditorText(item.editor);

        if (item.original.tagName === "INPUT") {

            value = value.replace(/[\r\n]+/g, " ");

        }

        if (item.textarea.value === value) {
            return;
        }

        item.textarea.value = value;

        item.textarea.dispatchEvent(

            new Event("input", {

                bubbles: true

            })

        );

    }


    // =====================================
    // 8. INSERT PLAIN TEXT
    // =====================================

    function insertText(editor, text) {

        const selection = window.getSelection();

        if (!selection || !selection.rangeCount) {
            return;
        }

        const range = selection.getRangeAt(0);

        if (
            !editor.contains(range.startContainer) ||
            !editor.contains(range.endContainer)
        ) {
            return;
        }

        range.deleteContents();

        const node = document.createTextNode(text);

        range.insertNode(node);

        range.setStartAfter(node);

        range.collapse(true);

        selection.removeAllRanges();

        selection.addRange(range);

        saveSelection();

    }


    // =====================================
    // 9. CREATE RICH TEXT FIELD
    // =====================================

    function createRichTextField(field) {

        const textarea = field.editor;

        const original = field.original;

        if (editorFields.has(textarea)) {
            return;
        }

        const wrapper = textarea.parentElement;

        const container = document.createElement("div");

        container.className = "rx-rich-text-container";


        // Editable content

        const editor = document.createElement("div");

        editor.className = "rx-rich-text-content";

        editor.contentEditable = "plaintext-only";

        editor.setAttribute("role", "textbox");

        editor.setAttribute(
            "aria-multiline",
            original.tagName === "TEXTAREA" ? "true" : "false"
        );

        const label = wrapper.querySelector("label");

        editor.setAttribute(
            "aria-label",
            label ? label.textContent : "Resume content"
        );

        editor.spellcheck = true;

        editor.textContent = textarea.value;


        // Selection status

        const footer = document.createElement("div");

        footer.className = "rx-rich-text-footer";

        const status = document.createElement("span");

        status.textContent = "Select text to edit.";

        const counter = document.createElement("span");

        counter.textContent = textarea.value.length + " characters";

        footer.appendChild(status);

        footer.appendChild(counter);


        // Build editor

        container.appendChild(editor);

        container.appendChild(footer);

        textarea.hidden = true;

        wrapper.appendChild(container);


        const item = {

            original: original,

            textarea: textarea,

            editor: editor,

            status: status,

            counter: counter,

            container: container

        };

        editorFields.set(textarea, item);


        // =================================
        // 10. FIELD EVENTS
        // =================================

        editor.addEventListener("focus", function () {

            activeEditor = editor;

            savedRange = null;

            saveSelection();

            updateSelectionStatus();

        });


        editor.addEventListener("input", function (event) {

            event.stopPropagation();

            synchronizeContent(item);

            counter.textContent =

                getEditorText(editor).length + " characters";

            saveSelection();

        });


        editor.addEventListener("keyup", saveSelection);

        editor.addEventListener("mouseup", saveSelection);


        // Prevent multiline content in single-line fields.

        editor.addEventListener("keydown", function (event) {

            if (
                original.tagName === "INPUT" &&
                event.key === "Enter"
            ) {

                event.preventDefault();

            }

        });


        // Paste only safe plain text.

        editor.addEventListener("paste", function (event) {

            event.preventDefault();

            let text = event.clipboardData.getData("text/plain");

            if (original.tagName === "INPUT") {

                text = text.replace(/[\r\n]+/g, " ");

            }

            insertText(editor, text);

            synchronizeContent(item);

            counter.textContent =

                getEditorText(editor).length + " characters";

        });


        // Prevent external HTML or files being dropped.

        editor.addEventListener("drop", function (event) {

            event.preventDefault();

        });

    }


    // =====================================
    // 11. INITIALIZE ACTIVE SECTION
    // =====================================

    function initializeRichTextFields() {

        editorFields.clear();

        activeEditor = null;

        savedRange = null;

        const fields = sectionEditor.getActiveFields();

        fields.forEach(createRichTextField);

    }


    document.addEventListener(

        "resumex:section-editor-opened",

        initializeRichTextFields

    );


    // =====================================
    // 12. TRACK TEXT SELECTION
    // =====================================

    document.addEventListener(

        "selectionchange",

        saveSelection

    );


    // =====================================
    // 13. SYNCHRONIZE EXTERNAL CHANGES
    // =====================================

    const resumeForm = document.getElementById("resumeForm");

    resumeForm.addEventListener("input", function (event) {

        editorFields.forEach(function (item) {

            if (event.target !== item.original) {
                return;
            }

            if (getEditorText(item.editor) !== item.original.value) {

                item.editor.textContent = item.original.value;

                if (activeEditor === item.editor) {

                    savedRange = null;

                }

            }

            item.counter.textContent =

                item.original.value.length + " characters";

        });

    });


    // =====================================
    // 14. CLEAN UP CLOSED EDITORS
    // =====================================

    const observer = new MutationObserver(function () {

        editorFields.forEach(function (item, key) {

            if (!item.editor.isConnected) {

                editorFields.delete(key);

            }

        });

        if (activeEditor && !activeEditor.isConnected) {

            activeEditor = null;

            savedRange = null;

        }

    });

    observer.observe(resumeForm, {

        childList: true,

        subtree: true

    });


    // =====================================
    // 15. PUBLIC RICH TEXT API
    // =====================================

    window.ResumeXRichTextEditor = {

        getActiveEditor: function () {

            return activeEditor && activeEditor.isConnected

                ? activeEditor

                : null;

        },

        getSelectedText: getSelectedText,

        saveSelection: saveSelection,

        restoreSelection: restoreSelection,

        getSelectionRange: function () {

            return savedRange

                ? savedRange.cloneRange()

                : null;

        },

        getActiveField: function () {

            return Array.from(editorFields.values()).find(

                function (item) {

                    return item.editor === activeEditor;

                }

            ) || null;

        }

    };



})();