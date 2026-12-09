import { Link } from 'react-router-dom';
import { CalendarHeart, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <div className="brand-link" style={{ marginBottom: '0.75rem' }}>
            <span className="brand-mark">
              <CalendarHeart size={18} />
            </span>
            <span>MediScheduler</span>
          </div>
          <p className="footer-desc">
            Multi-Doctor Appointment Conflict Scheduler — preventing doctor and consultation room
            scheduling collisions across 10 predefined clinic specialists.
          </p>
        </div>

        <div>
          <h4 className="footer-heading">Quick Links</h4>
          <ul className="footer-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/book-appointment">Book Appointment</Link>
            </li>
            <li>
              <Link to="/reviews">Doctor Reviews</Link>
            </li>
            <li>
              <Link to="/login">Login</Link>
            </li>
            <li>
              <Link to="/signup">Sign Up</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="footer-heading">Specialties</h4>
          <ul className="footer-list">
            <li>
              <Link to="/book-appointment">Cardiology</Link>
            </li>
            <li>
              <Link to="/book-appointment">Neurology</Link>
            </li>
            <li>
              <Link to="/book-appointment">Dermatology</Link>
            </li>
            <li>
              <Link to="/book-appointment">Orthopedics</Link>
            </li>
            <li>
              <Link to="/book-appointment">Pediatrics</Link>
            </li>
            <li>
              <Link to="/book-appointment">General Medicine</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="footer-heading">Contact Clinic</h4>
          <ul className="footer-contact-list">
            <li>
              <Mail size={14} /> support@clinic.com
            </li>
            <li>
              <Phone size={14} /> +91 98765 43210
            </li>
            <li>
              <MapPin size={14} /> Clinic Management Center, Healthcare Avenue
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <span>© {new Date().getFullYear()} Multi-Doctor Appointment Conflict Scheduler. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
