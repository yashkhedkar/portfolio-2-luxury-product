'use client';

import { useEffect, useRef, useState, Suspense, lazy, memo, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import { Canvas, useFrame } from '@react-three/fiber';
import { Image } from '@react-three/drei';
import * as THREE from 'three';
import './page.css';
import './shapes.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// --- COMPONENTS ---

function Preloader() {
  useEffect(() => {
    const tl = gsap.timeline();
    tl.to('.preloader-text', {
      y: 0,
      opacity: 1,
      duration: 1,
      ease: 'power4.out',
      stagger: 0.2
    })
      .to('.preloader', {
        y: '-100%',
        duration: 1.2,
        ease: 'power4.inOut',
        delay: 0.5
      })
      .from('.hero-title .line span', {
        y: 200,
        rotateZ: 5,
        opacity: 0,
        stagger: 0.05,
        duration: 1.5,
        ease: 'power4.out'
      }, '-=0.8');
  }, []);

  return (
    <div className="preloader">
      <div className="preloader-content">
        <div className="preloader-text">LUMIÈRE</div>
        <div className="preloader-text">MAISON</div>
        <div className="preloader-text">MILANO</div>
      </div>
    </div>
  );
}

// Memoized Magnetic component for better performance
const Magnetic = memo(({ children }: { children: React.ReactElement }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { left, top, width, height } = el.getBoundingClientRect();
      const x = clientX - (left + width / 2);
      const y = clientY - (top + height / 2);
      gsap.to(el, { x: x * 0.3, y: y * 0.3, duration: 1, ease: 'elastic.out(1, 0.3)' });
    };

    const mouseLeave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.3)' });
    };

    el.addEventListener('mousemove', mouseMove);
    el.addEventListener('mouseleave', mouseLeave);

    return () => {
      el.removeEventListener('mousemove', mouseMove);
      el.removeEventListener('mouseleave', mouseLeave);
    };
  }, []);

  return <div ref={ref} className="magnetic-wrap">{children}</div>;
});

// Optimized DistortedImage with reduced animation complexity
const DistortedImage = memo(({ url, position, scale, ...props }: any) => {
  const ref = useRef<any>(null);
  const [hovered, hover] = useState(false);

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.material.zoom = THREE.MathUtils.lerp(ref.current.material.zoom, hovered ? 1.1 : 1, delta * 2);
      ref.current.material.grayscale = THREE.MathUtils.lerp(ref.current.material.grayscale, hovered ? 0 : 1, delta * 2);
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <Image
      ref={ref}
      url={url}
      position={position}
      scale={scale}
      onPointerOver={() => hover(true)}
      onPointerOut={() => hover(false)}
      transparent
      {...props}
    />
  );
});

// Memoized SVGTextRing component
const SVGTextRing = memo(({ text, radius = 60 }: { text: string, radius?: number }) => {
  return (
    <div className="svg-ring-container">
      <svg viewBox="0 0 200 200" className="rotating-ring">
        <defs>
          <path id="circlePath" d="M 100, 100 m -75, 0 a 75,75 0 1,1 150,0 a 75,75 0 1,1 -150,0" />
        </defs>
        <text fill="currentColor">
          <textPath href="#circlePath" className="ring-text">
            {text}
          </textPath>
        </text>
      </svg>
    </div>
  );
});

// --- MAIN PAGE ---

