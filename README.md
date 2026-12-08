
# ResumeX - Smart Resume Builder

ResumeX is a responsive, feature-rich resume builder developed using HTML, CSS, and Vanilla JavaScript.

It enables users to create, customize, manage, preview, and export professional resumes without requiring a backend server or external database.

---

## Project Overview

ResumeX simplifies the resume creation process by providing professional templates, real-time previews, customization tools, ATS analysis, resume management, and multiple export options.

The application is designed for students, fresh graduates, job seekers, and working professionals.

---

## Key Features

### 1. User Authentication

- User registration
- User login and logout
- Password validation
- SHA-256 password hashing
- Remember Me functionality
- Session management
- Protected dashboard and builder pages

### 2. Dashboard

- Personalized user dashboard
- Total resume count
- Completed resume count
- Draft resume count
- Recently updated resumes
- Resume search and filtering
- Dashboard analytics
- Responsive sidebar navigation

### 3. Resume Builder

- Real-time resume preview
- Automatic saving
- Personal information
- Professional summary
- Education
- Work experience
- Technical skills
- Projects
- Certifications
- Languages
- Achievements
- Hobbies
- References
- Resume photo support

### 4. Professional Resume Templates

ResumeX includes 10 customizable resume templates.

| No. | Template Name | Category |
| --- | --- | --- |
| 01 | Orange Profile | Professional |
| 02 | Navy Sidebar | Professional |
| 03 | Teal Fresher | Fresher |
| 04 | Blue Programmer | Developer |
| 05 | Charcoal Timeline | Developer |
| 06 | Classic Lines | Professional |
| 07 | Purple Designer | Creative |
| 08 | Fresher Navy | Fresher |
| 09 | Minimal Orange | Professional |
| 10 | Dark Diagonal | Creative |

### 5. Template Customization

- Font family selection
- Adjustable font size
- Custom theme colors
- Section spacing controls
- Page margin controls
- Section reordering
- Drag-and-drop section management
- Section visibility controls
- Sidebar and main section placement
- Resume photo customization
- Real-time customization preview

### 6. ATS Resume Checker

- Resume score from 0 to 100
- Section completeness analysis
- Job description keyword matching
- Missing information detection
- Formatting recommendations
- Resume improvement suggestions
- Passed and failed validation checks

The ATS score is a rule-based estimate and does not guarantee acceptance by external applicant tracking systems.

### 7. Content Assistance

- Professional summary assistance
- Resume content suggestions
- Resume writing guidance
- Professional resume review
- Content validation
- Resume quality recommendations

### 8. Resume Management

- Create resumes
- Edit resumes
- Rename resumes
- Duplicate resumes
- Delete resumes
- Archive resumes
- Restore archived resumes
- Search resumes
- Filter resumes
- Manage multiple resumes

### 9. Version History

- Resume version tracking
- View previous resume versions
- Restore previous resume versions
- Manage saved resume history

### 10. PDF Import

- Import existing PDF resumes
- Extract available resume text
- Reuse imported resume information
- Edit imported resume content

### 11. PDF Export and Pagination

- High-quality Design PDF export
- Text-based ATS-friendly PDF export
- Plain text resume export
- A4 page layout
- Automatic multi-page pagination
- Live preview page boundaries
- Consistent resume layout during export
- PDF preview functionality
- Custom file names
- Export quality checks

Design PDF export preserves the visual appearance of the resume.

ATS PDF export generates selectable text using a simplified resume format suitable for automated text extraction.

### 12. Export Center

The Export Center provides multiple resume download options:

| Export Format | Purpose |
| --- | --- |
| Design PDF | Preserve the visual resume design |
| ATS PDF | Generate a text-based resume |
| Plain Text | Export resume content as a TXT file |

### 13. Backup and Restore

- Export resume data
- Import resume backups
- Restore saved resume information
- Preserve resume customization data
- Browser-based backup management

### 14. My Profile

- View personal information
- Display profile photo
- View registered name
- View registered email address

### 15. Account Settings

- Update personal information
- Upload profile photo
- Remove profile photo
- Change account password
- Save preferred resume template
- View account information
- Independent account settings navigation

### 16. Responsive Design

