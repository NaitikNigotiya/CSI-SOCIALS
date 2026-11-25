import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import DomeCanvas from './components/DomeCanvas';
import TopNavHUD from './components/TopNavHUD';
import IntroBanner from './components/IntroBanner';
import RadarWidget from './components/RadarWidget';
import SocialSection from './components/SocialSection';
import CinematicPhotoViewer from './components/CinematicPhotoViewer';

export default function App() {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoBounds, setPhotoBounds] = useState(null);
  const [isPhotoOpen, setIsPhotoOpen] = useState(false);

  const sharedOffsetRef = useRef({
    ox: -4,
    oz: 1,
    vx: 0,
    vz: 0,
    isTweening: false,
  });

  const targetControllerRef = useRef(null);

  // Entrance animation for HUD elements on open or reload
  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.4 });
    tl.fromTo(
      '.top-hud',
      { y: -22, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.3, ease: 'power3.out' }
    )
      .fromTo(
        '.intro-banner',
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.3, ease: 'power3.out' },
        '-=0.9'
      )
      .fromTo(
        '.radar-widget',
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.3, ease: 'power3.out' },
        '-=1.0'
      )
      .fromTo(
        '.scroll-down-hint',
        { opacity: 0 },
        { opacity: 1, duration: 1.2, ease: 'power2.out' },
        '-=0.8'
      )
      .fromTo(
        '.corner-bracket',
        { opacity: 0 },
        { opacity: 1, duration: 1.0, ease: 'power2.out' },
        '-=0.9'
      );
  }, []);

  const handleSelectPhoto = (photo, bounds) => {
    setSelectedPhoto(photo);
    setPhotoBounds(bounds);
    setIsPhotoOpen(true);
  };

  const handleClosePhoto = () => {
    setIsPhotoOpen(false);
    setSelectedPhoto(null);
    setPhotoBounds(null);
  };

  const handleReplay = () => {
    handleClosePhoto();
    if (targetControllerRef.current) {
      targetControllerRef.current.replay();
    }
  };

  const scrollToSocials = () => {
    const el = document.getElementById('socials');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`landing-page-root ${isPhotoOpen ? 'viewer-active' : ''}`}>
      {/* Hero Section: Interactive 3D Photo Dome */}
      <section id="stage" className="hero-stage">
        {/* 3D Dome Canvas */}
        <DomeCanvas
          targetControllerRef={targetControllerRef}
          sharedOffsetRef={sharedOffsetRef}
          onSelectPhoto={handleSelectPhoto}
          activePhotoId={selectedPhoto?.id}
          isPhotoOpen={isPhotoOpen}
        />

        {/* Atmospheric vignette */}
        <div className="fade" />

        {/* Corner UI Brackets matching HUD */}
        <div className="corner-bracket bottom-left">└</div>
        <div className="corner-bracket bottom-right">┘</div>

        {/* Top HUD */}
        <TopNavHUD
          onReplay={handleReplay}
          onScrollToSocials={scrollToSocials}
        />

        {/* Main Foreground HUD elements */}
        <IntroBanner />
        <RadarWidget offsetRef={sharedOffsetRef} />

        {/* Scroll indicator prompt */}
        <button
          type="button"
          className="scroll-down-hint"
          onClick={scrollToSocials}
          aria-label="Scroll to Social Community"
        >
          <span>CONNECT // SOCIAL MATRIX</span>
          <span className="scroll-arrow">↓</span>
        </button>

        {/* Cinematic Shared-Element Photograph Viewer */}
        <CinematicPhotoViewer
          photo={selectedPhoto}
          bounds={photoBounds}
          isOpen={isPhotoOpen}
          onClose={handleClosePhoto}
        />
      </section>

      {/* Social Links & Community Section */}
      <SocialSection onBackToTop={scrollToTop} />
    </div>
  );
}
