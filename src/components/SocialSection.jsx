import React from 'react';
import csiLogo from '../assets/csi-logo.png';

const CSI_SOCIALS = [
  {
    id: 'hello-python',
    name: 'Hail CSI! — Hello Python',
    handle: 'hello-python-ashy.vercel.app',
    desc: 'Interactive student chapter showcase featuring creative Python engineering, live coding lab, leadership directory, and event mosaic.',
    url: 'https://hello-python-ashy.vercel.app/',
    badge: 'FEATURED LAB',
    stats: 'Live Showcase ↗',
    icon: 'code',
  },
  {
    id: 'hackaccino-web',
    name: 'Hackaccino Portal',
    handle: 'hackaccino.in',
    desc: 'Official Hackaccino website for hackathon registration, problem statements, track details, and timeline.',
    url: 'https://hackaccino.in/',
    badge: 'FLAGSHIP',
    stats: 'hackaccino.in ↗',
    icon: 'globe',
  },
  {
    id: 'csi-instagram',
    name: 'Instagram',
    handle: '@csi.bu',
    desc: 'Official Instagram profile of CSI Bennett University. Event photo galleries, tech reels, and chapter stories.',
    url: 'https://www.instagram.com/csi.bu',
    badge: 'OFFICIAL',
    stats: 'Daily Stories & Reels',
    icon: 'instagram',
  },
  {
    id: 'hackaccino-instagram',
    name: 'Hackaccino Instagram',
    handle: '@hackaccino',
    desc: "Official page for Bennett University's annual premier hackathon. Announcements, speaker reveals, and live coverage.",
    url: 'https://www.instagram.com/hackaccino',
    badge: 'HACKATHON',
    stats: 'Annual Hackathon',
    icon: 'instagram',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'csi-bu',
    desc: 'Professional student chapter updates, industry guest sessions, recruitment announcements, and member spotlights.',
    url: 'https://www.linkedin.com/company/csi-bu/',
    badge: 'NETWORK',
    stats: 'Professional Hub',
    icon: 'linkedin',
  },
  {
    id: 'github',
    name: 'GitHub',
    handle: 'CSI-Bennett-University',
    desc: 'Open-source projects, student-built apps, workshop starter kits, and hackathon project repositories.',
    url: 'https://github.com/CSI-Bennett-University/',
    badge: 'CODE REPOS',
    stats: 'Open Source',
    icon: 'github',
  },
];

function SocialIcon({ name }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (name) {
    case 'instagram':
      return (
        <svg {...common}>
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg {...common}>
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'github':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
        </svg>
      );
    case 'code':
      return (
        <svg {...common}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case 'globe':
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
  }
}

export default function SocialSection({ onBackToTop }) {
  return (
    <section id="socials" className="social-section" aria-label="Social Links & Community">
      {/* Background Matrix Grid Texture */}
      <div className="social-bg-grid" />

      {/* Ambient lighting vignette */}
      <div className="social-ambient-glow" />

      <div className="social-content-container">
        {/* Section Header */}
        <div className="social-header">
          <div className="social-tag-badge">
            <span className="dot">•</span>
            <span>CSI BENNETT UNIVERSITY // ECOSYSTEM MATRIX</span>
          </div>

          <h2 className="social-heading">Connect Across Our Network.</h2>

          <p className="social-subheading">
            Computer Society of India (CSI), Bennett University is a student-led technical chapter of the School of Computer Science & Engineering, active since 2017. We promote technology, innovation, research and professional development, creating an ecosystem where students build impactful projects and strengthen both technical and soft skills.
          </p>
        </div>

        {/* Social Cards Grid */}
        <div className="social-grid">
          {CSI_SOCIALS.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="social-card"
            >
              {/* Mobile-only icon badge (matching Image 2) */}
              <div className="card-mobile-icon" aria-hidden="true">
                <SocialIcon name={item.icon} />
              </div>

              <div className="card-top">
                <span className="card-badge">{item.badge}</span>
                <div className="card-arrow-wrap">
                  <span className="card-arrow">↗</span>
                </div>
              </div>

              <div className="card-main">
                <h3 className="card-title">{item.name}</h3>
                <span className="card-handle">{item.handle}</span>
                <p className="card-desc">{item.desc}</p>
              </div>

              <div className="card-footer">
                <span className="card-stats">
                  <span className="stats-dot" />
                  {item.stats}
                </span>
                <span className="card-action">Visit Link ↗</span>
              </div>

              {/* Mobile-only right arrow (matching Image 2) */}
              <div className="card-mobile-arrow" aria-hidden="true">
                <span>↗</span>
              </div>
            </a>
          ))}
        </div>

        {/* Direct Inquiries & Contact Bar */}
        <div className="contact-banner">
          <div className="contact-info">
            <span className="contact-label">CSI BENNETT UNIVERSITY CHAPTER</span>
            <span className="contact-email">School of Computer Science & Engineering</span>
          </div>
          <a
            href="https://www.linkedin.com/company/csi-bu/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn primary contact-btn"
          >
            Connect on LinkedIn ↗
          </a>
        </div>

        {/* Footer Navigation Bar */}
        <footer className="social-footer">
          <div className="footer-left">
            <img
              src={csiLogo}
              alt="Computer Society Of India - Bennett University"
              className="footer-brand-logo"
              loading="lazy"
              decoding="async"
            />
            <span className="footer-copy-text">
              &copy; 2026 CSI Bennett University &middot; Active Since 2017
            </span>
          </div>

          <div className="footer-coords">
            <span>BENNETT UNIVERSITY &middot; GREATER NOIDA</span>
          </div>

          <div className="footer-designer">
            <span>Designed by <a href="https://naitiknigotiya.xyz" target="_blank" rel="noopener noreferrer" className="designer-link">naitiknigotiya.xyz ↗</a></span>
          </div>

          <button
            type="button"
            className="footer-back-top btn ghost"
            onClick={onBackToTop}
          >
            Back to Dome &uarr;
          </button>
        </footer>
      </div>
    </section>
  );
}
