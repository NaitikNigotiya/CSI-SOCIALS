import React, { useState, useEffect, useRef } from 'react';
import csiLogo from '../assets/csi-logo.png';

export default function TopNavHUD({ onReplay, onScrollToSocials }) {
  const [fps, setFps] = useState(60);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());

  // Dynamic FPS calculation
  useEffect(() => {
    let animId;
    const calcFps = () => {
      frameCountRef.current += 1;
      const now = performance.now();
      const delta = now - lastTimeRef.current;

      if (delta >= 1000) {
        setFps(Math.round((frameCountRef.current * 1000) / delta));
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }
      animId = requestAnimationFrame(calcFps);
    };

    animId = requestAnimationFrame(calcFps);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <header className="top-hud">
      <div className="brand-wrap">
        <img
          src={csiLogo}
          alt="CSI Photo Archive"
          className="brand-logo"
        />
      </div>

      <div className="top-actions">
        {/* Dynamic FPS pill - hidden on small mobile viewports */}
        <div className="hud-pill fps-pill" aria-label={`Frame rate: ${fps} FPS`}>
          <span className="fps-dot">·</span> {fps} FPS
        </div>

        {/* Scroll to Socials link */}
        <button
          type="button"
          className="hud-pill btn-pill socials-btn"
          onClick={onScrollToSocials}
          title="Connect on Socials"
          aria-label="Connect on Socials"
        >
          <span className="pill-icon">↗</span>
          <span className="pill-text">SOCIALS</span>
        </button>

        {/* Replay Cinematic Entrance Animation */}
        <button
          type="button"
          className="hud-pill btn-pill replay-btn"
          onClick={onReplay}
          title="Reset View"
          aria-label="Reset View"
        >
          <span className="pill-icon">↺</span>
          <span className="pill-text">REPLAY</span>
        </button>
      </div>
    </header>
  );
}
