import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Store,
  Activity,
  ScanLine,
  Plus,
  ArrowUpRight,
  QrCode,
  Copy,
  Check,
  CheckCircle2,
  PauseCircle
} from "lucide-react";
import api, { PUBLIC_BASE } from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState({ businesses: 0, active: 0, scans: 0 });
  const [recent, setRecent] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api
      .get("/businesses/stats/overview")
      .then((r) => setStats(r.data))
      .catch(() => {});
    api
      .get("/businesses")
      .then((r) => setRecent(r.data.slice(0, 5)))
      .catch(() => {});
  }, []);

  const universal = `${PUBLIC_BASE}/identify`;

  async function copy() {
    await navigator.clipboard.writeText(universal);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Overview</span>
          <h1>Network overview</h1>
          <p>Monitor your registered businesses, active links, and QR/NFC scan activity.</p>
        </div>
        <div className="heading-actions">
          <Link className="btn primary" to="/admin/businesses/new">
            <Plus size={17} aria-hidden="true" />
            <span>Add business</span>
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <Stat icon={<Store size={18} aria-hidden="true" />} label="Total businesses" value={stats.businesses} />
        <Stat icon={<Activity size={18} aria-hidden="true" />} label="Active businesses" value={stats.active} />
        <Stat icon={<ScanLine size={18} aria-hidden="true" />} label="Total scans" value={stats.scans} />
      </div>

      <div className="content-grid">
        <section className="panel">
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
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            ))
          ) : (
            <div className="empty-state">No businesses yet. Add your first customer to get started.</div>
          )}
        </section>

        <section className="panel qr-panel">
          <div className="qr-icon" aria-hidden="true">
            <QrCode size={22} />
          </div>
          <span className="eyebrow">Print Once · Use Everywhere</span>
          <h2>Universal QR page</h2>
          <p>
            Print this destination for universal cards. Customers enter a shop&apos;s 4-digit code if they aren&apos;t
            using its NFC tag.
          </p>
          <div className="url-box">{universal}</div>
          <button type="button" className="btn secondary full" onClick={copy}>
            {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            <span>{copied ? "Copied to clipboard" : "Copy universal URL"}</span>
          </button>
          <p className="note">Each shop&apos;s NFC tag uses its own unique NFC URL from its configuration page.</p>
        </section>
      </div>
    </>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <strong>{Number(value).toLocaleString()}</strong>
      <small>All time</small>
    </div>
  );
}
