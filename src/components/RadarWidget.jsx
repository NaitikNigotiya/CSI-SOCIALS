import React, { useRef, useEffect, useState } from 'react';

export default function RadarWidget({ offsetRef }) {
  const [reticlePos, setReticlePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    let animId;
    const updateReticle = () => {
      if (offsetRef?.current) {
        const { ox, oz } = offsetRef.current;
        // Normalize offset into radar coordinates
        const rx = 50 + (((ox % 30) + 30) % 30 - 15) * 1.8;
        const ry = 50 + (((oz % 26) + 26) % 26 - 13) * 1.8;
        setReticlePos({
          x: Math.min(84, Math.max(16, rx)),
          y: Math.min(84, Math.max(16, ry)),
        });
      }
      animId = requestAnimationFrame(updateReticle);
    };

    animId = requestAnimationFrame(updateReticle);
    return () => cancelAnimationFrame(animId);
  }, [offsetRef]);

  return (
    <div className="radar-widget">
      <div className="radar-screen">
        {/* Radar grid lines */}
        <div className="radar-grid" />
        
        {/* Dynamic target reticle */}
        <div
          className="radar-reticle"
          style={{
            left: `${reticlePos.x}%`,
            top: `${reticlePos.y}%`,
          }}
        />

        {/* View bounds indicator wireframe */}
        <div className="radar-view-box" />
      </div>

      <div className="radar-labels">
        <div className="radar-row primary-row">
          <span>ROTATE // SWIPE</span>
          <span>ZOOM 2X</span>
        </div>
        <div className="radar-row secondary-row">
          <span>CSI STUDENT BRANCH // 2026</span>
        </div>
        <div className="radar-row coords-row">
          <span>23.2592° N, 77.4126° E</span>
        </div>
      </div>
    </div>
  );
}
