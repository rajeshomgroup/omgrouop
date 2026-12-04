'use client';

import { useEffect, useRef, useState } from 'react';

interface MachineItem {
  id: string;
  name: string;
  subtitle?: string;
  specs: string[];
  category: 'core' | 'workshop';
  image: string;
  fit?: 'cover' | 'contain';
  lightBg?: boolean;
}

const CORE_MACHINES: MachineItem[] = [
  {
    id: 'xeda-5ft',
    name: '5 Feet Eco Solvent Print — 2 Nos',
    subtitle: 'XEDA',
    specs: [
      'Print Speed: 100 to 200 Sqft / Hour',
      'Resolution: 720 × 1200 DPI',
      'Media: Vinyl / Fabric / Translate / One Way Vision',
    ],
    category: 'core',
    image: '/assets/machinery/xeda-5ft.webp',
  },
  {
    id: 'xeda-10ft',
    name: '10 Feet Eco Solvent Print — 2 Nos',
    subtitle: 'XEDA',
    specs: [
      'Print Speed: 100 to 200 Sqft / Hour',
      'Resolution: 720 × 1200 DPI',
      'Media: Vinyl / Fabric / Translate / One Way Vision',
    ],
    category: 'core',
    image: '/assets/machinery/xeda-10ft.webp',
  },
  {
    id: 'hp-latex-370',
    name: 'HP Latex 370',
    subtitle: 'Latex Print Machine',
    specs: [
      'Water-based Ink Print Head with Optimizer Coating Print',
      '1440 × 1440 DPI, 6 + 1 Col Machine',
      'Print Speed: 100 to 110 Sqft / Hour',
    ],
    category: 'core',
    image: '/assets/machinery/hp-latex-370.webp',
    fit: 'contain',
    lightBg: true,
  },
  {
    id: 'cold-lamination',
    name: 'Cold Lamination Machine — 2 Nos',
    subtitle: 'XLJET Laminating System',
    specs: [
      'Bubble-free wide-format cold lamination',
      'Consistent roller pressure for vinyl & graphic protection',
    ],
    category: 'core',
    image: '/assets/machinery/cold-lamination.webp',
  },
  {
    id: 'biesse-jade-340',
    name: 'Wood Edgebanding — Biesse Jade 340',
    subtitle: 'Precision Woodworking',
    specs: [
      'Used for edge banding and sticking',
      'Clean seamless finish for retail display cabinetry',
    ],
    category: 'core',
    image: '/assets/machinery/biesse-jade-340.webp',
  },
  {
    id: 'cnc-six-drilling',
    name: 'CNC Six Drilling Machine',
    subtitle: 'Model T-126E-C',
    specs: [
      'Used for precision drilling and grooving',
      'Automated multi-axis accuracy for fixture panels',
    ],
    category: 'core',
    image: '/assets/machinery/cnc-six-drilling.webp',
  },
  {
    id: 'cold-press',
    name: 'Cold Press Machine',
    subtitle: 'Pre-Core Hydraulic Cold Press',
    specs: [
      'Used for laminate pasting',
      'Uniform hydraulic pressing for durable display boards',
    ],
    category: 'core',
    image: '/assets/machinery/cold-press.webp',
  },
];