export default function Home() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.8,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Optimized cursor with gsap.quickTo
    let moveCursor: (e: MouseEvent) => void = () => {};

    if (cursorRef.current && cursorTextRef.current) {
      gsap.set(cursorRef.current, { xPercent: -50, yPercent: -50 });
      gsap.set(cursorTextRef.current, { xPercent: -50, yPercent: -50 });

      const xTo = gsap.quickTo(cursorRef.current, "x", { duration: 0.3, ease: "power3" });
      const yTo = gsap.quickTo(cursorRef.current, "y", { duration: 0.3, ease: "power3" });
      const xTextTo = gsap.quickTo(cursorTextRef.current, "x", { duration: 0.3, ease: "power3" });
      const yTextTo = gsap.quickTo(cursorTextRef.current, "y", { duration: 0.3, ease: "power3" });

      moveCursor = (e: MouseEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
        xTextTo(e.clientX);
        yTextTo(e.clientY);
      };

      window.addEventListener('mousemove', moveCursor);
    }

    // Click animation
    const handleMouseDown = () => {
      cursorRef.current?.classList.add('cursor-click');
    };
    const handleMouseUp = () => {
      cursorRef.current?.classList.remove('cursor-click');
    };
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    // Hover effects for images and interactive elements
    const hoverElements = document.querySelectorAll('.hover-trigger, button, a, .magnetic-wrap');
    hoverElements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorRef.current?.classList.add('cursor-hover');
        if (cursorTextRef.current) {
          cursorTextRef.current.textContent = 'VIEW';
          cursorTextRef.current.classList.add('show');
        }
      });
      el.addEventListener('mouseleave', () => {
        cursorRef.current?.classList.remove('cursor-hover');
        cursorTextRef.current?.classList.remove('show');
      });
    });

    // Optimized parallax with reduced scrub
    gsap.utils.toArray('.parallax-img').forEach((el: any) => {
      gsap.to(el, {
        y: -80,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.2
        }
      });
    });

    // Animated shapes parallax
    gsap.utils.toArray('.shape-circle').forEach((el: any, index: number) => {
      gsap.to(el, {
        y: index % 2 === 0 ? -100 : 100,
        rotation: index % 2 === 0 ? 45 : -45,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.5
        }
      });
    });

    gsap.utils.toArray('.shape-plus').forEach((el: any, index: number) => {
      gsap.to(el, {
        y: index % 2 === 0 ? 80 : -80,
        rotation: index % 2 === 0 ? 90 : -90,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.5
        }
      });
    });

    // Optimized reveal animations
    gsap.utils.toArray('.reveal-text').forEach((el: any) => {
      gsap.from(el, {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
        }
      });
    });

    // Optimized detail blocks
    const details = gsap.utils.toArray('.detail-block');
    details.forEach((detail: any) => {
      gsap.fromTo(detail,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: detail,
            start: 'top 85%',
            end: 'bottom 15%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    });

    // Optimized pin animation
    ScrollTrigger.create({
      trigger: '.featured-section',
      start: 'top top',
      end: 'bottom bottom',
      pin: '.featured-img-container',
      scrub: 0.2,
    });

    // Smooth scroll navigation for anchor links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        if (targetId && targetId !== '#') {
          const targetElement = document.querySelector(targetId) as HTMLElement;
          if (targetElement) {
            lenis.scrollTo(targetElement, {
              offset: -100,
              duration: 1.5,
              easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            });
          }
        }
      });
    });

    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      lenis.destroy();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  const splitText = (text: string) => {
    return text.split('').map((char, i) => (
      <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre' }}>
        {char}
      </span>
    ));
  };

  return (
    <div className="main-wrapper">
      <Preloader />
      <div className="grain-overlay"></div>
      <div className="cursor-ring" ref={cursorRef}></div>
      <div className="cursor-text" ref={cursorTextRef}>VIEW</div>

      <nav className="nav">
        <div className="nav-logo">LUMIÈRE</div>
        <div className="nav-center">
          <a href="#collection">Collection</a>
          <a href="#atelier">Atelier</a>
          <a href="#heritage">Heritage</a>
          <a href="#journal">Journal</a>
        </div>
        <div className="nav-right">
          <span style={{ fontSize: '9px', opacity: 0.6, letterSpacing: '1px' }}>DEMO PORTFOLIO</span>
        </div>
      </nav>

      {/* 1. HERO */}
      <section className="hero">
        <div className="hero-bg-text">MILANO</div>
        <div className="hero-content">
          <h1 className="hero-title">
            <div className="line">{splitText("ELEGANCE")}</div>
            <div className="line indent">{splitText("IN")}</div>
            <div className="line">{splitText("MOTION")}</div>
          </h1>
          <p className="hero-sub">FALL / WINTER 2025 — MILAN FASHION WEEK</p>
        </div>
        <div className="hero-3d">
          <Canvas>
            <Suspense fallback={null}>
              <DistortedImage url="/beautiful-sexy-model-woman-shiny-lace-evening-dress-posing-sitting-chair-beige-color.jpg" position={[2.5, 0, 0]} scale={[3.5, 5, 1]} />
              <DistortedImage url="/full-shot-unknown-woman-posing.jpg" position={[-2.5, -0.5, 0.5]} scale={[3, 4.5, 1]} />
            </Suspense>
          </Canvas>
        </div>
      </section>

      {/* 2. MANIFESTO */}
      <section className="manifesto-section">
        <div className="manifesto-content">
          <p className="reveal-text">
            {splitText("Lumière is a fictional luxury fashion brand created for portfolio demonstration purposes. All products, prices, and company information are entirely fictional and not associated with any real business.")}
          </p>
        </div>
      </section>

      {/* NEW: GRAND MARQUEE */}
      <div className="grand-marquee">
        <div className="marquee-track">
          <span>HANDMADE IN MILAN <span className="serif">Est. 1985</span> SLOW LUXURY <span className="serif">Lumière Maison</span> HANDMADE IN MILAN <span className="serif">Est. 1985</span> SLOW LUXURY <span className="serif">Lumière Maison</span></span>
        </div>
      </div>

      {/* 3. HERITAGE */}
      <section id="heritage" className="heritage-section">
        <div className="shape-circle shape-1"></div>
        <div className="shape-plus shape-2"></div>
        <div className="heritage-grid">
          <div className="heritage-img-wrapper hover-trigger parallax-img">
            <img src="/pretty-young-fashion-woman-interior.jpg" alt="Heritage" />
            <div className="ring-container">
              <SVGTextRing text="LUMIÈRE • MAISON • MILANO • " />
            </div>
          </div>
          <div className="heritage-text">
            <span className="section-label reveal-text">CHAPTER I</span>
            <h2 className="reveal-text split-chars" data-splitting>CRAFTED IN MILANO</h2>
            <p className="reveal-text">
              Every stitch tells a story. Since 1947, our atelier has been the birthplace of timeless elegance.
            </p>
            <Magnetic><button className="btn-underline">DISCOVER MORE</button></Magnetic>
          </div>
        </div>
      </section>

      {/* 4. COLLECTION */}
      <section id="collection" className="lookbook">
        <div className="shape-circle shape-3"></div>
        <div className="shape-plus shape-4"></div>
        <div className="vertical-marquee">
          <div className="track">
            <span>FALL WINTER 2025 • FALL WINTER 2025 • FALL WINTER 2025 •</span>
          </div>
        </div>
        <div className="lookbook-header">
          <h2 className="reveal-text section-title-bold split-chars" data-splitting>THE MIDNIGHT COLLECTION</h2>
          <p className="reveal-text">Fall/Winter 2025 — Limited Edition</p>
        </div>
        <div className="lookbook-grid">
          <div className="lookbook-item item-1 hover-trigger parallax-img">
            <img src="/surrealist-portrait-fashionable-woman.jpg" alt="The Trench" />
            <div className="item-info">
              <h3>The Trench</h3>
              <p>€2,400</p>
            </div>
          </div>
          <div className="lookbook-item item-2 hover-trigger parallax-img">
            <img src="/woman-with-brightly-blazer-posing.jpg" alt="Silk Blouse" />
            <div className="item-info">
              <h3>Silk Blouse</h3>
              <p>€890</p>
            </div>
          </div>
          <div className="lookbook-item item-3 hover-trigger parallax-img">
            <img src="/beautiful-sexy-model-woman-shiny-lace-evening-dress-posing-sitting-chair-beige-color.jpg" alt="Wool Coat" />
            <div className="item-info">
              <h3>Wool Coat</h3>
              <p>€3,200</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURED PIECE */}
      <section className="featured-section">
        <div className="featured-img-container">
          <img src="/full-shot-unknown-woman-posing.jpg" alt="The Silk Gown" />
        </div>
        <div className="featured-details">
          <div className="detail-block">
            <div className="detail-line"></div>
            <span className="label">THE ICON</span>
            <h2>THE SILK GOWN</h2>
            <p>An icon of the house, reimagined for the modern era. A silhouette that defies time.</p>
          </div>
          <div className="detail-block">
            <div className="detail-line"></div>
            <span className="label">MATERIAL</span>
            <h2>100% MULBERRY SILK</h2>
            <p>Sourced from the finest mills in Como, offering an ethereal drape and unmatched softness.</p>
          </div>
          <div className="detail-block">
            <div className="detail-line"></div>
            <span className="label">CRAFTSMANSHIP</span>
            <h2>HAND-DRAPED</h2>
            <p>Over 40 hours of hand-draping on the mannequin to ensure the perfect, fluid silhouette.</p>
          </div>
          <div className="detail-block">
            <Magnetic><button className="btn-solid">SHOP THE GOWN</button></Magnetic>
          </div>
        </div>
      </section>

      {/* 6. MATERIALS */}
      <section className="materials-section">
        <div className="materials-content">
          <div className="material-text reveal-text">
            <h2 className="section-title-bold">UNCOMPROMISING<br />QUALITY</h2>
            <p>We travel the globe to find materials that speak to the soul. From Peruvian Vicuña to Japanese Denim.</p>
            <div className="material-list">
              <div className="mat-item">
                <span>01</span>
                <h4>CASHMERE</h4>
                <p>Inner Mongolia</p>
              </div>
              <div className="mat-item">
                <span>02</span>
                <h4>SILK</h4>
                <p>Como, Italy</p>
              </div>
              <div className="mat-item">
                <span>03</span>
                <h4>LEATHER</h4>
                <p>Florence, Italy</p>
              </div>
            </div>
          </div>
          <div className="heritage-img-wrapper hover-trigger parallax-img">
            <img src="/pretty-young-fashion-woman-interior.jpg" alt="Heritage" />
            <div className="ring-container">
              <SVGTextRing text="LUMIÈRE • MAISON • MILANO • " />
            </div>
          </div>
        </div>
      </section>

      {/* 7. CRAFTSMANSHIP VIDEO */}
      <section className="craft-section">
        <div className="craft-video-container">
          <video autoPlay muted loop playsInline className="boomerang-video">
            <source src="/videos/1470969_People_Fashion_3840x2160 (1).mp4" type="video/mp4" />
          </video>
          <div className="craft-overlay">
            <h2>HANDMADE IN MILAN</h2>
            <Magnetic><button className="play-btn">PLAY FILM</button></Magnetic>
          </div>
        </div>
      </section>

      {/* 8. ATELIER */}
      <section id="atelier" className="atelier-section">
        <div className="shape-circle shape-5"></div>
        <div className="shape-plus shape-6"></div>
        <div className="section-title-center">
          <h2 className="reveal-text section-title-bold split-chars" data-splitting>INSIDE THE ATELIER</h2>
        </div>
        <div className="atelier-grid">
          <div className="atelier-img hover-trigger"><img src="/surrealist-portrait-fashionable-woman.jpg" alt="Atelier 1" /></div>
          <div className="atelier-img hover-trigger"><img src="/woman-with-brightly-blazer-posing.jpg" alt="Atelier 2" /></div>
          <div className="atelier-img hover-trigger"><img src="/pretty-young-fashion-woman-interior.jpg" alt="Atelier 3" /></div>
        </div>
      </section>

      {/* 9. DESIGN PROCESS */}
      <section className="process-section">
        <div className="process-content">
          <div className="process-step reveal-text">
            <span className="step-num">I</span>
            <h3>THE SKETCH</h3>
            <p>Every piece begins as a charcoal line on paper.</p>
          </div>
          <div className="process-step reveal-text">
            <span className="step-num">II</span>
            <h3>THE TOILE</h3>
            <p>A prototype in cotton to perfect the fit.</p>
          </div>
          <div className="process-step reveal-text">
            <span className="step-num">III</span>
            <h3>THE FINAL</h3>
            <p>Cut from the final fabric and hand-finished.</p>
          </div>
        </div>
      </section>

      {/* 10. DETAILS */}
      <section className="details-section">
        <div className="details-container">
          <div className="detail-item reveal-text">
            <span className="detail-icon">✦</span>
            <h3>Invisible Seams</h3>
            <p>A hallmark of true luxury.</p>
          </div>
          <div className="detail-item reveal-text">
            <span className="detail-icon">✦</span>
            <h3>Horn Buttons</h3>
            <p>Natural, sustainable, durable.</p>
          </div>
          <div className="detail-item reveal-text">
            <span className="detail-icon">✦</span>
            <h3>Silk Lining</h3>
            <p>Beauty, inside and out.</p>
          </div>
        </div>
      </section>

      {/* 11. CAMPAIGN VIDEO */}
      <section className="video-banner">
        <div className="video-container">
          <div className="overlay"></div>
          <video autoPlay muted loop playsInline className="boomerang-video">
            <source src="/videos/7022038_Attractive_Beautiful_3840x2160 (1).mp4" type="video/mp4" />
          </video>
          <div className="video-text">
            <h2 className="reveal-text">THE CAMPAIGN</h2>
            <Magnetic><button className="btn-outline">WATCH THE FILM</button></Magnetic>
          </div>
        </div>
      </section>

      {/* 12. PRESS */}
      <section className="press-section">
        <div className="press-container">
          <div className="press-item reveal-text">
            <h3>VOGUE ITALIA</h3>
            <p>"Lumière represents a return to elegance that fashion has desperately needed."</p>
          </div>
          <div className="press-item reveal-text">
            <h3>HARPER'S BAZAAR</h3>
            <p>"A masterclass in tailoring and restraint."</p>
          </div>
          <div className="press-item reveal-text">
            <h3>THE NEW YORK TIMES</h3>
            <p>"Quiet luxury at its absolute finest."</p>
          </div>
        </div>
      </section>

      {/* 13. EVENTS */}
      <section className="events-section">
        <div className="section-title-center">
          <h2 className="reveal-text section-title-bold">TRUNK SHOWS</h2>
        </div>
        <div className="events-list">
          <div className="event-row reveal-text">
            <div className="event-date">
              <span className="day">15</span>
              <span className="month">OCT</span>
            </div>
            <div className="event-info">
              <span className="city">PARIS</span>
              <span className="venue">Le Meurice, Salon Rivoli</span>
            </div>
            <Magnetic><button className="rsvp-btn">RSVP</button></Magnetic>
          </div>
          <div className="event-row reveal-text">
            <div className="event-date">
              <span className="day">02</span>
              <span className="month">NOV</span>
            </div>
            <div className="event-info">
              <span className="city">NEW YORK</span>
              <span className="venue">The Plaza, Grand Ballroom</span>
            </div>
            <Magnetic><button className="rsvp-btn">RSVP</button></Magnetic>
          </div>
          <div className="event-row reveal-text">
            <div className="event-date">
              <span className="day">10</span>
              <span className="month">DEC</span>
            </div>
            <div className="event-info">
              <span className="city">TOKYO</span>
              <span className="venue">Aman Tokyo</span>
            </div>
            <Magnetic><button className="rsvp-btn">RSVP</button></Magnetic>
          </div>
        </div>
      </section>

      {/* 13. JOURNAL */}
      <section id="journal" className="journal-section">
        <div className="shape-circle shape-7"></div>
        <div className="shape-plus shape-8"></div>
        <div className="journal-header">
          <h2 className="section-title-bold split-chars" data-splitting>LE JOURNAL</h2>
          <a href="#">VIEW ALL</a>
        </div>
        <div className="journal-grid">
          <div className="journal-card reveal-text hover-trigger">
            <div className="journal-img"><img src="/beautiful-sexy-model-woman-shiny-lace-evening-dress-posing-sitting-chair-beige-color.jpg" alt="Journal 1" /></div>
            <span className="journal-cat">CRAFTSMANSHIP</span>
            <h3>The Art of Draping</h3>
          </div>
          <div className="journal-card reveal-text hover-trigger">
            <div className="journal-img"><img src="/surrealist-portrait-fashionable-woman.jpg" alt="Journal 2" /></div>
            <span className="journal-cat">TRENDS</span>
            <h3>Color Trends 2025</h3>
          </div>
          <div className="journal-card reveal-text hover-trigger">
            <div className="journal-img"><img src="/woman-with-brightly-blazer-posing.jpg" alt="Journal 3" /></div>
            <span className="journal-cat">SUSTAINABILITY</span>
            <h3>The Future of Silk</h3>
          </div>
        </div>
      </section>

      {/* 15. NEWSLETTER */}
      <section className="newsletter-section">
        <div className="newsletter-content">
          <h2 className="reveal-text section-title-bold">JOIN THE MAISON</h2>
          <p className="reveal-text">Receive exclusive access to new collections and private events.</p>
          <form className="newsletter-form reveal-text">
            <input type="email" placeholder="YOUR EMAIL ADDRESS" />
            <button type="submit">SUBSCRIBE</button>
          </form>
        </div>
      </section>

      {/* 16. FOOTER */}
      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-col brand-col">
            <div className="footer-brand">LUMIÈRE</div>
            <p>A fictional luxury fashion house. All content is for portfolio demonstration only.</p>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <a href="#heritage">About (Demo)</a>
            <a href="#atelier">Atelier (Demo)</a>
            <a href="#journal">Journal (Demo)</a>
          </div>
          <div className="footer-col">
            <h4>Support</h4>
            <a href="#">Contact (Demo)</a>
            <a href="#">FAQ (Demo)</a>
            <a href="#">Shipping (Demo)</a>
          </div>
          <div className="footer-col">
            <h4>Legal</h4>
            <a href="#">Privacy (Demo)</a>
            <a href="#">Terms (Demo)</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2024 Lumière - Fictional Brand for Portfolio Demo</span>
          <div className="socials">
            <a href="#">IG</a>
            <a href="#">FB</a>
            <a href="#">TW</a>
          </div>
        </div>
      </footer>


    </div>
  );
}
