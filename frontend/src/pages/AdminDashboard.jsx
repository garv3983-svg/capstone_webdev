import { useEffect, useState } from "react";
import { api } from "../api";

export default function AdminDashboard(){
 const [d,setD]=useState(null); const [error,setError]=useState("");
 useEffect(()=>{api("/admin/overview").then(setD).catch(e=>setError(e.message));},[]);
 if(error)return <div className="alert">{error}</div>;
 if(!d)return <div className="loading">Loading admin dashboard...</div>;
 return <section className="section"><p className="eyebrow">ADMIN</p><h1>Platform overview</h1><div className="stats"><div className="stat card"><small>USERS</small><strong>{d.users}</strong></div><div className="stat card"><small>EVENTS</small><strong>{d.events}</strong></div><div className="stat card"><small>BOOKINGS</small><strong>{d.confirmedBookings}</strong></div><div className="stat card"><small>REVENUE</small><strong>₹{d.revenue.toFixed(2)}</strong></div></div></section>;
}