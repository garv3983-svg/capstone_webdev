import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    try { await login(form.email, form.password); navigate("/"); }
    catch (e) { setError(e.message); }
  }

  return <div className="auth">
    <div className="authBox">
      <p className="eyebrow">WELCOME BACK</p><h2>Sign in to EventPass</h2>
      <form onSubmit={submit}>
        <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} required />
        <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} required />
        {error && <div className="alert">{error}</div>}
        <button className="btn full">Login</button>
      </form>
      <p>New here? <Link to="/register">Create an account</Link></p>
    </div>
  </div>;
}