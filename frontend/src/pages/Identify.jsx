import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QrCode, ArrowRight, Store, ShieldCheck, Search } from "lucide-react";
import api from "../api";

export default function Identify() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function findShop(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/public/verify-code", { code });
      navigate(`/business/${data.businessId}`, { state: { business: data } });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to find this shop. Please check the 4-digit ID.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="public-shell">
      <div className="public-card onboarding-card">
        <div className="public-brand"><div className="brand-mark"><QrCode /></div><b>SmartQR</b></div>
        <div className="public-hero-icon"><Store size={28} /></div>
        <span className="eyebrow">WELCOME TO SMARTQR</span>
        <h1>Find your shop</h1>
        <p>Enter the 4-digit shop ID provided by the business to open its official links and information.</p>
        <form onSubmit={findShop} className="form-stack">
          <label>4-digit shop ID
            <input
              className="code-input"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="0000"
              required
            />
          </label>
          {error && <div className="error-box" role="alert">{error}</div>}
          <button className="btn primary full" disabled={loading || code.length !== 4}>
            {loading ? "Finding shop..." : "Continue"} <ArrowRight size={17} />
          </button>
        </form>
        <div className="registration-note"><Search size={15} /> New shop? Shop accounts are created by the SmartQR administrator. Customers do not need to register.</div>
        <div className="public-foot"><ShieldCheck size={15} /> One QR · Multiple business connections</div>
      </div>
      <div className="public-caption">One QR. Multiple business connections.</div>
    </div>
  );
}
