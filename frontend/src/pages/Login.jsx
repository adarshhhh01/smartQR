import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QrCode, LockKeyhole, ArrowRight, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in. Check your email and password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="brand centered">
          <div className="brand-mark" aria-hidden="true">
            <QrCode size={20} />
          </div>
          <div>
            <b>SmartQR</b>
            <small>Business connections, simplified</small>
          </div>
        </div>

        <div className="login-heading">
          <span className="eyebrow">Admin Access</span>
          <h1>Welcome back</h1>
          <p>Sign in to manage your business network.</p>
        </div>

        <form onSubmit={submit} className="form-stack">
          <div className="field-group">
            <label htmlFor="admin-email">Email address</label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="admin-password">Password</label>
            <div className="password-wrap">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                enterKeyHint="done"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="error-box" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn primary full" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        <div className="login-foot">
          <LockKeyhole size={14} aria-hidden="true" />
          <span>Secure administrator access</span>
        </div>
      </div>
    </main>
  );
}
