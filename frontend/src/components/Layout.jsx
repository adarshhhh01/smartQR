import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Store, LogOut, QrCode, ExternalLink } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PUBLIC_BASE } from "../api";
export default function Layout({ children }) {
  const { logout } = useAuth(); const navigate = useNavigate();
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><QrCode size={21}/></div><div><b>SmartQR</b><small>Business platform</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <NavLink to="/admin" end className="nav-link"><LayoutDashboard size={18}/> Overview</NavLink>
      <NavLink to="/admin/businesses" className="nav-link"><Store size={18}/> Businesses</NavLink>
      <div className="side-bottom">
        <a className="nav-link" href={`${PUBLIC_BASE}/identify`} target="_blank" rel="noreferrer"><ExternalLink size={18}/> Universal QR page</a>
        <button className="nav-link ghost" onClick={() => { logout(); navigate("/admin/login"); }}><LogOut size={18}/> Sign out</button>
      </div>
    </aside>
    <main className="main-area"><header className="topbar"><div><span className="eyebrow">SMARTQR CONTROL CENTER</span><b>Admin workspace</b></div><div className="admin-pill"><span className="online-dot"/> Admin</div></header><div className="page-content">{children}</div></main>
  </div>;
}
