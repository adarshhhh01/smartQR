import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, ArrowUpRight, Store } from "lucide-react";
import api from "../api";
export default function Businesses(){
 const [rows,setRows]=useState([]),[q,setQ]=useState(""),[loading,setLoading]=useState(true);
 async function load(){setLoading(true);try{const {data}=await api.get("/businesses",{params:{q}});setRows(data);}finally{setLoading(false);}}
 useEffect(()=>{const t=setTimeout(load,250);return()=>clearTimeout(t);},[q]);
 return <><div className="page-heading"><div><span className="eyebrow">SHOP DIRECTORY</span><h1>Businesses</h1><p>Register shops, manage business links, activation, QR codes and NFC setup.</p></div><Link className="btn primary" to="/admin/businesses/new"><Plus size={17}/> Add business</Link></div>
 <section className="panel"><div className="toolbar"><div className="searchbox"><Search size={17}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search business name or 4-digit code..."/></div><span className="muted">{rows.length} results</span></div>
 {loading?<div className="empty-state">Loading businesses...</div>:rows.length? <div className="table-wrap"><table><thead><tr><th>BUSINESS</th><th>SHOP CODE</th><th>LINKS</th><th>SCANS</th><th>STATUS</th><th></th></tr></thead><tbody>{rows.map(b=><tr key={b.businessId}><td><div className="table-business"><div className="avatar">{b.logoUrl?<img src={b.logoUrl} onError={e=>e.currentTarget.style.display="none"}/>:b.name[0]}</div><div><b>{b.name}</b><small>{b.address||"Address not added"}</small></div></div></td><td><code>{b.shopCode}</code></td><td>{b.links?.filter(x=>x.active).length||0} active</td><td>{b.scans||0}</td><td><span className={`status ${b.active?"active":"inactive"}`}>{b.active?"Active":"Inactive"}</span></td><td><Link className="icon-link" to={`/admin/businesses/${b.businessId}`}><ArrowUpRight size={18}/></Link></td></tr>)}</tbody></table></div>:<div className="empty-state"><Store size={25}/><b>No businesses found</b><span>Register your first shop to get started.</span></div>}</section></>;
}
