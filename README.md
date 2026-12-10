
# ResumeX – Smart Resume Builder

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=github&logoColor=white)
![Status](https://img.shields.io/badge/Status-Completed-success?style=for-the-badge)

> Build. Customize. Analyze. Export.

## Overview

ResumeX is a feature-rich, browser-based Smart Resume Builder designed
to help students, fresh graduates, job seekers, and professionals create,
customize, manage, analyze, and export professional resumes.

The application combines 10 customizable resume templates, real-time
multi-page A4 preview, advanced section-level text formatting, custom
resume sections, rule-based ATS analysis, job description keyword
matching, resume management, PDF import, and multiple export formats.

The advanced formatting engine supports character-level,
paragraph-level, entry-level, and global document customization,
including signed spacing and indentation values, customizable
certificate bullets, and supported formatting translation into
selectable text-based ATS PDF documents.

ResumeX is developed entirely using HTML5, CSS3, and Vanilla JavaScript
without requiring a backend server, database, or frontend framework.

The project demonstrates practical frontend engineering, modular
JavaScript architecture, complex DOM manipulation, browser storage
management, document formatting, PDF generation, responsive design,
and static web application deployment.

---

## Live Demo

| Resource | Link |
| --- | --- |
| Live Application | [Launch ResumeX](https://phanim041.github.io/ResumeX/) |
| Source Code | [GitHub Repository](https://github.com/phanim041/ResumeX) |
| Deployment | [GitHub Actions](https://github.com/phanim041/ResumeX/actions) |
| Hosting Platform | GitHub Pages |

---

## Project Highlights

| Feature | Implementation |
| --- | --- |
| Resume Templates | 10 customizable professional designs |
| Resume Sections | 8 standard sections and dynamic custom sections |
| ATS Analysis | Rule-based scoring from 0 to 100 |
| Document Layout | Multi-page A4 preview and export |
| Export Formats | Design PDF, ATS-friendly PDF, TXT |
| Text Formatting | Character-level and paragraph-level customization |
| Version History | Up to 20 saved versions per resume |
| Data Persistence | LocalStorage and SessionStorage |
| Frontend Framework | None – Vanilla JavaScript |
| Backend Dependency | None |
| Formatting Scope | Character, paragraph, entry, section and global |
| Bullet Styles | 11 customizable marker options |
| Signed Formatting | Positive and negative spacing and indentation |
| Certificate Formatting | Customizable certificate bullet markers |
| Formatting Overrides | Individual formatting over global defaults |
| ATS PDF Formatting | Supported global and individual formatting integration |

---

## Table of Contents

- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [Application Screenshots](#application-screenshots)
- [Resume Templates](#resume-templates)
- [Resume Sections](#resume-sections)
- [Advanced Formatting](#advanced-formatting)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [JavaScript Modules](#javascript-modules)
- [Application Workflow](#application-workflow)
- [ATS Analysis](#ats-analysis)
- [PDF Export System](#pdf-export-system)
- [Data Storage](#data-storage)
- [Installation and Setup](#installation-and-setup)
- [How to Use](#how-to-use)
- [Deployment](#deployment)
- [Updating the Application](#updating-the-application)
- [Testing](#testing)
- [Technical Highlights](#technical-highlights)
- [Limitations](#limitations)
- [Future Enhancements](#future-enhancements)
- [Learning Outcomes](#learning-outcomes)
- [Author](#author)
- [Acknowledgements](#acknowledgements)
- [Project Status](#project-status)

---

## Project Objectives

- Simplify professional resume creation.
- Provide customizable resume templates for different career requirements.
- Implement real-time document preview.
- Support advanced text and document formatting.
- Allow users to create their own resume sections.
- Provide resume completeness and ATS-oriented analysis.
- Support job description keyword matching.
- Generate professional multi-page PDF documents.
- Implement browser-based resume management and persistence.
- Demonstrate advanced frontend development without a framework.
- Deliver a complete, responsive frontend portfolio application.

---

## Key Features

### 1. User Authentication

ResumeX includes a browser-based authentication system for
demonstrating account and session management.

- User registration and login
- Password validation
- Client-side password hashing
- Remember Me functionality
- Session management
- Protected application pages
- User-specific resume storage
- Logout functionality

Authentication uses LocalStorage and SessionStorage.

**This authentication system is intended for demonstration purposes
and is not production-grade authentication.**

### 2. Professional Dashboard

The dashboard provides a centralized workspace for managing resumes.

- Personalized welcome message
- User profile information
- Total resume count
- Completed and draft resume counts
- Last updated information
- Recent resumes
- Resume search and filtering
- Dashboard analytics
- Quick resume creation
- Template gallery navigation
- Resume management tools

### 3. Smart Resume Builder

The resume builder provides a structured editing interface.

- Personal information management
- Professional summary
- Dynamic education entries
- Dynamic experience entries
- Technical and professional skills
- Academic and personal projects
- Certifications
- Languages
- Custom resume sections
- Resume title management
- Form validation
- Automatic saving
- Real-time preview updates

### 4. Dynamic Custom Sections

Users can create additional resume sections according to their
individual requirements.

- Add unlimited custom sections, subject to browser storage limits
- Rename custom sections
- Add multiple entries within a section
- Remove individual entries
- Delete custom sections
- Dynamic section headings
- Context-based section instructions
- Custom section ordering
- Section visibility management
- Sidebar and main content placement
- Integration with resume templates
- Integration with PDF export
- Custom section formatting

Examples of custom sections include:

- Internships
- Achievements
- Workshops
- Seminars
- Publications
- Volunteer Experience
- Leadership
- Awards
- Hobbies
- References
- Industrial Training
- Extracurricular Activities

Users are not restricted to predefined section names.

### 5. Enter-Based Skills Management

ResumeX uses newline-based skill separation.

Each line represents one skill entry, allowing users to group
related technologies without splitting commas inside the entry.

Example:

```text
Frontend: HTML, CSS, JavaScript, ReactJS
Backend: Python, Django, FastAPI
Database: MySQL, PostgreSQL
Tools: Git, GitHub, VS Code
```

The example produces four separate skill entries.

- Enter-based skill separation
- Commas preserved within entries
- Empty lines ignored
- Compatibility with saved skill arrays
- ATS analysis integration
- Content suggestion integration
- Professional review integration
- PDF import and export integration
- Version history compatibility

### 6. Real-Time Resume Preview

The live preview displays resume changes as users edit information.

- Instant content updates
- Dynamic template rendering
- Live typography updates
- Real-time color customization
- Dynamic section arrangement
- Profile photo support
- Multi-page A4 document preview
- Visible page boundaries
- Automatic pagination
- Responsive preview interface
- Preview scroll position preservation during section editing

The live preview remains separate from the editing interface.

### 7. Professional Resume Templates

ResumeX provides 10 professional resume templates.

- Instant template switching
- Sidebar-based layouts
- Single-column layouts
- Modern professional designs
- Traditional resume layouts
- ATS-oriented template options
- Customizable colors and typography
- Dynamic section placement
- Custom section support

Users can switch templates without re-entering resume information.

### 8. Advanced Resume Customization

Users can personalize the overall appearance and structure
of individual resumes.

- Font family selection
- Font size adjustment
- Theme color selection
- Preset theme colors
- Custom HEX color input
- Section spacing adjustment
- Page margin adjustment
- Numerical controls with increment and decrement buttons
- Global heading spacing
- Global entry spacing
- Global text alignment
- Global left indentation
- Global right indentation
- Global first-line indentation
- Global hanging indentation
- Positive and negative indentation values
- Individual formatting priority over global settings
- Independent global alignment reset
- Drag-and-drop section ordering
- Section visibility management
- Sidebar and main content placement
- Profile photo customization
- Reset customization settings

Customization preferences are stored separately for individual resumes.

### 9. Section-Level Rich Text Editing

Each supported resume section includes an individual editing interface.

- Edit Section controls
- Grouped dynamic entry editors
- Rich text editing interface
- Selected text formatting
- Whole-section formatting when no text is selected
- Font family customization
- Font size customization
- Font weight customization
- Text color customization
- Bold
- Italic
- Underline
- Strikethrough
- Remove default bold formatting
- Remove default italic formatting
- Explicit normal font weight
- Explicit normal font style
- Override template-provided bold and italic styles
- Clear text formatting

Formatting is applied through the editing interface while the
live preview remains display-only.

### 10. Advanced Bullet Customization

Supported description fields and certification entries
provide customizable bullet points.

Bullet formatting is available for supported education,
experience, project, certification, and custom section content.

Certification bullet markers can be customized independently
and translated into supported ATS PDF bullet styles.

Available bullet styles include:

- Standard disc
- Filled circle
- Hollow circle
- Small square
- Large square
- Dash
- Check mark
- Arrow
- Numbered list
- Alphabetical list
- No bullet marker

Additional bullet controls include:

- Bullet size
- Bullet color
- Bullet indentation
- Bullet spacing
- Positive and negative bullet indentation
- Positive and negative bullet spacing
- Certificate bullet customization
- Numbered and alphabetical certificate markers
- Real-time updates
- Reset bullet formatting

### 11. Advanced Text Spacing

ResumeX provides character-level and paragraph-level spacing controls.

- Letter spacing
- Word spacing
- Line height
- Paragraph spacing
- Individual entry spacing
- Negative letter spacing
- Negative word spacing
- Reduced line height
- Negative paragraph spacing
- Positive and negative entry spacing
- Real-time formatting updates
- Selected text customization
- Paragraph-level formatting
- Whole-section customization
- Reset spacing controls

Individual entry spacing controls the vertical distance
between entries in supported education, experience,
project, certification, and custom sections.

Entry-level spacing is stored separately for each resume.
Explicit individual entry spacing takes priority over
global entry spacing.

### 12. Text Alignment and Indentation

Supported resume content can be customized using:

- Left alignment
- Center alignment
- Right alignment
- Justified alignment
- Left indentation
- Right indentation
- First-line indentation
- Hanging indentation
- Positive and negative left indentation
- Positive and negative right indentation
- Positive and negative first-line indentation
- Positive and negative hanging indentation
- Global alignment customization
- Global indentation customization
- Individual paragraph formatting overrides
- Real-time preview updates
- Reset alignment and indentation

### 13. Compact Formatting Toolbar

The formatting interface organizes advanced controls into
a compact, section-specific toolbar.

- Font formatting controls
- Text color controls
- Bullet customization
- Text spacing controls
- Alignment and indentation controls
- Expandable formatting panels
- Non-sticky toolbar layout
- Selection-aware formatting
- Responsive editing controls

### 14. ATS Resume Checker

ResumeX includes a rule-based Applicant Tracking System
analysis module.

- Resume score from 0 to 100
- Resume completeness analysis
- Contact information checks
- Professional summary checks
- Education checks
- Skills checks
- Experience and project checks
- Missing section identification
- Formatting recommendations
- Passed checks
- Improvement suggestions
- Job description keyword analysis
- Matched and missing keyword identification

The ATS score is an indicative score generated by ResumeX.
It is not an official employer ATS score.

### 15. Content Assistant

The content assistant provides rule-based writing guidance.

- Resume content suggestions
- Professional writing assistance
- Section-specific guidance
- Suggested skills
- Duplicate skill prevention
- Content improvement recommendations

The content assistant uses client-side logic and does not
require an external AI service.

### 16. Professional Resume Review

The professional review module provides additional feedback
on resume quality.

- Resume quality assessment
- Section completeness review
- Professional presentation feedback
- Content improvement recommendations
- Formatting guidance
- Resume readiness checks
- Custom section analysis

### 17. Resume Validation

Validation mechanisms help identify incomplete or invalid information.

- Required information checks
- Contact information validation
- Resume completeness checks
- Input feedback
- Missing content identification
- Export readiness validation

### 18. Resume Management

Users can manage multiple resumes from the dashboard.

- Create resumes
- Edit existing resumes
- Rename resumes
- Duplicate resumes
- Delete resumes
- Search resumes
- Filter resumes
- Manage completed and draft resumes
- Resume-specific template selection
- Resume-specific customization

### 19. Automatic Saving

ResumeX automatically saves resume information during editing.

- Automatic data persistence
- Save status indicators
- Resume data restoration
- Individual resume storage
- Resume-specific formatting preferences

Users can continue editing previously saved resumes within
the same browser and website origin.

### 20. Version History

Version history allows users to save and restore important
resume revisions.

- Save resume versions
- Preview previous versions
- Restore previous versions
- Delete saved versions
- Display saved version timestamps
- Maintain up to 20 versions per resume
- Preserve newline-based skills data

Version history primarily preserves resume content.
Advanced formatting is stored separately.

### 21. PDF Resume Import

ResumeX supports importing existing text-based PDF resumes.

- PDF text extraction
- Contact information extraction
- Resume section detection
- Education and experience extraction
- Skills extraction
- Project and certification extraction
- Additional section detection
- Custom section import
- Extracted content review
- Transfer extracted information into the resume builder

Import accuracy depends on the original PDF structure.
Users should review imported content before exporting.

### 22. Export and Sharing Center

The Export Center provides a centralized interface for
resume export operations.

- Design PDF export
- ATS-friendly PDF export
- Plain text export
- File name customization
- Export configuration controls
- Resume quality checks
- Export readiness feedback

### 23. High-Resolution Design PDF

The design export captures the appearance of the live resume preview.

- High-resolution image capture
- Target rendering resolution of approximately 300 DPI
- Multi-page A4 document generation
- Template color preservation
- Typography preservation
- Advanced formatting preservation
- Profile photo support
- Consistent PDF export pipeline

Design PDFs prioritize visual appearance.

### 24. Independent ATS PDF Customization

ResumeX includes a dedicated ATS-friendly PDF export system.

- Selectable PDF text
- Structured document layout
- Independent ATS section ordering
- Independent section visibility controls
- Copy normal resume section order
- Drag-and-drop section arrangement
- Section movement controls
- Reset ATS section order
- Multi-page A4 export
- Interactive PDF preview
- Open preview in a separate tab
- Download the generated preview document

Supported text formatting, bullet customization, spacing,
alignment, and indentation are translated into the ATS PDF
where compatible with the PDF rendering engine.

The ATS PDF formatting integration also supports:

- Global font family and font size
- Global theme color
- Global page margins
- Global section spacing
- Global heading spacing
- Global entry spacing
- Individual entry spacing
- Global text alignment
- Global indentation
- Individual alignment and indentation
- Explicit removal of default bold and italic
- Signed letter and word spacing
- Reduced line height
- Signed paragraph spacing
- Signed bullet indentation and spacing
- Certificate bullet customization
- Numbered and alphabetical certificate markers
- Individual formatting priority over global settings

The ATS PDF retains selectable text and an independent
section management interface.

Supported formatting is translated into PDF drawing and
text operations rather than capturing the visual resume
as an image.

### 25. Backup and Restore

ResumeX provides browser-based backup management.

- Resume data backup
- Backup file export
- Backup restoration
- Resume data recovery
- Data portability through backup files

Some advanced formatting preferences are stored separately
and may not be included in every backup or version snapshot.

### 26. Profile and Account Settings

Users can manage their application profile and preferences.

- Profile information
- Profile avatar
- Account settings
- Application preferences
- Default template preferences
- Account-related actions

### 27. Responsive Web Design

ResumeX supports different screen sizes.

- Desktop layouts
- Laptop layouts
- Tablet-friendly interfaces
- Mobile-friendly navigation
- Responsive dashboard
- Responsive resume editor
- Mobile editor and preview navigation
- Responsive forms and formatting controls

---

## Application Screenshots

Application screenshots can be added to demonstrate
the completed frontend application.

Recommended screenshots:

| Screenshot | Demonstrates |
| --- | --- |
| Landing Page | Application introduction and navigation |
| Registration and Login | Demonstration authentication |
| Dashboard | Resume management and analytics |
| Resume Builder | Dynamic forms and live preview |
| Template Gallery | Available professional templates |
| Customize Resume | Global document customization |
| Section Editor | Advanced individual formatting |
| ATS Checker | Resume score and keyword analysis |
| Professional Review | Resume quality recommendations |
| ATS PDF Preview | Selectable PDF and section management |
| Design PDF | High-resolution visual export |
| Mobile Interface | Responsive application behavior |

Suggested screenshot directory:

```text
assets/
    screenshots/
        landing-page.png
        dashboard.png
        resume-builder.png
        templates.png
        customization.png
        section-editor.png
        ats-checker.png
        ats-preview.png
        mobile-view.png
```

Screenshots should use demonstration resume information
rather than real personal contact details.

Actual screenshots can be added after the final
deployment verification.

---

## Resume Templates

ResumeX includes the following 10 professional resume templates.

| No. | Template | Design Style |
| --- | --- | --- |
| 01 | Orange Profile | Modern profile layout |
| 02 | Navy Sidebar | Professional sidebar layout |
| 03 | Teal Fresher | Graduate-friendly design |
| 04 | Blue Programmer | Technical professional design |
| 05 | Charcoal Timeline | Experience-oriented layout |
| 06 | Classic Lines | Traditional ATS-oriented layout |
| 07 | Purple Professional | Modern professional design |
| 08 | Fresher Navy | Clean graduate resume layout |
| 09 | Minimal Orange | Minimal ATS-oriented design |
| 10 | Dark Diagonal | Creative professional layout |

All templates support customizable resume content,
typography, colors, spacing, and supported section placement.

---

## Resume Sections

### Standard Sections

| Section | Description |
| --- | --- |
| Personal Information | Name, contact details, professional title and links |
| Professional Summary | Career introduction and professional objectives |
| Education | Academic qualifications |
| Experience | Employment and professional experience |
| Skills | Technical and professional skills |
| Projects | Academic and personal projects |
| Certifications | Courses and professional certifications |
| Languages | Known languages and proficiency |

### Custom Sections

Users can create additional sections using the Add Custom Section feature.

Each custom section supports:

| Field | Purpose |
| --- | --- |
| Section Title | Name of the custom section |
| Entry Title | Name or heading of an individual entry |
| Subtitle | Supporting information |
| Date | Relevant date or duration |
| Description | Detailed information and bullet points |

Achievements, hobbies, internships, references, workshops,
and other additional information can be created as custom sections.

---

## Advanced Formatting

ResumeX provides multiple levels of document customization.

### Global Customization

Applies to the overall resume design.

| Property | Supported Control |
| --- | --- |
| Font Family | Font selection |
| Font Size | Numerical adjustment |
| Theme Color | Preset colors and custom HEX |
| Section Spacing | Numerical adjustment |
| Page Margin | Numerical adjustment |
| Section Order | Drag-and-drop |
| Section Visibility | Show or hide |
| Section Placement | Sidebar or main content |
| Heading Spacing | Signed numerical adjustment |
| Entry Spacing | Signed numerical adjustment |
| Global Alignment | Default, left, center, right, justify |
| Left Indentation | Signed numerical adjustment |
| Right Indentation | Signed numerical adjustment |
| First-Line Indentation | Signed numerical adjustment |
| Hanging Indentation | Signed numerical adjustment |

### Character-Level Formatting

Applies to selected text or supported section content.

| Property | Supported Control |
| --- | --- |
| Bold | Toggle |
| Italic | Toggle |
| Underline | Toggle |
| Strikethrough | Toggle |
| Font Family | Font selection |
| Font Size | Numerical selection |
| Font Weight | Weight selection |
| Text Color | Color picker and HEX input |
| Letter Spacing | Numerical adjustment |
| Word Spacing | Numerical adjustment |
| Remove Default Bold | Explicit normal font weight |
| Remove Default Italic | Explicit normal font style |

### Paragraph-Level Formatting

Applies to supported paragraphs and description entries.

| Property | Supported Control |
| --- | --- |
| Line Height | Numerical adjustment |
| Paragraph Spacing | Numerical adjustment |
| Text Alignment | Left, center, right, justify |
| Left Indentation | Numerical adjustment |
| Right Indentation | Numerical adjustment |
| First-Line Indentation | Numerical adjustment |
| Hanging Indentation | Numerical adjustment |
| Individual Entry Spacing | Signed numerical adjustment |

### Bullet Formatting

| Property | Supported Control |
| --- | --- |
| Bullet Shape | Multiple marker styles |
| Bullet Size | Numerical adjustment |
| Bullet Color | Color picker |
| Bullet Indentation | Numerical adjustment |
| Bullet Spacing | Numerical adjustment |

Formatting preferences are associated with individual resumes
and applied to supported content during preview and export.

### Supported Numerical Formatting Ranges

#### Individual Text Formatting

| Property | Minimum | Maximum | Unit |
| --- | ---: | ---: | --- |
| Font Size | 8 | 72 | px |
| Font Weight | 300 | 900 | CSS weight |
| Letter Spacing | -3 | 5 | px |
| Word Spacing | -5 | 12 | px |
| Line Height | 0.8 | 3 | Unitless |
| Paragraph Spacing | -10 | 30 | px |
| Entry Spacing | -10 | 40 | px |

#### Individual Bullet Formatting

| Property | Minimum | Maximum | Unit |
| --- | ---: | ---: | --- |
| Bullet Size | 6 | 32 | px |
| Bullet Indentation | -20 | 60 | px |
| Bullet Spacing | -10 | 30 | px |

#### Individual Indentation

| Property | Minimum | Maximum | Unit |
| --- | ---: | ---: | --- |
| Left Indentation | -20 | 60 | px |
| Right Indentation | -20 | 60 | px |
| First-Line Indentation | -20 | 60 | px |
| Hanging Indentation | -20 | 60 | px |

#### Global Resume Customization

| Property | Minimum | Maximum | Unit |
| --- | ---: | ---: | --- |
| Font Size | 10 | 16 | px |
| Section Spacing | 0 | 35 | px |
| Page Margin | 18 | 50 | px |
| Heading Spacing | -10 | 30 | px |
| Entry Spacing | -10 | 40 | px |
| Left Indentation | -20 | 60 | px |
| Right Indentation | -20 | 60 | px |
| First-Line Indentation | -20 | 60 | px |
| Hanging Indentation | -20 | 60 | px |

Negative values allow compact resume layouts and
controlled reductions in spacing and indentation.

Extreme negative values can cause overlapping content
or reduced readability. Users should review the live
preview and exported PDFs after applying these values.

### Formatting Scope and Priority

ResumeX supports several levels of formatting:

| Scope | Behavior |
| --- | --- |
| Template Defaults | Original visual template styling |
| Global Customization | Overall resume appearance |
| Section Formatting | Supported content within the opened section |
| Selected Text Formatting | Specific selected text |
| Paragraph Formatting | Individual paragraphs and description lines |
| Entry Formatting | Spacing between supported resume entries |
| Bullet Formatting | Individual supported bullet markers and spacing |

Explicit individual formatting takes priority over
corresponding global settings where supported.

Removing default bold or italic formatting explicitly
overrides the corresponding inherited template style.

Resetting a supported formatting property allows the
appropriate default or inherited styling to apply.

### Real-Time Formatting

Supported formatting controls update the resume preview
without requiring a separate Apply action.

The formatting toolbar remains non-sticky and is located
inside the individual section editing interface.

The resume preview remains display-only.

### Formatting Persistence

Formatting settings are stored separately for individual
users and resumes using browser storage.

Supported settings remain available when reopening
the corresponding saved resume.

Editing previously formatted text may require
reapplying some formatting.

### Certificate Bullet Formatting

Certification entries support customizable bullet markers.

Supported controls include:

- Marker shape
- Marker size
- Marker color
- Signed indentation
- Signed spacing
- Numbered markers
- Alphabetical markers
- Marker removal
- Reset formatting

Certificate formatting is supported in the visual
resume preview and the text-based ATS PDF export.

### Entry Spacing

Entry spacing controls the vertical distance between
consecutive entries within a resume section.

Supported entry sections include:

- Education
- Experience
- Projects
- Certifications
- Dynamic custom sections

Global entry spacing applies to supported entries
throughout the resume.

Individual entry spacing overrides the corresponding
global entry spacing for the selected section.

---

## Technology Stack

### Frontend Technologies

| Technology | Purpose |
| --- | --- |
| HTML5 | Semantic application structure |
| CSS3 | Styling, layouts and responsive design |
| Vanilla JavaScript | Application logic and interactivity |

### Browser APIs

| API | Purpose |
| --- | --- |
| DOM API | Dynamic content rendering |
| LocalStorage | Persistent application data |
| SessionStorage | Temporary session management |
| Selection API | Selected text detection |
| Range API | Character-level formatting |
| MutationObserver | Dynamic interface and preview updates |
| ResizeObserver | Responsive layout monitoring |
| Web Crypto API | Client-side password hashing |
| File API | Local file reading |
| Blob API | Downloadable file generation |
| Canvas API | Image-based document rendering |

### External Libraries

| Library | Purpose |
| --- | --- |
| html2canvas-pro | High-resolution resume design capture |
| jsPDF | Design and text-based PDF generation |
| PDF.js | PDF text extraction and import |

### JavaScript Concepts

- DOM manipulation
- Event handling
- Event delegation
- Functions and closures
- Arrays and objects
- Array methods
- Maps and Sets
- JSON serialization
- Dynamic element creation
- Browser storage APIs
- Asynchronous programming
- Promises
- Async and await
- Modular application logic
- Event-driven programming
- State management

### CSS Concepts

- Flexbox
- CSS Grid
- CSS custom properties
- Media queries
- Responsive layouts
- Pseudo-classes
- Pseudo-elements
- Transitions
- Dynamic theme styling
- Document layout styling
- Print-oriented styling

### Development and Deployment Tools

- Visual Studio Code
- Live Server
- Browser Developer Tools
- Git
- GitHub
- GitHub Actions
- GitHub Pages

---

## Application Architecture

ResumeX follows a modular, client-side application architecture.

```text
                        USER
                          |
                          v
                  USER INTERFACE
              HTML + CSS + JavaScript
                          |
                          v
              DEMO AUTHENTICATION
                          |
                          v
                      DASHBOARD
                          |
                          v
                   RESUME BUILDER
                          |
        +-----------------+-----------------+
        |                 |                 |
        v                 v                 v
   Dynamic Forms     Custom Sections     Validation
        |                 |                 |
        +-----------------+-----------------+
                          |
                          v
                  RESUME DATA MODEL
                          |
        +-----------------+-----------------+
        |                 |                 |
        v                 v                 v
   Template Engine   Formatting Engine   ATS Analyzer
        |                 |                 |
        +-----------------+-----------------+
                          |
                          v
                  LIVE RESUME PREVIEW
                          |
                          v
                   A4 PAGINATION
                          |
        +-----------------+-----------------+
        |                 |                 |
        v                 v                 v
    Design PDF      ATS-Friendly PDF     TXT Export
        |                 |                 |
        +-----------------+-----------------+
                          |
                          v
                     DOWNLOAD
```

Browser storage supports resume persistence, account sessions,
customization, formatting preferences, and version history.

The application does not require a backend server.

---

## Project Structure

```text
ResumeX/
|
|-- assets/
|
|-- css/
|   |-- ats-export.css
|   |-- ats.css
|   |-- auth.css
|   |-- backup-manager.css
|   |-- builder-responsive.css
|   |-- builder.css
|   |-- compact-toolbar.css
|   |-- custom-sections.css
|   |-- dashboard-analytics.css
|   |-- dashboard.css
|   |-- export-center.css
|   |-- pagination.css
|   |-- pdf-import.css
|   |-- professional-review.css
|   |-- profile-settings.css
|   |-- responsive.css
|   |-- resume-management.css
|   |-- rich-text-editor.css
|   |-- section-editor.css
|   |-- section-header.css
|   |-- style.css
|   |-- template-gallery.css
|   |-- templates.css
|   |-- text-alignment.css
|   |-- text-formatting.css
|   |-- text-spacing.css
|   |-- validation.css
|   |-- version-history.css
|
|-- js/
|   |-- ats-export.js
|   |-- ats.js
|   |-- auth.js
|   |-- backup-manager.js
|   |-- builder-responsive.js
|   |-- builder.js
|   |-- bullet-realtime.js
|   |-- compact-toolbar.js
|   |-- content-assistant.js
|   |-- custom-sections.js
|   |-- custom-template-integration.js
|   |-- dashboard-analytics.js
|   |-- dashboard.js
|   |-- export-center.js
|   |-- formatting-toolbar-fix.js
|   |-- main.js
|   |-- pagination.js
|   |-- pdf-import.js
|   |-- professional-review.js
|   |-- profile-settings.js
|   |-- resume-management.js
|   |-- rich-text-editor.js
|   |-- section-editor.js
|   |-- section-header.js
|   |-- storage.js
|   |-- template-bridge.js
|   |-- template-gallery.js
|   |-- templates.js
|   |-- text-alignment.js
|   |-- text-formatting.js
|   |-- text-spacing.js
|   |-- validation.js
|   |-- version-history.js
|
|-- .gitignore
|-- README.md
|-- favicon.svg
|-- index.html
|-- login.html
|-- register.html
|-- dashboard.html
|-- builder.html
```

### HTML Pages

| File | Responsibility |
| --- | --- |
| index.html | Application landing page |
| register.html | User registration |
| login.html | User login |
| dashboard.html | User workspace and resume management |
| builder.html | Resume creation, customization and export |

---

## JavaScript Modules

### Core Application

| Module | Responsibility |
| --- | --- |
| main.js | Landing page interactions |
| auth.js | Authentication demonstration |
| storage.js | Browser storage and session operations |
| dashboard.js | Dashboard functionality |
| dashboard-analytics.js | Dashboard statistics |
| builder.js | Core resume builder logic |
| builder-responsive.js | Responsive navigation and preview scroll stability |
| validation.js | Resume validation |

### Template and Section Management

| Module | Responsibility |
| --- | --- |
| templates.js | Template rendering, global typography, spacing, alignment and indentation |
| template-gallery.js | Template gallery management |
| template-bridge.js | Template selection integration |
| custom-sections.js | Dynamic custom resume sections |
| custom-template-integration.js | Custom section template integration |
| section-header.js | Unified section headers and contextual guidance |

### Formatting Engine

| Module | Responsibility |
| --- | --- |
| section-editor.js | Individual section editing |
| rich-text-editor.js | Rich text editing and selection management |
| text-formatting.js | Character formatting, explicit style overrides and certificate bullet customization |
| formatting-toolbar-fix.js | Unified section formatting toolbar |
| bullet-realtime.js | Real-time bullet formatting |
| text-spacing.js | Character, paragraph and individual entry spacing |
| text-alignment.js | Alignment and indentation |
| compact-toolbar.js | Expandable formatting control panels |

### Analysis and Review

| Module | Responsibility |
| --- | --- |
| ats.js | ATS scoring and keyword analysis |
| content-assistant.js | Rule-based content assistance |
| professional-review.js | Professional resume feedback |

### Document Processing

| Module | Responsibility |
| --- | --- |
| pagination.js | A4 pagination and page boundaries |
| export-center.js | Resume export operations |
| ats-export.js | Text-based ATS PDF generation and supported global and individual formatting integration |
| pdf-import.js | PDF import and text extraction |

### Resume and Account Management

| Module | Responsibility |
| --- | --- |
| resume-management.js | Resume management operations |
| version-history.js | Resume version management |
| backup-manager.js | Backup and restore operations |
| profile-settings.js | Profile and account preferences |

---

## Application Workflow

```text
Landing Page
     |
     v
Register / Login
     |
     v
User Dashboard
     |
     v
Create or Edit Resume
     |
     v
Enter Resume Information
     |
     v
Add Custom Sections
     |
     v
Select Professional Template
     |
     v
Customize Resume Design
     |
     v
Apply Advanced Text Formatting
     |
     v
Review Multi-Page Live Preview
     |
     v
Analyze ATS Score
     |
     v
Review and Improve Resume
     |
     v
Select Export Format
     |
     v
Download PDF / TXT
```

Resume information and supported customization preferences
are saved in browser storage during the editing process.

---

## ATS Analysis

ResumeX includes a rule-based resume analysis system that
evaluates resume information and provides improvement suggestions.

### Resume Analysis

The system evaluates factors such as:

- Contact information availability
- Professional summary
- Education information
- Experience information
- Technical skills
- Project information
- Resume completeness
- Formatting considerations
- Additional relevant content

### Job Description Analysis

Users can enter a job description to compare relevant
keywords against resume content.

The analysis helps identify:

- Matched keywords
- Missing keywords
- Relevant skills
- Potential content improvements

### ATS Score

The application generates a score between 0 and 100
based on internal evaluation rules.

The score is intended to support resume improvement.

It does not guarantee:

- Compatibility with every recruitment system
- Employer shortlisting
- Interview selection
- Job placement

ResumeX does not connect to external employer ATS platforms.

---

## PDF Export System

ResumeX provides three resume export formats.

### Export Comparison

| Feature | Design PDF | ATS-Friendly PDF | TXT |
| --- | --- | --- | --- |
| Professional layout | Yes | Yes | No |
| Selected visual template | Yes | No | No |
| Selectable text | No | Yes | Yes |
| Multi-page A4 | Yes | Yes | Not applicable |
| Profile photo | Supported | Omitted | No |
| Advanced formatting | Visual capture | Supported subset | No |
| Independent section management | No | Yes | No |
| Machine-readable content | Limited | Yes | Yes |

### Design PDF

Design PDF export captures the visual appearance of the
selected resume template.

It is designed to preserve:

- Template colors
- Resume typography
- Font sizes
- Text formatting
- Bullet formatting
- Section spacing
- Sidebar layouts
- Profile photos
- Alignment and indentation
- Multi-page document structure

Design PDF generation uses html2canvas-pro and jsPDF.

The rendering pipeline targets approximately 300 DPI
for high-resolution output.

Because the visual resume is captured as an image,
its text is generally not selectable or directly machine-readable.

### Design PDF Workflow

```text
Live Resume Preview
        |
        v
Refresh A4 Pagination
        |
        v
Wait for Fonts and Images
        |
        v
High-Resolution Canvas Capture
        |
        v
Split Capture into A4 Pages
        |
        v
Generate PDF using jsPDF
        |
        v
Download Design PDF
```

### ATS-Friendly PDF

The ATS-friendly export generates a text-based document
with a simplified professional layout.

It supports:

- Selectable PDF text
- Structured resume sections
- Independent section ordering
- Independent section visibility
- Supported font formatting
- Text colors
- Custom bullet markers
- Text spacing
- Paragraph alignment
- Indentation
- Global document customization
- Global heading and entry spacing
- Individual entry spacing
- Global alignment and indentation
- Individual formatting overrides
- Explicit normal bold and italic overrides
- Positive and negative spacing
- Positive and negative indentation
- Certificate bullet formatting
- Multi-page document generation
- PDF preview before download

The ATS export translates supported formatting into PDF
text and drawing operations.

Some browser fonts are mapped to available PDF fonts.
The ATS document may therefore differ visually from
the selected design template.

### ATS Formatting Compatibility

| Formatting Category | Design PDF | ATS PDF |
| --- | --- | --- |
| Font Family | Visual capture | Supported PDF font mapping |
| Font Size | Visual capture | Supported |
| Font Weight | Visual capture | Supported PDF font styles |
| Text Color | Visual capture | Supported |
| Bold and Italic | Visual capture | Supported |
| Remove Default Bold and Italic | Visual capture | Supported |
| Underline and Strikethrough | Visual capture | Supported |
| Letter and Word Spacing | Visual capture | Supported |
| Line Height | Visual capture | Supported within rendering limits |
| Paragraph Spacing | Visual capture | Supported |
| Individual Entry Spacing | Visual capture | Supported |
| Global Heading Spacing | Visual capture | Supported |
| Global Entry Spacing | Visual capture | Supported |
| Global Alignment | Visual capture | Supported |
| Individual Alignment | Visual capture | Supported |
| Global Indentation | Visual capture | Supported |
| Individual Indentation | Visual capture | Supported |
| Custom Bullet Markers | Visual capture | Supported drawing operations |
| Certificate Bullets | Visual capture | Supported |
| Profile Photo | Supported | Omitted |
| Visual Template Layout | Supported | Simplified layout |
| Selectable Text | No | Yes |

ATS PDF formatting is designed to preserve supported
document formatting while maintaining selectable text.

It does not attempt to reproduce the complete visual
template or every browser-specific font characteristic.

### ATS PDF Workflow

```text
Resume Information
        |
        v
Read Saved Formatting
        |
        v
Apply ATS Section Preferences
        |
        v
Calculate Text and Paragraph Layout
        |
        v
Generate Text-Based A4 Pages
        |
        v
Display PDF Preview
        |
        v
Download Previewed PDF
```

### Plain Text Export

Users can export resume content in TXT format for:

- Copying resume information
- Editing content in text editors
- Transferring resume information
- Applications requiring plain text

### A4 Pagination

ResumeX includes a dedicated pagination module.

Standard A4 dimensions:

| Property | Value |
| --- | --- |
| Width | 210 mm |
| Height | 297 mm |
| Orientation | Portrait |
| Aspect Ratio | 210:297 |

The pagination system is designed to:

- Calculate required page count
- Maintain A4 page dimensions
- Arrange content across multiple pages
- Reduce content clipping
- Reduce unnecessary trailing pages
- Recalculate layout after formatting changes
- Preserve preview scroll stability during editing

---

## Data Storage

ResumeX uses browser-based storage instead of a
traditional backend database.

### LocalStorage

LocalStorage is used for persistent information such as:

- Demonstration user accounts
- Remembered sessions
- Saved resumes
- Template preferences
- Global customization
- Text formatting
- Bullet formatting
- Text spacing
- Individual entry spacing
- Global heading and entry spacing
- Global alignment and indentation
- Alignment and indentation
- ATS export preferences
- Profile information
- Version history
- Application preferences

### SessionStorage

SessionStorage is used for temporary session-related information
when persistent login is not selected.

### Storage Architecture

```text
Browser Storage
|
|-- User Accounts
|-- Session Information
|
|-- User Resumes
|   |-- Personal Information
|   |-- Professional Summary
|   |-- Education
|   |-- Experience
|   |-- Skills
|   |-- Projects
|   |-- Certifications
|   |-- Languages
|   |-- Custom Sections
|
|-- Resume Preferences
|   |-- Selected Template
|   |-- Global Customization
|   |-- Profile Photo
|   |-- Text Formatting
|   |-- Bullet Formatting
|   |-- Text Spacing
|   |-- Individual Entry Spacing
|   |-- Alignment and Indentation
|   |-- ATS Section Preferences
|
|-- Version History
|-- Profile Information
|-- Application Preferences
```

### Example Storage Keys

| Storage Key | Purpose |
| --- | --- |
| resumex_users | Demonstration user accounts |
| resumex_session | Session information |
| resumex_resumes_USERID | User-specific resumes |
| resumex_template_USERID_RESUMEID | Selected resume template |
| resumex_custom_USERID_RESUMEID | Global customization |
| resumex_photo_USERID_RESUMEID | Resume profile photo |
| resumex_text_formatting_USERID_RESUMEID | Text formatting |
| resumex_bullet_formatting_USERID_RESUMEID | Bullet customization |
| resumex_text_spacing_USERID_RESUMEID | Text spacing |
| resumex_entry_spacing_USERID_RESUMEID | Individual entry spacing |
| resumex_text_alignment_USERID_RESUMEID | Alignment and indentation |
| resumex_ats_settings_USERID_RESUMEID | ATS export preferences |
| resumex_versions_USERID_RESUMEID | Resume version history |

USERID and RESUMEID represent the corresponding
user and resume identifiers.

### Data Privacy and Security

Resume information is stored locally within the user's browser.

Important considerations:

- Data is specific to the browser and website origin.
- Data is not automatically synchronized across devices.
- Clearing browser storage may remove saved resumes.
- Localhost data does not automatically transfer to GitHub Pages.
- Browser storage has capacity limitations.
- Browser data can be accessed or modified through developer tools.
- Client-side password hashing is not sufficient for secure authentication.
- Client-side protected pages do not provide server-enforced access control.
- External PDF libraries are loaded from third-party resources.
- Backup files should be handled carefully because they may contain personal data.

Use demonstration information when evaluating the application.

Do not reuse important account passwords.

---

## Installation and Setup

ResumeX does not require Node.js, npm, a database,
or a backend server.

### Prerequisites

- Modern web browser
- Git
- Visual Studio Code (recommended)
- Live Server extension (recommended)
- Internet connection for external PDF libraries

### Step 1: Clone the Repository

```bash
git clone https://github.com/phanim041/ResumeX.git
```

### Step 2: Open the Project Directory

```bash
cd ResumeX
```

### Step 3: Open in Visual Studio Code

```bash
code .
```

Alternatively, open the ResumeX folder manually
in Visual Studio Code.

### Step 4: Run the Application

1. Install the Live Server extension.
2. Open index.html.
3. Right-click inside the file.
4. Select Open with Live Server.

The application will typically run at:

```text
http://127.0.0.1:5500/
```

The port may differ depending on the local configuration.

### Alternative: Use the Hosted Version

Open the live application:

https://phanim041.github.io/ResumeX/

No installation is required.

---

## How to Use

### Step 1: Create an Account

Register using demonstration account information.

### Step 2: Login

Login using the registered account credentials.

### Step 3: Open Dashboard

Access the dashboard to create and manage resumes.

### Step 4: Create a Resume

Select the Create Resume option.

### Step 5: Enter Resume Information

Complete the relevant standard resume sections.

### Step 6: Enter Skills

Enter one skill or skill category per line.

```text
Programming: Python, JavaScript
Frontend: HTML, CSS, ReactJS
Backend: Django, FastAPI
Database: MySQL, PostgreSQL
```

Press Enter to create another skill entry.

Commas inside each line remain part of that entry.

### Step 7: Add Custom Sections

Create additional sections such as Internships,
Achievements, Workshops, or References.

### Step 8: Select a Template

Choose one of the 10 available professional templates.

### Step 9: Customize the Resume

Adjust global fonts, colors, spacing, margins,
section ordering, visibility, and placement.

Global customization also includes heading spacing,
entry spacing, text alignment, and four indentation controls.

Use the numerical controls to increase or decrease
supported spacing and indentation values.

### Step 10: Apply Advanced Formatting

Select Edit Section for the required resume section.

Select specific text to format only that text.

When no text is selected, formatting can apply to
supported content throughout the opened section.

Available controls include:

- Font formatting
- Text color
- Bullet customization
- Text spacing
- Alignment
- Indentation

Individual section controls also support entry spacing,
certificate bullet formatting, and explicit removal of
default bold and italic formatting.

Use negative spacing and indentation values carefully
to create compact layouts without overlapping content.

### Step 11: Analyze Resume Quality

Use the ATS checker, job description analysis,
content assistant, and professional review tools.

### Step 12: Review the Resume

Check the live preview, formatting, content,
and multi-page A4 layout.

### Step 13: Export the Resume

Choose the preferred export format:

- Design PDF
- ATS-Friendly PDF
- Plain Text

For ATS export, users can independently customize
section ordering and visibility before downloading.

### Step 14: Save Important Versions

Use Version History to preserve important resume revisions.

### Step 15: Backup Resume Data

Export a backup file to preserve supported resume data.

### Step 16: Manage Saved Resumes

Return to the dashboard to edit, duplicate,
organize, or delete existing resumes.

---

## Deployment

ResumeX uses GitHub Pages for static application hosting.

### Deployment Configuration

| Setting | Value |
| --- | --- |
| Platform | GitHub Pages |
| Repository | phanim041/ResumeX |
| Deployment Source | Deploy from a branch |
| Branch | main |
| Directory | / (root) |
| Build and Deployment | GitHub Actions |

### Deployment Process

1. Create a GitHub repository.
2. Initialize Git in the local project.
3. Stage and commit the project files.
4. Connect the local repository to GitHub.
5. Push the project to the main branch.
6. Open repository Settings.
7. Select Pages.
8. Select Deploy from a branch.
9. Select main and / (root).
10. Save the configuration.
11. Verify the deployment workflow in GitHub Actions.

### Live Website

https://phanim041.github.io/ResumeX/

---

## Updating the Application

After making changes to the local project, review
the modified files using:

```bash
git status
```

Review the changes:

```bash
git diff
```

Stage the required files:

```bash
git add .
```

Create a commit:

```bash
git commit -m "Describe your changes"
```

Push the changes to GitHub:

```bash
git push origin main
```

GitHub Pages can automatically redeploy the application
after changes are pushed to the configured deployment branch.

Deployment status can be checked at:

https://github.com/phanim041/ResumeX/actions

After deployment succeeds, refresh the live website
and verify the updated functionality.

Avoid committing temporary updater files, personal resumes,
backup files, credentials, and unnecessary development files.

---

## Testing

ResumeX has undergone iterative manual development
and functional regression testing.

### Functional Testing Areas

| Module | Test Coverage |
| --- | --- |
| Authentication | Registration, login, Remember Me and logout |
| Dashboard | Navigation, statistics and resume access |
| Resume Builder | Resume creation and editing |
| Dynamic Forms | Adding and removing resume entries |
| Custom Sections | Creation, renaming, editing and removal |
| Skills | Newline separation and comma preservation |
| Templates | Selection and rendering of 10 templates |
| Global Customization | Fonts, colors, spacing and margins |
| Section Editor | Individual section editing |
| Text Formatting | Selected text and whole-section formatting |
| Bullet Formatting | Shape, size, color, indentation and spacing |
| Text Spacing | Letter, word, line and paragraph spacing |
| Text Alignment | Left, center, right and justify |
| Indentation | Left, right, first-line and hanging indentation |
| Formatting Toolbar | Expandable panels and selection handling |
| Live Preview | Real-time content and formatting updates |
| Preview Stability | Scroll preservation during section editing |
| ATS Analysis | Resume scoring and keyword analysis |
| Professional Review | Resume quality and improvement feedback |
| Content Assistant | Content and skill suggestions |
| Validation | Resume information checks |
| Design PDF | High-resolution visual document generation |
| ATS PDF | Selectable text and formatting translation |
| ATS Section Manager | Independent ordering and visibility |
| Pagination | Multi-page A4 document handling |
| PDF Import | Text extraction and resume data transfer |
| Resume Management | Create, edit, duplicate and delete |
| Version History | Saving, previewing and restoring versions |
| Backup | Backup export and restoration |
| Profile Settings | Profile and account preferences |
| Responsive Design | Desktop and mobile layouts |
| Code Quality | JavaScript syntax and dependency review |
| Signed Text Spacing | Positive and negative spacing values |
| Signed Bullet Formatting | Positive and negative bullet indentation and spacing |
| Signed Indentation | Four signed indentation controls |
| Default Style Overrides | Removal of inherited bold and italic |
| Individual Entry Spacing | Entry spacing in supported sections |
| Global Heading Spacing | Resume-wide heading spacing |
| Global Entry Spacing | Resume-wide entry spacing |
| Global Alignment | Four global text alignment options |
| Global Indentation | Four global indentation controls |
| Certificate Bullets | Marker shape, size, color, spacing and indentation |
| Formatting Priority | Individual settings over corresponding global settings |
| ATS Formatting Integration | Supported global and individual formatting |
| ATS Certificate Bullets | Custom certificate marker rendering |
| PDF Consistency | Preview and downloaded document consistency |

### Regression Testing

Regression testing has focused on:

- Existing feature compatibility
- Resume data persistence
- Template switching
- Advanced formatting persistence
- Custom section integration
- PDF generation
- Multi-page pagination
- Skills separation
- Responsive layout behavior
- Browser console cleanup

### Latest Development Test Results

The following manual test groups were reported as
passed during iterative project development.

| Test Group | Reported Result |
| --- | --- |
| Advanced Formatting Regression | 62 / 62 passed |
| Pagination Stability | 14 / 14 passed |
| Application Regression | 76 / 76 passed |
| Signed Text Spacing | 10 / 10 passed |
| Global Alignment and Indentation | 16 / 16 passed |
| Certificate Bullet Formatting | 13 / 13 passed |
| Final ATS Formatting Integration | 23 / 23 passed |

These results represent developer-reported manual
functional testing during different development stages.

Test groups may contain overlapping scenarios and
should not be interpreted as a count of unique
automated test cases.

### Final ATS Formatting Regression

The final ATS formatting test group covered:

1. Global font family and size
2. Global theme color
3. Global page margin
4. Global section and heading spacing
5. Global entry spacing
6. Individual entry spacing
7. Negative letter and word spacing
8. Negative paragraph spacing
9. Reduced line height
10. Four signed indentation controls
11. Four alignment options
12. Individual formatting priority
13. Remove default bold and italic
14. Certificate bullet customization
15. Numbered and alphabetical certificates
16. Existing project and experience bullets
17. Custom section formatting
18. Independent ATS section management
19. Multi-page A4 document generation
20. Selectable PDF text
21. ATS preview and download consistency
22. Normal resume preview compatibility
23. Normal PDF compatibility

All 23 scenarios were reported as passed by
the project developer.

### Testing Approach

Testing has primarily been performed manually during development.

A dedicated automated testing suite is not included.

The latest deployment should be verified after pushing
the final local changes to GitHub.

---

## Technical Highlights

ResumeX demonstrates practical implementation of:

- Modular frontend application architecture
- Dynamic DOM manipulation
- Client-side state management
- Dynamic form generation
- Browser-based authentication demonstrations
- User-specific data persistence
- Dynamic resume template rendering
- Custom resume section management
- Real-time document preview
- Selection-aware rich text editing
- Character-level formatting
- Paragraph-level formatting
- Advanced bullet customization
- Certificate bullet formatting
- Signed character and paragraph spacing
- Signed indentation controls
- Explicit inherited style overrides
- Individual entry spacing
- Global heading and entry spacing
- Global alignment and indentation
- Formatting inheritance and override management
- Supported formatting translation into ATS PDFs
- Independent ATS export configuration
- Rule-based ATS scoring
- Job description keyword analysis
- High-resolution PDF generation
- Selectable text-based PDF generation
- Multi-page A4 pagination
- PDF text extraction
- Resume version management
- Backup and restore functionality
- Responsive web application design
- Git version control
- GitHub Pages deployment

The project demonstrates how a feature-rich application
can be developed using core frontend technologies without
relying on a frontend framework.

---

## Limitations

The current frontend-only version has the following limitations:

### Authentication and Security

- No backend server or centralized database.
- Authentication is browser-based and not production-secure.
- Client-side password hashing does not replace secure server-side authentication.
- Browser storage is not a secure credential or sensitive-data vault.

### Data Management

- Resume data is stored locally within the browser.
- No automatic cross-device synchronization.
- Browser storage limits may affect available storage.
- Clearing browser data may remove saved information.
- Advanced formatting may not be fully included in backups or version snapshots.
- Editing previously formatted text may require reapplying some formatting.

### Advanced Formatting

- Extreme negative spacing can cause content overlap.
- Reduced line height may affect readability.
- Large indentation values may reduce available content width.
- Some formatting settings depend on the original field content.
- Editing or rearranging entries may require formatting adjustments.
- Individual formatting support depends on the selected field.
- Advanced formatting undo and redo are not fully implemented.
- Advanced formatting backup and version restoration are limited.

### ATS Analysis

- ATS analysis uses internal rule-based evaluation.
- No external AI service is integrated.
- ATS scores do not guarantee employer acceptance or shortlisting.
- Grouped skill entries may affect skill-count-based scoring.

### PDF Processing

- Design PDFs are image-based and may not be machine-readable.
- ATS PDFs may use substitute fonts supported by the PDF library.
- ATS PDFs do not reproduce every visual template element.
- Some browser font families map to Times, Helvetica, or Courier.
- Font weights may map to available normal and bold PDF styles.
- Some personal information uses fixed default PDF font sizes.
- Center or right-aligned bullet markers may not follow text positioning exactly.
- Extreme signed spacing values may affect PDF layout and pagination.
- Selectable PDF text does not guarantee compatibility with every employer ATS.
- PDF import accuracy depends on the original document structure.
- Scanned PDFs without readable text require separate OCR processing.
- Wrapped PDF text may require manual correction after importing.
- External PDF libraries may require an internet connection.

### Testing

- Testing is primarily manual.
- No dedicated automated testing suite is included.
- Compatibility with every browser and recruitment system is not guaranteed.

These limitations reflect the intentional frontend-only
scope of the project.

---

## Future Enhancements

Potential enhancements for a separate future version include:

- FastAPI or Django backend integration
- PostgreSQL database integration
- Secure server-side authentication
- Production-grade password hashing
- Email verification
- Password recovery
- Cloud-based resume storage
- Cross-device synchronization
- AI-powered resume recommendations
- Advanced job description analysis
- Additional resume templates
- Cover letter generation
- Public resume sharing links
- Vector-based design PDF generation
- Advanced formatting undo and redo
- Complete formatting backup and version restoration
- OCR-based scanned PDF import
- Automated testing
- Enhanced accessibility
- Optional three-panel professional builder workspace
- Dedicated feature navigation and collapsible editor panels
- Resizable editor and preview workspaces
- Expanded PDF font embedding
- Improved advanced formatting compatibility

These enhancements are optional future improvements
and are not required for the current frontend version.

---

## Learning Outcomes

Developing ResumeX provided practical experience in:

### Frontend Development

- Building a complete frontend web application
- Structuring semantic HTML pages
- Designing responsive interfaces using CSS
- Implementing application logic using Vanilla JavaScript
- Creating reusable JavaScript modules
- Managing complex DOM interactions
- Developing dynamic form interfaces

### Application Engineering

- Managing browser storage and application state
- Implementing client-side authentication demonstrations
- Developing dynamic template systems
- Implementing custom section management
- Building selection-aware text formatting
- Managing character-level and paragraph-level styles
- Implementing signed numerical formatting controls
- Managing global and individual formatting priorities
- Implementing explicit inherited style overrides
- Managing entry-level spacing
- Developing global alignment and indentation controls
- Maintaining compatibility across multiple application modules

### Document Processing

- Generating downloadable PDF documents
- Managing multi-page A4 layouts
- Rendering high-resolution document images
- Generating selectable PDF text
- Implementing PDF text extraction
- Handling document formatting and pagination

### Development Workflow

- Debugging frontend application issues
- Performing manual functional testing
- Reviewing JavaScript syntax
- Cleaning unused dependencies
- Managing project structure
- Using Git for version control
- Publishing source code on GitHub
- Deploying applications using GitHub Pages
- Managing application updates after deployment

---

## Author

### Mallipudi Hema Sai Phanendra

Python Full Stack Developer Aspirant

B.Tech – Electrical and Electronics Engineering

Interested in:

- Frontend Development
- Full Stack Development
- Python Development
- Web Application Development
- Software Engineering

**GitHub:** [phanim041](https://github.com/phanim041)

**Project Repository:**
[ResumeX](https://github.com/phanim041/ResumeX)

**Live Application:**
[Launch ResumeX](https://phanim041.github.io/ResumeX/)

---

## Acknowledgements

ResumeX makes use of browser APIs and open-source
libraries that support frontend development and
PDF document processing.

Special thanks to the developers and communities behind:

- HTML, CSS and JavaScript
- MDN Web Docs
- html2canvas-pro
- jsPDF
- PDF.js
- Visual Studio Code
- Git
- GitHub
- GitHub Pages

---

## Project Status

**Frontend Development Completed**

ResumeX is a completed frontend portfolio project
developed using HTML5, CSS3, and Vanilla JavaScript.

The project includes professional resume creation,
advanced document customization, custom resume sections,
rule-based ATS analysis, resume management, PDF import,
and multiple document export formats.

The application uses GitHub Pages for hosting and supports
redeployment when updates are pushed to the configured branch.

### Final Feature Status

| Development Area | Status |
| --- | --- |
| Authentication Demonstration | Completed |
| Dashboard and Resume Management | Completed |
| Dynamic Resume Builder | Completed |
| 10 Professional Templates | Completed |
| Custom Resume Sections | Completed |
| Enter-Based Skills Management | Completed |
| Real-Time Multi-Page Preview | Completed |
| Advanced Character Formatting | Completed |
| Advanced Bullet Formatting | Completed |
| Certificate Bullet Formatting | Completed |
| Signed Text Spacing | Completed |
| Signed Indentation | Completed |
| Default Style Overrides | Completed |
| Individual Entry Spacing | Completed |
| Global Heading and Entry Spacing | Completed |
| Global Alignment and Indentation | Completed |
| ATS Analysis and Keyword Matching | Completed |
| Professional Review | Completed |
| Content Assistant | Completed |
| PDF Resume Import | Completed |
| High-Resolution Design PDF | Completed |
| Text-Based ATS PDF | Completed |
| ATS Formatting Integration | Completed |
| Version History | Completed |
| Basic Backup and Restore | Completed |
| Responsive Application Design | Completed |
| Development Regression Testing | Completed |
| Final Documentation | Updated |
| Latest GitHub Deployment Verification | Pending |
| Final Live Website Testing | Pending |

### Scope Decisions

The following optional enhancements were intentionally
deferred to preserve the completed frontend project scope:

- Vector-based visual template PDF generation
- Dedicated advanced formatting undo and redo
- Complete advanced formatting backup integration
- Three-panel professional workspace redesign
- Backend and database integration

The existing resume builder interface remains in use.

ResumeX is complete within its intended frontend
portfolio scope. Final repository updates and live
deployment verification should be performed before
announcing the latest release.

---

<div align="center">

### ResumeX – Smart Resume Builder

**Build. Customize. Analyze. Export.**

Developed by Mallipudi Hema Sai Phanendra

If you find this project useful, consider giving
the repository a star.

[Live Demo](https://phanim041.github.io/ResumeX/) |
[GitHub Repository](https://github.com/phanim041/ResumeX)

</div>