- Desktop support
- Tablet support
- Mobile support
- Responsive landing page
- Responsive authentication pages
- Responsive dashboard
- Responsive resume builder
- Mobile sidebar navigation
- Mobile editor and preview navigation

---

## Technologies Used

| Technology | Purpose |
| --- | --- |
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| JavaScript ES6+ | Application functionality |
| LocalStorage | Persistent browser data |
| SessionStorage | Session management |
| Web Crypto API | Password hashing and unique IDs |
| html2canvas-pro | Resume design capture |
| jsPDF | PDF generation |
| PDF.js | PDF text extraction |

---

## Project Architecture

ResumeX follows a modular frontend architecture.

The application separates authentication, dashboard management, resume building, template customization, ATS analysis, PDF generation, and account settings into independent JavaScript modules.

This approach improves code readability, maintainability, and separation of responsibilities.

---

## Project Structure

```text
ResumeX/
│
├── assets/
│   ├── fonts/
│   ├── icons/
│   └── images/
│
├── css/
│   ├── ats-export.css
│   ├── ats.css
│   ├── auth.css
│   ├── backup-manager.css
│   ├── builder.css
│   ├── builder-responsive.css
│   ├── dashboard-analytics.css
│   ├── dashboard.css
│   ├── export-center.css
│   ├── pagination.css
│   ├── pdf-import.css
│   ├── professional-review.css
│   ├── profile-settings.css
│   ├── responsive.css
│   ├── resume-management.css
│   ├── style.css
│   ├── template-gallery.css
│   ├── templates.css
│   ├── validation.css
│   └── version-history.css
│
├── js/
│   ├── ats-export.js
│   ├── ats.js
│   ├── auth.js
│   ├── backup-manager.js
│   ├── builder.js
│   ├── builder-responsive.js
│   ├── content-assistant.js
│   ├── dashboard-analytics.js
│   ├── dashboard.js
│   ├── export-center.js
│   ├── main.js
│   ├── pagination.js
│   ├── pdf-import.js
│   ├── professional-review.js
│   ├── profile-settings.js
│   ├── resume-management.js
│   ├── storage.js
│   ├── template-bridge.js
│   ├── template-gallery.js
│   ├── templates.js
│   ├── validation.js
│   └── version-history.js
│
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── builder.html
└── README.md
```

---

## Application Workflow

```mermaid
flowchart TD

    A[Landing Page] --> B[Register or Login]

    B --> C[Dashboard]

    C --> D[Create Resume]
    C --> E[Manage Resumes]
    C --> F[Template Gallery]
    C --> G[My Profile]
    C --> H[Account Settings]
    C --> I[Backup and Restore]

    F --> D

    D --> J[Resume Builder]

    J --> K[Enter Resume Information]

    K --> L[Live Preview]

    L --> M[Template Customization]

    M --> N[ATS Analysis]

    N --> O[Export Center]

    O --> P[Design PDF]
    O --> Q[ATS PDF]
    O --> R[Plain Text]
```

---

## Getting Started

### Prerequisites

- A modern web browser
- Visual Studio Code
- Live Server extension
- Internet connection for externally hosted libraries

### Installation

1. Download or clone the project repository.
2. Open the ResumeX folder in Visual Studio Code.
3. Install the Live Server extension.
4. Right-click on `index.html`.
5. Select `Open with Live Server`.
6. Register a new account.
7. Log in to the application.
8. Start creating professional resumes.

No backend installation, package installation, or database configuration is required.

---

## How to Use

1. Open the ResumeX application.
2. Register a new account or log in.
3. Navigate to the dashboard.
4. Click Create Resume.
5. Enter a resume title.
6. Fill in the required resume information.
7. Select a professional resume template.
8. Customize fonts, colors, spacing, and sections.
9. Review the real-time resume preview.
10. Analyze the resume using the ATS checker.
11. Open the Export Center.
12. Download the resume in your preferred format.

Resume information is automatically saved in the browser.

---

## Data Storage

ResumeX uses browser-based storage to manage application data.

### LocalStorage

Used for storing:

- Registered user accounts
- Resume information
- Selected resume templates
- Template customization
- Resume photos
- Profile photos
- User preferences
- Resume version history
- Persistent login sessions

### SessionStorage

