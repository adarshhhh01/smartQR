import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Store, Zap, ShieldCheck, AlertCircle } from "lucide-react";
import api from "../api";
import BrandMark from "../components/BrandMark";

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
      const msg = !err.response
        ? "Cannot reach the API server. Make sure the backend is running."
        : err.response?.data?.message || "Shop not found. Check the 4-digit ID and try again.";
      setError(msg);
      inputRef.current?.focus();
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bento-shell">
      <div className="bento-stack">
        <div className="bento-topbar">
          <div className="brand">
            <BrandMark size={22} />
            <b>SmartQR</b>
          </div>
          <span className="bento-pill">Universal QR</span>
        </div>

        <section className="bento-card bento-hero">
          <div className="bento-hero-badge" aria-hidden="true">
            <Store size={26} />
          </div>
          <h1>Find your shop</h1>
          <p>Enter the 4-digit shop ID from the business card to open its official links.</p>

          <form onSubmit={findShop} className="form-stack" noValidate>
            <div className="field-group">
              <label htmlFor="shop-code">4-digit shop ID</label>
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
              <span>{loading ? "Finding shop..." : "Open shop"}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>
        </section>

        <div className="bento-mini-grid">
          <div className="bento-mini">
            <b>
              <Zap size={14} color="#2563eb" aria-hidden="true" />
              Instant links
            </b>
            <span>Reviews, WhatsApp, Maps &amp; socials in one place.</span>
          </div>
          <div className="bento-mini">
            <b>
              <ShieldCheck size={14} color="#047857" aria-hidden="true" />
              No sign-up
            </b>
            <span>No customer account or app download required.</span>
          </div>
        </div>

        <div className="bento-footer">Powered by SmartQR</div>
      </div>
    </main>
  );
}
