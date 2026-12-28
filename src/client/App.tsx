import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastProvider } from "./components/admin/AdminUi.tsx";
import { ObjectWipeProvider } from "./components/bento/ObjectWipeContext.tsx";
import { PortfolioProvider } from "./context/PortfolioContext.tsx";
import { PortfolioPage } from "./pages/PortfolioPage.tsx";

const AdminLayout = lazy(() =>
  import("./components/admin/AdminLayout.tsx").then((m) => ({ default: m.AdminLayout })),
);
const AdminAuthPage = lazy(() =>
  import("./pages/admin/AdminLoginPage.tsx").then((m) => ({ default: m.AdminAuthPage })),
);
const OverviewPage = lazy(() =>
  import("./pages/admin/OverviewPage.tsx").then((m) => ({ default: m.OverviewPage })),
);
const EditProfilePage = lazy(() =>
  import("./pages/admin/EditProfilePage.tsx").then((m) => ({ default: m.EditProfilePage })),
);
const ProjectsManagerPage = lazy(() =>
  import("./pages/admin/ProjectsManagerPage.tsx").then((m) => ({
    default: m.ProjectsManagerPage,
  })),
);
const CertificatesManagerPage = lazy(() =>
  import("./pages/admin/CertificatesManagerPage.tsx").then((m) => ({
    default: m.CertificatesManagerPage,
  })),
);
const SkillsManagerPage = lazy(() =>
  import("./pages/admin/SkillsManagerPage.tsx").then((m) => ({ default: m.SkillsManagerPage })),
);
const ExperienceAchievementsPage = lazy(() =>
  import("./pages/admin/ExperienceAchievementsPage.tsx").then((m) => ({
    default: m.ExperienceAchievementsPage,
  })),
);
const MessagesInboxPage = lazy(() =>
  import("./pages/admin/MessagesInboxPage.tsx").then((m) => ({ default: m.MessagesInboxPage })),
);
const SettingsPage = lazy(() =>
  import("./pages/admin/SettingsPage.tsx").then((m) => ({ default: m.SettingsPage })),
);

function AdminFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#1C1D20] text-[#F2F4F1]">
      <p className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#FFC928]">
        Loading engineering workspace...
      </p>
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <PortfolioProvider>
        <ObjectWipeProvider>
          <BrowserRouter>
            <Suspense fallback={<AdminFallback />}>
              <Routes>
                <Route path="/" element={<PortfolioPage />} />
                <Route path="/projects/:slug" element={<PortfolioPage />} />

                <Route path="/admin/login" element={<AdminAuthPage mode="login" />} />
                <Route path="/admin/setup" element={<AdminAuthPage mode="setup" />} />

                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<OverviewPage />} />
                  <Route path="profile" element={<EditProfilePage />} />
                  <Route path="projects" element={<ProjectsManagerPage />} />
                  <Route path="certificates" element={<CertificatesManagerPage />} />
                  <Route path="skills" element={<SkillsManagerPage />} />
                  <Route path="experience" element={<ExperienceAchievementsPage />} />
                  <Route path="messages" element={<MessagesInboxPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ObjectWipeProvider>
      </PortfolioProvider>
    </ToastProvider>
  );
}
