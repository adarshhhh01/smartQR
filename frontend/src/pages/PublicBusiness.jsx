import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Instagram, MessageCircle, MapPin, Star, Globe, Facebook, Youtube, ExternalLink, Link as LinkIcon, MapPinned } from "lucide-react";
import api from "../api";
const icons={instagram:Instagram,whatsapp:MessageCircle,google_maps:MapPinned,google_reviews:Star,website:Globe,facebook:Facebook,youtube:Youtube,custom:LinkIcon};

export default function PublicBusiness({ method }) {
  const { businessId } = useParams();
  const [business, setBusiness] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const endpoint = method === "qr" ? `/public/qr/${businessId}`
      : method === "nfc" ? `/public/nfc/${businessId}`
      : `/public/business/${businessId}`;
    setBusiness(null);
    setError("");
    api.get(endpoint)
      .then(({ data }) => { if (!cancelled) setBusiness(data); })
      .catch((err) => { if (!cancelled) setError(err.response?.data?.message || "Business not found"); });
    return () => { cancelled = true; };
  }, [businessId, method]);

  if (error) return <div className="public-shell"><div className="public-card"><h2>Business unavailable</h2><p>{error}</p><a href="/identify" className="btn primary">Enter shop ID</a></div></div>;
  if (!business) return <div className="public-shell"><div className="public-card">Loading business profile...</div></div>;

  return <div className="public-shell"><div className="business-public-card">
    <div className="public-brand"><div className="brand-mark"><LinkIcon/></div><b>SmartQR</b></div>
    <div className="business-cover">{business.logoUrl ? <img src={business.logoUrl} alt={`${business.name} logo`} onError={e=>e.currentTarget.style.display="none"}/> : <div className="business-initial">{business.name?.[0]}</div>}</div>
    <h1>{business.name}</h1>
    {business.address && <div className="business-address"><MapPin size={15}/>{business.address}</div>}
    {business.description && <p className="business-description">{business.description}</p>}
    <div className="public-links">{business.links?.map((link,i)=>{const Icon=icons[link.type]||LinkIcon;return <a className="public-link" href={link.url} target="_blank" rel="noopener noreferrer" key={i}><span className={`platform-icon ${link.type}`}><Icon size={19}/></span><b>{link.label}</b><ExternalLink size={16} className="external-icon"/></a>})}</div>
    {!business.links?.length && <p className="muted">No public links are available yet.</p>}
    <div className="public-foot">Powered by <b>SmartQR</b></div>
  </div></div>;
}
