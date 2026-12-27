import { useEffect, useRef, useState } from "react";
import { BookOpen, ChartNoAxesCombined, Clock3, Radio, UsersRound } from "lucide-react";
import { TurnstileWidget } from "../components/TurnstileWidget.jsx";
import { createEnquiry, getPublicMediaUrl } from "../services/publicContent.js";
import profileImage from "../../assets/IMG_3299.jpg";
import aboutImage from "../../assets/IMG_2156.webp";
import vipImage from "../../assets/vip.webp";

const heroImageModules = import.meta.glob("../../assets/hero/hero*.jpeg", {
  eager: true,
  import: "default",
  query: "?url",
});
const heroImages = Object.entries(heroImageModules)
  .sort(([left], [right]) => left.localeCompare(right, undefined, { numeric: true }))
  .map(([, image]) => image);
const heroImageColumns = [0, 1, 2].map((column) =>
  heroImages.filter((_, index) => index % 3 === column),
);
const reviewVideoModules = import.meta.glob("../../assets/review/web/*.mp4", {
  eager: true,
  import: "default",
  query: "?url",
});
const reviewPosterModules = import.meta.glob("../../assets/review/web/*.jpg", {
  eager: true,
  import: "default",
  query: "?url",
});
const reviewVideos = Object.entries(reviewVideoModules)
  .sort(([left], [right]) => left.localeCompare(right, undefined, { numeric: true }))
  .map(([path, src], index) => ({
    src,
    poster: reviewPosterModules[path.replace(/\.mp4$/, ".jpg")],
    index: index + 1,
  }));
const forexTableScriptUrl = "https://widgets.tradingview-widget.com/w/en/tv-forex-table.js";
let forexTableScriptPromise;

function loadForexTableScript() {
  if (window.customElements.get("tv-forex-table")) return Promise.resolve();
  if (!forexTableScriptPromise) {
    forexTableScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = forexTableScriptUrl;
      script.addEventListener("load", resolve, { once: true });
      script.addEventListener("error", () => {
        forexTableScriptPromise = null;
        reject(new Error("TradingView forex table failed to load."));
      }, { once: true });
      document.head.appendChild(script);
    });
  }
  return forexTableScriptPromise;
}

