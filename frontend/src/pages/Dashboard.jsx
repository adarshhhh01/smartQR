import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Store, Activity, ScanLine, Plus, ArrowUpRight, QrCode, Copy } from "lucide-react";
import api, { PUBLIC_BASE } from "../api";
export default function Dashboard(){
 const [stats,setStats]=useState({businesses:0,active:0,scans:0}),[recent,setRecent]=useState([]),[copied,setCopied]=useState(false);
 useEffect(()=>{api.get("/businesses/stats/overview").then(r=>setStats(r.data)).catch(()=>{});api.get("/businesses").then(r=>setRecent(r.data.slice(0,5))).catch(()=>{});},[]);
 const universal=`${PUBLIC_BASE}/identify`;
 async function copy(){await navigator.clipboard.writeText(universal);setCopied(true);setTimeout(()=>setCopied(false),1600);}
 return <><div className="page-heading"><div><span className="eyebrow">OVERVIEW</span><h1>Good to see you</h1><p>Here's what's happening across your SmartQR network.</p></div><div className="heading-actions"><Link className="btn primary" to="/admin/businesses/new"><Plus size={17}/> Add business</Link></div></div>
 <div className="stats-grid"><Stat icon={<Store/>} label="Total businesses" value={stats.businesses}/><Stat icon={<Activity/>} label="Active businesses" value={stats.active}/><Stat icon={<ScanLine/>} label="Total scans" value={stats.scans}/></div>
 <div className="content-grid"><section className="panel"><div className="panel-head"><div><h2>Recent businesses</h2><p>Your latest onboarded customers</p></div><Link to="/admin/businesses" className="text-link">View all <ArrowUpRight size={15}/></Link></div>{recent.length?recent.map(b=><Link className="business-row" to={`/admin/businesses/${b.businessId}`} key={b.businessId}><div className="avatar">{b.logoUrl?<img src={b.logoUrl} onError={e=>e.currentTarget.style.display="none"}/>:b.name?.[0]}</div><div className="row-main"><b>{b.name}</b><small>{b.shopCode} · {b.address||"No address added"}</small></div><span className={`status ${b.active?"active":"inactive"}`}>{b.active?"Active":"Inactive"}</span><ArrowUpRight size={16}/></Link>):<div className="empty-state">No businesses yet. Add your first customer.</div>}</section>
 <section className="panel qr-panel"><div className="qr-icon"><QrCode size={24}/></div><span className="eyebrow">PRINT ONCE · USE EVERYWHERE</span><h2>Universal QR page</h2><p>Print this same QR destination for all shops. Customers enter the shop's 4-digit code if they aren't using its NFC tag.</p><div className="url-box">{universal}</div><button className="btn secondary full" onClick={copy}><Copy size={16}/>{copied?"Copied!":"Copy universal URL"}</button><div className="note">Each shop's NFC tag uses its own unique NFC URL.</div></section></div></>;
}
function Stat({icon,label,value}){return <div className="stat-card"><div className="stat-icon">{icon}</div><span>{label}</span><strong>{Number(value).toLocaleString()}</strong><small>All time</small></div>}
