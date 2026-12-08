# ResumeX – Smart Resume Builder

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=github&logoColor=white)
![Status](https://img.shields.io/badge/Status-Deployed-success?style=for-the-badge)

## Overview

ResumeX is a feature-rich, browser-based Smart Resume Builder designed
to help students, fresh graduates, job seekers, and professionals create,
customize, manage, analyze, and export professional resumes.

The application provides 10 professional resume templates, real-time
resume preview, ATS analysis, job description keyword matching, advanced
customization, resume management, version history, backup and restore,
and multi-page PDF export.

ResumeX is developed entirely using HTML, CSS, and Vanilla JavaScript
without requiring a backend server, database, or frontend framework.

The project demonstrates practical frontend development, DOM manipulation,
browser storage management, modular JavaScript architecture, responsive
web design, document generation, and application deployment.

---

## Live Demo

Experience ResumeX directly in your browser.

- **Live Website:** [Launch ResumeX](https://phanim041.github.io/ResumeX/)
- **Source Code:** [GitHub Repository](https://github.com/phanim041/ResumeX)
- **Hosting Platform:** GitHub Pages
- **Deployment Branch:** main
- **Project Status:** Completed and Deployed

---

## Table of Contents

- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [Resume Templates](#resume-templates)
- [Resume Sections](#resume-sections)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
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
- [Author](#author)

---

## Project Objectives

The primary objectives of ResumeX are:

- Simplify the professional resume creation process.
- Provide multiple customizable resume designs.
- Display resume changes through a real-time preview.
- Help users identify resume completeness and formatting issues.
- Support job description keyword analysis.
- Generate professional multi-page PDF resumes.
- Provide browser-based resume management.
- Demonstrate advanced frontend development using Vanilla JavaScript.
- Build a responsive application without a backend dependency.
- Provide an accessible online portfolio project.

---

## Key Features

### 1. User Authentication

ResumeX includes a browser-based authentication system for
demonstrating account and session management.

Features include:

- User registration
- User login
- Remember Me functionality
- Form validation
- Session management
- Protected application pages
- User-specific resume storage
- Logout functionality

Authentication is implemented using LocalStorage and SessionStorage.

This authentication system is intended for demonstration purposes
and is not production-grade authentication.

### 2. Professional Dashboard

The dashboard provides a centralized workspace for managing resumes.

Features include:

- Personalized welcome message
- User profile information
- Total resume count
- Completed resume count
- Draft resume count
- Last updated information
- Recent resumes
- Resume search
- Resume status filtering
- Quick resume creation
- Template gallery navigation
- Dashboard analytics
- Resume management tools

### 3. Smart Resume Builder

The resume builder provides a structured interface for creating
and editing professional resumes.

Features include:

- Dynamic resume forms
- Personal information management
- Multiple education entries
- Multiple experience entries
- Multiple project entries
- Skills management
- Certification management
- Language management
- Achievements management
- Hobbies and interests
- Professional references
- Resume title management
- Automatic saving
- Form validation
- Real-time resume updates

### 4. Real-Time Resume Preview

The live preview displays resume content as the user enters
or modifies information.

Features include:

- Instant content updates
- Dynamic template rendering
- Live typography updates
- Real-time color customization
- Dynamic section arrangement
- Professional document layout
- Profile photo support
- Multi-page resume preview
- A4 page boundaries
- Responsive preview interface

### 5. Professional Resume Templates

ResumeX provides 10 professionally designed resume templates
for different career requirements.

Features include:

- Template gallery
- Instant template switching
- Sidebar-based layouts
- Single-column layouts
- Modern professional layouts
- Traditional resume layouts
- ATS-oriented template options
- Customizable template colors
- Dynamic content placement

### 6. Advanced Resume Customization

Users can personalize the appearance and structure of their resumes.

Customization options include:

- Font family selection
- Font size adjustment
- Theme color selection
- Section spacing adjustment
- Page margin adjustment
- Section visibility controls
- Drag-and-drop section ordering
- Sidebar and main content placement
- Profile photo customization
- Template-specific layouts

Customization preferences are saved for individual resumes.

### 7. ATS Resume Checker

ResumeX includes a rule-based Applicant Tracking System
analysis module.

Features include:

- Resume score from 0 to 100
- Resume completeness analysis
- Contact information checks
- Education checks
- Skills checks
- Experience and project checks
- Formatting recommendations
- Missing section identification
- Passed checks
- Improvement suggestions
- Job description keyword analysis
- Matched keyword identification
- Missing keyword identification

The ATS score is an indicative score generated by ResumeX.
It does not represent an official employer ATS score.

### 8. Content Assistant

The content assistant helps users improve resume content.

Features include:

- Resume writing assistance
- Professional content suggestions
- Resume section guidance
- Content improvement support

The content assistant uses client-side logic and does not
require an external AI service.

### 9. Professional Resume Review

The professional review module provides additional feedback
on resume quality and presentation.

Features include:

- Resume quality assessment
- Section completeness review
- Professional presentation feedback
- Content improvement recommendations
- Formatting guidance
- Resume readiness checks

### 10. Resume Validation

ResumeX includes validation mechanisms to improve data quality
and identify missing information.

Features include:

- Required information checks
- Contact information validation
- Resume completeness checks
- Input feedback
- Missing content identification
- Export readiness validation

### 11. Resume Management

Users can manage multiple resumes from a centralized workspace.

Features include:

- Create resumes
- Edit existing resumes
- Rename resumes
- Duplicate resumes
- Delete resumes
- Search resumes
- Filter resumes
- Manage completed resumes
- Manage draft resumes
- Resume-specific customization
- Resume-specific template selection

### 12. Automatic Saving

ResumeX automatically saves resume information during editing.

Features include:

- Automatic resume data saving
- Save status indicators
- Resume data persistence
- Restoration of saved resume information
- Individual resume storage

Users can continue editing previously saved resumes in the
same browser.

### 13. Version History

Version history helps users manage previous resume versions.

Features include:

- Resume version management
- Previous version viewing
- Version restoration
- Resume revision tracking

### 14. PDF Import

ResumeX provides PDF import functionality to assist users
with existing resume documents.

Features include:

- Import existing PDF resumes
- Extract available text from PDF documents
- Assist with transferring resume information
- Reduce manual data entry

Import accuracy depends on the structure and text content
of the original PDF.

### 15. Export and Sharing Center

The Export Center provides a centralized interface for
resume export operations.

Features include:

- Design PDF export
- ATS-friendly PDF export
- Plain text export
- File name customization
- Page size options
- Margin options
- Export quality checks
- Resume completeness checks
- Export readiness feedback

### 16. Multi-Page PDF Export

ResumeX supports professional resume documents that extend
beyond a single page.

Features include:

- A4-oriented document pagination
- Automatic page count calculation
- Multi-page resume generation
- Content continuation across pages
- Page boundary management
- Template styling preservation
- Prevention of unnecessary trailing pages
- Consistent export behavior

### 17. ATS-Friendly PDF Export

A dedicated ATS-friendly export option provides a
text-based resume document.

Features include:

- Selectable PDF text
- Structured resume sections
- Simplified formatting
- Professional document presentation
- ATS-oriented content organization
- Export preview

This option is designed to improve machine readability
compared with image-based PDF exports.

### 18. Backup and Restore

ResumeX includes browser-based backup management.

Features include:

- Resume data backup
- Backup file export
- Backup restoration
- Resume data recovery
- Data portability between browsers through backup files

### 19. Profile and Account Settings

Users can manage their application profile and preferences.

Features include:

- User profile information
- Profile customization
- Profile avatar management
- Account settings
- Application preferences
- Default template preferences
- Account-related actions

### 20. Responsive Web Design

ResumeX is designed for different screen sizes.

Features include:

- Desktop layouts
- Laptop layouts
- Tablet-friendly interfaces
- Mobile-friendly navigation
- Responsive dashboard
- Responsive resume editor
- Mobile editor and preview navigation
- Responsive forms and controls

---

## Resume Templates

ResumeX includes the following 10 resume templates:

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

Templates support different content arrangements, colors,
typography, and section placement.

Users can switch templates without re-entering their
resume information.

---

## Resume Sections

The resume builder supports the following content sections:

| Section | Description |
| --- | --- |
| Personal Information | Name, contact details and professional information |
| Professional Summary | Career introduction and professional objectives |
| Education | Academic qualifications |
| Experience | Employment and internship experience |
| Skills | Technical and professional skills |
| Projects | Academic and personal projects |
| Certifications | Courses and professional certifications |
| Languages | Known languages |
| Achievements | Academic and professional accomplishments |
| Hobbies | Interests and extracurricular activities |
| References | Professional references |

Users can customize the visibility, ordering, and placement
of supported resume sections.

---

## Technology Stack

### Frontend Technologies

| Technology | Purpose |
| --- | --- |
| HTML5 | Semantic application structure |
| CSS3 | Styling, layouts and responsive design |
| Vanilla JavaScript | Application logic and interactivity |

### JavaScript Concepts

- DOM manipulation
- Event handling
- Functions
- Arrays and objects
- Array methods
- JSON serialization
- Form handling
- Dynamic element creation
- Browser storage APIs
- Asynchronous operations
- Modular application logic
- Event-driven programming

### CSS Concepts

- Flexbox
- CSS Grid
- CSS custom properties
- Media queries
- Responsive layouts
- Transitions
- Pseudo-classes
- Pseudo-elements
- Dynamic theme styling
- Document layout styling

### Browser Storage

| Technology | Purpose |
| --- | --- |
| LocalStorage | Persistent application and resume data |
| SessionStorage | Browser session management |

### External Libraries

| Library | Purpose |
| --- | --- |
| html2canvas-pro | Capture rendered resume designs |
| jsPDF | Generate downloadable PDF documents |
| PDF.js | PDF text extraction and import |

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
          AUTHENTICATION LAYER
                   |
                   v
             DASHBOARD
                   |
                   v
           RESUME BUILDER
                   |
        +----------+----------+
        |          |          |
        v          v          v
     Template     ATS      Resume
      Engine    Analyzer  Validation
        |          |          |
        +----------+----------+
                   |
                   v
           LIVE RESUME PREVIEW
                   |
        +----------+----------+
        |                     |
        v                     v
    Design PDF          ATS-Friendly PDF
        |                     |
        +----------+----------+
                   |
                   v
             EXPORT SYSTEM
```

Browser storage supports authentication, resume data,
customization, application preferences, and version management.

No backend server is required for the current application.

---

## Project Structure

```text
ResumeX/
|
|-- css/
|   |-- ats-export.css
|   |-- ats.css
|   |-- auth.css
|   |-- backup-manager.css
|   |-- builder-responsive.css
|   |-- builder.css
|   |-- dashboard-analytics.css
|   |-- dashboard.css
|   |-- export-center.css
|   |-- pagination.css
|   |-- pdf-import.css
|   |-- professional-review.css
|   |-- profile-settings.css
|   |-- responsive.css
|   |-- resume-management.css
|   |-- style.css
|   |-- template-gallery.css
|   |-- templates.css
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
|   |-- content-assistant.js
|   |-- dashboard-analytics.js
|   |-- dashboard.js
|   |-- export-center.js
|   |-- main.js
|   |-- pagination.js
|   |-- pdf-import.js
|   |-- professional-review.js
|   |-- profile-settings.js
|   |-- resume-management.js
|   |-- storage.js
|   |-- template-bridge.js
|   |-- template-gallery.js
|   |-- templates.js
|   |-- validation.js
|   |-- version-history.js
|
|-- .gitignore
|-- README.md
|-- builder.html
|-- dashboard.html
|-- index.html
|-- login.html
|-- register.html
```

### HTML Pages

| File | Responsibility |
| --- | --- |
| index.html | Application landing page |
| register.html | User registration |
| login.html | User login |
| dashboard.html | User workspace and resume management |
| builder.html | Resume creation, customization and export |

### JavaScript Modules

| Module | Responsibility |
| --- | --- |
| auth.js | Authentication and session management |
| storage.js | Browser storage operations |
| main.js | Landing page interactions |
| dashboard.js | Dashboard functionality |
| dashboard-analytics.js | Dashboard statistics |
| builder.js | Core resume builder logic |
| builder-responsive.js | Responsive builder interactions |
| templates.js | Template rendering and customization |
| template-gallery.js | Template gallery management |
| template-bridge.js | Template selection integration |
| ats.js | ATS scoring and keyword analysis |
| ats-export.js | ATS-friendly PDF generation |
| validation.js | Resume validation |
| content-assistant.js | Resume content assistance |
| professional-review.js | Professional resume feedback |
| pagination.js | A4 pagination and page boundaries |
| export-center.js | Resume export operations |
| pdf-import.js | PDF import and text extraction |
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
Select Professional Template
     |
     v
Customize Resume Design
     |
     v
Review Live Preview
     |
     v
Analyze ATS Score
     |
     v
Review and Improve Resume
     |
     v
Export Resume
     |
     v
Download PDF / TXT
```

Resume data and customization preferences are automatically
saved in browser storage during the editing process.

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

### Job Description Analysis

Users can provide a job description to compare relevant
keywords against their resume content.

The analysis helps identify:

- Matched keywords
- Missing keywords
- Relevant skills
- Potential content improvements

### ATS Score

The application generates a score between 0 and 100
based on its internal evaluation rules.

The score is intended to help users improve their resumes
and should not be considered a guarantee of shortlisting
or compatibility with every recruitment system.

---

## PDF Export System

ResumeX provides multiple resume export formats.

### Design PDF

The Design PDF export captures the visual appearance
of the selected resume template.

It is designed to preserve:

- Template colors
- Resume typography
- Font sizes
- Section spacing
- Sidebar layouts
- Profile photos
- Resume styling
- Multi-page document structure

Design PDF generation uses html2canvas-pro and jsPDF.

Because the visual resume is captured as an image,
its text may not be selectable or machine-readable.

### ATS-Friendly PDF

The ATS-friendly export generates a text-based document
with a simplified professional layout.

It is suitable for applications where machine-readable
resume content is preferred.

### Plain Text Export

Users can export resume content in TXT format for
copying, editing, or transferring information.

### A4 Pagination

ResumeX includes a dedicated pagination module that
manages resume content across A4 pages.

```text
Resume Content
      |
      v
Calculate Page Dimensions
      |
      v
Determine Required Pages
      |
      v
Arrange Content Across Pages
      |
      v
Render Multi-Page Preview
      |
      v
Generate PDF Document
```

The pagination system is designed to reduce content
clipping and unnecessary blank pages.

---

## Data Storage

ResumeX uses browser-based storage instead of a
traditional backend database.

### LocalStorage

LocalStorage is used for persistent data such as:

- User registration information
- Saved resumes
- Resume templates
- Customization preferences
- Profile information
- Version history
- Application preferences

### SessionStorage

SessionStorage is used for temporary session-related data.

### Storage Architecture

```text
Browser Storage
|
|-- User Accounts
|-- Session Information
|-- User Resumes
|-- Template Preferences
|-- Resume Customization
|-- Profile Photos
|-- Version History
|-- Application Preferences
```

### Data Privacy

Resume information is stored in the user's browser.

Important considerations:

- Data is specific to the browser and website origin.
- Data is not automatically synchronized across devices.
- Clearing browser storage may remove saved resumes.
- Localhost data does not automatically transfer to GitHub Pages.
- Users should export backups to preserve important information.
- Browser-based authentication is not a secure replacement
  for server-side authentication.

Use demonstration data when evaluating the application.

---

## Installation and Setup

ResumeX does not require Node.js, npm, a database,
or a backend server.

### Prerequisites

- Modern web browser
- Git
- Visual Studio Code (recommended)
- Live Server extension (recommended)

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

An internet connection may be required to load
external libraries used by PDF-related features.

### Alternative: Use the Hosted Version

Open the live application directly:

https://phanim041.github.io/ResumeX/

No installation is required.

---

## How to Use

### Step 1: Create an Account

Open ResumeX and register using demonstration
account information.

### Step 2: Login

Login using the registered account credentials.

### Step 3: Open Dashboard

Access the dashboard to view and manage resumes.

### Step 4: Create a Resume

Select the Create Resume option.

### Step 5: Enter Resume Information

Complete the relevant resume sections, including:

- Personal information
- Professional summary
- Education
- Experience
- Skills
- Projects
- Certifications
- Additional information

### Step 6: Select a Template

Choose one of the 10 available professional templates.

### Step 7: Customize the Resume

Adjust fonts, colors, spacing, margins,
and supported section arrangements.

### Step 8: Analyze Resume Quality

Use the ATS checker and professional review tools
to identify potential improvements.

### Step 9: Review the Resume

Check the live preview and document pagination.

### Step 10: Export the Resume

Choose the preferred export format:

- Design PDF
- ATS-Friendly PDF
- Plain Text

### Step 11: Manage Saved Resumes

Return to the dashboard to edit, duplicate,
organize, or delete existing resumes.

---

## Deployment

ResumeX is deployed using GitHub Pages.

### Deployment Configuration

| Setting | Value |
| --- | --- |
| Platform | GitHub Pages |
| Repository | phanim041/ResumeX |
| Visibility | Public |
| Deployment source | Deploy from a branch |
| Branch | main |
| Directory | / (root) |
| Build and deployment | GitHub Actions |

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

ResumeX supports automatic redeployment through GitHub Pages.

After making changes to the local project, review the
modified files using:

```bash
git status
```

Stage the required changes:

```bash
git add .
```

Create a commit:

```bash
git commit -m "Describe your changes"
```

Push the changes to GitHub:

```bash
git push
```

GitHub Pages automatically starts a new deployment
after changes are pushed to the main branch.

Deployment status can be checked at:

https://github.com/phanim041/ResumeX/actions

After deployment succeeds, refresh the live website
to view the latest changes.

---

## Testing

ResumeX has undergone manual development testing
and live deployment verification.

### Functional Testing Areas

| Module | Test Coverage |
| --- | --- |
| Authentication | Registration, login, session and logout |
| Dashboard | Navigation, statistics and resume access |
| Resume Builder | Resume creation and editing |
| Dynamic Forms | Adding and removing resume entries |
| Templates | Template selection and rendering |
| Customization | Fonts, colors, spacing and layout |
| Live Preview | Real-time resume updates |
| ATS Analysis | Resume score and keyword analysis |
| Validation | Resume information checks |
| PDF Export | Design and text-based PDF generation |
| Pagination | Multi-page resume handling |
| Resume Management | Create, edit, duplicate and delete |
| Version History | Version management and restoration |
| Backup | Backup export and restoration |
| Profile Settings | Profile and account preferences |
| Responsive Design | Desktop and mobile layouts |
| Deployment | GitHub Pages and automatic redeployment |

### Deployment Verification

- Initial GitHub Pages deployment completed successfully.
- Subsequent CSS changes were committed and pushed.
- Automatic redeployment completed successfully.
- Updated live application was manually verified.

Testing has primarily been performed manually.
A dedicated automated testing suite is not included.

---

## Technical Highlights

ResumeX demonstrates practical implementation of:

- Modular frontend application architecture
- Dynamic DOM manipulation
- Client-side form management
- Browser-based authentication demonstrations
- User-specific data persistence
- Dynamic resume template rendering
- Real-time document preview
- Customizable document layouts
- Rule-based ATS scoring
- Job description keyword analysis
- PDF document generation
- Text-based PDF export
- Multi-page A4 pagination
- Resume version management
- Backup and restore functionality
- Responsive web application design
- Git version control
- GitHub Pages deployment
- Automatic deployment through GitHub Actions

The project demonstrates how a feature-rich application
can be developed using core frontend technologies
without relying on a frontend framework.

---

## Limitations

The current version of ResumeX has the following limitations:

- No backend server or centralized database.
- Authentication is browser-based and not production-secure.
- Resume data is stored locally in the browser.
- No automatic cross-device synchronization.
- Browser storage limits may affect available storage.
- Clearing browser data may remove saved information.
- ATS analysis uses internal rule-based evaluation.
- ATS scores do not guarantee employer acceptance.
- Design PDFs are image-based and may not be machine-readable.
- PDF import accuracy depends on the original document.
- External PDF libraries may require an internet connection.
- No automated testing suite is included.

These limitations reflect the intentional frontend-only
scope of the project.

---

## Future Enhancements

The current frontend version is complete.

Possible future enhancements for a separate full-stack
version include:

- Backend API integration
- FastAPI or Django backend
- PostgreSQL database integration
- Secure server-side authentication
- Password hashing
- Email verification
- Password recovery
- Cloud-based resume storage
- Cross-device synchronization
- AI-powered resume recommendations
- Advanced job description analysis
- Additional resume templates
- Cover letter generation
- Public resume sharing links
- Automated testing
- Enhanced accessibility

These enhancements are potential future improvements
and are not required for the current version.

---

## Learning Outcomes

Developing ResumeX provided practical experience in:

- Building a complete frontend web application
- Structuring HTML pages using semantic elements
- Designing responsive interfaces using CSS
- Implementing application logic using Vanilla JavaScript
- Managing complex DOM interactions
- Handling browser storage and application state
- Creating reusable JavaScript modules
- Developing dynamic form interfaces
- Implementing document customization
- Generating downloadable PDF documents
- Managing multi-page document layouts
- Debugging frontend application issues
- Testing application functionality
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

**Completed and Successfully Deployed**

ResumeX is a completed frontend portfolio project
developed using HTML, CSS, and Vanilla JavaScript.

The application is available online through GitHub Pages
and supports automatic deployment whenever updates are
pushed to the main branch.

---

<div align="center">

### ResumeX – Smart Resume Builder

Build. Customize. Analyze. Export.

Developed by Mallipudi Hema Sai Phanendra

If you find this project useful, consider giving
the repository a star.

[Live Demo](https://phanim041.github.io/ResumeX/) |
[GitHub Repository](https://github.com/phanim041/ResumeX)

</div>