Used for storing temporary login sessions when Remember Me is not enabled.

### Data Persistence

Saved information remains available in the same browser and website origin until the application data is removed or browser storage is cleared.

Users can export backups to preserve their resume information.

---

## Testing

The following features have been manually tested during development.

| Module | Status |
| --- | --- |
| User registration | Passed |
| User login | Passed |
| Remember Me | Passed |
| Protected pages | Passed |
| Dashboard navigation | Passed |
| Resume creation | Passed |
| Resume editing | Passed |
| Resume duplication | Passed |
| Resume deletion | Passed |
| Resume archive and restore | Passed |
| Resume search and filtering | Passed |
| Automatic saving | Passed |
| Resume version history | Passed |
| All 10 resume templates | Passed |
| Template customization | Passed |
| Real-time preview | Passed |
| A4 pagination | Passed |
| Multi-page PDF export | Passed |
| Design PDF export | Passed |
| ATS PDF export | Passed |
| TXT export | Passed |
| PDF import | Passed |
| Backup and restore | Passed |
| My Profile navigation | Passed |
| Account Settings navigation | Passed |
| Profile photo management | Passed |
| Profile information update | Passed |
| Password update | Passed |
| Resume preferences | Passed |
| Mobile navigation | Passed |
| Responsive design | Passed |
| Data persistence | Passed |
| Logout | Passed |

---

## Security Considerations

ResumeX uses the Web Crypto API for password hashing and browser-based session management.

However, this application is a frontend portfolio project and does not provide production-level authentication or authorization.

Browser-based authentication can be bypassed by modifying browser storage or application code.

SHA-256 hashing alone is not suitable for production password storage.

Users should avoid entering highly sensitive information or using passwords that they use for other accounts.

---

## Current Limitations

- No backend server
- No external database
- No cloud synchronization
- No server-side authentication
- Data is stored in the current browser
- Clearing browser storage may remove saved information
- ATS analysis is rule-based
- PDF text extraction depends on the source PDF
- Design PDF export uses image-based rendering
- External libraries may require an internet connection

---

## Future Enhancements

Possible future versions may include:

- FastAPI backend integration
- PostgreSQL database integration
- Secure server-side authentication
- Cloud-based resume storage
- AI-powered resume recommendations
- Advanced ATS analysis
- Cross-device synchronization
- Social login integration
- Online resume sharing

These enhancements are outside the scope of the current frontend-only version.

---

## Learning Outcomes

This project demonstrates practical knowledge of:

- Semantic HTML
- CSS layouts
- CSS Flexbox and Grid
- Responsive web design
- JavaScript DOM manipulation
- JavaScript event handling
- Form validation
- Browser storage
- Authentication workflows
- Dynamic user interfaces
- CRUD operations
- Resume template rendering
- PDF generation
- PDF text extraction
- Automatic page pagination
- Application state management
- Modular frontend development
- Error handling
- Functional testing
- Project documentation

---

## Project Status

**Development Status:** Completed

**Application Type:** Frontend Web Application

**Architecture:** Client-Side Application

**Backend:** Not Required

**Database:** Browser-Based Storage

**Testing:** Manual Functional Testing Completed

---

## Live Demo

The live demo link will be added after deployment.

---

## Developer

### Mallipudi Hema Sai Phanendra

B.Tech - Electrical and Electronics Engineering

Aspiring Python Full Stack Developer

### Technical Skills

- Python
- HTML
- CSS
- JavaScript
- ReactJS
- SQL
- Django
- Django REST Framework
- REST APIs
- Git and GitHub

### Areas of Interest

- Full Stack Development
- Frontend Development
- Backend Development
- Web Application Development
- Software Engineering

---

## Acknowledgements

Thanks to the open-source communities behind:

- JavaScript
- jsPDF
- html2canvas-pro
- PDF.js

---

## About This Project

ResumeX was developed as a frontend portfolio project to demonstrate practical web development skills and the ability to build a complete, feature-rich application using HTML, CSS, and Vanilla JavaScript.

The project focuses on usability, responsive design, modular development, browser-based data management, and professional resume generation.

---

**ResumeX - Build Better Resumes. Build Better Careers.**

Developed by Mallipudi Hema Sai Phanendra.
