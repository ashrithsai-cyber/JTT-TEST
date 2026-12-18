import { useEffect, useState } from "react";
import logoImage from "../../assets/traderafroz-logo.png";

export function SiteHeader({ settings }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    ["Mentor", "#about"],
    ["VIP Access", "#vip"],
    ["Courses", "#courses"],
    ["Tools", "#tools"],
  ];

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    function closeOnDesktop() {
      if (window.innerWidth > 700) setMenuOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="header-offer-ticker" aria-label="Course offers">
        <div className="header-offer-track">
          {[0, 1, 2, 3].map((copy) => (
            <div className="header-offer-copy" aria-hidden={copy === 1} key={copy}>
              <span><strong>ONLINE COURSE</strong> — ₹10,000</span>
              <b aria-hidden="true">✦</b>
              <span><strong>OFFLINE COURSE</strong> — ₹33,999</span>
              <b aria-hidden="true">✦</b>
              <span><strong>Register Now</strong> to get 50% off — Apply Coupon: “CRYPTO”</span>
              <b aria-hidden="true">✦</b>
            </div>
          ))}
        </div>
      </div>
      <nav className="nav shell" aria-label="Main navigation">
        <a className="brand" href="#home" aria-label="TRADERAFROZ home">
          <img className="brand-logo" src={logoImage} alt="" />
          <span className="brand-name">TRADERAFROZ</span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="nav-links"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span></span><span></span>
        </button>
        <div className={`nav-links${menuOpen ? " is-open" : ""}`} id="nav-links">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
          <details className="app-download-menu">
            <summary>Get the app</summary>
            <div className="app-download-options">
              <a href="https://play.google.com/store/apps/details?id=co.hodor.lmnbb" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>Android</a>
              <a href="https://apps.apple.com/in/app/myinstitute/id1472483563" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>iOS</a>
            </div>
          </details>
          <div className="header-socials" aria-label="Social contact">
            <a
              className="header-social-link"
              href={settings.instagram_url || "#contact"}
              aria-label="Instagram"
              target={settings.instagram_url ? "_blank" : undefined}
              rel={settings.instagram_url ? "noreferrer" : undefined}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3.5" y="3.5" width="17" height="17" rx="5"></rect>
                <circle cx="12" cy="12" r="4"></circle>
                <circle className="social-dot" cx="17.5" cy="6.8" r="1"></circle>
              </svg>
            </a>
            <a
              className="header-social-link"
              href={settings.whatsapp_url || "#contact"}
              aria-label="WhatsApp"
              target={settings.whatsapp_url ? "_blank" : undefined}
              rel={settings.whatsapp_url ? "noreferrer" : undefined}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.1L4 20l1.2-4.1a8.2 8.2 0 1 1 15-4.1Z"></path>
                <path d="M9 8.5c.3-.6.7-.5 1-.2l1.1 1.6c.2.3.1.6-.2.9l-.6.6c.6 1.2 1.5 2.1 2.7 2.7l.6-.6c.3-.3.6-.4.9-.2l1.6 1.1c.3.2.4.7.2 1-.5.8-1.3 1.2-2.2 1.1-3.1-.4-6.7-3.9-7.1-7.1-.1-.9.3-1.7 1-2.2Z"></path>
              </svg>
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter({ settings }) {
  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div className="footer-brand">
          <a className="brand" href="#home" aria-label="TRADERAFROZ home">
            <img className="brand-logo" src={logoImage} alt="" />
            <span className="brand-name">TRADERAFROZ</span>
          </a>
          <p>Learn the craft. Respect the risk.<br />Build a process of your own.</p>
        </div>
        <div className="footer-nav">
          <span>MENTORSHIP</span>
          <a href="#about">Mentor</a>
          <a href="#vip">VIP access</a>
          <a href="#courses">Courses</a>
          <a href="#tools">Calculators</a>
        </div>
        <div className="footer-nav">
          <span>COMMUNITY</span>
          {settings.instagram_url
            ? <a href={settings.instagram_url} target="_blank" rel="noreferrer">Instagram</a>
            : <span className="footer-muted">Instagram — to be added</span>}
          {settings.whatsapp_url
            ? <a href={settings.whatsapp_url} target="_blank" rel="noreferrer">WhatsApp</a>
            : <span className="footer-muted">WhatsApp — to be added</span>}
        </div>
        <div className="footer-nav">
          <span>LEGAL</span>
          <a href="#risk-disclaimer">Risk disclaimer</a>
          <a href="#contact">Contact</a>
          {settings.contact_email && <a href={`mailto:${settings.contact_email}`}>Email</a>}
        </div>
      </div>
      <section className="shell footer-disclaimer" id="risk-disclaimer" aria-labelledby="risk-disclaimer-title">
        <h2 id="risk-disclaimer-title">Risk disclaimer</h2>
        <p>
          Website content, including courses, market analysis, trade discussions, and calculator results, is provided for educational and informational purposes only. It is not financial or investment advice, or a recommendation to buy or sell any financial instrument.
        </p>
        <p>
          Forex and leveraged trading involve significant risk and may not be suitable for everyone. You could lose some or all of your capital. Past performance does not guarantee future results. Make independent decisions and only trade with money you can afford to lose.
        </p>
      </section>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} TRADERAFROZ. All rights reserved.</span>
        <a className="back-top" href="#home">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  );
}

