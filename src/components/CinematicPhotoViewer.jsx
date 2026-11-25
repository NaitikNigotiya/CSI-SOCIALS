import React, { useEffect, useRef, useState, useCallback } from 'react';

/**
 * CinematicPhotoViewer
 * 
 * Shared-element zoom transition between 3D spherical grid cell and full-screen expanded viewer.
 * Specifications:
 * - Opening: 700ms, cubic-bezier(0.22, 1, 0.36, 1)
 * - Closing: 550ms, cubic-bezier(0.22, 1, 0.36, 1)
 * - Preserves natural photograph aspect ratio (contain-fit up to 85vw x 80vh)
 * - Restores 3D spherical curvature and perspective on reverse transition
 * - Minimal white close icon in upper-right
 * - Respects prefers-reduced-motion
 */
export default function CinematicPhotoViewer({
  photo,
  bounds,
  isOpen,
  onClose,
}) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'opening' | 'open' | 'closing'
  const [styleState, setStyleState] = useState(null);
  const [fullLoaded, setFullLoaded] = useState(false);
  const containerRef = useRef(null);

  // Progressive high-resolution upgrade when photo is opened
  useEffect(() => {
    if (!isOpen || !photo?.src) {
      setFullLoaded(false);
      return;
    }
    const fullImg = new Image();
    fullImg.src = photo.src;
    if (fullImg.complete) {
      setFullLoaded(true);
    } else {
      fullImg.onload = () => {
        setFullLoaded(true);
      };
    }
  }, [isOpen, photo]);

  // Check prefers-reduced-motion
  const prefersReducedMotion = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const openDuration = prefersReducedMotion ? 50 : 700;
  const closeDuration = prefersReducedMotion ? 50 : 550;
  const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';

  // Calculate target bounds centered in viewport (fluid and adaptive for mobile & desktop)
  const calculateTargetBounds = useCallback((imgAspect = 1.33) => {
    const vpW = window.innerWidth;
    const vpH = window.innerHeight;
    const isMobile = vpW < 600;
    const maxW = vpW * (isMobile ? 0.92 : 0.85);
    const maxH = vpH * (isMobile ? 0.84 : 0.80);

    let targetW, targetH;
    if (maxW / maxH > imgAspect) {
      targetH = maxH;
      targetW = maxH * imgAspect;
    } else {
      targetW = maxW;
      targetH = maxW / imgAspect;
    }

    const targetLeft = Math.round((vpW - targetW) / 2);
    const targetTop = Math.round((vpH - targetH) / 2);

    return {
      left: targetLeft,
      top: targetTop,
      width: Math.round(targetW),
      height: Math.round(targetH),
    };
  }, []);

  // Handle Close with Reverse Transition
  const handleClose = useCallback(() => {
    if (phase !== 'open' || !bounds) return;
    setPhase('closing');

    // Animate back to original 3D grid cell bounds and perspective
    setStyleState({
      left: `${bounds.left}px`,
      top: `${bounds.top}px`,
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
      transform: `perspective(1000px) rotateX(${bounds.tiltX}deg) rotateY(${bounds.tiltY}deg)`,
      borderRadius: '3px',
      boxShadow: '0 0 0 rgba(0, 0, 0, 0)',
      transition: `left ${closeDuration}ms ${easing}, top ${closeDuration}ms ${easing}, width ${closeDuration}ms ${easing}, height ${closeDuration}ms ${easing}, transform ${closeDuration}ms ${easing}, border-radius ${closeDuration}ms ${easing}, box-shadow ${closeDuration}ms ${easing}`,
    });

    // On completion of reverse animation, finish close
    setTimeout(() => {
      setPhase('idle');
      setStyleState(null);
      onClose();
    }, closeDuration);
  }, [phase, bounds, closeDuration, easing, onClose]);

  // Trigger Opening Animation
  useEffect(() => {
    if (!isOpen || !photo || !bounds) {
      setPhase('idle');
      setStyleState(null);
      return;
    }

    setPhase('opening');

    // 1. Initial State: Exactly matching the 3D cell on the globe
    const initialStyle = {
      left: `${bounds.left}px`,
      top: `${bounds.top}px`,
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
      transform: `perspective(1000px) rotateX(${bounds.tiltX}deg) rotateY(${bounds.tiltY}deg)`,
      borderRadius: '3px',
      boxShadow: '0 0 0 rgba(0, 0, 0, 0)',
      transition: 'none',
    };
    setStyleState(initialStyle);

    // 2. Next Frame: Transition smoothly to center of viewport
    const rafId = requestAnimationFrame(() => {
      const target = calculateTargetBounds(bounds.aspect || 1.33);

      requestAnimationFrame(() => {
        setStyleState({
          left: `${target.left}px`,
          top: `${target.top}px`,
          width: `${target.width}px`,
          height: `${target.height}px`,
          transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
          borderRadius: '8px',
          boxShadow: '0 32px 80px rgba(0, 0, 0, 0.88), 0 0 40px rgba(255, 255, 255, 0.05)',
          transition: `left ${openDuration}ms ${easing}, top ${openDuration}ms ${easing}, width ${openDuration}ms ${easing}, height ${openDuration}ms ${easing}, transform ${openDuration}ms ${easing}, border-radius ${openDuration}ms ${easing}, box-shadow ${openDuration}ms ${easing}`,
        });

        // Set to open after transition finishes
        setTimeout(() => {
          setPhase('open');
        }, openDuration);
      });
    });

    return () => cancelAnimationFrame(rafId);
  }, [isOpen, photo, bounds, calculateTargetBounds, openDuration, easing]);

  // Keyboard Escape listener
  useEffect(() => {
    if (phase !== 'open') return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleClose]);

  // Dynamically update bounds on window resize while open
  useEffect(() => {
    if (phase !== 'open') return;

    const handleResize = () => {
      const target = calculateTargetBounds(bounds?.aspect || 1.33);
      setStyleState((prev) =>
        prev
          ? {
              ...prev,
              left: `${target.left}px`,
              top: `${target.top}px`,
              width: `${target.width}px`,
              height: `${target.height}px`,
              transition: 'left 200ms ease, top 200ms ease, width 200ms ease, height 200ms ease',
            }
          : null
      );
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [phase, bounds, calculateTargetBounds]);

  if (!isOpen || !photo || !bounds) return null;

  return (
    <>
      {/* Background Dim & Blur Overlay */}
      <div
        className={`cinematic-backdrop ${phase === 'open' || phase === 'opening' ? 'active' : ''} ${phase === 'closing' ? 'closing' : ''}`}
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Shared-Element Photograph Container */}
      <div
        ref={containerRef}
        className={`cinematic-photo-container ${phase}`}
        style={styleState || {}}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={photo.alt || 'Expanded photograph view'}
        aria-modal="true"
      >
        <img
          src={fullLoaded ? photo.src : (photo.thumbSrc || photo.src)}
          alt={photo.alt}
          className={`cinematic-photo-img ${fullLoaded ? 'full-loaded' : 'thumb-preview'}`}
        />
      </div>

      {/* Minimal White Close Icon in Upper-Right Corner */}
      <button
        type="button"
        className={`cinematic-close-btn ${phase === 'open' ? 'visible' : ''}`}
        onClick={handleClose}
        title="Close (Esc)"
        aria-label="Close photograph"
      >
        ✕
      </button>
    </>
  );
}
