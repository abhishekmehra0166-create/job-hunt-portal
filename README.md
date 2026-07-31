# Job Hunt — MERN Stack Job Portal

## My Contribution

Role: Frontend Developer (Candidate Module)

I worked on the frontend development of the Candidate Module in this MERN Stack Job Portal project.

### Pages Developed by Me

- Candidate Dashboard
- Candidate Profile Page
- My Applications Page
- Saved Jobs Page
- Notifications Page
- Settings Page

### Responsibilities

- Developed React.js user interfaces
- Integrated frontend with backend APIs
- Managed application state
- Implemented responsive design
- Created reusable UI components
- Improved user experience and navigation

### Technologies Used

- React.js
- Redux Toolkit
- JavaScript
- HTML
- CSS
- Axios
A full-featured job portal (Naukri/Indeed/LinkedIn Jobs inspired) built with MongoDB, Express, React, and Node — no TypeScript, no Next.js, no Docker, REST APIs only.

## ✅ Status: Complete, single-pass build

Every module from the spec has been implemented on both backend and frontend, and verified working (server boots, routes respond correctly, auth/RBAC enforced, production client build succeeds and serves).

### Backend — all modules implemented
- **Models (11):** User (candidate/recruiter/admin with embedded education, experience, projects, certificates, resumes), Company, Job, Application (status timeline + interview), Notification, Testimonial, Faq, Announcement, ActivityLog, ContactMessage, SystemSettings
- **Auth & RBAC:** candidate/recruiter/admin registration, OTP email verification, login (role-aware), separate admin login, JWT access+refresh with httpOnly cookies, forgot/reset/change password, recruiter approval workflow with rejection reasons
- **Company module:** draft → submit → verify/reject workflow, logo/cover upload, one company per recruiter, jobs blocked until verified
- **Job module:** full CRUD, pause/reopen/close/archive/duplicate, public search with keyword/location/skills/experience/salary/work-mode/employment-type filters, sorting, pagination
- **Application module:** apply/withdraw, duplicate-prevention, full status timeline (applied → viewed → under review → shortlisted → interview scheduled/completed → selected/rejected), recruiter private notes, interview scheduling with email notification
- **Notifications:** full CRUD, unread count, mark read/all-read
- **Admin panel (backend):** dashboard analytics (users/jobs/applications/companies + 6-month registration chart data), recruiter approval, company verification, user block/unblock/delete, job oversight, application oversight, activity logs, testimonials/FAQ/announcements/contact CRUD, system settings (banners, featured companies, social links)
- **Security:** Helmet, rate limiting (general + strict auth limiter), mongo-sanitize, xss-clean, CORS, bcrypt, strong password policy, role-based middleware, protected routes
- **Emails:** 12 branded responsive HTML templates (OTP, welcome, recruiter approved/rejected, forgot/reset password, interview scheduled, application submitted, selected/rejected, company verified/rejected) sent via Nodemailer
- **Uploads:** Multer (memory storage) → Cloudinary for photos, logos, covers, and resumes (PDF/DOC/DOCX)

### Frontend — all modules implemented
- **Public:** Home, Job search (filters/sort/pagination), Job details (apply/save), Companies list + detail, About, Contact, FAQ (accordion)
- **Auth:** Login, Admin login, Candidate/Recruiter register, OTP verification (+ resend), Forgot/Reset password
- **Candidate dashboard:** overview with stats + profile completion bar, profile editor (bio/skills/education/links), resume manager (upload/delete/set default), applications tracker with withdraw, saved jobs, notifications, settings (change password / deactivate / delete account)
- **Recruiter dashboard:** overview with stats, company profile form + logo upload + submit-for-verification, jobs list with full lifecycle actions (pause/reopen/close/archive/duplicate/delete), job create/edit form, applicants list, application detail (status transitions, interview scheduler modal, private notes, timeline), analytics with Chart.js bar chart
- **Admin dashboard:** analytics overview with Chart.js line chart, recruiter approval queue, company verification queue, user management (block/unblock/delete), job oversight, application oversight, activity log viewer, testimonials CRUD, FAQ CRUD, announcements broadcast, contact message inbox, system settings
- **Infrastructure:** Redux Toolkit (auth + UI slices), Axios with automatic token refresh on 401, role-based route guards, dark/light mode, responsive Tailwind v4 UI, toast notifications, reusable form/UI primitives, skeleton loaders, empty states

### Known limitations of this pass
This was built end-to-end in one continuous session and validated via static analysis, module-load checks, and live boot tests against real HTTP requests — but **without a live MongoDB instance** (not available in this sandbox), so database-dependent flows haven't been exercised against real data. Before treating this as deployment-ready:
- Connect a real MongoDB instance and click through each flow (register → OTP → login → recruiter approval → company verification → job posting → apply → status changes → interview scheduling)
- Fill in real Cloudinary and SMTP credentials to test uploads and emails
- Add automated tests (none are included)
- Review the bundle-size warning on the client build (643KB) — consider route-based code splitting for production
- The homepage banner management UI (admin) is wired on the backend but not yet exposed as a dedicated CRUD screen in the admin sidebar — `SystemSettings.homepageBanners` is ready for a future settings sub-page

---

## Getting Started

### Server
```bash
cd server
cp .env.example .env   # fill in MongoDB URI, JWT secrets, Cloudinary + SMTP creds
npm install
npm run seed:admin     # creates the Super Admin from .env values
npm run dev            # starts on http://localhost:5000
```

### Client
```bash
cd client
npm install
npm run dev             # starts on http://localhost:5173, proxies /api to :5000
```

## Tech Stack
- **Frontend:** React, React Router DOM, Redux Toolkit, Axios, Tailwind CSS v4, React Hook Form, Framer Motion (installed, ready for micro-interactions), React Hot Toast, Chart.js
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Multer, Cloudinary, Nodemailer
- **Architecture:** REST APIs only, MVC on the server, feature-folder structure on the client

## Folder Structure
```
job-hunt/
├── server/
│   ├── config/            # db, cloudinary, mailer
│   ├── models/             # 11 Mongoose schemas
│   ├── controllers/        # auth, user, company, job, application, notification,
│   │                       # admin, analytics, testimonial, faq, announcement, contact
│   ├── routes/             # one route file per module, all mounted in routes/index.js
│   ├── middleware/         # auth (protect/restrictTo/optionalAuth), error handling,
│   │                       # rate limiting, upload, validation
│   ├── validators/         # express-validator chains (auth)
│   ├── utils/              # ApiError, ApiResponse, tokenUtils, emailService,
│   │                       # logActivity, createNotification, constants, seedAdmin
│   ├── templates/emails/   # branded HTML email templates (12 templates)
│   └── server.js / app.js
└── client/
    └── src/
        ├── app/             # redux store, hooks
        ├── features/        # auth, ui redux slices
        ├── components/       # layout (Navbar/Footer/PublicLayout/DashboardLayout), ui primitives
        ├── pages/
        │   ├── public/       # home, jobs, companies, about, contact, faq, all auth pages
        │   ├── shared/       # notifications, settings (reused by candidate + recruiter)
        │   ├── candidate/    # dashboard, profile, applications, saved jobs
        │   ├── recruiter/    # dashboard, company, jobs, job form, applicants, application detail, analytics
        │   └── admin/        # dashboard, recruiters, companies, users, jobs, applications,
        │                     # activity logs, testimonials, faqs, announcements, contact messages, settings
        ├── routes/          # AppRoutes (full router), ProtectedRoute (role guard)
        ├── services/        # one Axios service module per backend resource
        └── utils/           # roles.js (mirrors server enums)
```
