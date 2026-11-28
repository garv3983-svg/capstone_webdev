
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { api, SOCKET_URL } from "../api";
import { useAuth } from "../context/AuthContext";

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/events/${id}`)
      .then(e => {
        setEvent(e);
        if (e.ticketCategories[0]) {
          setCategory(e.ticketCategories[0]._id);
        }
      })
      .catch(e => setError(e.message));

    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity
    });

    const joinEvent = () => socket.emit("joinEvent", id);

    socket.on("connect", joinEvent);

    socket.on("seatUpdate", data => {
      setEvent(prev =>
        prev ? { ...prev, ticketCategories: data.ticketCategories } : prev
      );
    });

    return () => {
      socket.off("connect", joinEvent);
      socket.off("seatUpdate");
      socket.disconnect();
    };
  }, [id]);

  async function book() {
    if (!user) return navigate("/login");

    try {
      const booking = await api("/bookings", {
        method: "POST",
        body: JSON.stringify({
          eventId: id,
          ticketCategoryId: category,
          quantity: Number(quantity)
        })
      });

      setMessage(`Booking confirmed! Code: ${booking.bookingCode}`);
      setError("");
    } catch (e) {
      setError(e.message);
      setMessage("");
    }
  }

  if (!event) {
    return <div className="loading">{error || "Loading event..."}</div>;
  }

  const selected = event.ticketCategories.find(c => c._id === category);

  return (
    <section className="detail">
      <div className="detailHeader">
        <Link to="/" className="back">← Back to events</Link>
        <div className="live">
          <span className="pulse"></span> LIVE SEAT COUNT
        </div>
      </div>

      <h1>{event.title}</h1>
      <p>{event.venue}</p>

      <div className="detailGrid">
        <div className="card">
          <h2>Ticket categories</h2>

          {event.ticketCategories.map(c => (
            <button
              className={`ticket ${category === c._id ? "selected" : ""}`}
              key={c._id}
              onClick={() => setCategory(c._id)}
              disabled={c.available === 0}
            >
              <span>
                <strong>{c.name}</strong>
                <small>₹{Number(c.price).toFixed(2)} / ticket</small>
              </span>
              <b>{c.available} left</b>
            </button>
          ))}
        </div>

        <div className="card bookingBox">
          <p className="eyebrow">SECURE YOUR SPOT</p>
          <h2>Book tickets</h2>

          <label>Quantity</label>
          <input
            type="number"
            min="1"
            max={selected?.available || 1}
            value={quantity}
            onChange={e => setQuantity(e.target.value)}
          />

          <div className="total">
            Total{" "}
            <strong>
              ₹{selected
                ? (selected.price * Number(quantity || 0)).toFixed(2)
                : "0.00"}
            </strong>
          </div>

          {message && <div className="success">{message}</div>}
          {error && <div className="alert">{error}</div>}

          <button
            className="btn full"
            onClick={book}
            disabled={!selected || selected.available === 0}
          >
            Book now
          </button>
        </div>
      </div>
    </section>
  );
}
