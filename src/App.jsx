
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from './seo.js';
import useRouteMeta from './useRouteMeta.js';

const CONTACT_EMAIL = 'hello@nodusai.io';

// Live heating demo: fictional Ashcombe Heating & Gas, answered by Ellie.
const DEMO_PHONE_DISPLAY = '+1 (442) 288-0083';
const DEMO_PHONE_TEL = 'tel:+14422880083';
const DEMO_SITE = 'https://swift-clear-demo.vercel.app';
const DEMO_PROMPTS = [
  "my boiler's stopped working",
  'how much is a new combi?',
  'do you do heat pumps, is there a grant?',
  'can someone come right now?',
];

// Contact form endpoint (Formspree / Resend API route etc.), set VITE_FORM_ENDPOINT in Vercel.
const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || '/api/contact';

// ─── ROUTES (metadata lives in ./seo.js) ────────────────────────────────────
const pageFromPath = pathname => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const hit = Object.entries(ROUTES).find(([, r]) => r.path === clean);
  return hit ? hit[0] : 'notfound';
};

    // ─── TWEAK DEFAULTS (spacious + fast baked in) ────────────────────────────
    const TWEAK_DEFAULTS = {
      headline: "Automate the\nImpossible.",
      accentColor: "#00D4FF",
      heroSubtext: true,
      overlayStrength: 0.72,
      btnRadius: 8,
      noiseTexture: true,
      gridBg: true,
      animSpeed: "fast",
      bodyDensity: "spacious",
      navStyle: "frosted",
    };

    // ─── LOGO ─────────────────────────────────────────────────────────────────
    const NodusLogo = ({ scale = 1, onClick }) => (
      <button onClick={onClick} aria-label="NODUS AI home" style={{ background: 'none', border: 'none', cursor: onClick ? 'pointer' : 'default', padding: 0, display: 'flex', alignItems: 'center' }}>
        <img src="/logo/nodus-ai-logo-white.svg" alt="NODUS AI" width={Math.round(144 * scale)} height={Math.round(20 * scale)} style={{ display: 'block', height: `${20 * scale}px`, width: 'auto' }} />
      </button>
    );

    // ─── ANIMATED HEADING ─────────────────────────────────────────────────────
    const AnimatedHeading = ({ text, delay = 0, charDelay = 28, style = {}, className = '', as: Tag = 'div' }) => {
      const [active, setActive] = useState(false);
      useEffect(() => {
        const t = setTimeout(() => setActive(true), delay);
        return () => clearTimeout(t);
      }, [delay]);
      const lines = text.split('\n');
      const label = text.replace(/\n/g, ' ');
      let idx = 0;
      return (
        <Tag className={className} style={{ position: 'relative', ...style }} aria-label={label}>
          <span className="sr-only">{label}</span>
          {lines.map((line, li) => (
            <div key={li} aria-hidden="true" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
              {line.split('').map((ch, ci) => {
                const i = idx++;
                return (
                  <span key={ci} style={{ display: 'inline-block', whiteSpace: 'pre', transition: `all 0.55s cubic-bezier(0.22,1,0.36,1)`, transitionDelay: `${i * charDelay}ms`, opacity: active ? 1 : 0, transform: active ? 'none' : 'translateX(-12px) translateY(6px)' }}>
                    {ch === ' ' ? ' ' : ch}
                  </span>
                );
              })}
            </div>
          ))}
        </Tag>
      );
    };

    // ─── FADE IN ──────────────────────────────────────────────────────────────
    const FadeIn = ({ children, delay = 0, duration = 800, style = {}, className = '' }) => {
      const [on, setOn] = useState(false);
      useEffect(() => {
        const t = setTimeout(() => setOn(true), delay);
        return () => clearTimeout(t);
      }, [delay]);
      return (
        <div className={className} style={{ transition: `opacity ${duration}ms ease, transform ${duration}ms cubic-bezier(0.22,1,0.36,1)`, opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(10px)', ...style }}>
          {children}
        </div>
      );
    };

    // ─── SCROLL REVEAL ────────────────────────────────────────────────────────
    const ScrollReveal = ({ children, delay = 0, direction = 'up', style = {}, className = '' }) => {
      const ref = useRef(null);
      const [on, setOn] = useState(false);
      useEffect(() => {
        const obs = new IntersectionObserver(([e]) => {
          if (e.isIntersecting) { setTimeout(() => setOn(true), delay); obs.disconnect(); }
        }, { threshold: 0.12 });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
      }, [delay]);
      const t = { up: on ? 'translateY(0)' : 'translateY(28px)', left: on ? 'none' : 'translateX(-28px)', right: on ? 'none' : 'translateX(28px)' };
      return (
        <div ref={ref} className={className} style={{ transition: 'opacity 0.65s cubic-bezier(0.22,1,0.36,1), transform 0.65s cubic-bezier(0.22,1,0.36,1)', opacity: on ? 1 : 0, transform: t[direction] || t.up, ...style }}>
          {children}
        </div>
      );
    };

    // ─── SECTION ─────────────────────────────────────────────────────────────
    const Section = ({ children, style = {} }) => (
      <div className="section" style={{ padding: 'var(--section-pad, 140px) 32px', maxWidth: '1160px', margin: '0 auto', ...style }}>
        {children}
      </div>
    );

    // ─── LABEL ───────────────────────────────────────────────────────────────
    const Label = ({ children }) => (
      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '10px', letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--accent, #00D4FF)', marginBottom: '22px', display: 'flex', alignItems: 'center', gap: '14px' }}>
        <span style={{ width: '20px', height: '1px', background: 'var(--accent, #00D4FF)', display: 'inline-block', flexShrink: 0 }} />
        {children}
      </div>
    );

    // ─── NODE CANVAS ──────────────────────────────────────────────────────────
    const NodeCanvas = () => {
      const canvasRef = useRef(null);
      useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let raf;
        const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
        resize();
        window.addEventListener('resize', resize);
        const nodes = Array.from({ length: 38 }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
        }));
        const draw = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          nodes.forEach(n => {
            n.x += n.vx; n.y += n.vy;
            if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
            if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
          });
          nodes.forEach((a, i) => {
            nodes.slice(i + 1).forEach(b => {
              const d = Math.hypot(a.x - b.x, a.y - b.y);
              if (d < 130) {
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(0,212,255,${(1 - d / 130) * 0.12})`;
                ctx.lineWidth = 0.6;
                ctx.stroke();
              }
            });
          });
          nodes.forEach(n => {
            ctx.beginPath();
            ctx.arc(n.x, n.y, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0,212,255,0.35)';
            ctx.fill();
          });
          raf = requestAnimationFrame(draw);
        };
        draw();
        return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
      }, []);
      return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
    };

    // ─── BUTTONS ──────────────────────────────────────────────────────────────
    const BtnPrimary = ({ children, onClick, style = {}, type = 'button' }) => {
      const [hov, setHov] = useState(false);
      return (
        <button type={type} onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
          style={{ background: hov ? 'rgba(0,212,255,0.82)' : 'var(--accent, #00D4FF)', color: '#06060F', border: 'none', padding: '13px 32px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: "'Space Grotesk',sans-serif", letterSpacing: '0.03em', transition: 'background 0.2s ease', ...style }}>
          {children}
        </button>
      );
    };

    const BtnGhost = ({ children, onClick, style = {} }) => {
      const [hov, setHov] = useState(false);
      return (
        <button onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
          className="liquid-glass"
          style={{ border: '1px solid rgba(255,255,255,0.14)', color: hov ? '#06060F' : 'white', background: hov ? 'rgba(255,255,255,0.92)' : 'transparent', padding: '13px 32px', borderRadius: '8px', fontSize: '14px', fontWeight: 400, cursor: 'pointer', fontFamily: "'Space Grotesk',sans-serif", transition: 'all 0.2s ease', ...style }}>
          {children}
        </button>
      );
    };

    const LinkPrimary = ({ href, children, external = false, onClick, style = {} }) => {
      const [hov, setHov] = useState(false);
      return (
        <a href={href} onClick={onClick} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: hov ? 'rgba(0,212,255,0.82)' : 'var(--accent, #00D4FF)', color: '#06060F', textDecoration: 'none', padding: '13px 32px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, fontFamily: "'Space Grotesk',sans-serif", letterSpacing: '0.03em', transition: 'background 0.2s ease', ...style }}>
          {children}
        </a>
      );
    };

    const LinkGhost = ({ href, children, external = false, onClick, style = {} }) => {
      const [hov, setHov] = useState(false);
      return (
        <a href={href} onClick={onClick} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
          className="liquid-glass"
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.14)', color: hov ? '#06060F' : 'white', background: hov ? 'rgba(255,255,255,0.92)' : 'transparent', textDecoration: 'none', padding: '13px 32px', borderRadius: '8px', fontSize: '14px', fontWeight: 400, fontFamily: "'Space Grotesk',sans-serif", transition: 'all 0.2s ease', ...style }}>
          {children}
        </a>
      );
    };

    const LiveDemoPanel = ({ headingAs: Heading = 'h2', title = 'Hear Ellie live.', compact = false }) => (
      <div className="demo-panel box-pad" id={compact ? 'hear-ellie' : undefined}>
        <Label>Live demo</Label>
        <Heading className="demo-heading">{title}</Heading>
        <p className="demo-lead">
          Never miss a breakdown call again. Ellie answers 24/7 in your company name, qualifies the job, gives guide prices, books the survey, and texts you the details. Gas-emergency calls are handled safely.
        </p>
        <p className="demo-audience">
          Built for heating and boiler businesses across the UK, and for other high-ticket trades such as roofers, driveways, and loft conversions.
        </p>
        <a className="demo-call" href={DEMO_PHONE_TEL}>
          <span className="demo-call-kicker">Tap to call</span>
          <span className="demo-call-title">Call Ellie now</span>
          <span className="demo-call-number">{DEMO_PHONE_DISPLAY}</span>
        </a>
        <p className="demo-note">
          This is a demo line for Ashcombe Heating &amp; Gas, a sample heating company. Ellie answers as Ashcombe, not as NODUS. If a caller reports a gas smell, she treats it as an emergency and directs them to the National Gas Emergency Service on 0800 111 999.
        </p>
        <div className="demo-prompts">
          <div className="demo-prompts-label">Try saying</div>
          <ul>
            {DEMO_PROMPTS.map(prompt => (
              <li key={prompt}>“{prompt}”</li>
            ))}
          </ul>
        </div>
        <div className="demo-actions">
          <LinkPrimary href={DEMO_SITE} external>View the Ashcombe demo site</LinkPrimary>
          {compact && <LinkGhost href="/demo">Open the demo page</LinkGhost>}
        </div>
      </div>
    );

    // ─── MARQUEE ──────────────────────────────────────────────────────────────
    const Marquee = () => {
      const items = ['AI Receptionists', 'Missed-call text-back', 'Quote & booking bots', 'Heating & boiler firms', 'UK high-ticket trades', 'After-hours answering', 'Job booking', 'Text the details'];
      const repeated = [...items, ...items, ...items];
      return (
        <div style={{ overflow: 'hidden', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '18px 0', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', animation: 'marquee 32s linear infinite', whiteSpace: 'nowrap' }}>
            {repeated.map((item, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '20px', padding: '0 32px', fontFamily: "'Space Mono',monospace", fontSize: '11px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.62)' }}>
                {item}
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--accent, #00D4FF)', display: 'inline-block', opacity: 0.55 }} />
              </span>
            ))}
          </div>
          <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-33.33%) } }`}</style>
        </div>
      );
    };

    // ─── STAT CARD ────────────────────────────────────────────────────────────
    const StatCard = ({ value, label, sub, delay }) => (
      <ScrollReveal delay={delay}>
        <div style={{ padding: '40px 36px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ fontSize: 'clamp(42px,5vw,64px)', fontWeight: 700, letterSpacing: '-0.05em', lineHeight: 1, marginBottom: '10px', color: 'white' }}>{value}</div>
          <div style={{ fontSize: '15px', fontWeight: 500, color: 'rgba(255,255,255,0.72)', marginBottom: '6px' }}>{label}</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.5 }}>{sub}</div>
        </div>
      </ScrollReveal>
    );

    // ─── PROCESS STEP ─────────────────────────────────────────────────────────
    const ProcessStep = ({ num, title, body, delay }) => (
      <ScrollReveal delay={delay}>
        <div style={{ display: 'flex', gap: '28px', paddingBottom: '44px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ flexShrink: 0, width: '44px', height: '44px', borderRadius: '50%', border: '1px solid rgba(0,212,255,0.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Space Mono',monospace", fontSize: '11px', color: 'var(--accent, #00D4FF)', marginTop: '3px' }}>{num}</div>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, letterSpacing: '-0.02em', marginBottom: '10px' }}>{title}</h3>
            <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.62)', lineHeight: 1.76, maxWidth: '480px' }}>{body}</p>
          </div>
        </div>
      </ScrollReveal>
    );

    const HoverCard = ({ s, delay, setPage, accentColor }) => {
      const [hov, setHov] = useState(false);
      return (
        <ScrollReveal delay={delay}>
          <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
            onClick={() => setPage('services')}
            className="card-pad"
            style={{ padding: '48px 44px', background: hov ? 'rgba(0,212,255,0.04)' : 'rgba(6,6,20,0.8)', transition: 'background 0.3s', cursor: 'pointer', minHeight: '220px', height: '100%' }}>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '10px', color: accentColor || 'var(--accent, #00D4FF)', letterSpacing: '0.2em', marginBottom: '22px', opacity: 0.85 }}>{s.n}</div>
            <h3 style={{ fontSize: 'clamp(18px,2vw,23px)', fontWeight: 600, letterSpacing: '-0.025em', marginBottom: '14px', transition: 'color 0.2s', color: hov ? 'white' : 'rgba(255,255,255,0.9)' }}>{s.t}</h3>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.62)', lineHeight: 1.72 }}>{s.d}</p>
          </div>
        </ScrollReveal>
      );
    };

    // ─── HOME PAGE ────────────────────────────────────────────────────────────
    const HomePage = ({ setPage, headline, heroSubtext, overlayStrength, btnRadius, accentColor }) => {
      const overlayA = overlayStrength || 0.72;
      const r = btnRadius !== undefined ? btnRadius : 8;
      return (
        <div>
          {/* Hero */}
          <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
            <video autoPlay loop muted playsInline preload="metadata" poster="/hero-poster.jpg" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}>
              <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_084718_72a17915-4964-4059-afcd-22d59399b72e.mp4" type="video/mp4" />
            </video>
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to bottom, rgba(6,6,20,${overlayA * 0.65}) 0%, rgba(6,6,20,${overlayA * 0.24}) 45%, rgba(6,6,20,${overlayA}) 100%)`, zIndex: 1 }} />
            <div style={{ position: 'relative', zIndex: 2, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '120px 28px 160px' }}>
              <FadeIn delay={80} duration={600}>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '10px', letterSpacing: '0.28em', color: accentColor || 'var(--accent, #00D4FF)', marginBottom: '36px', textTransform: 'uppercase' }}>
                  AI Receptionists · Heating &amp; high-ticket trades · United Kingdom
                </div>
              </FadeIn>
              <AnimatedHeading as="h1" text={headline} delay={220} charDelay={28}
                style={{ fontSize: 'clamp(48px,8.5vw,100px)', fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.02, marginBottom: '32px', textWrap: 'balance' }} />
              {heroSubtext !== false && (
                <FadeIn delay={1100} duration={900} style={{ maxWidth: '640px', marginBottom: '44px' }}>
                  <p style={{ fontSize: 'clamp(15px,1.8vw,19px)', color: 'rgba(255,255,255,0.7)', lineHeight: 1.65, fontWeight: 300 }}>
                    NODUS AI builds AI receptionists for UK heating, boiler, and high-ticket trade businesses. They answer every call, quote and book jobs, and text you the details.
                  </p>
                </FadeIn>
              )}
              <FadeIn delay={1500} duration={900}>
                <div className="hero-ctas" style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <LinkPrimary href="/demo" onClick={e => { e.preventDefault(); setPage('demo'); }} style={{ borderRadius: r }}>Hear Ellie live</LinkPrimary>
                  <LinkGhost href="/contact" onClick={e => { e.preventDefault(); setPage('contact'); }} style={{ borderRadius: r }}>Get in Touch</LinkGhost>
                </div>
              </FadeIn>
            </div>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0 24px 44px', display: 'flex', justifyContent: 'center', zIndex: 2 }}>
              <FadeIn delay={1900} duration={1000}>
                <div className="liquid-glass hero-pill" style={{ padding: '11px 28px', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <p style={{ fontFamily: "'Space Mono',monospace", fontSize: 'clamp(11px,1.2vw,14px)', fontWeight: 400, letterSpacing: '0.14em', color: 'rgba(255,255,255,0.72)', textTransform: 'uppercase' }}>
                    Answer &nbsp;·&nbsp; Quote &nbsp;·&nbsp; Book
                  </p>
                </div>
              </FadeIn>
            </div>
          </div>

          {/* Marquee */}
          <Marquee />

          {/* Live demo */}
          <Section style={{ paddingTop: '72px', paddingBottom: '40px' }}>
            <ScrollReveal>
              <LiveDemoPanel compact />
            </ScrollReveal>
          </Section>

          {/* What we do */}
          <Section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '60px', flexWrap: 'wrap', gap: '24px' }}>
              <ScrollReveal>
                <Label>What We Do</Label>
                <h2 style={{ fontSize: 'clamp(28px,4vw,52px)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.08, maxWidth: '520px' }}>
                  Answer the call.<br />Book the job.
                </h2>
              </ScrollReveal>
              <ScrollReveal delay={100}>
                <button onClick={() => setPage('services')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.62)', fontSize: '13px', fontFamily: "'Space Grotesk',sans-serif", display: 'flex', alignItems: 'center', gap: '8px', transition: 'color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.85)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.62)'}>
                  View all services <span style={{ fontSize: '16px' }}>→</span>
                </button>
              </ScrollReveal>
            </div>

            <div className="grid-cards" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px', background: 'rgba(255,255,255,0.06)', borderRadius: '14px', overflow: 'hidden', marginBottom: '100px' }}>
              {[
                { n: '01', t: 'AI Receptionist', d: 'Answers every call, takes the job details, and keeps working while you are on site.' },
                { n: '02', t: 'Missed-call text-back', d: 'When a call is missed, the customer gets a text and you get the details.' },
                { n: '03', t: 'Quote & booking bots', d: 'Quotes the job and books it in, without a queue of callbacks.' },
                { n: '04', t: 'Workflow Automation', d: 'The handoffs around the call, the quote, and the booking, running without chasing.' },
              ].map((s, i) => (
                  <HoverCard key={i} delay={i * 60} s={s} setPage={setPage} accentColor={accentColor} />
              ))}
            </div>

            {/* Stats */}
            <div style={{ marginBottom: '100px' }}>
              <ScrollReveal><div className="glow-line" style={{ marginBottom: '72px' }} /></ScrollReveal>
              <div className="grid-3col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                <StatCard value="100%" label="Custom-built" sub="Built around how your business actually takes work. No generic call script." delay={0} />
                <StatCard value="24/7" label="On the phone" sub="Answers when you are on a job, on site, or closed for the day." delay={80} />
                <StatCard value="0→1" label="Full lifecycle" sub="From the first conversation through go-live and ongoing support." delay={160} />
              </div>
            </div>

            {/* Manifesto */}
            <ScrollReveal>
              <div className="box-pad" style={{ padding: '72px 64px', borderRadius: '16px', background: 'linear-gradient(135deg, rgba(0,212,255,0.05) 0%, rgba(6,6,20,0) 60%)', border: '1px solid rgba(0,212,255,0.1)', marginBottom: '100px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)' }} />
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '10px', color: accentColor || 'var(--accent, #00D4FF)', letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: '28px' }}>Our Belief</div>
                <blockquote style={{ fontSize: 'clamp(22px,3vw,38px)', fontWeight: 500, letterSpacing: '-0.03em', lineHeight: 1.38, color: 'rgba(255,255,255,0.82)', maxWidth: '760px', fontStyle: 'normal' }}>
                  "A missed call is a missed job. The businesses that answer every time, and book the work, are the ones that keep it."
                </blockquote>
              </div>
            </ScrollReveal>

            {/* Process teaser */}
            <div style={{ marginBottom: '100px' }}>
              <ScrollReveal>
                <Label>How We Work</Label>
                <h2 style={{ fontSize: 'clamp(28px,4vw,52px)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.08, marginBottom: '60px', maxWidth: '520px' }}>Four steps.<br />One system.</h2>
              </ScrollReveal>
              <div className="grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
                {[
                  { n: '01', t: 'Discover', b: 'We learn how calls come in, how you quote, and where jobs slip away.' },
                  { n: '02', t: 'Design', b: 'We map the system architecture: inputs, outputs, decision points, and integration touchpoints.' },
                  { n: '03', t: 'Build', b: 'We engineer the automation with production-grade reliability, monitoring, and error handling.' },
                  { n: '04', t: 'Deploy & Support', b: "We go live together, then stay close. Ongoing support isn't an afterthought — it's part of the engagement." },
                ].map((s, i) => (
                  <ProcessStep key={i} num={s.n} title={s.t} body={s.b} delay={i * 70} />
                ))}
              </div>
            </div>

            {/* CTA banner */}
            <ScrollReveal>
              <div className="box-pad" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '32px', flexWrap: 'wrap', padding: '52px 60px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
                <div>
                  <h2 style={{ fontSize: 'clamp(22px,3vw,38px)', fontWeight: 700, letterSpacing: '-0.035em', marginBottom: '10px' }}>Ready to automate?</h2>
                  <p style={{ color: 'rgba(255,255,255,0.62)', fontSize: '15px' }}>A single conversation is all it takes to get started.</p>
                </div>
                <BtnPrimary onClick={() => setPage('contact')} style={{ borderRadius: r, flexShrink: 0 }}>Get in Touch</BtnPrimary>
              </div>
            </ScrollReveal>
          </Section>
        </div>
      );
    };

    // ─── ABOUT PAGE ───────────────────────────────────────────────────────────
    const AboutPage = ({ setPage }) => (
      <div style={{ paddingTop: '90px' }}>
        <div style={{ minHeight: '62vh', display: 'flex', alignItems: 'center', padding: '80px 32px', position: 'relative', overflow: 'hidden' }}>
          <div className="grid-bg" style={{ position: 'absolute', inset: 0 }} />
          <NodeCanvas />
          <div style={{ maxWidth: '1160px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>
            <ScrollReveal><Label>About NODUS</Label></ScrollReveal>
            <ScrollReveal delay={80}>
              <h1 style={{ fontSize: 'clamp(36px,6vw,78px)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.06, maxWidth: '780px' }}>
                We find the critical<br /><span style={{ color: 'var(--accent, #00D4FF)' }}>nodes</span> in your business.
              </h1>
            </ScrollReveal>
            <ScrollReveal delay={180}>
              <p style={{ fontSize: 'clamp(16px,2vw,22px)', color: 'rgba(255,255,255,0.62)', lineHeight: 1.65, maxWidth: '580px', marginTop: '28px', fontWeight: 300 }}>
                A UK practice building AI receptionists for heating, boiler, and high-ticket trade businesses. Precise, considered, and allergic to unnecessary complexity.
              </p>
            </ScrollReveal>
          </div>
        </div>

        <Section>
          <div className="grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'start', marginBottom: '90px' }}>
            <ScrollReveal>
              <p style={{ fontSize: '20px', lineHeight: 1.72, color: 'rgba(255,255,255,0.72)', fontWeight: 300 }}>
                We find them. We rebuild them. We make them intelligent.
              </p>
            </ScrollReveal>
            <ScrollReveal delay={120}>
              <p style={{ fontSize: '16px', lineHeight: 1.82, color: 'rgba(255,255,255,0.62)', marginBottom: '22px' }}>
                We work with owners and operators across the United Kingdom who are done losing jobs to missed calls. The next advantage is not another hire. It is a receptionist that answers, quotes, books, and texts you the details.
              </p>
              <p style={{ fontSize: '16px', lineHeight: 1.82, color: 'rgba(255,255,255,0.62)' }}>
                Our approach is precise and considered. We don't deploy technology for its own sake. Every system has a clear job: answer the call, capture the work, and give your team the time to do it.
              </p>
            </ScrollReveal>
          </div>

          <div className="glow-line" style={{ marginBottom: '90px' }} />

          <ScrollReveal style={{ marginBottom: '20px' }}>
            <Label>What We Stand For</Label>
            <h2 style={{ fontSize: 'clamp(26px,3.5vw,48px)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.1, marginBottom: '52px' }}>Three principles.<br />No exceptions.</h2>
          </ScrollReveal>
          <div className="grid-3col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px', marginBottom: '90px' }}>
            {[
              { num: '01', title: 'Precision', body: "We build with intention. Every automation is designed with clear inputs, defined outputs, and robust error handling. Nothing ships until we'd trust it ourselves." },
              { num: '02', title: 'Depth', body: "We go beyond surface-level implementations. Our systems are maintainable, scalable, and built to evolve with your business — not against it." },
              { num: '03', title: 'Partnership', body: "We work as an extension of your team, not as a vendor. Your constraints and goals define how we work. We succeed when you succeed." },
            ].map((v, i) => (
              <ScrollReveal key={i} delay={i * 90}>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '30px' }}>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '10px', color: 'var(--accent, #00D4FF)', letterSpacing: '0.2em', marginBottom: '18px' }}>{v.num}</div>
                  <h3 style={{ fontSize: '21px', fontWeight: 600, marginBottom: '12px', letterSpacing: '-0.02em' }}>{v.title}</h3>
                  <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.62)', lineHeight: 1.76 }}>{v.body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <div className="glow-line" style={{ marginBottom: '90px' }} />

          <ScrollReveal style={{ marginBottom: '20px' }}>
            <Label>Our Approach</Label>
            <h2 style={{ fontSize: 'clamp(26px,3.5vw,48px)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.1, marginBottom: '52px' }}>How we think<br />about AI.</h2>
          </ScrollReveal>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0', marginBottom: '90px' }}>
            {[
              { t: 'Automation is infrastructure, not a feature.', b: "The most valuable AI systems aren't the flashiest ones — they're the ones that run quietly in the background, handling thousands of decisions per day without anyone noticing. We build for reliability, not demo-ability." },
              { t: 'Most AI projects fail at the handoff.', b: "Technology is rarely the problem. Poorly defined requirements, lack of stakeholder alignment, and systems that weren't designed to be maintained — these are the real risks. We invest heavily in the unglamorous parts." },
              { t: "The best system is the one you'll actually use.", b: "Complexity is the enemy of adoption. We design automation that fits how your team already works — not systems that require your team to change to accommodate the technology." },
            ].map((item, i) => (
              <ScrollReveal key={i} delay={i * 80}>
                <div className="approach-row" style={{ padding: '44px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '60px', alignItems: 'start' }}>
                  <h3 style={{ fontSize: 'clamp(18px,2vw,24px)', fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1.3, color: 'rgba(255,255,255,0.88)' }}>{item.t}</h3>
                  <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.62)', lineHeight: 1.78 }}>{item.b}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '24px', borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '48px' }}>
              <p style={{ fontSize: '22px', fontWeight: 500, letterSpacing: '-0.02em', color: 'rgba(255,255,255,0.8)', maxWidth: '460px' }}>Ready to explore what's possible?</p>
              <BtnPrimary onClick={() => setPage('contact')}>Get in Touch</BtnPrimary>
            </div>
          </ScrollReveal>
        </Section>
      </div>
    );

    const SvcRow = ({ s, i, last }) => {
      const [hov, setHov] = useState(false);
      return (
        <ScrollReveal delay={i * 70}>
          <div className="svc-row"
            onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
            style={{ display: 'grid', gridTemplateColumns: '72px 1fr 210px', gap: '40px', padding: '44px 44px', borderBottom: last ? 'none' : '1px solid rgba(255,255,255,0.06)', background: hov ? 'rgba(0,212,255,0.035)' : 'rgba(6,6,20,0.55)', transition: 'background 0.3s ease' }}>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '11px', color: 'var(--accent, #00D4FF)', letterSpacing: '0.12em', paddingTop: '5px' }}>{s.num}</div>
            <div>
              <h2 style={{ fontSize: 'clamp(20px,2.2vw,27px)', fontWeight: 600, letterSpacing: '-0.025em', marginBottom: '14px' }}>{s.title}</h2>
              <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.66)', lineHeight: 1.78, maxWidth: '540px' }}>{s.desc}</p>
            </div>
            <div className="svc-tags" style={{ display: 'flex', flexDirection: 'column', gap: '9px', paddingTop: '4px' }}>
              {s.tags.map((t, j) => (
                <span key={j} style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)', fontFamily: "'Space Mono',monospace", letterSpacing: '0.04em', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{t}</span>
              ))}
            </div>
          </div>
        </ScrollReveal>
      );
    };

    // ─── SERVICES PAGE ────────────────────────────────────────────────────────
    const ServicesPage = ({ setPage }) => {
      const svcs = [
        { num: '01', title: 'AI Receptionist', desc: "Answers every call for UK heating, boiler, and high-ticket trade businesses. It takes the job, speaks like part of the team, and texts you the details.", tags: ['Call answering', 'Job details', 'After hours', 'Text the details'] },
        { num: '02', title: 'Missed-call text-back', desc: "When you can't pick up, the customer still hears back. A text goes out, the enquiry is captured, and you get what they needed.", tags: ['Missed calls', 'SMS follow-up', 'Lead capture', 'Same day'] },
        { num: '03', title: 'Quote & booking bots', desc: "Quotes the job and books it in from the conversation. Less phone tag, and a shorter gap between the enquiry and the diary.", tags: ['Quotes', 'Bookings', 'Diary', 'Confirmations'] },
        { num: '04', title: 'Workflow Automation', desc: "End-to-end automation of complex, multi-step business processes. We map your operations, identify maximum points of leverage, and deploy systems that run without human intervention — around the clock.", tags: ['Process mapping', 'API orchestration', 'Error handling', 'Monitoring'] },
        { num: '05', title: 'AI Agent Development', desc: "Custom autonomous agents that reason, plan, and act. From customer-facing assistants to back-office operations agents, we build AI that makes decisions — not just predictions.", tags: ['LLM agents', 'Multi-agent systems', 'Tool use', 'Memory & context'] },
        { num: '06', title: 'LLM Integration', desc: "Embedding large language model intelligence into your existing products, platforms, and pipelines with precision engineering. We handle the full stack so your team doesn't have to.", tags: ['RAG systems', 'Fine-tuning', 'Prompt engineering', 'Evaluation'] },
        { num: '07', title: 'Data & Intelligence', desc: "Transforming raw, scattered data into structured operational intelligence. Pipelines, dashboards, and predictive systems that give leadership the clarity to act decisively — not retrospectively.", tags: ['Data pipelines', 'Analytics', 'Forecasting', 'Automated reporting'] },
        { num: '08', title: 'Web Design & Development', desc: "High-performance websites and web applications built with the same precision we apply to everything else. From marketing sites to complex product interfaces — designed to convert, built to last.", tags: ['UI/UX design', 'Frontend development', 'CMS integration', 'Performance'] },
      ];

      return (
        <div style={{ paddingTop: '90px' }}>
          <div style={{ minHeight: '52vh', display: 'flex', alignItems: 'center', padding: '80px 32px', position: 'relative', overflow: 'hidden' }}>
            <div className="grid-bg" style={{ position: 'absolute', inset: 0 }} />
            <NodeCanvas />
            <div style={{ maxWidth: '1160px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>
              <ScrollReveal><Label>What We Build</Label></ScrollReveal>
              <ScrollReveal delay={80}>
                <h1 style={{ fontSize: 'clamp(36px,6vw,78px)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.06, maxWidth: '680px' }}>
                  Systems that work<br />while you sleep.
                </h1>
              </ScrollReveal>
              <ScrollReveal delay={180}>
                <p style={{ fontSize: 'clamp(15px,1.8vw,20px)', color: 'rgba(255,255,255,0.62)', maxWidth: '520px', marginTop: '24px', fontWeight: 300, lineHeight: 1.65 }}>
                  AI receptionists, missed-call text-back, and quote and booking bots for UK heating, boiler, and high-ticket trade businesses. Workflow automation sits underneath, for everything around the call.
                </p>
              </ScrollReveal>
            </div>
          </div>

          <Section>
            <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', overflow: 'hidden', marginBottom: '90px' }}>
              {svcs.map((s, i) => <SvcRow key={i} s={s} i={i} last={i === svcs.length - 1} />)}
            </div>

            <div style={{ marginBottom: '90px' }}>
              <ScrollReveal>
                <Label>The Process</Label>
                <h2 style={{ fontSize: 'clamp(26px,3.5vw,48px)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.1, marginBottom: '52px' }}>From conversation<br />to production.</h2>
              </ScrollReveal>
              <div className="grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 60px' }}>
                {[
                  { n: '01', t: 'Discovery', b: 'We begin every engagement with deep listening. We want to understand the business, the people, and the current state before we suggest anything.' },
                  { n: '02', t: 'Architecture', b: 'We design the system on paper before we write a line of code — mapping every integration, decision branch, and failure mode.' },
                  { n: '03', t: 'Build & Test', b: "We build in iterations with your team involved throughout. Every system is tested against real conditions, not just happy paths." },
                  { n: '04', t: 'Deploy & Maintain', b: "We go live with you and stay available. Monitoring, alerts, updates — we handle it all so you don't have to think about infrastructure." },
                ].map((s, i) => (
                  <ProcessStep key={i} num={s.n} title={s.t} body={s.b} delay={i * 70} />
                ))}
              </div>
            </div>

            <ScrollReveal style={{ marginBottom: '90px' }}>
              <div className="box-pad" style={{ padding: '52px 56px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)' }}>
                <Label>Technology</Label>
                <h3 style={{ fontSize: '24px', fontWeight: 600, letterSpacing: '-0.025em', marginBottom: '24px' }}>We work with the full stack.</h3>
                <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.62)', lineHeight: 1.76, maxWidth: '620px', marginBottom: '36px' }}>
                  We're technology-agnostic. We choose the right tools for your specific situation — not the ones we happen to have experience with. That said, we have deep expertise across the major AI platforms, cloud infrastructure providers, and automation frameworks.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {['OpenAI', 'Anthropic', 'Google Gemini', 'LangChain', 'LlamaIndex', 'AWS', 'Azure', 'GCP', 'n8n', 'Make', 'Zapier', 'Supabase', 'Pinecone', 'Weaviate'].map((tech, i) => (
                    <span key={i} style={{ padding: '7px 16px', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '12px', color: 'rgba(255,255,255,0.62)', fontFamily: "'Space Mono',monospace", letterSpacing: '0.04em' }}>{tech}</span>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <div className="box-pad" style={{ padding: '60px', borderRadius: '14px', border: '1px solid rgba(0,212,255,0.14)', background: 'rgba(0,212,255,0.03)', textAlign: 'center' }}>
                <h3 style={{ fontSize: 'clamp(22px,2.5vw,32px)', fontWeight: 600, letterSpacing: '-0.03em', marginBottom: '14px' }}>Have something specific in mind?</h3>
                <p style={{ color: 'rgba(255,255,255,0.62)', marginBottom: '32px', fontSize: '15px', lineHeight: 1.65 }}>Every engagement starts with a conversation. No pitch, no pressure — just an honest discussion about your situation.</p>
                <BtnPrimary onClick={() => setPage('contact')}>Get in Touch</BtnPrimary>
              </div>
            </ScrollReveal>
          </Section>
        </div>
      );
    };

    // ─── WORK PAGE ────────────────────────────────────────────────────────────
    const WorkPage = ({ setPage }) => (
      <div style={{ paddingTop: '90px' }}>
        <div style={{ minHeight: '52vh', display: 'flex', alignItems: 'center', padding: '80px 32px', position: 'relative', overflow: 'hidden' }}>
          <div className="grid-bg" style={{ position: 'absolute', inset: 0 }} />
          <NodeCanvas />
          <div style={{ maxWidth: '1160px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>
            <ScrollReveal><Label>Selected Work</Label></ScrollReveal>
            <ScrollReveal delay={80}>
              <h1 style={{ fontSize: 'clamp(36px,6vw,78px)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.06 }}>Case studies.</h1>
            </ScrollReveal>
            <ScrollReveal delay={180}>
              <p style={{ fontSize: 'clamp(15px,1.8vw,20px)', color: 'rgba(255,255,255,0.62)', maxWidth: '500px', marginTop: '22px', fontWeight: 300, lineHeight: 1.65 }}>
                Detailed case studies are in preparation. Each engagement is different — we'll document the most instructive ones here.
              </p>
            </ScrollReveal>
          </div>
        </div>
        <Section>
          <article className="box-pad" style={{ marginBottom: '28px', padding: '44px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent, #00D4FF)', marginBottom: '18px' }}>Demo build</div>
            <h2 style={{ fontSize: 'clamp(26px,3vw,40px)', fontWeight: 700, letterSpacing: '-0.035em', marginBottom: '14px' }}>Ashcombe Heating &amp; Gas</h2>
            <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.66)', lineHeight: 1.75, maxWidth: '640px', marginBottom: '28px' }}>
              A demo AI receptionist and quote/booking system built for a sample UK heating and boiler firm. Ellie answers as Ashcombe, qualifies the job, gives guide prices, books the survey, and texts the details. This is a demonstration of the product, not a paying client engagement, so there are no results to report.
            </p>
            <div className="demo-actions">
              <LinkPrimary href="/demo" onClick={e => { e.preventDefault(); setPage('demo'); }}>Hear Ellie live</LinkPrimary>
              <LinkGhost href={DEMO_SITE} external>View the Ashcombe demo site</LinkGhost>
            </div>
          </article>
          <div style={{ padding: '52px 40px', borderRadius: '14px', border: '1px solid rgba(0,212,255,0.14)', background: 'rgba(0,212,255,0.03)', textAlign: 'center' }}>
            <h3 style={{ fontSize: 'clamp(20px,2.4vw,28px)', fontWeight: 600, letterSpacing: '-0.03em', marginBottom: '12px' }}>Want to hear it on a real call?</h3>
            <p style={{ color: 'rgba(255,255,255,0.64)', marginBottom: '28px', fontSize: '15px', lineHeight: 1.65 }}>Call the demo line, or we can walk you through a working system built for a business like yours.</p>
            <div className="demo-actions" style={{ justifyContent: 'center' }}>
              <LinkPrimary href={DEMO_PHONE_TEL}>Call Ellie now</LinkPrimary>
              <BtnPrimary onClick={() => setPage('contact')}>Book a Demo</BtnPrimary>
            </div>
          </div>
        </Section>
      </div>
    );

    const FaqItem = ({ item, i }) => {
      const [open, setOpen] = useState(false);
      return (
        <ScrollReveal delay={i * 60}>
          <div style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <button aria-expanded={open} onClick={() => setOpen(o => !o)} style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 0', textAlign: 'left', gap: '20px' }}>
              <span style={{ fontSize: '16px', fontWeight: 500, color: 'rgba(255,255,255,0.88)', fontFamily: "'Space Grotesk',sans-serif", lineHeight: 1.4 }}>{item.q}</span>
              <span style={{ color: 'var(--accent, #00D4FF)', fontSize: '20px', flexShrink: 0, transition: 'transform 0.25s', transform: open ? 'rotate(45deg)' : 'none', display: 'inline-block' }}>+</span>
            </button>
            {open && (
              <div style={{ paddingBottom: '24px', paddingRight: '40px' }}>
                <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.64)', lineHeight: 1.76 }}>{item.a}</p>
              </div>
            )}
          </div>
        </ScrollReveal>
      );
    };

    // ─── CONTACT PAGE ─────────────────────────────────────────────────────────
    const ContactPage = () => {
      const [form, setForm] = useState({ name: '', email: '', company: '', message: '', website: '' });
      const [sent, setSent] = useState(false);
      const [status, setStatus] = useState('idle'); // idle | sending | error
      const onSubmit = async e => {
        e.preventDefault();
        if (!FORM_ENDPOINT) {
          // No backend configured yet: hand off to the visitor's mail client instead of pretending it was sent.
          const body = `${form.message}\n\n${form.name}${form.company ? ` (${form.company})` : ''}\n${form.email}`;
          window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Enquiry from nodusai.io')}&body=${encodeURIComponent(body)}`;
          return;
        }
        setStatus('sending');
        try {
          const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(form) });
          if (!res.ok) throw new Error(String(res.status));
          setSent(true); setStatus('idle');
        } catch { setStatus('error'); }
      };
      const inp = { width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '8px', padding: '13px 16px', color: 'white', fontSize: '15px', fontFamily: "'Space Grotesk',sans-serif", outline: 'none', transition: 'border-color 0.2s' };
      const focus = e => e.target.style.borderColor = 'rgba(0,212,255,0.4)';
      const blur = e => e.target.style.borderColor = 'rgba(255,255,255,0.09)';

      return (
        <div style={{ paddingTop: '90px' }}>
          <div style={{ minHeight: '44vh', display: 'flex', alignItems: 'center', padding: '80px 32px', position: 'relative', overflow: 'hidden' }}>
            <div className="grid-bg" style={{ position: 'absolute', inset: 0 }} />
            <NodeCanvas />
            <div style={{ maxWidth: '1160px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>
              <ScrollReveal><Label>Get in Touch</Label></ScrollReveal>
              <ScrollReveal delay={80}>
                <h1 style={{ fontSize: 'clamp(36px,6vw,78px)', fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.06 }}>Let's talk.</h1>
              </ScrollReveal>
            </div>
          </div>

          <Section>
            <div className="grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'start', marginBottom: '90px' }}>
              <ScrollReveal>
                <p style={{ fontSize: '19px', lineHeight: 1.7, color: 'rgba(255,255,255,0.7)', fontWeight: 300, marginBottom: '52px' }}>
                  Tell us how calls come in and where the jobs get lost. An AI receptionist, missed-call text-back, or booking bot for your UK heating or high-ticket trade business starts with that conversation.
                </p>
                {[['EMAIL', CONTACT_EMAIL, `mailto:${CONTACT_EMAIL}`], ['LOCATION', 'United Kingdom', null]].map(([lbl, val, href]) => (
                  <div key={lbl} style={{ marginBottom: '32px' }}>
                    <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '9px', color: 'var(--accent, #00D4FF)', letterSpacing: '0.24em', marginBottom: '8px' }}>{lbl}</div>
                    {href ? <a href={href} style={{ color: 'rgba(255,255,255,0.65)', textDecoration: 'none', fontSize: '16px' }}>{val}</a> : <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '16px' }}>{val}</span>}
                  </div>
                ))}
              </ScrollReveal>

              <ScrollReveal delay={140}>
                {sent ? (
                  <div className="liquid-glass" style={{ padding: '64px 48px', borderRadius: '14px', textAlign: 'center' }}>
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" style={{ margin: '0 auto 20px', display: 'block' }}>
                      <circle cx="20" cy="20" r="19" stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
                      <polyline points="12,20 18,26 28,14" stroke="#00D4FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                    <h3 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '10px' }}>Message received.</h3>
                    <p style={{ color: 'rgba(255,255,255,0.62)', fontSize: '14px' }}>We'll be in touch shortly.</p>
                  </div>
                ) : (
                  <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {[['text', 'Your name', 'name'], ['email', 'Email address', 'email'], ['text', 'Company (optional)', 'company']].map(([type, ph, key]) => (
                      <input key={key} type={type} name={key} aria-label={ph} autoComplete={key === 'company' ? 'organization' : key} placeholder={ph} required={key !== 'company'} value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} onFocus={focus} onBlur={blur} style={inp} />
                    ))}
                    <textarea name="message" aria-label="What are you working on?" placeholder="What are you working on?" required rows={5} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} onFocus={focus} onBlur={blur} style={{ ...inp, resize: 'vertical' }} />
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={e => setForm(p => ({ ...p, website: e.target.value }))} style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }} />
                    <BtnPrimary type="submit" style={{ width: '100%', padding: '15px', opacity: status === 'sending' ? 0.7 : 1 }}>{status === 'sending' ? 'Sending…' : 'Send Message'}</BtnPrimary>
                    {status === 'error' && <p role="alert" style={{ color: '#ff8a8a', fontSize: '14px' }}>Something went wrong. Please email {CONTACT_EMAIL} directly.</p>}
                  </form>
                )}
              </ScrollReveal>
            </div>

            {/* FAQ */}
            <div>
              <ScrollReveal>
                <Label>Common Questions</Label>
                <h2 style={{ fontSize: 'clamp(24px,3vw,42px)', fontWeight: 700, letterSpacing: '-0.035em', marginBottom: '48px' }}>Before you reach out.</h2>
              </ScrollReveal>
              {[
                { q: "What size companies do you work with?", a: "UK heating, boiler, and high-ticket trade businesses of different sizes — a small firm losing jobs to missed calls, or a larger operation whose diary needs to fill itself. What matters is a clear problem and the will to fix it properly." },
                { q: "Can I hear the receptionist before we talk?", a: "Yes. Call Ellie on the demo line at +1 (442) 288-0083. She answers as Ashcombe Heating & Gas, a sample heating company, so you can hear how a breakdown, a new boiler quote, or a heat pump inquiry is handled." },
                { q: "How long does a typical project take?", a: "It depends entirely on scope. A focused single-workflow automation might take 2–4 weeks from discovery to deployment. A broader multi-system integration engagement could run 2–3 months. We'll give you a realistic timeline before we start." },
                { q: "Do you offer ongoing support after deployment?", a: "Yes, and we think it's essential. AI systems need monitoring, tuning, and occasional updates as your business evolves. We offer ongoing support arrangements and won't disappear after the first deploy." },
                { q: "What if we don't know exactly what we need?", a: "That's the most common starting point. A discovery call helps us understand your situation and identify the highest-leverage opportunities. You'll leave with clarity on what's possible and what we'd recommend — with no obligation." },
              ].map((item, i) => <FaqItem key={i} item={item} i={i} />)}

            </div>
          </Section>
        </div>
      );
    };

    // ─── NAV ──────────────────────────────────────────────────────────────────
    const Nav = ({ page, setPage, accentColor, navStyle }) => {
      const [scrolled, setScrolled] = useState(false);
      const [mobileOpen, setMobileOpen] = useState(false);
      useEffect(() => {
        const h = () => setScrolled(window.scrollY > 30);
        window.addEventListener('scroll', h, { passive: true });
        return () => window.removeEventListener('scroll', h);
      }, []);
      const links = [{ label: 'Demo', id: 'demo' }, { label: 'About', id: 'about' }, { label: 'Services', id: 'services' }, { label: 'Work', id: 'work' }];
      const go = id => { setPage(id); setMobileOpen(false); };
      const frosted = navStyle !== 'minimal';

      return (
        <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, padding: '16px 24px' }}>
          <div className={(scrolled && frosted) ? 'liquid-glass' : ''} style={{ maxWidth: '1160px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: scrolled ? '10px 22px' : '0', borderRadius: '12px', transition: 'padding 0.35s ease' }}>
            <NodusLogo onClick={() => go('home')} />
            <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '36px' }}>
              {links.map(l => {
                const active = page === l.id;
                return (
                  <a key={l.id} href={ROUTES[l.id].path} onClick={e => { e.preventDefault(); go(l.id); }} className="nav-link" aria-current={active ? 'page' : undefined}
                    style={{ textDecoration: 'none', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0', fontFamily: "'Space Grotesk',sans-serif", fontSize: '14px', fontWeight: 400, letterSpacing: '0.01em', color: active ? (accentColor || 'var(--accent, #00D4FF)') : 'rgba(255,255,255,0.72)', transition: 'color 0.2s ease', borderBottom: active ? `1px solid ${accentColor || '#00D4FF'}80` : '1px solid transparent' }}>
                    {l.label}
                  </a>
                );
              })}
              <a href={DEMO_PHONE_TEL}
                style={{ background: accentColor || 'var(--accent, #00D4FF)', color: '#06060F', textDecoration: 'none', padding: '9px 20px', borderRadius: '7px', fontSize: '13px', fontWeight: 600, fontFamily: "'Space Grotesk',sans-serif", letterSpacing: '0.02em', transition: 'opacity 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.82'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                Call Ellie
              </a>
            </div>
            <button id="ham" aria-label="Menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(o => !o)} style={{ background: 'none', border: 'none', cursor: 'pointer', flexDirection: 'column', gap: '5px', padding: '4px', display: 'none' }}>
              {[0,1,2].map(i => <span key={i} style={{ display: 'block', width: '22px', height: '1.5px', background: 'rgba(255,255,255,0.8)' }} />)}
            </button>
          </div>
          {mobileOpen && (
            <div className="liquid-glass" style={{ maxWidth: '1160px', margin: '8px auto 0', padding: '20px 24px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {[...links, { label: 'Contact', id: 'contact' }].map(l => (
                <a key={l.id} href={ROUTES[l.id].path} onClick={e => { e.preventDefault(); go(l.id); }} style={{ textDecoration: 'none', display: 'block', padding: '12px 0', textAlign: 'left', fontFamily: "'Space Grotesk',sans-serif", fontSize: '16px', color: page === l.id ? (accentColor || 'var(--accent, #00D4FF)') : 'rgba(255,255,255,0.7)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>{l.label}</a>
              ))}
              <a href={DEMO_PHONE_TEL} style={{ textDecoration: 'none', display: 'block', padding: '12px 0', textAlign: 'left', fontFamily: "'Space Grotesk',sans-serif", fontSize: '16px', color: 'var(--accent, #00D4FF)' }}>Call Ellie now</a>
            </div>
          )}
        </nav>
      );
    };

    // ─── FOOTER ───────────────────────────────────────────────────────────────
    const Footer = ({ setPage }) => (
      <footer style={{ position: 'relative', borderTop: '1px solid rgba(255,255,255,0.06)', padding: '72px 32px 48px' }}>
        <div className="glow-line" style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
        <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
          <div className="footer-grid" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: '60px', marginBottom: '64px' }}>
            <div>
              <NodusLogo onClick={() => setPage('home')} />
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '14px', lineHeight: 1.75, marginTop: '20px', maxWidth: '280px' }}>AI receptionists for UK heating, boiler, and high-ticket trade businesses. They answer every call, quote and book the job, and text you the details.</p>
            </div>
            <div>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '9px', color: 'var(--accent, #00D4FF)', letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: '22px' }}>Navigation</div>
              {[['Demo', 'demo'], ['About', 'about'], ['Services', 'services'], ['Work', 'work'], ['Contact', 'contact']].map(([label, id]) => (
                <a key={id} href={ROUTES[id].path} onClick={e => { e.preventDefault(); setPage(id); }} style={{ display: 'block', textDecoration: 'none', color: 'rgba(255,255,255,0.62)', fontSize: '14px', fontFamily: "'Space Grotesk',sans-serif", marginBottom: '12px', padding: 0, transition: 'color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.8)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.62)'}>
                  {label}
                </a>
              ))}
            </div>
            <div>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: '9px', color: 'var(--accent, #00D4FF)', letterSpacing: '0.22em', textTransform: 'uppercase', marginBottom: '22px' }}>Contact</div>
              <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: 'rgba(255,255,255,0.62)', fontSize: '14px', textDecoration: 'none', display: 'block', marginBottom: '12px', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.8)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.62)'}>
                {CONTACT_EMAIL}
              </a>
              <a href={DEMO_PHONE_TEL} style={{ color: 'rgba(255,255,255,0.62)', fontSize: '14px', textDecoration: 'none', display: 'block', marginBottom: '12px' }}>Call Ellie: {DEMO_PHONE_DISPLAY}</a>
              <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '14px' }}>United Kingdom</span>
            </div>
          </div>
          <div className="footer-bottom" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ color: 'rgba(255,255,255,0.62)', fontSize: '12px', fontFamily: "'Space Mono',monospace", letterSpacing: '0.04em' }}>© 2026 NODUS AI LTD · Company No. <span style={{ color: 'rgba(255,255,255,0.7)' }}>16956325</span></span>
              <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '11px', fontFamily: "'Space Mono',monospace", letterSpacing: '0.04em' }}>ICO Registration · <span style={{ color: 'rgba(255,255,255,0.62)' }}>ZC134560</span></span>
            </div>
            <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '12px', fontFamily: "'Space Mono',monospace", letterSpacing: '0.04em' }}>Registered in England &amp; Wales</span>
          </div>
        </div>
      </footer>
    );

    const DemoPage = ({ setPage }) => (
      <div style={{ paddingTop: '90px', position: 'relative' }}>
        <div className="grid-bg" style={{ position: 'absolute', inset: 0, height: '420px' }} />
        <Section style={{ paddingTop: '48px', position: 'relative', zIndex: 1 }}>
          <LiveDemoPanel headingAs="h1" title="Hear Ellie live." />
          <ScrollReveal>
            <div className="box-pad" style={{ marginTop: '48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '32px', flexWrap: 'wrap', padding: '52px 60px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
              <div>
                <h2 style={{ fontSize: 'clamp(22px,3vw,38px)', fontWeight: 700, letterSpacing: '-0.035em', marginBottom: '10px' }}>Want this on your own line?</h2>
                <p style={{ color: 'rgba(255,255,255,0.62)', fontSize: '15px' }}>Tell us how calls come in. We will map the receptionist around your jobs.</p>
              </div>
              <BtnPrimary onClick={() => setPage('contact')} style={{ flexShrink: 0 }}>Get in Touch</BtnPrimary>
            </div>
          </ScrollReveal>
        </Section>
      </div>
    );

    const NotFoundPage = ({ setPage }) => (
      <div style={{ paddingTop: '90px', minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '140px 24px' }}>
        <div>
          <Label>404</Label>
          <h1 style={{ fontSize: 'clamp(32px,5vw,60px)', fontWeight: 700, letterSpacing: '-0.04em', marginBottom: '28px' }}>Page not found.</h1>
          <BtnPrimary onClick={() => setPage('home')}>Back to home</BtnPrimary>
        </div>
      </div>
    );

    // ─── APP ──────────────────────────────────────────────────────────────────
    const App = () => {
      const location = useLocation();
      const routerNavigate = useNavigate();
      const page = pageFromPath(location.pathname);
      useRouteMeta(page, location.pathname);
      const [tweaks, setTweaksState] = useState(TWEAK_DEFAULTS);
      useEffect(() => {
        const s = document.getElementById('tweak-css') || Object.assign(document.createElement('style'), { id: 'tweak-css' });
        const spacing = tweaks.bodyDensity === 'compact' ? '60px' : tweaks.bodyDensity === 'spacious' ? '140px' : '100px';
        const speed = tweaks.animSpeed === 'slow' ? '2' : tweaks.animSpeed === 'fast' ? '0.4' : '1';
        s.textContent = `
          :root { --accent: ${tweaks.accentColor}; --section-pad: ${spacing}; --anim-speed: ${speed}; }
          body::after { opacity: ${tweaks.noiseTexture ? '0.35' : '0'} !important; }
          .grid-bg { ${tweaks.gridBg ? '' : 'background-image: none !important;'} }
          .page-enter { animation-duration: calc(0.55s * ${speed}); }
        `;
        document.head.appendChild(s);
      }, [tweaks.accentColor, tweaks.noiseTexture, tweaks.gridBg, tweaks.animSpeed, tweaks.bodyDensity]);

      const navigate = id => { routerNavigate(ROUTES[id].path); window.scrollTo({ top: 0, behavior: 'instant' }); };

      const pages = {
        home: <HomePage setPage={navigate} headline={tweaks.headline} heroSubtext={tweaks.heroSubtext} overlayStrength={tweaks.overlayStrength} btnRadius={tweaks.btnRadius} accentColor={tweaks.accentColor} />,
        demo: <DemoPage setPage={navigate} />,
        about: <AboutPage setPage={navigate} />,
        services: <ServicesPage setPage={navigate} />,
        work: <WorkPage setPage={navigate} />,
        contact: <ContactPage />,
        notfound: <NotFoundPage setPage={navigate} />,
      };

      return (
        <div style={{ minHeight: '100vh', background: '#06060F' }}>
          <Nav page={page} setPage={navigate} accentColor={tweaks.accentColor} navStyle={tweaks.navStyle} />
          <main key={page} className="page-enter">
            {pages[page]}
            <Footer setPage={navigate} />
          </main>

        </div>
      );
    };

export default App;
  