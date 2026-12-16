import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthProvider.jsx";
import { isAdminUser } from "./authorization.js";
import { isSupabaseConfigured } from "../lib/supabaseConfig.js";

export function ProtectedRoute({ children }) {
  const { session, loading, error } = useAuth();

  if (!isSupabaseConfigured) {
    return (
      <main className="admin-setup">
        <div className="setup-card">
          <span className="admin-kicker">SUPABASE SETUP REQUIRED</span>
          <h1>Connect the project to open the dashboard.</h1>
          <p>Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in <code>.env.local</code>, apply the SQL migrations, then restart Vite.</p>
          <a className="admin-button" href="/">Return to website</a>
        </div>
      </main>
    );
  }
  if (loading) return <main className="admin-loading" role="status">Checking administrator access…</main>;
  if (error) return <main className="admin-setup" role="alert">Could not verify the sign-in session: {error}</main>;
  if (!session) return <Navigate to="/admin/login" replace />;
  if (!isAdminUser(session.user)) {
    return <Navigate to="/admin/login" replace state={{ reason: "This account does not have administrator access." }} />;
  }
  return children;
}
