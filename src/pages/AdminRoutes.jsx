import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../auth/AuthProvider.jsx";
import { ProtectedRoute } from "../auth/ProtectedRoute.jsx";
import { AdminDashboardPage } from "./AdminDashboardPage.jsx";
import { AdminLoginPage } from "./AdminLoginPage.jsx";
import { NotFoundPage } from "./NotFoundPage.jsx";

export function AdminRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  );
}
