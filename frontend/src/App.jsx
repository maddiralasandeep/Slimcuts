import { useState, useEffect } from 'react';
import { getServices, getStylists } from './api';
import BookingModal from './components/BookingModal';
import './App.css';

export default function App() {
  const [showBooking, setShowBooking] = useState(false);
  const [services, setServices] = useState([]);
  const [stylists, setStylists] = useState([]);

  useEffect(() => {
    getServices().then(setServices).catch(() => {});
    getStylists().then(setStylists).catch(() => {});
  }, []);

  const openBooking = () => {
    setShowBooking(true);
    document.body.style.overflow = 'hidden';
  };

  const closeBooking = () => {
    setShowBooking(false);
    document.body.style.overflow = '';
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <a href="#" className="logo">
            Slim<span>cuts</span>
          </a>
          <nav className="nav">
            <a href="#services">Services</a>
            <a href="#stylists">Stylists</a>
            <a href="#visit">Visit Us</a>
            <button className="btn btn-primary" onClick={openBooking}>
              Book Appointment
            </button>
          </nav>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <h1>Style that speaks for itself</h1>
          <p>
            Welcome to Slimcuts — where precision meets personality.
            Walk in looking good, walk out looking great. Book online in seconds, no account needed.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={openBooking}>
              Book Appointment
            </button>
            <a href="#services" className="btn btn-outline">
              View Services
            </a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-visual-inner">
            <div className="scissors">✂️</div>
            <p>Est. 2018 · Your neighborhood salon</p>
          </div>
        </div>
      </section>

      <section id="services" className="section section-alt">
        <div className="section-inner">
          <div className="section-header">
            <h2>Our Services</h2>
            <p>Expert care for every hair type and style</p>
          </div>
          <div className="card-grid">
            {services.map((service) => (
              <div key={service.id} className="card">
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <div className="price">${parseFloat(service.price).toFixed(0)}</div>
                <div className="meta">{service.duration_minutes} minutes</div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <button className="btn btn-primary" onClick={openBooking}>
              Book Appointment
            </button>
          </div>
        </div>
      </section>

      <section id="stylists" className="section">
        <div className="section-inner">
          <div className="section-header">
            <h2>Meet Our Stylists</h2>
            <p>Talented professionals ready to bring your vision to life</p>
          </div>
          <div className="card-grid">
            {stylists.map((stylist) => (
              <div key={stylist.id} className="card">
                <span className="specialty">{stylist.specialty}</span>
                <h3>{stylist.name}</h3>
                <p>{stylist.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="visit" className="section section-alt">
        <div className="section-inner">
          <div className="section-header">
            <h2>Visit Us</h2>
            <p>We'd love to see you at the salon</p>
          </div>
          <div className="info-grid">
            <div className="info-item">
              <h3>Location</h3>
              <p>142 Main Street<br />Downtown, CA 90210</p>
            </div>
            <div className="info-item">
              <h3>Hours</h3>
              <p>Mon – Fri: 9am – 6pm<br />Sat: 9am – 4pm · Sun: Closed</p>
            </div>
            <div className="info-item">
              <h3>Contact</h3>
              <p>(555) 867-5309<br />hello@slimcuts.com</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <a href="#" className="logo">
          Slim<span>cuts</span>
        </a>
        <p>© {new Date().getFullYear()} Slimcuts Hair Salon. All rights reserved.</p>
      </footer>

      {showBooking && <BookingModal onClose={closeBooking} />}
    </div>
  );
}
