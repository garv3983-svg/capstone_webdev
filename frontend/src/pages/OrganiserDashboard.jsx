import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function OrganiserDashboard(){
 const [data,setData]=useState({events:[],totals:{ticketsSold:0,revenue:0}}); const [error,setError]=useState("");
 useEffect(()=>{api("/dashboard/organiser").then(setData).catch(e=>setError(e.message));},[]);
 return <section className="section"><div className="sectionHead"><div><p className="eyebrow">ORGANISER</p><h1>Sales dashboard</h1></div><Link className="btn" to="/create-event">+ Create event</Link></div>
 {error&&<div className="alert">{error}</div>}
 <div className="stats"><div className="stat card"><small>TICKETS SOLD</small><strong>{data.totals.ticketsSold}</strong></div><div className="stat card"><small>REVENUE</small><strong>₹{data.totals.revenue.toFixed(2)}</strong></div></div>
 <div className="card"><h2>Revenue by event</h2><table><thead><tr><th>Event</th><th>Tickets sold</th><th>Revenue</th></tr></thead><tbody>{data.events.map(e=><tr key={e._id}><td>{e.eventTitle}</td><td>{e.ticketsSold}</td><td>₹{e.revenue.toFixed(2)}</td></tr>)}</tbody></table>{!data.events.length&&<div className="empty">No confirmed sales yet.</div>}</div>
 </section>;
}