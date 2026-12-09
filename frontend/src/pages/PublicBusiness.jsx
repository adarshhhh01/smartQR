import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Instagram,
  MessageCircle,
  MapPin,
  Star,
  Globe,
  Facebook,
  Youtube,
  ExternalLink,
  Link as LinkIcon,
  MapPinned,
  AlertCircle,
  QrCode
} from "lucide-react";
import api from "../api";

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
  const [business, setBusiness] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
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
  }, [businessId, method]);

  if (error) {
    return (
      <main className="public-shell">
        <div className="public-card identify-card">
          <div className="public-hero-icon" aria-hidden="true">
            <AlertCircle size={26} />
          </div>
          <h1>Business unavailable</h1>
          <p>{error}</p>
          <Link to="/identify" className="btn primary full">
            Enter 4-digit shop ID
          </Link>
        </div>
      </main>
    );
  }

  if (!business) {
    return (
      <main className="public-shell">
        <div className="public-card identify-card" role="status" aria-live="polite">
          <div className="public-brand">
            <div className="brand-mark" aria-hidden="true">
              <QrCode size={20} />
            </div>
            <b>SmartQR</b>
          </div>
          <p className="muted">Loading business profile…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="public-shell">
      <article className="business-public-card">
        <div className="public-brand">
          <div className="brand-mark" aria-hidden="true">
            <QrCode size={20} />
          </div>
          <b>SmartQR</b>
        </div>

        <div className="business-cover">
          {business.logoUrl ? (
            <img
              src={business.logoUrl}
              alt={`${business.name} logo`}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="business-initial" aria-hidden="true">
              {business.name?.[0]}
            </div>
          )}
        </div>

        <h1>{business.name}</h1>

        {business.address && (
          <div className="business-address">
            <MapPin size={15} aria-hidden="true" />
            <span>{business.address}</span>
          </div>
        )}

        {business.description && <p className="business-description">{business.description}</p>}

        <div className="public-links">
          {business.links?.map((link, i) => {
            const Icon = icons[link.type] || LinkIcon;
            return (
              <a
                className="public-link"
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                key={link._id || i}
              >
                <span className={`platform-icon ${link.type}`} aria-hidden="true">
                  <Icon size={19} />
                </span>
                <b>{link.label}</b>
                <ExternalLink size={16} className="external-icon" aria-hidden="true" />
              </a>
            );
          })}
        </div>

        {!business.links?.length && <p className="muted">No public links are available yet.</p>}

        <div className="public-foot">
          <span>
            Powered by <b>SmartQR</b>
          </span>
        </div>
      </article>
    </main>
  );
}