export function HeroSection({ settings }) {
  return (
    <section className="hero section-shell" id="home">
      <div className="hero-gallery">
        {heroImageColumns.map((images, columnIndex) => (
          <div className="hero-image-column" key={columnIndex}>
            <div className="hero-image-track">
              {[images, images].map((sequence, sequenceIndex) => (
                <div className="hero-image-sequence" key={sequenceIndex}>
                  {sequence.map((src, imageIndex) => (
                    <img src={src} alt="" key={`${sequenceIndex}-${imageIndex}`} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="hero-copy">
        <div className="hero-student-proof" aria-label="Student rating and completion">
          <div className="hero-proof-rating">
            <strong>4.5</strong>
            <div>
              <div className="hero-stars" aria-label="4.5 out of 5 stars">★★★★★</div>
              <span>Student rating</span>
            </div>
          </div>
          <div className="hero-proof-divider" aria-hidden="true"></div>
          <div className="hero-proof-students">
            <strong>100+</strong>
            <span>Students completed</span>
          </div>
        </div>
        <p className="eyebrow"><span className="eyebrow-line"></span>Forex education · Built around process</p>
        <h1>{settings.hero_heading}<br /><span>{settings.hero_heading_accent}</span></h1>
        <p className="hero-intro">{settings.hero_description}</p>
        <div className="hero-actions">
          <a className="button button-gold hero-action-button" href="#courses">Offline Course</a>
          <a className="button hero-action-button" href="#courses">Online Class</a>
          <a className="button hero-action-button" href="#vip">VIP Community</a>
          <a className="button hero-action-button" href="#about">Know More</a>
        </div>
      </div>
      <a className="scroll-cue" href="#about"><span></span>Scroll to explore</a>
    </section>
  );
}

export function AboutSection({ settings }) {
  const [showSecondPhoto, setShowSecondPhoto] = useState(false);
  const image = getPublicMediaUrl(settings.profile_image_path) || profileImage;
  const previousHeadings = ["Make the market make more sense.", "Built by a trader."];
  const aboutHeading = previousHeadings.includes(settings.about_heading)
    ? "Trade with purpose."
    : settings.about_heading;
  const markets = ["Indian equities", "Stock options", "Forex", "Cryptocurrency", "Commodities"];

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setShowSecondPhoto((showSecond) => !showSecond);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section className="section section-about" id="about">
      <div className="shell about-grid">
        <div className="about-heading">
          <p className="eyebrow">MEET YOUR MENTOR</p>
          <h2><em>{aboutHeading}</em></h2>
        </div>
        <div className="about-content">
          <div className="about-lower">
            <div className={`about-photo${showSecondPhoto ? " is-flipped" : ""}`}>
              <div className="about-photo-flipper">
                <img
                  src={image}
                  alt={showSecondPhoto ? "" : "Portrait of the mentor"}
                  aria-hidden={showSecondPhoto}
                  loading="lazy"
                />
                <img
                  src={aboutImage}
                  alt={showSecondPhoto ? "Portrait of the mentor" : ""}
                  aria-hidden={!showSecondPhoto}
                  loading="lazy"
                />
              </div>
            </div>
            <div className="about-profile-copy">
              <p className="eyebrow">FULL-TIME TRADER · TRADING MENTOR</p>
              <h3>Afroz Shareef</h3>
              <p className="about-profile-role">Trading since 2017 <span>·</span> A process-first approach</p>
              <div className="about-biography">
                {settings.about_intro && <p>{settings.about_intro}</p>}
                {settings.about_description && <p>{settings.about_description}</p>}
                {settings.trading_journey && <p>{settings.trading_journey}</p>}
              </div>
              <div className="about-highlights" aria-label="Trading experience">
                <div><strong>2017</strong><span>Trading journey began</span></div>
                <div><strong>5 markets</strong><span>{markets.join(" · ")}</span></div>
                <div><strong>Process first</strong><span>Skills, discipline, risk</span></div>
              </div>
              <div className="about-actions">
                <a className="about-cta-primary" href={settings.whatsapp_url} target="_blank" rel="noreferrer">
                  Talk with Mentor <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
          <LandingActionsSection />
          <div className="about-philosophy" id="about-philosophy">
            <div className="about-philosophy-heading">
              <div>
                <p className="eyebrow"><span className="eyebrow-line"></span>HIS PHILOSOPHY</p>
                <h3>Process before promises.</h3>
              </div>
              <span className="about-philosophy-count">CORE PRINCIPLES / 05</span>
            </div>
            <div className="about-philosophy-grid">
              <article><span>01</span><p>Build skills, not illusions.</p></article>
              <article><span>02</span><p>Create value, not hype.</p></article>
              <article><span>03</span><p>Prioritize risk management.</p></article>
              <article><span>04</span><p>Focus on discipline and consistency.</p></article>
              <article><span>05</span><p>Learn the process before expecting results.</p></article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingActionsSection() {
  const actions = [
    { label: "ONLINE MENTORSHIP", href: "#course-online", id: "online-mentorship" },
    { label: "VIP COMMUNITY", href: "#vip", id: "vip-community" },
    { label: "OFFLINE MENTORSHIP", href: "#course-offline", id: "offline-mentorship" },
    { label: "FOREX CALCULATOR", href: "/tools", id: "forex-calculator" },
  ];

  return (
    <nav className="landing-actions" aria-label="Explore programs and tools">
      <div className="shell landing-actions-grid">
        {actions.map((action) => (
          <a className="button button-gold landing-action-button" href={action.href} id={action.id} key={action.id}>
            <span>{action.label}</span>
            <b aria-hidden="true">→</b>
          </a>
        ))}
      </div>
    </nav>
  );
}

export function ForexTableSection() {
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    loadForexTableScript().catch(() => {
      if (active) setLoadError(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="forex-widget-section" aria-label="Forex market table">
      <div className="shell">
        <h2 className="forex-widget-title">Forex Table</h2>
        {loadError
          ? <p className="forex-widget-error" role="alert">The live forex table could not be loaded. Please try again later.</p>
          : <tv-forex-table />}
      </div>
    </section>
  );
}

const vipFeatures = [
  {
    icon: ChartNoAxesCombined,
    title: "Daily market analysis",
    description: "Follow key levels and the reasoning behind the day’s market outlook.",
  },
  {
    icon: Clock3,
    title: "Session insights",
    description: "Understand how the Asian, London, and New York sessions can shape price action.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Trade breakdowns",
    description: "Review setup context, important levels, timing, and invalidation.",
  },
  {
    icon: BookOpen,
    title: "Recorded education",
    description: "Revisit trading lessons and analysis when it suits your schedule.",
  },
  {
    icon: Radio,
    title: "Live learning sessions",
    description: "Join live sessions to learn, ask questions, and review market scenarios.",
  },
  {
    icon: UsersRound,
    title: "Private VIP group",
    description: "Learn alongside traders focused on preparation and disciplined decisions.",
  },
];

export function VipAccessSection() {
  const joinDialogRef = useRef(null);
  const moreDialogRef = useRef(null);

  return (
    <section className="section vip-section" id="vip">
      <div className="shell">
        <div className="vip-community-box vip-footer">
          <div className="vip-community-heading">
            <h2>VIP COMMUNITY</h2>
            <button
              className="vip-know-more"
              type="button"
              onClick={() => moreDialogRef.current?.showModal()}
            >
              Know More <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="vip-access-details" id="vip-access">
            <strong>How to get access</strong>
            <ol className="vip-access-steps">
              <li><span>01</span><p>Sign up using our referral link.</p></li>
              <li><span>02</span><p>Deposit at least $100 with the referred broker.</p></li>
              <li><span>03</span><p>Contact us to request VIP group access.</p></li>
            </ol>
            <p className="vip-access-terms">Broker terms and verification may apply.</p>
            <small>Analysis and trade discussions are for educational purposes only. Trading involves risk; outcomes are not guaranteed.</small>
          </div>
          <div className="vip-actions">
            <button className="vip-cta-primary" type="button" onClick={() => joinDialogRef.current?.showModal()}>
              Create account <span aria-hidden="true">→</span>
            </button>
            <a
              className="vip-access-submit"
              href="https://forms.gle/NfrYtrgXoszmbrrx5"
              target="_blank"
              rel="noreferrer"
            >
              Submit your details <span aria-hidden="true">Open form ↗</span>
            </a>
          </div>
        </div>
      </div>
      <dialog
        className="vip-more-dialog"
        ref={moreDialogRef}
        aria-labelledby="vip-more-title"
        aria-describedby="vip-more-intro"
      >
        <div className="vip-more-layout">
          <div className="vip-more-image">
            <img src={vipImage} alt="Inside the VIP trading community" loading="lazy" />
          </div>
          <div className="vip-more-content">
            <div className="vip-dialog-header">
              <div>
                <p className="vip-dialog-eyebrow">VIP COMMUNITY</p>
                <h2 id="vip-more-title">Learn, Analyse &amp; Trade</h2>
              </div>
              <form method="dialog">
                <button className="vip-dialog-close" type="submit" aria-label="Close VIP community details">×</button>
              </form>
            </div>
            <p className="vip-dialog-intro" id="vip-more-intro">
              Follow the market with structured context and a community focused on disciplined decisions.
            </p>
            <ul className="vip-more-list">
              {vipFeatures.map(({ icon: Icon, title, description }) => (
                <li key={title}>
                  <span className="vip-feature-icon"><Icon size={17} aria-hidden="true" /></span>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </dialog>
      <dialog className="vip-join-dialog" ref={joinDialogRef} aria-labelledby="vip-join-title" aria-describedby="vip-join-intro">
        <div className="vip-dialog-content">
          <div className="vip-dialog-header">
            <div>
              <p className="vip-dialog-eyebrow">VIP COMMUNITY ACCESS</p>
              <h2 id="vip-join-title">How to Join</h2>
            </div>
            <form method="dialog">
              <button className="vip-dialog-close" type="submit" aria-label="Close instructions">×</button>
            </form>
          </div>
          <p className="vip-dialog-intro" id="vip-join-intro">Complete these steps to request access to the VIP community.</p>
          <ol className="vip-join-steps">
            <li>
              <span>01</span>
              <p>Open your XS Trading Account <a href="https://my.xs.com/links/go/4501" target="_blank" rel="noreferrer">Open account <span aria-hidden="true">↗</span></a></p>
            </li>
            <li><span>02</span><p>Complete your KYC verification.</p></li>
            <li><span>03</span><p>Deposit a minimum of $100.</p></li>
            <li>
              <span>04</span>
              <p>Submit your details <a href="https://forms.gle/NfrYtrgXoszmbrrx5" target="_blank" rel="noreferrer">Open form <span aria-hidden="true">↗</span></a></p>
            </li>
          </ol>
          <div className="vip-dialog-help">
            <h3>Need Help?</h3>
            <p>If you face any issues while creating your account, completing KYC, or making your deposit, watch this step-by-step guide:</p>
            <a href="https://youtu.be/JeReifwH1U4?si=XzUn3nzsh82PjD48" target="_blank" rel="noreferrer">Watch the step-by-step guide <span aria-hidden="true">↗</span></a>
          </div>
          <p className="vip-dialog-note"><strong>Note:</strong> This community is exclusively for traders who complete the above process.</p>
        </div>
      </dialog>
    </section>
  );
}

const courseTracks = [
  {
    range: "01–02",
    title: "Build your foundation",
    description: "Understand financial markets, technical analysis, brokers and trade execution from the beginning.",
    modules: [
      {
        number: "MODULE 01",
        title: "Introduction to Financial Markets & Trading",
        topics: [
          "What is Trading?",
          "What is Investing?",
          "Difference Between Trading and Investing",
          "Different Types of Market Analysis",
          "Introduction to Technical Analysis",
          "Different Types of Technical Analysis",
          "Introduction to Price Action, Indicators, SMC & ICT",
          "Our Technical Analysis Approach: 80% Price Action, 15% Indicators, 5% SMC & ICT",
        ],
      },
      {
        number: "MODULE 02",
        title: "Brokers, MT5 & Trade Execution",
        topics: [
          "Understanding Forex Brokers",
          "Difference Between A-Book and B-Book Brokers",
          "How to Choose a Suitable Broker in India",
          "How to Deposit and Withdraw Funds",
          "Introduction to MetaTrader 5 (MT5)",
          "Complete MT5 Platform Tutorial",
          "How to Place Buy & Sell Orders",
          "How to Set Stop Loss (SL) and Take Profit (TP)",
          "Understanding Market and Pending Orders",
        ],
      },
    ],
  },
  {
    range: "03–06",
    title: "Develop your trading edge",
    description: "Study sideways and trending markets, strategy frameworks, practical charts and technical indicators.",
    modules: [
      {
        number: "MODULE 03",
        title: "Brahmastra: Sideways Market Strategy",
        topics: [
          "Understanding Sideways Markets",
          "Identifying Range-Bound Price Movements",
          "Analysing Support and Resistance Zones",
          "Identifying Potential Trading Opportunities",
          "Brahmastra Strategy Framework",
          "Practical Chart Examples",
        ],
      },
      {
        number: "MODULE 04",
        title: "Brahmastra: Advanced Application",
        topics: [
          "Advanced Sideways Market Analysis",
          "Identifying High-Probability Setups",
          "Understanding Price Behaviour Within Ranges",
          "Trade Entry and Exit Planning",
          "Stop Loss and Target Placement",
          "Strategy Execution Through Real Chart Examples",
        ],
      },
      {
        number: "MODULE 05",
        title: "Vayuastra: Trending Market Strategy",
        topics: [
          "Understanding Market Trends",
          "Identifying Uptrends and Downtrends",
          "Understanding Market Structure",
          "Higher Highs (HH) & Higher Lows (HL)",
          "Lower Highs (LH) & Lower Lows (LL)",
          "Identifying Trend Continuations and Reversals",
          "Vayuastra Strategy Framework",
          "Practical Chart Examples",
        ],
      },
      {
        number: "MODULE 06",
        title: "Top 5 Technical Indicators I Personally Use",
        topics: [
          "Introduction to Technical Indicators",
          "Understanding the Purpose of Indicators",
          "Top 5 Indicators I Personally Use",
          "Understanding Indicator Settings",
          "Identifying Trading Signals",
          "Combining Indicators with Price Action",
          "Practical Chart Applications",
        ],
      },
    ],
  },
  {
    range: "07–08",
    title: "Apply it in live markets",
    description: "Explore forex, crypto and commodities, then practise market analysis and trade planning in real conditions.",
    modules: [
      {
        number: "MODULE 07",
        title: "Complete Forex, Crypto & Commodities Knowledge",
        topics: [
          "Introduction to Forex Markets",
          "Introduction to Cryptocurrency Markets",
          "Introduction to Commodities",
          "Understanding Currency Pairs",
          "What is Spread?",
          "What is Leverage?",
          "Understanding Margin & Free Margin",
          "Understanding Lot Sizes",
          "Pip Calculations",
          "Understanding Trading Sessions",
          "Major Forex Market Sessions",
          "Economic News and Its Impact",
          "Introduction to News Trading",
          "High-Impact and Low-Impact News",
          "Understanding Market Volatility",
        ],
      },
      {
        number: "MODULE 08",
        title: "Live Market Analysis & Trade Execution",
        topics: [
          "Live Chart Analysis",
          "Identifying Trading Opportunities",
          "Applying Price Action Concepts",
          "Applying Brahmastra and Vayuastra",
          "Analysing Different Market Conditions",
          "Planning Trade Entries, Stop Loss & Targets",
          "Practical Trade Execution",
          "Learning From Real Market Scenarios",
        ],
      },
    ],
  },
];

const mentorshipBenefits = [
  "16–20 Hours of Live Training",
  "Telugu-First Teaching Approach",
  "Beginner-to-Advanced Curriculum",
  "Practical Assignments",
  "Chart Doubt Clarification",
  "Lifetime Access to Class Recordings",
  "Real-Time Market Applications",
];

const courseFormats = [
  { name: "Online Course", key: "online_course", featured: true },
  { name: "Offline Course", key: "offline_course" },
];

function formatRupees(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "₹0";
  const fractionDigits = Number.isInteger(amount) ? 0 : 2;
  return `₹${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function CourseSelectionSection({ settings }) {
  const onlineDialogRef = useRef(null);
  const offlineDialogRef = useRef(null);
  const courses = courseFormats.map((course) => {
    const listPrice = Number(settings[`${course.key}_list_price`]);
    return {
      ...course,
      listPrice,
      offerPrice: Number(settings[`${course.key}_offer_price`]),
      coupon: settings[`${course.key}_coupon`] || "",
      enquiryLabel: settings[`${course.key}_enquiry_label`] || "Enquire about this course",
      enquiryUrl: settings[`${course.key}_enquiry_url`] || "#contact",
      externalLink: /^https?:\/\//i.test(settings[`${course.key}_enquiry_url`]),
    };
  });

  return (
    <section className="section course-selection" id="courses">
      <div className="shell">
        <header className="course-selection-heading">
          <p className="eyebrow">JUST TELUGU TRADER · ONLINE LIVE MENTORSHIP</p>
          <h2>Choose your <em>course.</em></h2>
          <p className="course-selection-intro">
            A complete learning program designed to take you from understanding financial market fundamentals to analysing charts,
            developing trading strategies and executing trades in live market conditions.
          </p>
        </header>
        <div className="course-selection-layout">
          <aside className="course-pricing-column" aria-label="Online and offline course fees">
            <header className="course-pricing-heading">
              <p className="course-plan-label">COURSE FORMATS</p>
              <h3>Choose how you learn.</h3>
            </header>
            {courses.map((course) => (
              <article
                className={`course-price-card${course.featured ? " course-price-card-featured" : ""}`}
                id={course.key === "online_course" ? "course-online" : "course-offline"}
                key={course.name}
              >
                <div className="course-price-main">
                  <div className="course-price-summary-card">
                    <p className="course-price-name">{course.name}</p>
                    {course.listPrice > course.offerPrice && (
                      <p className="course-list-price">{formatRupees(course.listPrice)}</p>
                    )}
                    <p className="course-offer-price">{formatRupees(course.offerPrice)}</p>
                    <p className="course-discount-label">Course price</p>
                    {course.coupon && (
                      <div className="course-coupon">
                        <span>COUPON CODE</span>
                        <strong>{course.coupon}</strong>
                      </div>
                    )}
                    <button
                      className="course-card-know-more"
                      type="button"
                      onClick={() => (course.key === "online_course"
                        ? onlineDialogRef
                        : offlineDialogRef
                      ).current?.showModal()}
                    >
                      Know More <span aria-hidden="true">→</span>
                    </button>
                  </div>
                  <div className="course-price-inclusions">
                    <p className="course-inclusions-label">WHAT'S INCLUDED</p>
                    <ul>
                      {(course.key === "online_course"
                        ? ["Structured 8-module live course", "Beginner-to-advanced trading education", "Live market and chart analysis", "Whatsapp support and course community", "Recorded learning support"]
                        : ["In-person structured mentoring", "Practical live-market sessions", "Personal chart and trade guidance", "Offline group learning and support", "Hands-on trading practice"]
                      ).map((benefit) => (
                        <li key={benefit}><span aria-hidden="true">✓</span>{benefit}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="course-price-actions">
                  <a
                    className="course-enquiry-button"
                    href={course.enquiryUrl || "#contact"}
                    target={course.externalLink ? "_blank" : undefined}
                    rel={course.externalLink ? "noopener noreferrer" : undefined}
                  >
                    {course.enquiryLabel} <span aria-hidden="true">→</span>
                  </a>
                </div>
              </article>
            ))}
          </aside>
          <dialog
            className="course-curriculum-dialog"
            ref={onlineDialogRef}
            aria-labelledby="online-curriculum-title"
          >
            <div className="course-dialog-content">
              <div className="course-dialog-header">
                <div>
                  <p>ONLINE COURSE · 8 MODULES</p>
                  <h2 id="online-curriculum-title">Everything you need to build your trading foundation.</h2>
                </div>
                <form method="dialog">
                  <button type="submit" aria-label="Close online course curriculum">×</button>
                </form>
              </div>
              {courseTracks.map((track) => (
                <section className="course-dialog-track" key={track.range}>
                  <header>
                    <p>MODULES {track.range}</p>
                    <h3>{track.title}</h3>
                    <span>{track.description}</span>
                  </header>
                  {track.modules.map((module) => (
                    <details key={module.number}>
                      <summary><span>{module.number}</span>{module.title}</summary>
                      <ul>
                        {module.topics.map((topic) => <li key={topic}>{topic}</li>)}
                      </ul>
                    </details>
                  ))}
                </section>
              ))}
            </div>
          </dialog>
          <dialog
            className="course-curriculum-dialog"
            ref={offlineDialogRef}
            aria-labelledby="offline-curriculum-title"
          >
            <div className="course-dialog-content">
              <div className="course-dialog-header">
                <div>
                  <p>OFFLINE COURSE · 8 MODULES</p>
                  <h2 id="offline-curriculum-title">Everything you need to build your trading foundation.</h2>
                </div>
                <form method="dialog">
                  <button type="submit" aria-label="Close offline course curriculum">×</button>
                </form>
              </div>
              {courseTracks.map((track) => (
                <section className="course-dialog-track" key={track.range}>
                  <header>
                    <p>MODULES {track.range}</p>
                    <h3>{track.title}</h3>
                    <span>{track.description}</span>
                  </header>
                  {track.modules.map((module) => (
                    <details key={module.number}>
                      <summary><span>{module.number}</span>{module.title}</summary>
                      <ul>
                        {module.topics.map((topic) => <li key={topic}>{topic}</li>)}
                      </ul>
                    </details>
                  ))}
                </section>
              ))}
            </div>
          </dialog>
        </div>
        <div className="course-mentorship-benefits">
          <div className="course-benefits-heading">
            <p className="course-plan-label">ADDITIONAL MENTORSHIP BENEFITS</p>
            <h3>Build your trading foundation with the right guidance.</h3>
            <p>Learn the concepts, understand market behaviour, develop your own trading edge and work towards becoming an independent trader.</p>
          </div>
          <ul>
            {mentorshipBenefits.map((benefit) => <li key={benefit}><span aria-hidden="true">✓</span>{benefit}</li>)}
          </ul>
        </div>
        <p className="course-risk-note">Trading involves financial risk. This mentorship is educational and does not guarantee profits or trading success.</p>
      </div>
    </section>
  );
}

export function PhilosophySection() {
  return (
    <section className="quote-band" aria-label="Our philosophy">
      <div className="shell quote-inner">
        <span className="quote-mark" aria-hidden="true">“</span>
        <blockquote>Good decisions don’t need to be loud.<br /><em>They need to be repeatable.</em></blockquote>
        <span className="quote-credit">A PROCESS-FIRST MINDSET</span>
      </div>
    </section>
  );
}

export function TestimonialsSection({ testimonials }) {
  const [activeReviewVideo, setActiveReviewVideo] = useState(null);
  const reviewVideoDialogRef = useRef(null);

  return (
    <section className="section section-stories" id="stories">
      <div className="shell">
        <div className="section-heading stories-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line"></span>Member reviews</p>
            <h2 id="stories-title">In their <em>own words.</em></h2>
          </div>
          <p className="heading-aside">Watch video reviews from members of the community.</p>
        </div>
        {reviewVideos.length ? (
          <div className="review-video-grid" role="region" aria-labelledby="stories-title">
            {reviewVideos.map((video) => (
              <article className="review-video-card" key={video.src}>
                <button
                  className="review-video-poster"
                  type="button"
                  aria-label={`Play member video review ${video.index}`}
                  onClick={() => {
                    setActiveReviewVideo(video);
                    reviewVideoDialogRef.current?.showModal();
                  }}
                >
                  <img src={video.poster} alt="" loading="lazy" />
                  <span className="review-video-play" aria-hidden="true">▶</span>
                </button>
                <p>Member review <span>VIDEO {String(video.index).padStart(2, "0")}</span></p>
              </article>
            ))}
          </div>
        ) : null}
        {testimonials.length ? (
          <div className="testimonial-grid">
            {testimonials.map((item) => (
              <article className="testimonial-card" key={item.id}>
                <span className="empty-symbol" aria-hidden="true">“</span>
                <p>{item.review_text}</p>
                <div className="testimonial-author">
                  {item.photo_path && <img src={getPublicMediaUrl(item.photo_path)} alt="" loading="lazy" />}
                  <strong>{item.student_name}</strong>
                </div>
              </article>
            ))}
          </div>
        ) : !reviewVideos.length ? (
          <div className="stories-empty">
            <div className="empty-symbol" aria-hidden="true">“</div>
            <div><span className="empty-label">A SPACE FOR REAL EXPERIENCES</span><p>No member reviews are available yet.</p></div>
            <span className="empty-index">01 — 00</span>
          </div>
        ) : null}
        <p className="results-note"><span className="gold-dot"></span>No trading profits, student results, or performance statistics are claimed on this website.</p>
      </div>
      <dialog className="review-video-dialog" ref={reviewVideoDialogRef} aria-label="Member video review" onClose={() => setActiveReviewVideo(null)}>
        <form method="dialog" className="review-video-dialog-close-form">
          <button type="submit" aria-label="Close member video">×</button>
        </form>
        {activeReviewVideo && (
          <video
            src={activeReviewVideo.src}
            poster={activeReviewVideo.poster}
            controls
            autoPlay
            preload="none"
            playsInline
          />
        )}
      </dialog>
    </section>
  );
}

export function ContactSection({ settings, courses, selectedCourseId, onCourseChange, configured }) {
  const [status, setStatus] = useState({ message: "", error: false });
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileError, setTurnstileError] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || "";

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setSubmitting(true);
    setStatus({ message: "", error: false });
    try {
      await createEnquiry({
        name: form.elements.name.value,
        email: form.elements.email.value,
        message: form.elements.message.value,
        courseId: form.elements.courseId.value,
      }, turnstileToken);
      form.reset();
      onCourseChange("");
      setStatus({ message: "Thanks — your enquiry has been received.", error: false });
    } catch (error) {
      setStatus({ message: error.message || "Your enquiry could not be submitted. Please try again.", error: true });
    } finally {
      setSubmitting(false);
      setTurnstileToken("");
      setTurnstileResetKey((current) => current + 1);
    }
  }

  return (
    <section className="section section-contact" id="contact">
      <div className="shell contact-grid">
        <div className="contact-copy">
          <p className="eyebrow"><span className="eyebrow-line"></span>Start a conversation</p>
          <h2>Have a question?<br /><em>Let’s talk.</em></h2>
          <p className="contact-intro">{settings.contact_intro}</p>
          <div className="contact-methods">
            {settings.contact_email && (
              <div><span>EMAIL</span><p><a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></p></div>
            )}
            <div>
              <span>WHATSAPP</span>
              <p>{settings.whatsapp_url ? <a href={settings.whatsapp_url} target="_blank" rel="noreferrer">Message on WhatsApp</a> : "Contact details to be added"}</p>
            </div>
            <div>
              <span>INSTAGRAM</span>
              <p>{settings.instagram_url ? <a href={settings.instagram_url} target="_blank" rel="noreferrer">Visit Instagram profile</a> : "Profile link to be added"}</p>
            </div>
          </div>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="form-heading"><span>COURSE ENQUIRY</span><span>01 / 01</span></div>
          <label>Your name<input name="name" type="text" autoComplete="name" placeholder="Name" required minLength={2} maxLength={80} /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} /></label>
          <label>Course of interest
            <select name="courseId" value={selectedCourseId} onChange={(event) => onCourseChange(event.target.value)}>
              <option value="">General enquiry</option>
              {courses.map((course) => <option value={course.id} key={course.id}>{course.title}</option>)}
            </select>
          </label>
          <label>What would you like to learn?<textarea name="message" rows="4" placeholder="A little about what you’re looking for..." required minLength={10} maxLength={1200}></textarea></label>
          {configured && turnstileSiteKey
            ? <TurnstileWidget
                key={turnstileResetKey}
                siteKey={turnstileSiteKey}
                resetKey={turnstileResetKey}
                onToken={setTurnstileToken}
                onError={setTurnstileError}
              />
            : <p className="form-note is-error" role="status">
                {!configured
                  ? "Enquiry submission becomes available after Supabase is configured."
                  : "Enquiry submission requires anti-spam verification to be configured."}
              </p>}
          {turnstileError && <p className="form-note is-error" role="alert">{turnstileError}</p>}
          <button className="button button-gold form-submit" type="submit" disabled={!configured || !turnstileSiteKey || !turnstileToken || submitting}>
            {submitting ? "Sending…" : "Send enquiry"} <span aria-hidden="true">↗</span>
          </button>
          <p className={`form-note${status.error ? " is-error" : status.message ? " is-success" : ""}`} role={status.error ? "alert" : "status"}>
            {status.message || (!configured
              ? "Connect the development Supabase project to submit enquiries."
              : !turnstileSiteKey
                ? "Configure the Turnstile site key to enable enquiries."
                : turnstileToken
                  ? "Your details will be sent securely after verification."
                  : "Complete anti-spam verification to send your enquiry.")}
          </p>
        </form>
      </div>
    </section>
  );
}
