import { useState, useEffect, useRef, useCallback } from "react";

const COLORS = {
  bg: "#18181b",
  bgLight: "#1f1f23",
  card: "rgba(39, 39, 42, 0.55)",
  cardBorder: "rgba(228, 200, 122, 0.15)",
  accent: "#e4c87a",
  accentGlow: "rgba(228, 200, 122, 0.25)",
  accentLight: "#f0dda0",
  accentDark: "#c9a84e",
  text: "#e4e4e7",
  textMuted: "#a1a1aa",
  textDim: "#71717a",
  white: "#fafaf9",
  highlight: "#e4c87a",
};

function HeroGeometry() {
  const canvasRef = useRef(null);
  const mouse = useRef({ x: 0.5, y: 0.5 });
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h;

    const resize = () => {
      w = canvas.width = canvas.offsetWidth * 2;
      h = canvas.height = canvas.offsetHeight * 2;
    };
    resize();
    window.addEventListener("resize", resize);

    const nodes = Array.from({ length: 18 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random() * 0.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.0004,
      vy: (Math.random() - 0.5) * 0.0004,
      r: Math.random() * 3 + 1.5,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const mx = mouse.current.x;
      const my = mouse.current.y;

      nodes.forEach((n) => {
        n.x += n.vx + (mx - 0.5) * 0.0003;
        n.y += n.vy + (my - 0.5) * 0.0003;
        if (n.x < 0 || n.x > 1) n.vx *= -1;
        if (n.y < 0 || n.y > 1) n.vy *= -1;
        n.x = Math.max(0, Math.min(1, n.x));
        n.y = Math.max(0, Math.min(1, n.y));
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = (nodes[i].x - nodes[j].x) * w;
          const dy = (nodes[i].y - nodes[j].y) * h;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 220) {
            const alpha = (1 - dist / 220) * 0.2 * nodes[i].z;
            ctx.strokeStyle = `rgba(228, 200, 122, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x * w, nodes[i].y * h);
            ctx.lineTo(nodes[j].x * w, nodes[j].y * h);
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n) => {
        const size = n.r * n.z * 2;
        ctx.beginPath();
        ctx.arc(n.x * w, n.y * h, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(228, 200, 122, ${0.35 * n.z})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(n.x * w, n.y * h, size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 221, 160, ${0.65 * n.z})`;
        ctx.fill();
      });

      const cx = w * 0.5, cy = h * 0.5;
      const t = Date.now() * 0.0005;
      const sides = 6;
      const radius = Math.min(w, h) * 0.12;

      for (let layer = 3; layer >= 0; layer--) {
        const lr = radius * (1 + layer * 0.2);
        const rot = t + layer * 0.3 + (mx - 0.5) * 0.5;
        ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const angle = (i / sides) * Math.PI * 2 + rot;
          const px = cx + Math.cos(angle) * lr;
          const py = cy + Math.sin(angle) * lr;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(228, 200, 122, ${0.06 + layer * 0.03})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      const innerR = radius * 0.55;
      const innerRot = -t * 1.3 + (my - 0.5) * 0.4;
      ctx.beginPath();
      for (let i = 0; i <= 3; i++) {
        const angle = (i / 3) * Math.PI * 2 + innerRot;
        const px = cx + Math.cos(angle) * innerR;
        const py = cy + Math.sin(angle) * innerR;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(240, 221, 160, 0.22)`;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.accentLight;
      ctx.fill();

      animRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleMove = useCallback((e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouse.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={handleMove}
      style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: 0.6 }}
    />
  );
}

function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.unobserve(el); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

function RevealSection({ children, delay = 0, style = {} }) {
  const [ref, visible] = useReveal();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(36px)",
      transition: `opacity 0.8s ease ${delay}s, transform 0.8s ease ${delay}s`,
      ...style,
    }}>{children}</div>
  );
}

function GlassCard({ children, style = {}, hover = true }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => hover && setHovered(true)}
      onMouseLeave={() => hover && setHovered(false)}
      style={{
        background: COLORS.card,
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        border: `1px solid ${hovered ? "rgba(228,200,122,0.3)" : COLORS.cardBorder}`,
        borderRadius: 18,
        padding: "36px 32px",
        transition: "border-color 0.4s, transform 0.4s, box-shadow 0.4s",
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: hovered ? `0 12px 40px ${COLORS.accentGlow}` : "0 4px 20px rgba(0,0,0,0.35)",
        ...style,
      }}
    >{children}</div>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{
      fontFamily: "'DM Sans', sans-serif",
      fontSize: 13,
      fontWeight: 600,
      letterSpacing: "0.18em",
      textTransform: "uppercase",
      color: COLORS.accent,
      marginBottom: 14,
    }}>{children}</div>
  );
}

function Badge({ children }) {
  return (
    <span style={{
      display: "inline-block",
      background: "rgba(228, 200, 122, 0.1)",
      color: COLORS.accent,
      fontSize: 12,
      fontWeight: 600,
      padding: "5px 14px",
      borderRadius: 50,
      border: "1px solid rgba(228,200,122,0.18)",
      fontFamily: "'DM Sans', sans-serif",
      letterSpacing: "0.04em",
    }}>{children}</span>
  );
}

function Stat({ value, label }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 32, fontWeight: 700, color: COLORS.accent, lineHeight: 1.1,
      }}>{value}</div>
      <div style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 12, color: COLORS.textMuted, marginTop: 4, letterSpacing: "0.03em",
      }}>{label}</div>
    </div>
  );
}

export default function Portfolio() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800;900&family=DM+Sans:wght@300;400;500;600;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const heading = { fontFamily: "'Playfair Display', serif", fontWeight: 700, color: COLORS.white, lineHeight: 1.15 };
  const body = { fontFamily: "'DM Sans', sans-serif", color: COLORS.textMuted, lineHeight: 1.7, fontSize: 16 };
  const container = { maxWidth: 1120, margin: "0 auto", padding: "0 28px" };

  const navLinks = [["About", "about"], ["Portfolio", "portfolio"], ["Solutions", "solutions"], ["Contact", "contact"]];

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.text, overflowX: "hidden" }}>

      <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "-20%", right: "-10%", width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle, rgba(228,200,122,0.05) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: "10%", left: "-15%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(228,200,122,0.03) 0%, transparent 70%)" }} />
      </div>

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: scrollY > 60 ? "rgba(24, 24, 27, 0.92)" : "transparent",
        backdropFilter: scrollY > 60 ? "blur(16px)" : "none",
        borderBottom: scrollY > 60 ? `1px solid ${COLORS.cardBorder}` : "1px solid transparent",
        transition: "background 0.4s, border-color 0.4s",
      }}>
        <div style={{ ...container, display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}>
          <div onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: COLORS.white, letterSpacing: "-0.02em", cursor: "pointer" }}>
            S<span style={{ color: COLORS.accent }}>.</span>M
          </div>
          <div style={{ display: "flex", gap: 36, alignItems: "center" }}>
            {navLinks.map(([label, id]) => (
              <span key={id} onClick={() => scrollTo(id)}
                style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, color: COLORS.textMuted, cursor: "pointer", letterSpacing: "0.04em", transition: "color 0.3s" }}
                onMouseEnter={(e) => (e.target.style.color = COLORS.accent)}
                onMouseLeave={(e) => (e.target.style.color = COLORS.textMuted)}>
                {label}
              </span>
            ))}
            <a href="https://www.linkedin.com/in/soham-maity-683b191a1" target="_blank" rel="noopener noreferrer"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none",
                background: COLORS.accent, color: COLORS.bg, border: "none", borderRadius: 10,
                padding: "10px 22px", fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600,
                cursor: "pointer", transition: "all 0.3s", letterSpacing: "0.02em",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = COLORS.accentLight; e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = COLORS.accent; e.currentTarget.style.transform = "translateY(0)"; }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill={COLORS.bg}>
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              Discuss Your Project
            </a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", overflow: "hidden" }}>
        <HeroGeometry />
        <div style={{ ...container, position: "relative", zIndex: 2, display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "center", gap: 60, paddingTop: 80 }}>
          <div>
            <RevealSection><SectionLabel>Portfolio &mdash; 2026</SectionLabel></RevealSection>
            <RevealSection delay={0.12}>
              <h1 style={{ ...heading, fontSize: "clamp(36px, 4.5vw, 62px)", marginBottom: 24, letterSpacing: "-0.02em" }}>Soham Maity</h1>
            </RevealSection>
            <RevealSection delay={0.22}>
              <h2 style={{ ...heading, fontSize: "clamp(18px, 2vw, 26px)", fontWeight: 400, color: COLORS.accent, marginBottom: 28, fontStyle: "italic" }}>
                Building Strategic Digital &amp; Analytical Foundations
              </h2>
            </RevealSection>
            <RevealSection delay={0.32}>
              <p style={{ ...body, fontSize: 17, maxWidth: 520, marginBottom: 40 }}>
                Leveraging a Master in Management and robust Software Engineering expertise to deliver high-integrity web and data solutions for professional organizations.
              </p>
            </RevealSection>
            <RevealSection delay={0.42}>
              <a href="https://www.linkedin.com/in/soham-maity-683b191a1" target="_blank" rel="noopener noreferrer"
                style={{
                  display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none",
                  background: COLORS.accent, color: COLORS.bg, border: "none", borderRadius: 14,
                  padding: "16px 40px", fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 600,
                  cursor: "pointer", transition: "all 0.35s", boxShadow: `0 6px 28px ${COLORS.accentGlow}`, letterSpacing: "0.03em",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = COLORS.accentLight; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 10px 40px ${COLORS.accentGlow}`; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = COLORS.accent; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = `0 6px 28px ${COLORS.accentGlow}`; }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill={COLORS.bg}>
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                Discuss Your Project &rarr;
              </a>
            </RevealSection>
          </div>
          <RevealSection delay={0.3}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <GlassCard style={{ padding: "40px 36px", maxWidth: 380, width: "100%" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, marginBottom: 28 }}>
                  <Stat value="33%" label="Throughput Increase" />
                  <Stat value="100%" label="Data Integrity" />
                  <Stat value="85%" label="Model Precision" />
                  <Stat value="97.2%" label="Detection Accuracy" />
                </div>
                <div style={{ borderTop: `1px solid ${COLORS.cardBorder}`, paddingTop: 20, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {["React", "Node.js", "Python", "AWS", "SQL", "PostgreSQL"].map((t) => <Badge key={t}>{t}</Badge>)}
                </div>
              </GlassCard>
            </div>
          </RevealSection>
        </div>
        <div style={{
          position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
          opacity: scrollY > 100 ? 0 : 0.5, transition: "opacity 0.5s",
        }}>
          <span style={{ ...body, fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase" }}>Scroll</span>
          <div style={{ width: 1, height: 30, background: `linear-gradient(to bottom, ${COLORS.accent}, transparent)`, animation: "pulse 2s infinite" }} />
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" style={{ padding: "120px 0 100px" }}>
        <div style={container}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 70, alignItems: "start" }}>
            <RevealSection>
              <SectionLabel>About Me</SectionLabel>
              <h2 style={{ ...heading, fontSize: 40, marginBottom: 16 }}>Bridging the Gap</h2>
              <p style={{ ...body, fontSize: 15, marginBottom: 28 }}>Between technical execution and corporate strategy.</p>
              <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                <div>
                  <div style={{ ...body, fontSize: 12, color: COLORS.textDim, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.1em" }}>Currently</div>
                  <div style={{ ...body, color: COLORS.white, fontWeight: 500, fontSize: 14 }}>Master in Management</div>
                  <div style={{ ...body, fontSize: 13 }}>EMLYON Business School</div>
                </div>
                <div>
                  <div style={{ ...body, fontSize: 12, color: COLORS.textDim, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.1em" }}>Background</div>
                  <div style={{ ...body, color: COLORS.white, fontWeight: 500, fontSize: 14 }}>B.E. Information Science</div>
                  <div style={{ ...body, fontSize: 13 }}>R.N. Shetty Institute of Technology</div>
                </div>
              </div>
            </RevealSection>
            <RevealSection delay={0.15}>
              <GlassCard>
                <p style={{ ...body, fontSize: 16, lineHeight: 1.85, marginBottom: 0 }}>
                  I bridge the gap between technical execution and corporate strategy. Currently pursuing a{" "}
                  <span style={{ color: COLORS.white, fontWeight: 500 }}>Master in Management at EMLYON Business School</span>, I hold a{" "}
                  <span style={{ color: COLORS.white, fontWeight: 500 }}>Bachelor of Engineering in Information Science</span>. My technical toolkit includes{" "}
                  <span style={{ color: COLORS.accent }}>React, Node.js, PostgreSQL, and AWS Event Bridge</span>, combined with advanced analytical capabilities in{" "}
                  <span style={{ color: COLORS.accent }}>Python and SQL</span>. I build systems that align closely with internal strategic goals and complex financial models.
                </p>
              </GlassCard>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* PORTFOLIO GRID */}
      <section id="portfolio" style={{ padding: "80px 0 120px" }}>
        <div style={container}>
          <RevealSection>
            <SectionLabel>Portfolio</SectionLabel>
            <h2 style={{ ...heading, fontSize: 40, marginBottom: 50 }}>Selected Work</h2>
          </RevealSection>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "auto auto", gap: 24 }}>
            <RevealSection delay={0.1} style={{ gridRow: "1 / 3" }}>
              <GlassCard style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                    <Badge>Python</Badge><Badge>SQL</Badge><Badge>Automation</Badge>
                  </div>
                  <h3 style={{ ...heading, fontSize: 24, marginBottom: 8 }}>Software Engineering &amp; Automation</h3>
                  <p style={{ ...body, fontSize: 13, color: COLORS.accent, fontWeight: 600, marginBottom: 18, letterSpacing: "0.03em" }}>
                    Software Engineer &middot; Piping Rock Health Products
                  </p>
                  <p style={{ ...body, fontSize: 15, lineHeight: 1.8 }}>
                    Engineered automated data workflows using Python and SQL to replace manual reporting processes. Implemented logic-based solutions that increased operational throughput by{" "}
                    <span style={{ color: COLORS.accent, fontWeight: 600 }}>33%</span>. Managed high-volume data structures to ensure{" "}
                    <span style={{ color: COLORS.accent, fontWeight: 600 }}>100% data integrity</span>.
                  </p>
                </div>
                <div style={{ marginTop: 32, borderTop: `1px solid ${COLORS.cardBorder}`, paddingTop: 20, display: "flex", gap: 40 }}>
                  <Stat value="+33%" label="Throughput" />
                  <Stat value="100%" label="Data Integrity" />
                </div>
              </GlassCard>
            </RevealSection>
            <RevealSection delay={0.2}>
              <GlassCard>
                <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                  <Badge>Random Forest</Badge><Badge>Risk Analysis</Badge>
                </div>
                <h3 style={{ ...heading, fontSize: 22, marginBottom: 8 }}>Advanced Predictive Analytics</h3>
                <p style={{ ...body, fontSize: 13, color: COLORS.accent, fontWeight: 600, marginBottom: 16, letterSpacing: "0.03em" }}>
                  Academic Project &middot; Credit Risk Modeling
                </p>
                <p style={{ ...body, fontSize: 15, lineHeight: 1.8 }}>
                  Developed a predictive model using Random Forest algorithms to analyze borrower data, achieving{" "}
                  <span style={{ color: COLORS.accent, fontWeight: 600 }}>85% precision</span> in credit scoring. Processed large datasets to identify key financial risk indicators.
                </p>
              </GlassCard>
            </RevealSection>
            <RevealSection delay={0.3}>
              <GlassCard>
                <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                  <Badge>R-CNN</Badge><Badge>Computer Vision</Badge>
                </div>
                <h3 style={{ ...heading, fontSize: 22, marginBottom: 8 }}>Machine Learning &amp; Operational Application</h3>
                <p style={{ ...body, fontSize: 13, color: COLORS.accent, fontWeight: 600, marginBottom: 16, letterSpacing: "0.03em" }}>
                  Academic Project &middot; Wheat Head Detection
                </p>
                <p style={{ ...body, fontSize: 15, lineHeight: 1.8 }}>
                  Developed an automated image classifier using ML models (RPN, R-CNN) achieving{" "}
                  <span style={{ color: COLORS.accent, fontWeight: 600 }}>97.2% precision</span>, optimizing cultivation timing and reducing labor costs.
                </p>
              </GlassCard>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ASSOCIATION SOLUTIONS */}
      <section id="solutions" style={{ padding: "100px 0 120px", background: "linear-gradient(180deg, rgba(39,39,42,0.2) 0%, transparent 100%)" }}>
        <div style={container}>
          <RevealSection>
            <div style={{ textAlign: "center", marginBottom: 60 }}>
              <SectionLabel>For Associations &amp; Organizations</SectionLabel>
              <h2 style={{ ...heading, fontSize: 40, maxWidth: 600, margin: "0 auto" }}>Tailored Digital Solutions</h2>
            </div>
          </RevealSection>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
            {[
              {
                icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
                title: "Data Integrity & Architecture",
                text: "Expertise in AWS, JavaScript, and PostgreSQL ensures your association's member data is secure, scalable, and flawlessly managed.",
              },
              {
                icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
                title: "Strategic & Operational Alignment",
                text: "With deep academic focus in Corporate Finance and Business Statistics, plus hands-on management experience optimizing KPIs, I build digital platforms that actively support your operational metrics.",
              },
              {
                icon: <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={COLORS.accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>,
                title: "Process Automation",
                text: "Proven ability to engineer automated reporting pipelines and streamline administrative operations, saving valuable time and resources.",
              },
            ].map((item, i) => (
              <RevealSection key={i} delay={0.1 + i * 0.12}>
                <GlassCard style={{ height: "100%", textAlign: "center", padding: "44px 30px" }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: 16,
                    background: "rgba(228,200,122,0.08)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 24px",
                  }}>{item.icon}</div>
                  <h3 style={{ ...heading, fontSize: 20, marginBottom: 14 }}>{item.title}</h3>
                  <p style={{ ...body, fontSize: 15, lineHeight: 1.75, marginBottom: 0 }}>{item.text}</p>
                </GlassCard>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" style={{ padding: "100px 0 60px" }}>
        <div style={container}>
          <RevealSection>
            <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 50px" }}>
              <SectionLabel>Get In Touch</SectionLabel>
              <h2 style={{ ...heading, fontSize: 38, marginBottom: 16 }}>Let's modernize your association's digital presence.</h2>
              <p style={{ ...body, fontSize: 16 }}>Ready to discuss how strategic engineering can serve your organization? Reach out — I'd love to hear about your project.</p>
            </div>
          </RevealSection>
          <RevealSection delay={0.15}>
            <GlassCard style={{ maxWidth: 700, margin: "0 auto", padding: "44px 48px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px 48px" }}>
                <div>
                  <div style={{ ...body, fontSize: 12, color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 8 }}>Email</div>
                  <a href="mailto:soham.maity@edu.em-lyon.com" style={{ color: COLORS.accent, textDecoration: "none", fontSize: 14, fontFamily: "'DM Sans', sans-serif", fontWeight: 500, display: "block", marginBottom: 4 }}>soham.maity@edu.em-lyon.com</a>
                  <a href="mailto:sohammaity35@gmail.com" style={{ color: COLORS.accent, textDecoration: "none", fontSize: 14, fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}>sohammaity35@gmail.com</a>
                </div>
                <div>
                  <div style={{ ...body, fontSize: 12, color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 8 }}>Phone</div>
                  <a href="tel:+33745490006" style={{ color: COLORS.white, textDecoration: "none", fontSize: 15, fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}>+33 745 490 006</a>
                </div>
                <div>
                  <div style={{ ...body, fontSize: 12, color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 8 }}>Languages</div>
                  <p style={{ ...body, fontSize: 14, color: COLORS.white, marginBottom: 0 }}>English &middot; French &middot; Hindi &middot; Bengali</p>
                </div>
                <div>
                  <div style={{ ...body, fontSize: 12, color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 8 }}>LinkedIn</div>
                  <a href="https://www.linkedin.com/in/soham-maity-683b191a1" target="_blank" rel="noopener noreferrer"
                    style={{ color: COLORS.accent, textDecoration: "none", fontSize: 14, fontFamily: "'DM Sans', sans-serif", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill={COLORS.accent}>
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                    soham-maity
                  </a>
                </div>
                <div>
                  <div style={{ ...body, fontSize: 12, color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 8 }}>Certifications</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Badge>TOSA Advanced Excel</Badge>
                    <Badge>Lean Six Sigma</Badge>
                  </div>
                </div>
              </div>
              <div style={{ textAlign: "center", marginTop: 40 }}>
                <a href="https://www.linkedin.com/in/soham-maity-683b191a1" target="_blank" rel="noopener noreferrer"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none",
                    background: COLORS.accent, color: COLORS.bg, border: "none", borderRadius: 14,
                    padding: "16px 48px", fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 600,
                    cursor: "pointer", transition: "all 0.35s", boxShadow: `0 6px 28px ${COLORS.accentGlow}`, letterSpacing: "0.03em",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = COLORS.accentLight; e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = COLORS.accent; e.currentTarget.style.transform = "translateY(0)"; }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={COLORS.bg}>
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  Discuss Your Project &rarr;
                </a>
              </div>
            </GlassCard>
          </RevealSection>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ padding: "40px 0", borderTop: `1px solid ${COLORS.cardBorder}`, marginTop: 40 }}>
        <div style={{ ...container, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ ...body, fontSize: 13, color: COLORS.textDim }}>&copy; 2026 Soham Maity. All rights reserved.</span>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <a href="https://www.linkedin.com/in/soham-maity-683b191a1" target="_blank" rel="noopener noreferrer"
              style={{ color: COLORS.textDim, transition: "color 0.3s", display: "flex" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = COLORS.accent)}
              onMouseLeave={(e) => (e.currentTarget.style.color = COLORS.textDim)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
            </a>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: COLORS.textDim }}>
              S<span style={{ color: COLORS.accent }}>.</span>M
            </span>
          </div>
        </div>
      </footer>

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { background: ${COLORS.bg}; }
        ::selection { background: ${COLORS.accent}; color: ${COLORS.bg}; }
        @keyframes pulse { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }
        @media (max-width: 900px) {
          section > div > div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
          section > div > div[style*="grid-template-columns: 1fr 1.3fr"] { grid-template-columns: 1fr !important; }
          section > div > div[style*="grid-template-columns: 1fr 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}