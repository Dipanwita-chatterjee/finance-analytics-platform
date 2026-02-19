import React from "react";
import { Link } from "react-router-dom";
import "../../themes/landing.css";

const Landing = () => {
  return (
    <div className="landing-wrapper">

      {/* Navbar */}
      <header className="navbar">
        <div className="logo">FinTrack</div>
        <nav>
          <Link to="/login">Login</Link>
          <Link to="/register" className="nav-btn">Get Started</Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <h1>Take Control of Your Finances</h1>
          <p>
            Track income, monitor expenses, and visualize growth —
            all in one intelligent dashboard.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="primary-btn">
              Get Started
            </Link>

            <Link to="/demo" className="secondary-btn">
              Try Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="feature-card">
          <h3>Smart Tracking</h3>
          <p>Automatically categorize and analyze your spending habits.</p>
        </div>

        <div className="feature-card">
          <h3>Clean Analytics</h3>
          <p>Visual insights that help you make better financial decisions.</p>
        </div>

        <div className="feature-card">
          <h3>Secure & Private</h3>
          <p>Your financial data stays encrypted and protected.</p>
        </div>
      </section>

      {/* CTA Section */}
<section className="cta-section">
  <div className="cta-content">
    <h2>Ready to Take Control of Your Money?</h2>
    <p>
      Start tracking smarter today and build better financial habits with
      powerful insights.
    </p>

    <div className="cta-buttons">
      <Link to="/register" className="cta-primary">
        Create Free Account
      </Link>

      <Link to="/demo" className="cta-secondary">
        Explore Demo
      </Link>
    </div>
  </div>
</section>


      {/* Footer */}
      <footer className="footer">
        © {new Date().getFullYear()} FinTrack. All rights reserved.
      </footer>

    </div>
  );
};

export default Landing;
