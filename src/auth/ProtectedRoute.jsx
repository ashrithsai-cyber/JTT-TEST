import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthProvider.jsx";
import { isAdminUser } from "./authorization.js";
import { isSupabaseConfigured } from "../lib/supabaseConfig.js";
import { supabase } from "../lib/adminSupabase.js";

function AdminMfaGate({ factor, onVerified }) {
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function beginSetup() {
    setBusy(true);
    setError("");
    try {
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Trader Afroz admin",
      });
      if (enrollError) throw enrollError;
      setSetup(data);
    } catch (enrollError) {
      setError(enrollError.message || "Could not set up an authenticator.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const factorId = setup?.id || factor?.id;
      if (!factorId) throw new Error("No authenticator is available for verification.");
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
      if (challengeError) throw challengeError;
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code,
      });
      if (verifyError) throw verifyError;
      onVerified();
    } catch (verifyError) {
      setError(verifyError.message || "The authenticator code could not be verified.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      navigate("/admin/login", { replace: true });
    } catch (signOutError) {
      setError(signOutError.message || "Could not sign out.");
    }
  }

  return (
    <main className="admin-setup">
      <section className="setup-card" aria-labelledby="admin-mfa-title">
        <span className="admin-kicker">ADMIN SECURITY</span>
        <h1 id="admin-mfa-title">{factor ? "Verify your authenticator" : "Secure your admin account"}</h1>
        <p>{factor
          ? "Enter the current six-digit code from your authenticator app to continue."
          : "Set up an authenticator app to protect access to the admin dashboard."}</p>
        {!factor && !setup && (
          <button className="admin-button" type="button" onClick={beginSetup} disabled={busy}>
            {busy ? "Starting setup…" : "Set up authenticator"}
          </button>
        )}
        {setup?.totp && (
          <div className="admin-mfa-setup">
            <img src={setup.totp.qr_code} alt="Scan this authenticator setup QR code" />
            <p>Or enter this setup key manually:</p>
            <code>{setup.totp.secret}</code>
          </div>
        )}
        {(factor || setup) && (
          <form className="admin-mfa-form" onSubmit={verifyCode}>
            <label htmlFor="admin-mfa-code">6-digit authenticator code</label>
            <input
              id="admin-mfa-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              required
            />
            <button className="admin-button" type="submit" disabled={busy || code.length !== 6}>
              {busy ? "Verifying…" : setup ? "Enable authenticator" : "Verify and continue"}
            </button>
          </form>
        )}
        {error && <p className="admin-mfa-error" role="alert">{error}</p>}
        <button className="admin-mfa-signout" type="button" onClick={signOut}>Sign out</button>
      </section>
    </main>
  );
}

export function ProtectedRoute({ children }) {
  const { session, loading, error } = useAuth();
  const [mfaCheck, setMfaCheck] = useState({ status: "checking" });
  const [mfaCheckVersion, setMfaCheckVersion] = useState(0);

  useEffect(() => {
    if (!session || !isAdminUser(session.user)) return undefined;
    let active = true;
    setMfaCheck({ status: "checking" });

    async function checkMfa() {
      try {
        const { data, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (assuranceError) throw assuranceError;
        if (data.currentLevel === "aal2" && data.nextLevel === "aal2") {
          if (active) setMfaCheck({ status: "verified" });
          return;
        }

        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
        if (factorsError) throw factorsError;
        const verifiedFactor = factors.totp?.find((factor) => factor.status === "verified");
        if (active) setMfaCheck({ status: verifiedFactor ? "challenge" : "enroll", factor: verifiedFactor });
      } catch (mfaError) {
        if (active) setMfaCheck({ status: "error", message: mfaError.message || "Could not verify admin MFA." });
      }
    }

    checkMfa();
    return () => {
      active = false;
    };
  }, [session?.access_token, session?.user, mfaCheckVersion]);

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
  if (mfaCheck.status === "checking") return <main className="admin-loading" role="status">Verifying administrator security…</main>;
  if (mfaCheck.status === "error") {
    return (
      <main className="admin-setup" role="alert">
        <section className="setup-card">
          <span className="admin-kicker">ADMIN SECURITY</span>
          <h1>Could not verify administrator MFA.</h1>
          <p>{mfaCheck.message}</p>
          <button className="admin-button" type="button" onClick={() => setMfaCheckVersion((version) => version + 1)}>
            Retry verification
          </button>
        </section>
      </main>
    );
  }
  if (mfaCheck.status !== "verified") {
    return <AdminMfaGate
      factor={mfaCheck.factor}
      onVerified={() => setMfaCheckVersion((version) => version + 1)}
    />;
  }
  return children;
}
