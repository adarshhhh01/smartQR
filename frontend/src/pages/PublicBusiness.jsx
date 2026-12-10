import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  Instagram,
  MessageCircle,
  MapPin,
  Star,
  Globe,
  Facebook,
  Youtube,
  ArrowUpRight,
  Link as LinkIcon,
  MapPinned,
  AlertCircle
} from "lucide-react";
import api from "../api";
import BrandMark from "../components/BrandMark";

const icons = {
  instagram: Instagram,
  whatsapp: MessageCircle,
  google_maps: MapPinned,
  google_reviews: Star,
  website: Globe,
  facebook: Facebook,
  youtube: Youtube,
  custom: LinkIcon
};

export default function PublicBusiness({ method }) {
  const { businessId } = useParams();
  const location = useLocation();
  const preloaded = method === "direct" ? location.state?.business : null;
  const [business, setBusiness] = useState(preloaded || null);
  const [error, setError] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setLogoFailed(false);
    if (preloaded && preloaded.businessId === businessId) {
      setBusiness(preloaded);
      setError("");
      return;
    }
    let cancelled = false;
    const endpoint =
      method === "qr"
        ? `/public/qr/${businessId}`
        : method === "nfc"
          ? `/public/nfc/${businessId}`
          : `/public/business/${businessId}`;
    setBusiness(null);
    setError("");
    api
      .get(endpoint)
      .then(({ data }) => {
        if (!cancelled) setBusiness(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Business not found");
      });
    return () => {
      cancelled = true;
    };
  }, [businessId, method, preloaded]);

  if (error) {
    return (
      <main className="bento-shell">
        <div className="bento-stack">
          <div className="bento-topbar">
            <div className="brand">
              <BrandMark size={22} />
              <b>SmartQR</b>
            </div>
          </div>
          <section className="bento-card bento-hero">
            <div className="bento-hero-badge" aria-hidden="true">
              <AlertCircle size={26} />
            </div>
            <h1>Business unavailable</h1>
            <p>{error}</p>
            <Link to="/identify" className="btn primary full">
              Enter 4-digit shop ID
            </Link>
          </section>
        </div>
      </main>
    );
  }

  if (!business) {
    return (
      <main className="bento-shell">
        <div className="bento-stack" role="status" aria-live="polite">
          <div className="bento-card bento-hero">
            <p className="muted" style={{ margin: 0 }}>
              Loading business profile…
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bento-shell">
      <article className="bento-stack">
        <div className="bento-topbar">
          <div className="brand">
            <BrandMark size={22} />
            <b>SmartQR</b>
          </div>
          <span className="bento-pill">Official Links</span>
        </div>

        <header className="bento-card profile-banner">
          <div className="profile-avatar">
            {business.logoUrl && !logoFailed ? (
              <img
                src={business.logoUrl}
                alt={`${business.name} logo`}
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <span aria-hidden="true">{business.name?.[0]}</span>
            )}
          </div>
          <h1>{business.name}</h1>
          {business.address && (
            <div className="profile-address">
              <MapPin size={13} aria-hidden="true" />
              <span>{business.address}</span>
            </div>
          )}
          {business.description && <p className="profile-desc">{business.description}</p>}
        </header>

        <div className="linktree-list">
          {business.links?.map((link, i) => {
            const Icon = icons[link.type] || LinkIcon;
            return (
              <a
                className="linktree-tile"
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                key={link._id || i}
              >
                <span className={`linktree-icon ${link.type}`} aria-hidden="true">
                  <Icon size={20} />
                </span>
                <b>{link.label}</b>
                <ArrowUpRight size={18} className="linktree-arrow" aria-hidden="true" />
              </a>
            );
          })}
        </div>

        {!business.links?.length && (
          <div className="bento-card" style={{ textAlign: "center" }}>
            <p className="muted" style={{ margin: 0 }}>
              No public links are available yet.
            </p>
          </div>
        )}

        <div className="bento-footer">Powered by SmartQR</div>
      </article>
    </main>
  );
}
