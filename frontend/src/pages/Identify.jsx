import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { QrCode, ArrowRight, Store, ShieldCheck, Search, AlertCircle } from "lucide-react";
import api from "../api";

export default function Identify() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  async function findShop(event) {
    event.preventDefault();
    if (code.length !== 4) {
      setError("Please enter the 4-digit shop ID.");
      inputRef.current?.focus();
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/public/verify-code", { code });
      navigate(`/business/${data.businessId}`, { state: { business: data } });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to find this shop. Please check the 4-digit ID.");
      inputRef.current?.focus();
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="public-shell">
      <div className="public-card identify-card">
        <div className="public-brand">
          <div className="brand-mark" aria-hidden="true">
            <QrCode size={20} />
          </div>
          <b>SmartQR</b>
        </div>

        <div className="public-hero-icon" aria-hidden="true">
          <Store size={26} />
        </div>
        <span className="eyebrow">Business Directory</span>
        <h1>Find your shop</h1>
        <p>Enter the 4-digit shop ID provided by the business to open its official links.</p>

        <form onSubmit={findShop} className="form-stack" noValidate>
          <div className="field-group">
            <label htmlFor="shop-code">
              4-digit shop ID
              <span className="field-hint">Numbers only, e.g. 1024</span>
            </label>
            <input
              ref={inputRef}
              id="shop-code"
              name="code"
              type="text"
              className="code-input"
              inputMode="numeric"
              pattern="\d{4}"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="go"
              maxLength={4}
              value={code}
              aria-invalid={error ? "true" : "false"}
              aria-describedby={error ? "shop-code-error" : undefined}
              onChange={(event) => {
                setCode(event.target.value.replace(/\D/g, "").slice(0, 4));
                if (error) setError("");
              }}
              placeholder="0000"
              required
            />
          </div>

          {error && (
            <div id="shop-code-error" className="error-box" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn primary full" disabled={loading}>
            {loading ? "Finding shop..." : "Continue"}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>

        <div className="registration-note">
          <Search size={16} aria-hidden="true" />
          <span>Shop accounts are managed by the SmartQR administrator. Customers do not need an account.</span>
        </div>

        <div className="public-foot">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>One QR · Verified business links</span>
        </div>
      </div>
      <div className="public-caption">Powered by SmartQR</div>
    </main>
  );
}
