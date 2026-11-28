import { useEffect, useState } from "react";
import { api } from "../api";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  async function load() { try { setBookings(await api("/bookings/mine")); } catch(e){setError(e.message);} }
  useEffect(() => { load(); }, []);

  async function cancel(id) {
    try { await api(`/bookings/${id}/cancel`, {method:"PATCH"}); load(); }
    catch(e){setError(e.message);}
  }

  return <section className="section"><p className="eyebrow">ATTENDEE</p><h1>My bookings</h1>{error&&<div className="alert">{error}</div>}
    <div className="list">{bookings.map(b=><div className="booking card" key={b._id}>
      <div><h3>{b.event?.title}</h3><p>{new Date(b.event?.date).toLocaleString()} · {b.event?.venue}</p><p><strong>{b.ticketCategoryName}</strong> × {b.quantity}</p><p>Code: <strong>{b.bookingCode}</strong></p></div>
      <div className="bookingRight"><b>₹{b.totalAmount.toFixed(2)}</b><span className={b.status}>{b.status}</span>{b.status==="confirmed"&&<button className="btn danger" onClick={()=>cancel(b._id)}>Cancel</button>}</div>
    </div>)}</div>
    {!bookings.length && <div className="empty">No bookings yet.</div>}
  </section>;
}