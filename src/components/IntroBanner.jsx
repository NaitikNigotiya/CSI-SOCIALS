import React from 'react';

export default function IntroBanner() {
  return (
    <div className="intro-banner">
      <h1 className="hero-heading">Computer Society of India</h1>
      <h2 className="hero-subheading">Bennett University Student Chapter</h2>
      <p className="hero-caption">Interactive 3D Sphere &amp; Community Matrix &middot; Drag to rotate.</p>

      <div className="domain-badge">
        <span>CSI BENNETT</span>
        <span className="badge-sep">//</span>
        <span>ACTIVE SINCE 2017</span>
      </div>
    </div>
  );
}
