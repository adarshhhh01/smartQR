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
  AlertCircle,
  Copy,
  Check,
  RefreshCw
} from "lucide-react";
import api from "../api";
import BrandMark from "../components/BrandMark";
import { generateShopReview } from "../utils/reviewGenerator";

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
  const [reviewDraft, setReviewDraft] = useState("");
  const [reviewCopied, setReviewCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  useEffect(() => {
    setLogoFailed(false);
    setReviewCopied(false);
    setCopyError("");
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

  const hasReviewLink = Boolean(business?.links?.some((link) => link.type === "google_reviews"));

  useEffect(() => {
    if (business && hasReviewLink) {
      setReviewDraft(generateShopReview(business));
    } else {
      setReviewDraft("");
    }
  }, [business, hasReviewLink]);

  function copyReviewText(text) {
    setCopyError("");
    if (!navigator.clipboard?.writeText) {
      setCopyError("Auto-copy is unavailable in this browser. Copy the text below manually.");
      return;
    }
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setReviewCopied(true);
        window.setTimeout(() => setReviewCopied(false), 3500);
      })
      .catch(() => {
        setCopyError("Could not copy automatically. Tap Copy review below.");
      });
  }

  function handleLinkClick(link) {
    if (link.type !== "google_reviews" || !business) return;
    const freshReview = generateShopReview(business);
    setReviewDraft(freshReview);
    copyReviewText(freshReview);
  }

  function handleRegenerate() {
    if (!business) return;
    const fresh = generateShopReview(business);
    setReviewDraft(fresh);
    setReviewCopied(false);
    setCopyError("");
  }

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

        {reviewCopied && (
          <div className="success-note" role="status" aria-live="polite">
            Unique review for <b>{business.name}</b> copied! Just paste and post it on Google.
          </div>
        )}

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
                onClick={() => handleLinkClick(link)}
              >
                <span className={`linktree-icon ${link.type}`} aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span className="linktree-text">
                  <b>{link.label}</b>
                  {link.type === "google_reviews" && (
                    <small>Auto-copies a unique review for {business.name}</small>
                  )}
                </span>
                <ArrowUpRight size={18} className="linktree-arrow" aria-hidden="true" />
              </a>
            );
          })}
        </div>

        {hasReviewLink && reviewDraft && (
          <section className="bento-card review-helper" aria-label="Quick review helper">
            <div className="review-helper-head">
              <b>Ready-to-paste review</b>
              <span>Unique for {business.name}</span>
            </div>
            <p className="review-helper-text">{reviewDraft}</p>
            {copyError && (
              <div className="error-box" role="alert">
                <AlertCircle size={15} aria-hidden="true" />
                <span>{copyError}</span>
              </div>
            )}
            <div className="review-helper-actions">
              <button type="button" className="btn secondary small" onClick={handleRegenerate}>
                <RefreshCw size={14} aria-hidden="true" />
                <span>New review</span>
              </button>
              <button
                type="button"
                className="btn primary small"
                onClick={() => copyReviewText(reviewDraft)}
              >
                {reviewCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{reviewCopied ? "Copied!" : "Copy review"}</span>
              </button>
            </div>
          </section>
        )}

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
