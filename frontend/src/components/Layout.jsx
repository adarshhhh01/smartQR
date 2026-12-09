import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Store, LogOut, QrCode, ExternalLink } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PUBLIC_BASE } from "../api";

export default function Layout({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <QrCode size={20} />
          </div>
          <div>
            <b>SmartQR</b>
            <small>Business platform</small>
          </div>
        </div>

        <div className="side-label">Workspace</div>
        <nav className="nav-list" aria-label="Primary">
          <NavLink to="/admin" end className="nav-link" title="Overview">
            <LayoutDashboard size={18} aria-hidden="true" />
            <span>Overview</span>
          </NavLink>
          <NavLink to="/admin/businesses" className="nav-link" title="Businesses">
            <Store size={18} aria-hidden="true" />
            <span>Businesses</span>
          </NavLink>
        </nav>

        <div className="side-bottom">
          <a
            className="nav-link"
            href={`${PUBLIC_BASE}/identify`}
            target="_blank"
            rel="noreferrer"
            title="Universal QR page"
          >
            <ExternalLink size={18} aria-hidden="true" />
            <span>Universal QR page</span>
          </a>
          <button
            type="button"
            className="nav-link"
            title="Sign out"
            onClick={() => {
              logout();
              navigate("/admin/login");
            }}
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <span className="eyebrow">Control Center</span>
            <b>Admin workspace</b>
          </div>
          <div className="admin-pill">
            <span className="online-dot" aria-hidden="true" />
            <span>Admin</span>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}