const WORKSHOP_MACHINES: MachineItem[] = [
  {
    id: 'fabricating',
    name: 'Fabricating',
    subtitle: 'In-House Metal Fabrication',
    specs: ['Custom structural fabrication & precision welding for signage and retail displays'],
    category: 'workshop',
    image: '/assets/machinery/fabricating.webp',
  },
  {
    id: 'aluminum-cutting',
    name: 'Aluminum Cutting Machine',
    subtitle: 'Makita Precision Saw',
    specs: ['Clean angular and miter cutting for aluminum framing and signage profiles'],
    category: 'workshop',
    image: '/assets/machinery/aluminum-cutting.webp',
  },
  {
    id: 'aluminum-bending',
    name: 'Aluminum Profile Bending Machine',
    subtitle: 'Automated Channel Bending',
    specs: ['Precision bending for 3D channel letters and custom aluminum signage profiles'],
    category: 'workshop',
    image: '/assets/machinery/aluminum-bending.webp',
  },
  {
    id: 'co2-welding',
    name: 'CO2 Welding Machine — 250AMS',
    subtitle: 'Panasonic YD-250KR2',
    specs: ['Heavy-duty MIG/CO2 welding for steel structures and display frames'],
    category: 'workshop',
    image: '/assets/machinery/co2-welding.webp',
    fit: 'contain',
  },
  {
    id: 'ms-cutting',
    name: 'MS Cutting Machine',
    subtitle: 'Mild Steel Section Cutter',
    specs: ['Accurate mild steel cutting for structural supports and heavy frames'],
    category: 'workshop',
    image: '/assets/machinery/ms-cutting.webp',
  },
  {
    id: 'painting',
    name: 'Painting',
    subtitle: 'In-House Spray Finishing',
    specs: ['Dedicated spray painting and custom color coating for brand-matched finishes'],
    category: 'workshop',
    image: '/assets/machinery/painting.webp',
  },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export default function AdditionalMachinerySection() {
  const [selected, setSelected] = useState<MachineItem | null>(null);
  const [activeCoreIndex, setActiveCoreIndex] = useState(0);
  const [coreTickKey, setCoreTickKey] = useState(0);
  const [activeWorkshopIndex, setActiveWorkshopIndex] = useState(0);

  const coreSectionRef = useRef<HTMLElement>(null);
  const coreGridBgRef = useRef<HTMLDivElement>(null);

  const workshopSectionRef = useRef<HTMLElement>(null);
  const workshopCardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const workshopRingRef = useRef<HTMLDivElement>(null);
  const workshopProgressRef = useRef<HTMLDivElement>(null);

  // Escape closes lightbox
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const coreLastScrollIndexRef = useRef(-1);
  const coreLastScrollTimeRef = useRef(0);
  const coreInViewRef = useRef(false);

  // Section A: Track whether More In-House Machinery is in view + scroll-driven stepping
  useEffect(() => {
    const section = coreSectionRef.current;
    if (!section) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        coreInViewRef.current = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.1 }
    );
    observer.observe(section);

    const render = () => {
      frame = 0;
      if (preference.matches) return;
      const rect = section.getBoundingClientRect();
      const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = clamp01(-rect.top / scrollSpan);

      if (coreGridBgRef.current) {
        coreGridBgRef.current.style.transform = `translate3d(0, ${-progress * 90}px, 0)`;
      }

      // Drive active machine from scroll while actively inside the pinned range
      if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
        const scrollIndex = Math.round(progress * (CORE_MACHINES.length - 1));
        if (scrollIndex !== coreLastScrollIndexRef.current) {
          coreLastScrollIndexRef.current = scrollIndex;
          coreLastScrollTimeRef.current = performance.now();
          setActiveCoreIndex(scrollIndex);
          setCoreTickKey((k) => k + 1);
        }
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    render();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    preference.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      preference.removeEventListener('change', schedule);
    };
  }, []);

  // Section A: Also auto-advance every 3 seconds when paused on the section
  useEffect(() => {
    if (selected) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) return;

    const timer = window.setInterval(() => {
      if (!coreInViewRef.current) return;
      if (performance.now() - coreLastScrollTimeRef.current < 800) return;
      setActiveCoreIndex((prev) => (prev + 1) % CORE_MACHINES.length);
      setCoreTickKey((k) => k + 1);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [selected, coreTickKey]);

  // Section B: Pinned 3D Curved Coverflow / Orbital Arc Carousel
  useEffect(() => {
    const section = workshopSectionRef.current;
    if (!section) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastActive = 0;

    const render = () => {
      frame = 0;
      if (preference.matches) return;

      const rect = section.getBoundingClientRect();
      const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = clamp01(-rect.top / scrollSpan);
      const total = WORKSHOP_MACHINES.length;
      const exactIndex = progress * (total - 1);
      const nearest = Math.round(exactIndex);

      if (nearest !== lastActive) {
        lastActive = nearest;
        setActiveWorkshopIndex(nearest);
      }

      if (workshopProgressRef.current) {
        workshopProgressRef.current.style.transform = `scaleX(${Math.max(0.05, progress)})`;
      }

      if (workshopRingRef.current) {
        workshopRingRef.current.style.transform = `translate(-50%, -50%) rotate(${progress * 180}deg) scale(${0.92 + progress * 0.14})`;
      }

      const compact = window.innerWidth <= 768;
      const spreadX = compact ? 58 : 44; // vw-like percentage via card width multiplier

      workshopCardRefs.current.forEach((card, i) => {
        if (!card) return;
        const delta = i - exactIndex; // 0 = center spotlight, -1 = left arc, +1 = right arc
        const abs = Math.abs(delta);
        const visible = abs < 2.6;

        if (!visible) {
          card.style.opacity = '0';
          card.style.visibility = 'hidden';
          card.style.pointerEvents = 'none';
          return;
        }

        const xPercent = delta * spreadX;
        const zPx = -abs * (compact ? 120 : 190);
        const yPx = abs * abs * (compact ? 14 : 20);
        const rotateY = Math.max(-52, Math.min(52, -delta * 34));
        const rotateZ = Math.max(-6, Math.min(6, delta * 2.4));
        const scale = Math.max(0.68, 1 - abs * 0.15);
        const opacity = clamp01(1 - abs * 0.44);
        const blur = abs > 0.35 ? Math.min(3.5, (abs - 0.35) * 2.2) : 0;

        card.style.visibility = 'visible';
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(30 - Math.round(abs * 10));
        card.style.filter = blur > 0.1 ? `blur(${blur.toFixed(1)}px) brightness(${Math.max(0.55, 1 - abs * 0.25).toFixed(2)})` : 'none';
        card.style.pointerEvents = abs < 1.5 ? 'auto' : 'none';
        card.style.transform = `perspective(1350px) translate3d(${xPercent}%, ${yPx}px, ${zPx}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`;
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    render();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    preference.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      preference.removeEventListener('change', schedule);
    };
  }, []);

  const selectCoreMachine = (index: number) => {
    setActiveCoreIndex(index);
    setCoreTickKey((k) => k + 1);
  };

  const jumpToWorkshopBay = (index: number) => {
    const section = workshopSectionRef.current;
    if (!section) return;
    const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight);
    const targetTop = section.offsetTop + (index / (WORKSHOP_MACHINES.length - 1)) * scrollSpan;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  // Compute cyclic relative offset for Section A 3D Depth-Deck so 07 -> 01 loops seamlessly
  const getCyclicDelta = (index: number, active: number, total: number) => {
    let diff = index - active;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const activeCore = CORE_MACHINES[activeCoreIndex] ?? CORE_MACHINES[0];
  const activeWorkshop = WORKSHOP_MACHINES[activeWorkshopIndex] ?? WORKSHOP_MACHINES[0];

  return (
    <>
      {/* SECTION A: Auto-Advancing (Every 3s) 3D Depth-Deck — More In-House Machinery */}
      <section
        ref={coreSectionRef}
        className="machinery-deck-section"
        id="additional-machinery"
        aria-labelledby="extra-machinery-heading"
      >
        <div className="machinery-deck-sticky">
          {/* Animated Precision Blueprint Background */}
          <div className="machinery-bg-blueprint" aria-hidden="true">
            <div ref={coreGridBgRef} className="machinery-bg-grid" />
            <div className="machinery-bg-orb machinery-bg-orb-1" />
            <div className="machinery-bg-orb machinery-bg-orb-2" />
            <div className="machinery-bg-scanline" />
          </div>

          <div className="machinery-deck-shell">
            <header className="machinery-deck-header">
              <div>
                <p className="extra-machinery-eyebrow">
                  <span aria-hidden="true" />
                  Printing, Woodworking &amp; Finishing
                  <span aria-hidden="true" />
                </p>
                <h2 id="extra-machinery-heading">
                  MORE <span>IN-HOUSE</span> MACHINERY
                </h2>
              </div>
              <div className="machinery-deck-counter" aria-live="polite">
                <strong>{String(activeCoreIndex + 1).padStart(2, '0')}</strong>
                <span>/ {String(CORE_MACHINES.length).padStart(2, '0')}</span>
              </div>
            </header>

            <div className="machinery-deck-stage">
              {/* Left: 3D Depth Stack of Machine Photos (Smoothly auto-cycles every 3s) */}
              <div className="machinery-deck-cards">
                {CORE_MACHINES.map((item, i) => {
                  const delta = getCyclicDelta(i, activeCoreIndex, CORE_MACHINES.length);
                  const abs = Math.abs(delta);
                  const visible = abs <= 2;
                  const translateY = delta * 52;
                  const translateZ = -abs * 130;
                  const rotateX = Math.max(-18, Math.min(18, -delta * 10));
                  const rotateY = Math.max(-12, Math.min(12, delta * 7));
                  const scale = Math.max(0.76, 1 - abs * 0.11);
                  const opacity = !visible ? 0 : delta < 0 ? Math.max(0, 1 - abs * 0.85) : Math.max(0, 1 - abs * 0.42);

                  const classes = [
                    'machinery-deck-card',
                    item.fit === 'contain' ? 'is-contain' : '',
                    item.lightBg ? 'is-light' : '',
                    i === activeCoreIndex ? 'is-active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={classes}
                      style={{
                        opacity,
                        visibility: visible ? 'visible' : 'hidden',
                        zIndex: 20 - Math.round(abs * 5),
                        pointerEvents: i === activeCoreIndex ? 'auto' : 'none',
                        transform: `perspective(1200px) translate3d(0, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`,
                      }}
                      onClick={() => setSelected(item)}
                      aria-label={`Inspect ${item.name}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt={item.name} loading="eager" />
                      <span className="machinery-deck-zoom-hint" aria-hidden="true">
                        Tap to expand
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right: Live Animated Spec Readout */}
              <div className="machinery-deck-info">
                <div key={activeCore.id} className="machinery-deck-readout">
                  <div className="machinery-deck-meta">
                    <span className="extra-machine-index">
                      MACHINE {String(activeCoreIndex + 1).padStart(2, '0')}
                    </span>
                    {activeCore.subtitle && (
                      <span className="extra-machine-tag">{activeCore.subtitle}</span>
                    )}
                  </div>
                  <h3 className="machinery-deck-name">{activeCore.name}</h3>
                  <ul className="extra-machine-specs machinery-deck-specs">
                    {activeCore.specs.map((spec) => (
                      <li key={spec}>{spec}</li>
                    ))}
                  </ul>
                </div>

                {/* Interactive Quick-Jump Step Pills */}
                <div className="machinery-deck-pills" role="tablist" aria-label="Select machine">
                  {CORE_MACHINES.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={i === activeCoreIndex}
                      className={`machinery-deck-pill${i === activeCoreIndex ? ' is-active' : ''}`}
                      onClick={() => selectCoreMachine(i)}
                    >
                      <span>{String(i + 1).padStart(2, '0')}</span>
                    </button>
                  ))}
                </div>

                {/* 3-second auto-advance timer bar */}
                <div className="machinery-deck-progress" aria-hidden="true">
                  <div key={coreTickKey} className="machinery-deck-progress-fill is-autotimer" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: Pinned 3D Orbital Coverflow Arc — Fabrication, Cutting & Painting */}
      <section
        ref={workshopSectionRef}
        className="workshop-arc-section"
        id="fabrication-bay"
        aria-labelledby="workshop-bay-heading"
      >
        <div className="workshop-arc-sticky">
          {/* Animated Industrial Spotlight + Rotating CAD Rings + Rising Forge Sparks */}
          <div className="workshop-bg" aria-hidden="true">
            <div className="workshop-bg-aurora workshop-bg-aurora-1" />
            <div className="workshop-bg-aurora workshop-bg-aurora-2" />
            <div className="workshop-bg-beam workshop-bg-beam-1" />
            <div className="workshop-bg-beam workshop-bg-beam-2" />
            <div ref={workshopRingRef} className="workshop-bg-rings">
              <span />
              <span />
              <span />
            </div>
            <div className="workshop-bg-sparks">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>

          <div className="workshop-arc-shell">
            <header className="workshop-arc-header">
              <div>
                <p className="extra-machinery-eyebrow">
                  <span aria-hidden="true" />
                  Fabrication &amp; Finishing Bay
                  <span aria-hidden="true" />
                </p>
                <h2 id="workshop-bay-heading">
                  FABRICATION, CUTTING <span>&amp; PAINTING</span>
                </h2>
              </div>
              <div className="machinery-deck-counter" aria-live="polite">
                <strong>{String(activeWorkshopIndex + 1).padStart(2, '0')}</strong>
                <span>/ {String(WORKSHOP_MACHINES.length).padStart(2, '0')}</span>
              </div>
            </header>

            {/* 3D Curved Coverflow Stage */}
            <div className="workshop-arc-stage">
              {WORKSHOP_MACHINES.map((item, i) => {
                const isActive = i === activeWorkshopIndex;
                const classes = [
                  'workshop-arc-card',
                  item.fit === 'contain' ? 'is-contain' : '',
                  isActive ? 'is-active' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      workshopCardRefs.current[i] = el;
                    }}
                    type="button"
                    className={classes}
                    onClick={() => (isActive ? setSelected(item) : jumpToWorkshopBay(i))}
                    aria-label={isActive ? `Inspect ${item.name}` : `Focus ${item.name}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt={item.name} loading="eager" />
                    <span className="workshop-arc-sheen" aria-hidden="true" />
                    <span className="workshop-arc-badge" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Bay HUD Readout + Navigation */}
            <div className="workshop-arc-hud">
              <div key={activeWorkshop.id} className="workshop-arc-readout">
                <div className="workshop-arc-readout-top">
                  <span className="workshop-arc-num">
                    {String(activeWorkshopIndex + 1).padStart(2, '0')}
                  </span>
                  {activeWorkshop.subtitle && (
                    <span className="extra-machine-tag">{activeWorkshop.subtitle}</span>
                  )}
                </div>
                <h3 className="workshop-arc-title">{activeWorkshop.name}</h3>
                <p className="workshop-arc-spec">{activeWorkshop.specs[0]}</p>
              </div>

              <div className="workshop-arc-controls">
                <div className="workshop-arc-dots" role="tablist" aria-label="Select fabrication bay">
                  {WORKSHOP_MACHINES.map((item, i) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={i === activeWorkshopIndex}
                      className={`workshop-arc-dot${i === activeWorkshopIndex ? ' is-active' : ''}`}
                      onClick={() => jumpToWorkshopBay(i)}
                      aria-label={item.name}
                    />
                  ))}
                </div>
                <div className="machinery-deck-progress workshop-arc-progress" aria-hidden="true">
                  <div ref={workshopProgressRef} className="machinery-deck-progress-fill" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shared Click-to-Zoom Lightbox */}
      {selected && (
        <div
          className="extra-machine-modal"
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onClick={() => setSelected(null)}
        >
          <button
            type="button"
            className="extra-machine-modal-close"
            onClick={() => setSelected(null)}
            aria-label="Close image preview"
          >
            &times;
          </button>
          <div className="extra-machine-modal-content" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selected.image} alt={selected.name} className={selected.lightBg ? 'is-light' : ''} />
            <div className="extra-machine-modal-caption">
              <strong>{selected.name}</strong>
              {selected.subtitle && <span>{selected.subtitle}</span>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
