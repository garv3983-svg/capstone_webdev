import { Routes, Route, Navigate, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import EventDetails from "./pages/EventDetails";
import MyBookings from "./pages/MyBookings";
import OrganiserDashboard from "./pages/OrganiserDashboard";
import CreateEvent from "./pages/CreateEvent";
import AdminDashboard from "./pages/AdminDashboard";

function Protected({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav className="nav">
      <Link className="brand" to="/">Event<span>Pass</span></Link>
      <div className="navlinks">
        <Link to="/">Events</Link>
        {user?.role === "attendee" && <Link to="/bookings">My Bookings</Link>}
        {user?.role === "organiser" && <><Link to="/organiser">Dashboard</Link><Link to="/create-event">Create Event</Link></>}
        {user?.role === "admin" && <Link to="/admin">Admin</Link>}
        {user ? (
          <button className="linkbtn" onClick={() => { logout(); navigate("/"); }}>Logout ({user.name})</button>
        ) : (
          <><Link to="/login">Login</Link><Link className="btn small" to="/register">Register</Link></>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
    <div>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/bookings" element={<Protected roles={["attendee"]}><MyBookings /></Protected>} />
          <Route path="/organiser" element={<Protected roles={["organiser"]}><OrganiserDashboard /></Protected>} />
          <Route path="/create-event" element={<Protected roles={["organiser"]}><CreateEvent /></Protected>} />
          <Route path="/admin" element={<Protected roles={["admin"]}><AdminDashboard /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;