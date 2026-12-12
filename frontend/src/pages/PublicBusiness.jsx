import { useEffect, useMemo, useRef, useState } from "react";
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
  RefreshCw,
  Sparkles
} from "lucide-react";
import api from "../api";
import { detectNiche, generateShopReview, NICHE_LABELS } from "../utils/reviewGenerator";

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

function contrastInkForHex(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.32 ? "#101216" : "#ffffff";
}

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
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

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

  const activeLinks = useMemo(() => business?.links || [], [business]);
  const reviewLink = useMemo(
    () => activeLinks.find((link) => link.type === "google_reviews"),
    [activeLinks]
  );

  // Highlighted primary CTA: prefer Google Reviews, else WhatsApp, else first link
  const primaryLink = useMemo(() => {
    if (!activeLinks.length) return null;
    return (
      reviewLink ||
      activeLinks.find((link) => link.type === "whatsapp") ||
      activeLinks[0]
    );
  }, [activeLinks, reviewLink]);

  const secondaryLinks = useMemo(
    () => activeLinks.filter((link) => link !== primaryLink),
    [activeLinks, primaryLink]
  );

  useEffect(() => {
    if (business && reviewLink) {
      setReviewDraft(generateShopReview(business));
    } else {
      setReviewDraft("");
    }
  }, [business, reviewLink]);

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
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setReviewCopied(false), 3500);
      })
      .catch(() => {
        setCopyError("Could not copy automatically. Tap Copy below.");
      });
  }

  function handlePrimaryClick(link) {
    if (link.type !== "google_reviews" || !business) return;
    const text = reviewDraft || generateShopReview(business);
    setReviewDraft(text);
    copyReviewText(text);
  }

  function handleCopyAndOpenReview() {
    if (!reviewLink || !business) return;
    const text = reviewDraft || generateShopReview(business);
    setReviewDraft(text);
    copyReviewText(text);
  }

  function handleRegenerate() {
    if (!business) return;
    setReviewDraft(generateShopReview(business));
    setReviewCopied(false);
    setCopyError("");
  }

  const accentHex = /^#[0-9a-fA-F]{6}$/.test(business?.accentColor || "")
    ? business.accentColor
    : "#1B4332";
  const accentInk = contrastInkForHex(accentHex);

  if (error) {
    return (
      <main className="luxe-shell luxe-centered">
        <div className="luxe-container" style={{ maxInlineSize: 400 }}>
          <section className="luxe-card luxe-identify-card">
            <h1 className="luxe-serif-title" style={{ marginBottom: 8 }}>
              Business unavailable
            </h1>
            <p className="luxe-desc" style={{ marginBottom: 20 }}>
              {error}
            </p>
            <Link to="/identify" className="luxe-btn-dark" style={{ width: "100%" }}>
              Enter 4-digit shop ID
            </Link>
          </section>
          <footer className="luxe-footer">Curated via Growwvia</footer>
        </div>
      </main>
    );
  }

  if (!business) {
    return (
      <main className="luxe-shell luxe-centered">
        <div className="luxe-container" style={{ maxInlineSize: 400 }} role="status" aria-live="polite">
          <div className="luxe-card luxe-identify-card">
            <p className="muted" style={{ margin: 0 }}>
              Opening shop profile…
            </p>
          </div>
        </div>
      </main>
    );
  }

  const PrimaryIcon = primaryLink ? icons[primaryLink.type] || LinkIcon : LinkIcon;
  const nicheKey = detectNiche(business);
  const categoryLabel = NICHE_LABELS[nicheKey] || "Featured Business";

  return (
    <main className="luxe-shell" style={{ "--shop-accent": accentHex, "--shop-accent-ink": accentInk }}>
      <article className="luxe-container">
        <header className="luxe-card luxe-profile-card">
          <div className="luxe-profile-body">
            <div className="luxe-avatar">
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

            <span className="luxe-kicker">{categoryLabel}</span>
            <h1 className="luxe-serif-title">{business.name}</h1>

            {business.address && (
              <div className="luxe-address">
                <MapPin size={12} aria-hidden="true" />
                <span>{business.address}</span>
              </div>
            )}
          </div>
        </header>

        {primaryLink && (
          <a
            className="luxe-primary-cta"
            href={primaryLink.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handlePrimaryClick(primaryLink)}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <PrimaryIcon size={21} aria-hidden="true" />
              <div>
                <div>{primaryLink.label}</div>
                {primaryLink.type === "google_reviews" && (
                  <small>Copies a ready-to-paste review automatically</small>
                )}
              </div>
            </div>
            <ArrowUpRight size={20} aria-hidden="true" />
          </a>
        )}

        {reviewCopied && (
          <div className="success-note" role="status" aria-live="polite">
            Review for <b>{business.name}</b> copied! Paste &amp; post it on Google.
          </div>
        )}

        {secondaryLinks.length > 0 && (
          <div className="luxe-bento-grid">
            {secondaryLinks.map((link, i) => {
              const Icon = icons[link.type] || LinkIcon;
              return (
                <a
                  className="luxe-bento-tile"
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  key={`${link.url}-${i}`}
                >
                  <div className="luxe-bento-tile-top">
                    <span className={`linktree-icon ${link.type}`} aria-hidden="true">
                      <Icon size={19} />
                    </span>
                    <ArrowUpRight size={17} className="linktree-arrow" aria-hidden="true" />
                  </div>
                  <b>{link.label}</b>
                </a>
              );
            })}
          </div>
        )}

        {reviewLink && reviewDraft && (
          <section className="luxe-review-card" aria-label="Quick review card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700 }}>
                <Sparkles size={14} aria-hidden="true" />
                Quick review draft
              </span>
              <span className="muted" style={{ fontSize: 11 }}>
                Tailored to {business.name}
              </span>
            </div>

            <blockquote className="luxe-review-quote">{reviewDraft}</blockquote>

            {copyError && (
              <div className="error-box" role="alert">
                <AlertCircle size={15} aria-hidden="true" />
                <span>{copyError}</span>
              </div>
            )}

            {reviewCopied && (
              <div className="success-note" role="status" style={{ padding: "8px 10px", fontSize: 12 }}>
                Copied to clipboard — paste it in Google Reviews!
              </div>
            )}

            <div className="luxe-review-actions">
              <button type="button" className="luxe-btn-outline" onClick={handleRegenerate}>
                <RefreshCw size={14} aria-hidden="true" />
                <span>New</span>
              </button>
              <button type="button" className="luxe-btn-outline" onClick={() => copyReviewText(reviewDraft)}>
                {reviewCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{reviewCopied ? "Copied" : "Copy"}</span>
              </button>
              <a
                className="luxe-btn-dark"
                href={reviewLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCopyAndOpenReview}
              >
                <span>Copy &amp; Open Review</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </section>
        )}

        {!activeLinks.length && (
          <div className="luxe-card luxe-identify-card">
            <p className="muted" style={{ margin: 0 }}>
              No public links are available yet.
            </p>
          </div>
        )}

        <footer className="luxe-footer">Curated via Growwvia</footer>
      </article>
    </main>
  );
}
