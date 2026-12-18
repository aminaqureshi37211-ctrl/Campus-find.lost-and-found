import { Link } from 'react-router-dom';
import { GraduationCap, Mail, MapPin } from 'lucide-react';
import Logo from '../ui/Logo';
import { UNIVERSITY_NAME } from '../../utils/constants';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo variant="light" to="/" />
          <p>
            The simple, student-friendly way to report lost items, return found items and reunite
            belongings with their owners across campus.
          </p>
        </div>

        <div className="footer-col">
          <h3>Explore</h3>
          <Link to="/lost">Lost items</Link>
          <Link to="/found">Found items</Link>
          <Link to="/report/lost">Report a lost item</Link>
          <Link to="/report/found">Report a found item</Link>
        </div>

        <div className="footer-col">
          <h3>Your account</h3>
          <Link to="/login">Log in</Link>
          <Link to="/register">Create an account</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/claims">My claims</Link>
        </div>

        <div className="footer-col footer-info">
          <h3>Campus support</h3>
          <p>
            <GraduationCap size={16} aria-hidden="true" />
            {UNIVERSITY_NAME} Student Services
          </p>
          <p>
            <MapPin size={16} aria-hidden="true" />
            Student Centre, Ground Floor
          </p>
          <p>
            <Mail size={16} aria-hidden="true" />
            lostandfound@campus.edu
          </p>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {year} CampusFind. University Lost &amp; Found Portal.</span>
        <span>HCI course project · Demo data is stored in your browser.</span>
      </div>
    </footer>
  );
}
