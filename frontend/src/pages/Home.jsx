import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function Home() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/events").then(setEvents).catch(e => setError(e.message));
  }, []);

  return (
    <section>
      <div className="hero">
        <div>
          <p className="eyebrow">LIVE EVENT TICKETING</p>
          <h1>Book your next<br /><span>unforgettable</span> event.</h1>
          <p className="heroText">Discover events, choose your ticket category, and watch seat availability update live.</p>
          <a className="btn" href="#events">Explore Events</a>
        </div>
        <div className="heroCard">
          <div className="orb">EP</div>
          <p>REAL-TIME SEATS</p>
          <strong>Socket.IO powered</strong>
        </div>
      </div>

      <section id="events" className="section">
        <div className="sectionHead"><div><p className="eyebrow">UPCOMING</p><h2>Events</h2></div><span>{events.length} listed</span></div>
        {error && <div className="alert">{error}</div>}
        <div className="grid">
          {events.map(event => {
            const total = event.ticketCategories.reduce((a, c) => a + c.available, 0);
            return <Link to={`/events/${event._id}`} className="eventCard" key={event._id}>
              <div className="eventDate">{new Date(event.date).toLocaleDateString(undefined, { day: "2-digit", month: "short" })}</div>
              <h3>{event.title}</h3>
              <p>{event.description.slice(0, 100)}{event.description.length > 100 ? "..." : ""}</p>
              <div className="meta"><span>📍 {event.venue}</span><span>🎟 {total} seats</span></div>
              <div className="cardAction">View event →</div>
            </Link>
          })}
        </div>
        {!events.length && !error && <div className="empty">No published events yet.</div>}
      </section>
    </section>
  );
}