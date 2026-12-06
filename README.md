# StudentInfo – Student Information Management System

**StudentInfo** is a modern, responsive, frontend-only College ERP and Student Information Management Portal built for engineering institutions in Tamil Nadu. Designed with a clean emerald SaaS aesthetic, full LocalStorage persistence, interactive Chart.js analytics, and 30 pre-populated Tamil student profiles across 7 engineering departments.

---

## Project Overview

Educational institutions need a unified portal to manage the complete student lifecycle—from multi-step admissions and academic grading to daily attendance compliance, fee receipts, document verification, and institutional reports. **StudentInfo** delivers these workflows entirely in the browser using HTML5, CSS3, ES6+ JavaScript, Chart.js, Lucide Icons, and LocalStorage.

---

## Objectives

- Provide a realistic, production-styled college ERP dashboard without requiring a backend server.
- Maintain a single, synchronized LocalStorage data store across all modules (Dashboard, Directory, Registration, Profile, Academics, Attendance, Fees, Documents, Reports, and Settings).
- Support printable official documents (Academic Transcripts, Fee Receipts, Institutional Reports) and CSV exports.
- Deliver a responsive layout across desktop, tablet, and mobile viewports with dark mode support.

---

## Technologies Used

- **HTML5** – Semantic multi-page application structure
- **CSS3** – Custom design system, CSS variables, light/dark themes, responsive grid/flex layouts, and print stylesheets
- **JavaScript (ES6+)** – Modular client-side business logic and reactive DOM rendering
- **Chart.js (v4)** – Interactive analytics charts (enrollment trends, department distribution, CGPA averages, attendance, fee status)
- **Lucide Icons** – Crisp SVG iconography across navigation, KPIs, and actions
- **Web LocalStorage API** – Persistent client-side storage for students, grades, attendance, fees, documents, and user settings

---

## Key Features

1. **Authentication & Onboarding (`login.html`, `register.html`)**
   - Email & password validation, show/hide password toggle, Remember Me, Forgot Password modal, and Staff/Faculty account registration.
2. **Analytics Dashboard (`pages/dashboard.html`)**
   - 6 live KPI cards (Total Students, Active Students, New Admissions, Avg. Attendance, Fee Collected, Pending Fees), 5 interactive Chart.js charts, Recent Registrations, Activity Feed, and Upcoming Campus Events.
3. **Student Directory (`pages/students.html`)**
   - Live search, Department/Year/Status filters, column sorting, pagination, mobile card view, Edit/Delete modals, and CSV export.
4. **4-Step Student Registration Wizard (`pages/student-registration.html`)**
   - Step-by-step Personal, Address, Academic (auto-generated `STU2026XXX` ID), and Parent/Guardian forms with validation and review confirmation.
5. **360° Student Profile (`pages/student-profile.html`)**
   - Tabbed Overview, Academic Records, Attendance, Fees, and Documents views with student switcher and Edit Profile (including photo upload).
6. **Academic Records & Transcripts (`pages/academics.html`)**
   - Internal/External marks entry, automatic Anna University grade & CGPA recalculation, filtering, CSV export, and printable Academic Transcripts.
7. **Attendance Management (`pages/attendance.html`)**
   - Date-wise Present/Late/Absent marking, bulk "Mark All Present", automatic attendance percentage calculation, shortage alerts (<75%), and department charts.
8. **Fee Management (`pages/fees.html`)**
   - Tuition, Exam, Transport, and Hostel fee tracking, simulated payment recording, payment history log, and printable official Fee Receipts.
9. **Student Documents Vault (`pages/documents.html`)**
   - Upload ID Proof, Transfer Certificate, Community Certificate, and Academic Marksheets with preview, download, deletion, and LocalStorage quota handling.
10. **Reports & Analytics (`pages/reports.html`)**
    - 7 institutional reports (Total, Department-wise, Year Enrollment, Academic Performance, Attendance, Fee Collection, Demographics) with date/department filters, CSV export, and print support.
11. **Settings (`pages/settings.html`)**
    - User profile update, password change, notification preferences, Dark Mode toggle, full JSON backup export, and Reset Demo Data.

---

## Project Folder Structure

```text
StudentInfo/
├── index.html
├── login.html
├── register.html
├── README.md
├── assets/
│   └── images/
│       └── logo.svg
├── css/
│   ├── auth.css
│   ├── dashboard.css
│   ├── responsive.css
│   └── style.css
├── js/
│   ├── academics.js
│   ├── app.js
│   ├── attendance.js
│   ├── auth.js
│   ├── dashboard.js
│   ├── documents.js
│   ├── fees.js
│   ├── reports.js
│   ├── settings.js
│   ├── storage.js
│   ├── student-profile.js
│   ├── student-registration.js
│   └── students.js
└── pages/
    ├── academics.html
    ├── attendance.html
    ├── dashboard.html
    ├── documents.html
    ├── fees.html
    ├── reports.html
    ├── settings.html
    ├── student-profile.html
    ├── student-registration.html
    └── students.html
```

---

## Instructions to Run Locally

Because **StudentInfo** is 100% frontend-only, you can run it either directly or through a lightweight local HTTP server:

### Option 1: Using VS Code Live Server / Static Server
1. Open the `StudentInfo` folder in VS Code (or any terminal).
2. Start a local static server:
   ```bash
   npx serve .
   # or with Python:
   python -m http.server 8080
   ```
3. Open `http://localhost:8080` in your browser.

### Option 2: Direct Browser Open
- Double-click `index.html` or `login.html` to open directly in Chrome, Edge, or Firefox.

---

## Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** (`Dr. S. Rajendran`) | `admin@studentinfo.edu.in` | `Admin@123` |
| **Faculty Coordinator** (`Prof. R. Meenakshi`) | `staff@studentinfo.edu.in` | `Staff@123` |

*(You can also click the **Fill** button inside the Demo Login Credentials box on `login.html`.)*

---

## Screenshots Section

Add screenshots of your running portal here for internship submission:
- `01-login-portal.png` – Split-screen Login & Demo Credential Selector
- `02-analytics-dashboard.png` – KPI Cards, Chart.js Analytics & Recent Feeds
- `03-student-directory.png` – Searchable, Filterable & Sortable Student Table
- `04-registration-wizard.png` – 4-Step Student Admission Form
- `05-student-profile.png` – 360° Tabbed Student Profile
- `06-transcript-and-receipt.png` – Printable Academic Transcript & Fee Receipt

---

## Deployment Instructions

You can deploy **StudentInfo** for free on any static hosting platform:

- **GitHub Pages**: Push the `StudentInfo` directory to a GitHub repository, go to **Settings → Pages**, and set the source branch to `main` (`/root`).
- **Netlify / Vercel**: Drag and drop the `StudentInfo` folder into Netlify Drop or connect your Git repository with no build step required (publish directory: `.`).
