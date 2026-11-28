import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:"", email:"", password:"", role:"attendee" });
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    try { await register(form); navigate("/"); }
    catch (e) { setError(e.message); }
  }

  return <div className="auth">
    <div className="authBox">
      <p className="eyebrow">JOIN EVENTPASS</p><h2>Create your account</h2>
      <form onSubmit={submit}>
        <input placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
        <input placeholder="Email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required />
        <input placeholder="Password" type="password" minLength="6" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required />
        <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="attendee">Attendee</option><option value="organiser">Organiser</option></select>
        {error && <div className="alert">{error}</div>}
        <button className="btn full">Create account</button>
      </form>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </div>
  </div>;
}