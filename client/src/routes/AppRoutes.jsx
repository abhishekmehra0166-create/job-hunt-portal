import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import { ROLES } from '../utils/roles';

// ---------------- Public pages ----------------
import HomePage from '../pages/public/HomePage';
import JobsListPage from '../pages/public/JobsListPage';
import JobDetailsPage from '../pages/public/JobDetailsPage';
import CompaniesListPage from '../pages/public/CompaniesListPage';
import CompanyDetailPage from '../pages/public/CompanyDetailPage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import FaqPage from '../pages/public/FaqPage';
import LoginPage from '../pages/public/LoginPage';
import AdminLoginPage from '../pages/public/AdminLoginPage';
import RegisterCandidatePage from '../pages/public/RegisterCandidatePage';
import RegisterRecruiterPage from '../pages/public/RegisterRecruiterPage';
import VerifyOtpPage from '../pages/public/VerifyOtpPage';
import ForgotPasswordPage from '../pages/public/ForgotPasswordPage';
import ResetPasswordPage from '../pages/public/ResetPasswordPage';
import NotFoundPage from '../pages/public/NotFoundPage';
import UnauthorizedPage from '../pages/public/UnauthorizedPage';

// ---------------- Shared ----------------
import NotificationsPage from '../pages/shared/NotificationsPage';
import SettingsPage from '../pages/shared/SettingsPage';

// ---------------- Candidate ----------------
import CandidateDashboardPage from '../pages/candidate/CandidateDashboardPage';
import CandidateProfilePage from '../pages/candidate/CandidateProfilePage';
import CandidateApplicationsPage from '../pages/candidate/CandidateApplicationsPage';
import CandidateSavedJobsPage from '../pages/candidate/CandidateSavedJobsPage';

// ---------------- Recruiter ----------------
import RecruiterDashboardPage from '../pages/recruiter/RecruiterDashboardPage';
import RecruiterCompanyPage from '../pages/recruiter/RecruiterCompanyPage';
import RecruiterJobsPage from '../pages/recruiter/RecruiterJobsPage';
import RecruiterJobFormPage from '../pages/recruiter/RecruiterJobFormPage';
import RecruiterApplicantsPage from '../pages/recruiter/RecruiterApplicantsPage';
import RecruiterApplicationDetailPage from '../pages/recruiter/RecruiterApplicationDetailPage';
import RecruiterAnalyticsPage from '../pages/recruiter/RecruiterAnalyticsPage';

// ---------------- Admin ----------------
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminRecruitersPage from '../pages/admin/AdminRecruitersPage';
import AdminCompaniesPage from '../pages/admin/AdminCompaniesPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminJobsPage from '../pages/admin/AdminJobsPage';
import AdminApplicationsPage from '../pages/admin/AdminApplicationsPage';
import AdminActivityLogsPage from '../pages/admin/AdminActivityLogsPage';
import AdminTestimonialsPage from '../pages/admin/AdminTestimonialsPage';
import AdminFaqsPage from '../pages/admin/AdminFaqsPage';
import AdminAnnouncementsPage from '../pages/admin/AdminAnnouncementsPage';
import AdminContactMessagesPage from '../pages/admin/AdminContactMessagesPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';

const AppRoutes = () => (
  <Routes>
    {/* ==================== PUBLIC SHELL ==================== */}
    <Route element={<PublicLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/jobs" element={<JobsListPage />} />
      <Route path="/jobs/:id" element={<JobDetailsPage />} />
      <Route path="/companies" element={<CompaniesListPage />} />
      <Route path="/companies/:slug" element={<CompanyDetailPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/faq" element={<FaqPage />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/register" element={<RegisterCandidatePage />} />
      <Route path="/recruiter/register" element={<RegisterRecruiterPage />} />
      <Route path="/verify-otp" element={<VerifyOtpPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>

    {/* ==================== CANDIDATE DASHBOARD ==================== */}
    <Route element={<ProtectedRoute roles={[ROLES.CANDIDATE]} />}>
      <Route element={<DashboardLayout />}>
        <Route path="/candidate/dashboard" element={<CandidateDashboardPage />} />
        <Route path="/candidate/profile" element={<CandidateProfilePage />} />
        <Route path="/candidate/applications" element={<CandidateApplicationsPage />} />
        <Route path="/candidate/saved-jobs" element={<CandidateSavedJobsPage />} />
        <Route path="/candidate/notifications" element={<NotificationsPage />} />
        <Route path="/candidate/settings" element={<SettingsPage />} />
      </Route>
    </Route>

    {/* ==================== RECRUITER DASHBOARD ==================== */}
    <Route element={<ProtectedRoute roles={[ROLES.RECRUITER]} />}>
      <Route element={<DashboardLayout />}>
        <Route path="/recruiter/dashboard" element={<RecruiterDashboardPage />} />
        <Route path="/recruiter/company" element={<RecruiterCompanyPage />} />
        <Route path="/recruiter/jobs" element={<RecruiterJobsPage />} />
        <Route path="/recruiter/jobs/new" element={<RecruiterJobFormPage />} />
        <Route path="/recruiter/jobs/:id/edit" element={<RecruiterJobFormPage />} />
        <Route path="/recruiter/jobs/:jobId/applicants" element={<RecruiterApplicantsPage />} />
        <Route path="/recruiter/applications/:id" element={<RecruiterApplicationDetailPage />} />
        <Route path="/recruiter/analytics" element={<RecruiterAnalyticsPage />} />
        <Route path="/recruiter/notifications" element={<NotificationsPage />} />
        <Route path="/recruiter/settings" element={<SettingsPage />} />
      </Route>
    </Route>

    {/* ==================== SUPER ADMIN DASHBOARD ==================== */}
    <Route element={<ProtectedRoute roles={[ROLES.SUPER_ADMIN]} />}>
      <Route element={<DashboardLayout />}>
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/recruiters" element={<AdminRecruitersPage />} />
        <Route path="/admin/companies" element={<AdminCompaniesPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/jobs" element={<AdminJobsPage />} />
        <Route path="/admin/applications" element={<AdminApplicationsPage />} />
        <Route path="/admin/activity-logs" element={<AdminActivityLogsPage />} />
        <Route path="/admin/testimonials" element={<AdminTestimonialsPage />} />
        <Route path="/admin/faqs" element={<AdminFaqsPage />} />
        <Route path="/admin/announcements" element={<AdminAnnouncementsPage />} />
        <Route path="/admin/contact-messages" element={<AdminContactMessagesPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
      </Route>
    </Route>
  </Routes>
);

export default AppRoutes;
