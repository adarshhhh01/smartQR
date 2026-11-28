import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QrCode, LockKeyhole, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Login() {
  const [email,setEmail]=useState(""), [password,setPassword]=useState(""), [error,setError]=useState("");
  const {login}=useAuth(); const navigate=useNavigate();
  async function submit(e){e.preventDefault();setError("");try{await login(email,password);navigate("/admin");}catch(err){setError(err.response?.data?.message||"Unable to login");}}
  return <div className="login-page"><div className="login-card"><div className="brand centered"><div className="brand-mark"><QrCode/></div><div><b>SmartQR</b><small>Business connections, simplified</small></div></div><div className="login-heading"><span className="eyebrow">ADMIN ACCESS</span><h1>Welcome back</h1><p>Sign in to manage your business network.</p></div><form onSubmit={submit} className="form-stack"><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter admin password" required/></label>{error&&<div className="error-box">{error}</div>}<button className="btn primary full">Sign in <ArrowRight size={17}/></button></form><div className="login-foot"><LockKeyhole size={14}/> Secure administrator access</div></div></div>;
}
