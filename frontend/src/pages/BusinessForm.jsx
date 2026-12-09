import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Copy,
  Download,
  Smartphone,
  QrCode,
  RefreshCw,
  ExternalLink,
  AlertCircle
} from "lucide-react";
import QRCode from "qrcode";
import api, { PUBLIC_BASE } from "../api";

const types = [
  ["instagram", "Instagram"],
  ["whatsapp", "WhatsApp"],
  ["google_maps", "Google Maps"],
  ["google_reviews", "Google Reviews"],
  ["website", "Website"],
  ["facebook", "Facebook"],
  ["youtube", "YouTube"],
  ["custom", "Custom"]
];
const blankLink = { label: "", type: "instagram", url: "", active: true };
const emptyForm = { name: "", logoUrl: "", address: "", description: "", shopCode: "", active: true, links: [] };

export default function BusinessForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(editing);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [copied, setCopied] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    if (!editing) return;
    let cancelled = false;
    api
      .get(`/businesses/${id}`)
      .then(({ data }) => {
        if (!cancelled) setForm({ ...emptyForm, ...data, links: data.links || [] });
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Could not load business");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, editing]);

  const qrUrl = useMemo(() => (form.businessId ? `${PUBLIC_BASE}/qr/${form.businessId}` : ""), [form.businessId]);
  const nfcUrl = useMemo(() => (form.businessId ? `${PUBLIC_BASE}/nfc/${form.businessId}` : ""), [form.businessId]);

  useEffect(() => {
    let cancelled = false;
    if (!qrUrl) {
      setQrDataUrl("");
      return;
    }
    QRCode.toDataURL(qrUrl, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 320,
      color: { dark: "#0f172a", light: "#ffffff" }
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setError("Could not generate this shop's QR code");
      });
    return () => {
      cancelled = true;
    };
  }, [qrUrl]);

  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function changeLink(index, key, value) {
    setForm((current) => ({
      ...current,
      links: current.links.map((link, i) => (i === index ? { ...link, [key]: value } : link))
    }));
  }

  async function generateCode() {
    setGeneratingCode(true);
    setError("");
    try {
      const { data } = await api.get("/businesses/next-shop-code");
      change("shopCode", data.shopCode);
    } catch (err) {
      setError(err.response?.data?.message || "Could not generate a shop ID");
    } finally {
      setGeneratingCode(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (form.shopCode && !/^\d{4}$/.test(form.shopCode)) {
      setError("Shop ID must contain exactly 4 digits");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        const { data } = await api.put(`/businesses/${id}`, form);
        setForm({ ...emptyForm, ...data, links: data.links || [] });
        setNotice("Shop details saved successfully.");
      } else {
        const { data } = await api.post("/businesses", form);
        navigate(`/admin/businesses/${data.businessId}`, { replace: true, state: { created: true } });
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Could not save shop");
    } finally {
      setSaving(false);
    }
  }

  async function copyText(value, key) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1600);
    } catch {
      setError("Clipboard access failed. Please copy the URL manually.");
    }
  }

  function downloadQr() {
    if (!qrDataUrl) return;
    const anchor = document.createElement("a");
    anchor.href = qrDataUrl;
    anchor.download = `${(form.name || "shop").trim().replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-qr.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  if (loading) {
    return (
      <div className="empty-state" role="status" aria-live="polite">
        Loading shop details…
      </div>
    );
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <Link to="/admin/businesses" className="back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to businesses</span>
          </Link>
          <span className="eyebrow">{editing ? "Shop Configuration" : "Admin Shop Onboarding"}</span>
          <h1>{editing ? form.name : "Register a new shop"}</h1>
          <p>Register the shop, assign its unique ID, add business links, and prepare QR/NFC access.</p>
        </div>
      </div>

      <form onSubmit={submit} className="form-layout">
        <div className="form-main">
          <section className="panel form-panel">
            <div className="panel-head">
              <div>
                <h2>1. Shop details</h2>
                <p>These details appear on the customer&apos;s public shop page.</p>
              </div>
            </div>
            <div className="fields-grid">
              <label className="span-2">
                Shop / business name *
                <input
                  name="name"
                  value={form.name}
                  onChange={(e) => change("name", e.target.value)}
                  required
                  maxLength={120}
                  placeholder="e.g. Muskan Salon & Academy"
                />
              </label>
              <label className="span-2">
                Logo image URL
                <input
                  name="logoUrl"
                  type="url"
                  spellCheck={false}
                  value={form.logoUrl || ""}
                  onChange={(e) => change("logoUrl", e.target.value)}
                  placeholder="https://.../logo.png"
                />
              </label>
              <label className="span-2">
                Full shop address
                <textarea
                  name="address"
                  rows="2"
                  value={form.address || ""}
                  onChange={(e) => change("address", e.target.value)}
                  placeholder="Shop address"
                />
              </label>
              <label className="span-2">
                Short description
                <textarea
                  name="description"
                  rows="2"
                  value={form.description || ""}
                  onChange={(e) => change("description", e.target.value)}
                  placeholder="A short introduction for customers"
                />
              </label>
            </div>
          </section>

          <section className="panel form-panel">
            <div className="panel-head">
              <div>
                <h2>2. Business links</h2>
                <p>Displayed after a customer scans this shop&apos;s QR or taps its NFC tag.</p>
              </div>
              <button
                type="button"
                className="btn secondary small"
                onClick={() => change("links", [...form.links, { ...blankLink }])}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Add link</span>
              </button>
            </div>

            {form.links.length === 0 ? (
              <div className="empty-inline">
                No links added. Add Google Reviews, WhatsApp, Instagram, Maps, website, or other destinations.
              </div>
            ) : (
              form.links.map((link, index) => (
                <div className="link-editor" key={link._id || index}>
                  <div className="link-editor-top">
                    <b>Business link {index + 1}</b>
                    <button
                      type="button"
                      className="danger-icon"
                      aria-label={`Remove link ${index + 1}`}
                      onClick={() => change("links", form.links.filter((_, i) => i !== index))}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="fields-grid">
                    <label>
                      Platform
                      <select
                        value={link.type || "custom"}
                        onChange={(e) => changeLink(index, "type", e.target.value)}
                      >
                        {types.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Display name
                      <input
                        value={link.label || ""}
                        onChange={(e) => changeLink(index, "label", e.target.value)}
                        required
                        maxLength={80}
                        placeholder="e.g. Write a Google Review"
                      />
                    </label>
                    <label className="span-2">
                      Destination URL
                      <input
                        type="url"
                        spellCheck={false}
                        value={link.url || ""}
                        onChange={(e) => changeLink(index, "url", e.target.value)}
                        required
                        placeholder="https://..."
                      />
                    </label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={link.active !== false}
                        onChange={(e) => changeLink(index, "active", e.target.checked)}
                      />
                      <span>Show this link to customers</span>
                    </label>
                  </div>
                </div>
              ))
            )}
          </section>

          {editing && (
            <section className="panel form-panel">
              <div className="panel-head">
                <div>
                  <h2>4. QR code &amp; NFC configuration</h2>
                  <p>Each shop receives its own QR destination and NFC destination.</p>
                </div>
              </div>
              <div className="handover-grid">
                <div className="qr-preview-box">
                  <div className="qr-preview-title">
                    <QrCode size={17} aria-hidden="true" />
                    <span>Shop-specific QR code</span>
                  </div>
                  {qrDataUrl ? (
                    <img className="shop-qr-image" src={qrDataUrl} alt={`QR code for ${form.name}`} />
                  ) : (
                    <div className="empty-inline">Generating QR code…</div>
                  )}
                  <p className="note">Scan this QR to open this shop&apos;s public page and active business links.</p>
                  <button
                    type="button"
                    className="btn secondary full"
                    disabled={!qrDataUrl}
                    onClick={downloadQr}
                  >
                    <Download size={15} aria-hidden="true" />
                    <span>Download QR PNG</span>
                  </button>
                </div>

                <div className="handover-details">
                  <div className="owner-id-card">
                    <small>SHOP ID TO GIVE THE OWNER</small>
                    <strong>{form.shopCode}</strong>
                    <button
                      type="button"
                      className="btn secondary small"
                      onClick={() => copyText(form.shopCode, "shopCode")}
                    >
                      <Copy size={14} aria-hidden="true" />
                      <span>{copied === "shopCode" ? "Copied" : "Copy Shop ID"}</span>
                    </button>
                  </div>

                  <div className="identify-info">
                    <div>
                      <small>SHOP QR URL</small>
                      <span>{qrUrl}</span>
                    </div>
                    <button type="button" className="btn secondary small" onClick={() => copyText(qrUrl, "qrUrl")}>
                      <Copy size={14} aria-hidden="true" />
                      <span>{copied === "qrUrl" ? "Copied" : "Copy"}</span>
                    </button>
                  </div>

                  <div className="identify-info">
                    <div>
                      <small>NFC TAG URL</small>
                      <span>{nfcUrl}</span>
                    </div>
                    <button type="button" className="btn secondary small" onClick={() => copyText(nfcUrl, "nfcUrl")}>
                      <Copy size={14} aria-hidden="true" />
                      <span>{copied === "nfcUrl" ? "Copied" : "Copy"}</span>
                    </button>
                  </div>

                  <div className="nfc-instructions">
                    <Smartphone size={17} aria-hidden="true" />
                    <div>
                      <b>Program the NFC tag</b>
                      <p>
                        Copy the NFC URL, write it to the shop&apos;s NFC tag with an NFC-writing app, then test it by
                        tapping with another phone.
                      </p>
                    </div>
                  </div>

                  <a className="text-link" href={qrUrl} target="_blank" rel="noreferrer">
                    <ExternalLink size={14} aria-hidden="true" />
                    <span>Test shop QR destination</span>
                  </a>
                </div>
              </div>
            </section>
          )}
        </div>

        <aside className="form-side">
          <section className="panel sticky-panel">
            <h3>3. Shop ID &amp; activation</h3>
            <p className="muted">Assign a unique 4-digit number. Leave it blank to generate one automatically.</p>

            <label className="field-label">
              Unique 4-digit shop ID
              <input
                name="shopCode"
                type="text"
                className="shop-code-field"
                inputMode="numeric"
                pattern="\d{4}"
                autoComplete="off"
                spellCheck={false}
                maxLength={4}
                value={form.shopCode || ""}
                disabled={editing}
                onChange={(e) => change("shopCode", e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="e.g. 1024"
              />
            </label>

            {!editing && (
              <button
                type="button"
                className="btn secondary small full"
                onClick={generateCode}
                disabled={generatingCode}
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>{generatingCode ? "Generating…" : "Generate unique shop ID"}</span>
              </button>
            )}

            {editing && <div className="code-preview">{form.shopCode}</div>}

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.active !== false}
                onChange={(e) => change("active", e.target.checked)}
              />
              <span>Shop is active</span>
            </label>

            <p className="note">Inactive shops are hidden from customers, even if their QR or NFC URL is scanned.</p>

            {error && (
              <div className="error-box" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            {notice && (
              <div className="success-note" role="status">
                {notice}
              </div>
            )}

            <button
              type="submit"
              className="btn primary full"
              disabled={saving || (form.shopCode !== "" && form.shopCode.length !== 4)}
            >
              <Save size={16} aria-hidden="true" />
              <span>{saving ? "Saving…" : editing ? "Save shop changes" : "Create shop"}</span>
            </button>

            <Link to="/admin/businesses" className="btn text-button full">
              Back to shops
            </Link>
          </section>
        </aside>
      </form>
    </>
  );
}
