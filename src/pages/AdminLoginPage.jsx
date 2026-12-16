import { useEffect, useState } from "react";
import { ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider.jsx";
import { isAdminUser } from "../auth/authorization.js";
import { supabase } from "../lib/adminSupabase.js";
import { isSupabaseConfigured } from "../lib/supabaseConfig.js";

export function AdminLoginPage() {
  const { session, loading, error: authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState(location.state?.reason || "");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAdminUser(session?.user)) navigate("/admin/dashboard", { replace: true });
  }, [session, navigate]);

  if (loading) return <main className="admin-loading">Checking sign-in…</main>;
  if (isAdminUser(session?.user)) return <Navigate to="/admin/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmitting(true);
    setError("");
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: form.elements.email.value.trim(),
        password: form.elements.password.value,
      });

      if (signInError) {
        setError(signInError.message);
      } else if (!isAdminUser(data.user)) {
        const { error: signOutError } = await supabase.auth.signOut();
        setError(signOutError
          ? `This account is not authorized as an administrator. The session could not be cleared: ${signOutError.message}`
          : "This account is not authorized as an administrator.");
      } else {
        navigate("/admin/dashboard", { replace: true });
      }
    } catch (signInError) {
      setError(signInError.message || "Sign-in failed. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <Link className="admin-back-link" to="/"><ArrowLeft size={16} /> Back to website</Link>
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <span className="admin-login-mark"><ShieldCheck size={22} /></span>
        <span className="admin-kicker">TRADERAFROZ ADMIN</span>
        <h1>Welcome back.</h1>
        <p>Sign in with an administrator account to manage website content.</p>
        {!isSupabaseConfigured && <div className="admin-alert">Supabase credentials are not configured. Add them to <code>.env.local</code> first.</div>}
        <label>Email address<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
        <label>Password<span className="admin-password-field"><KeyRound size={15} /><input name="password" type="password" autoComplete="current-password" required /></span></label>
        {(error || authError) && <div className="admin-alert" role="alert">{error || authError}</div>}
        <button className="admin-button" type="submit" disabled={!isSupabaseConfigured || submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </button>
        <small>Admin registration is disabled. Accounts must be provisioned through Supabase.</small>
      </form>
    </main>
  );
}
