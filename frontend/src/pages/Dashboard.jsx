import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Store, Activity, ScanLine, Plus, ArrowUpRight, Copy, Check, CheckCircle2, PauseCircle, AlertCircle } from "lucide-react";
import QRCode from "qrcode";
import api, { PUBLIC_BASE } from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState({ businesses: 0, active: 0, scans: 0 });
  const [recent, setRecent] = useState([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [copyError, setCopyError] = useState("");
  const [universalQr, setUniversalQr] = useState("");

  const universal = `${PUBLIC_BASE}/identify`;

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.get("/businesses/stats/overview"), api.get("/businesses")])
      .then(([statsRes, listRes]) => {
        if (cancelled) return;
        setStats(statsRes.data);
        setRecent(listRes.data.slice(0, 5));
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Could not load dashboard metrics.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(universal, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 240,
      color: { dark: "#0f172a", light: "#ffffff" }
    })
      .then((url) => {
        if (!cancelled) setUniversalQr(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [universal]);

  async function copy() {
    setCopyError("");
    try {
      await navigator.clipboard.writeText(universal);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopyError("Clipboard access failed. Please copy the universal URL manually.");
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Network overview</h1>
          <p>Monitor your registered businesses, active links, and scan activity.</p>
        </div>
        <Link className="btn primary" to="/admin/businesses/new">
          <Plus size={17} aria-hidden="true" />
          <span>Add business</span>
        </Link>
      </div>

      {error && (
        <div className="error-box" role="alert" style={{ marginBottom: 16 }}>
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="stats-grid">
        <Stat icon={<Store size={18} aria-hidden="true" />} label="Total businesses" value={stats.businesses} />
        <Stat icon={<Activity size={18} aria-hidden="true" />} label="Active shops" value={stats.active} />
        <Stat icon={<ScanLine size={18} aria-hidden="true" />} label="Total scans" value={stats.scans} />
      </div>

      <div className="content-grid">
        <section className="card">
          <div className="panel-head">
            <div>
              <h2>Recent businesses</h2>
              <p>Latest onboarded shops in your directory</p>
            </div>
            <Link to="/admin/businesses" className="text-link">
              <span>View all</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {recent.length ? (
            recent.map((b) => (
              <Link className="business-row" to={`/admin/businesses/${b.businessId}`} key={b.businessId}>
                <div className="avatar">
                  {b.logoUrl ? (
                    <img
                      src={b.logoUrl}
                      alt=""
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    b.name?.[0]
                  )}
                </div>
                <div className="row-main">
                  <b>{b.name}</b>
                  <small>
                    <span className="mono">{b.shopCode}</span> · {b.address || "No address added"}
                  </small>
                </div>
                <span className={`status ${b.active ? "active" : "inactive"}`}>
                  {b.active ? <CheckCircle2 size={13} aria-hidden="true" /> : <PauseCircle size={13} aria-hidden="true" />}
                  <span>{b.active ? "Active" : "Inactive"}</span>
                </span>
                <ArrowUpRight size={16} className="muted" aria-hidden="true" />
              </Link>
            ))
          ) : (
            <div className="empty-state">No businesses yet. Add your first customer to get started.</div>
          )}
        </section>

        <section className="card qr-rail">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <h2>Universal QR card</h2>
              <p>Print once for all shops; customers enter a 4-digit ID.</p>
            </div>
          </div>

          {universalQr && (
            <div className="qr-rail-box">
              <img src={universalQr} alt="Universal SmartQR code for /identify" />
            </div>
          )}

          <div className="url-box">{universal}</div>

          {copyError && (
            <div className="error-box" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{copyError}</span>
            </div>
          )}

          <button type="button" className="btn secondary full" onClick={copy}>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            <span>{copied ? "Copied to clipboard" : "Copy universal URL"}</span>
          </button>
        </section>
      </div>
    </>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-head">
        <span>{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <strong>{Number(value).toLocaleString()}</strong>
      <small>All time</small>
    </div>
  );
}
