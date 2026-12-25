import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";
import "./admin/admin.css";
import "../styles.css";

const PublicPage = lazy(() =>
  import("./pages/PublicPage.jsx").then((module) => ({ default: module.PublicPage })),
);
const AdminRoutes = lazy(() =>
  import("./pages/AdminRoutes.jsx").then((module) => ({ default: module.AdminRoutes })),
);

function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<main className="admin-loading" role="status">Loading page…</main>}>
        <Routes>
          <Route path="/" element={<PublicPage />} />
          <Route path="/tools" element={<PublicPage />} />
          <Route path="/admin/*" element={<AdminRoutes />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppRouter />
  </StrictMode>,
);
