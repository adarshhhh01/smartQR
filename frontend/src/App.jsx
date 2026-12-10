import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Businesses from "./pages/Businesses";
import BusinessForm from "./pages/BusinessForm";
import Identify from "./pages/Identify";
import PublicBusiness from "./pages/PublicBusiness";
import Layout from "./components/Layout";

function Protected({ children }) {
  const { token, verifying } = useAuth();
  if (verifying) {
    return (
      <main className="bento-shell">
        <div className="bento-stack">
          <div className="bento-card bento-hero" role="status" aria-live="polite">
            <p className="muted" style={{ margin: 0 }}>
              Verifying administrator session…
            </p>
          </div>
        </div>
      </main>
    );
  }
  return token ? <Layout>{children}</Layout> : <Navigate to="/admin/login" replace />;
}
function AppRoutes() {
  return <Routes>
    <Route path="/" element={<Navigate to="/identify" replace />} />
    <Route path="/identify" element={<Identify />} />
    <Route path="/nfc/:businessId" element={<PublicBusiness method="nfc" />} />
    <Route path="/qr/:businessId" element={<PublicBusiness method="qr" />} />
    <Route path="/business/:businessId" element={<PublicBusiness method="direct" />} />
    <Route path="/admin/login" element={<Login />} />
    <Route path="/admin" element={<Protected><Dashboard /></Protected>} />
    <Route path="/admin/businesses" element={<Protected><Businesses /></Protected>} />
    <Route path="/admin/businesses/new" element={<Protected><BusinessForm /></Protected>} />
    <Route path="/admin/businesses/:id" element={<Protected><BusinessForm /></Protected>} />
    <Route path="*" element={<Navigate to="/identify" replace />} />
  </Routes>;
}
export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
