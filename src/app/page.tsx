"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ───── animated counter hook ───── */
function useCounter(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            setCount(Math.floor(progress * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, duration]);

  return { count, ref };
}

/* ───── 3D card component ───── */
function Card3D({
  title,
  desc,
  index,
}: {
  title: string;
  desc: string;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        perspective: "1200px",
        animationDelay: `${index * 150}ms`,
      }}
    >
      <div
        className={`card3d-inner ${visible ? "card3d-visible" : ""}`}
        style={{ animationDelay: `${index * 150}ms` }}
      >
        <div className="p-8 rounded-2xl bg-gradient-to-br from-neutral-900 to-neutral-800 border border-orange-500/20 hover:border-orange-500/60 transition-all duration-500 h-full">
          <div className="w-12 h-1 bg-orange-500 mb-6 rounded-full" />
          <h3 className="text-xl font-black mb-3 text-orange-400 uppercase tracking-wide">
            {title}
          </h3>
          <p className="text-neutral-400 text-sm leading-relaxed">{desc}</p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════ MAIN PAGE ═══════════════════════ */
export default function MoiVzglyad() {
  /* ── quote carousel ── */
  const quotes = [
    {
      text: "Мы не просим сочувствия. Мы требуем равных возможностей.",
      author: "Девиз объединения «МОЙ ВЗГЛЯД»",
    },
    {
      text: "Инвалидность — это не приговор, а другой угол зрения на мир.",
      author: "Участник объединения",
    },
    {
      text: "Доступная среда — это не привилегия, а базовое право каждого человека.",
      author: "Правозащитная программа",
    },
    {
      text: "Когда общество убирает барьеры, люди раскрывают свой потенциал.",
      author: "Философия «МОЙ ВЗГЛЯД»",
    },
  ];
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quoteAnim, setQuoteAnim] = useState("quote-enter");

  const changeQuote = useCallback(
    (dir: number) => {
      setQuoteAnim("quote-exit");
      setTimeout(() => {
        setQuoteIdx((prev) => (prev + dir + quotes.length) % quotes.length);
        setQuoteAnim("quote-enter");
      }, 300);
    },
    [quotes.length]
  );

  /* ── before/after slider ── */
  const [sliderPos, setSliderPos] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const handleSliderMove = useCallback((clientX: number) => {
    if (!dragging.current || !sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(5, Math.min(95, pct)));
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => handleSliderMove(e.clientX);
    const onTouchMove = (e: TouchEvent) =>
      handleSliderMove(e.touches[0].clientX);
    const onUp = () => {
      dragging.current = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchend", onUp);
    };
  }, [handleSliderMove]);

  /* ── parallax ── */
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ── nav scroll state ── */
  const [navSolid, setNavSolid] = useState(false);
  useEffect(() => {
    const handler = () => setNavSolid(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  /* ── stat counters ── */
  const stat1 = useCounter(2000);
  const stat2 = useCounter(100);
  const stat3 = useCounter(15);
  const stat4 = useCounter(50);

  /* ── hero kinetic text ── */
  const heroLine1 = "МЫ ВИДИМ";
  const heroLine2 = "МИР";
  const heroLine3 = "ПО-СВОЕМУ";

  /* ── milestones ── */
  const milestones = [
    { year: "2015", text: "Основание объединения в Казахстане" },
    { year: "2016", text: "Первый форум по правам людей с инвалидностью" },
    { year: "2018", text: "Запуск программы доступной среды в 5 городах" },
    { year: "2020", text: "Онлайн-платформа юридической помощи" },
    { year: "2022", text: "Международное партнёрство с UNDP" },
    { year: "2024", text: "2000+ активных членов объединения" },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white overflow-x-hidden">
      {/* ═══ KEYFRAMES ═══ */}
      <style>{`
        @keyframes letterIn {
          0% { opacity: 0; transform: translateY(60px) rotateX(-90deg); filter: blur(8px); }
          100% { opacity: 1; transform: translateY(0) rotateX(0deg); filter: blur(0); }
        }
        @keyframes pulseRing {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes gradientShift {
          0% { stop-color: #f97316; }
          50% { stop-color: #fbbf24; }
          100% { stop-color: #f97316; }
        }
        @keyframes gradientShift2 {
          0% { stop-color: #ea580c; }
          50% { stop-color: #f59e0b; }
          100% { stop-color: #ea580c; }
        }
        @keyframes card3dIn {
          0% { opacity: 0; transform: rotateY(-90deg) translateZ(-100px); }
          100% { opacity: 1; transform: rotateY(0deg) translateZ(0); }
        }
        @keyframes stripeSweep {
          0% { background-position: 0% 0%; }
          100% { background-position: 200% 0%; }
        }
        @keyframes milestoneGlow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(249, 115, 22, 0.4); }
          50% { box-shadow: 0 0 20px 6px rgba(249, 115, 22, 0.15); }
        }
        @keyframes floatUp {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes quoteEnter {
          0% { opacity: 0; transform: translateX(40px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes quoteExit {
          0% { opacity: 1; transform: translateX(0); }
          100% { opacity: 0; transform: translateX(-40px); }
        }
        @keyframes navSlideDown {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(0); }
        }
        @keyframes diagonalStripes {
          0% { background-position: 0 0; }
          100% { background-position: 40px 40px; }
        }

        .kinetic-letter {
          display: inline-block;
          opacity: 0;
          animation: letterIn 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .card3d-inner {
          opacity: 0;
          transform: rotateY(-90deg);
          transform-style: preserve-3d;
          transition: none;
        }
        .card3d-visible {
          animation: card3dIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .pulse-btn {
          position: relative;
        }
        .pulse-btn::before, .pulse-btn::after {
          content: '';
          position: absolute;
          inset: -4px;
          border-radius: 16px;
          border: 2px solid #f97316;
          animation: pulseRing 2s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .pulse-btn::after {
          animation-delay: 0.7s;
        }
        .stripe-bg {
          background: repeating-linear-gradient(
            -45deg,
            transparent,
            transparent 10px,
            rgba(249, 115, 22, 0.05) 10px,
            rgba(249, 115, 22, 0.05) 20px
          );
          animation: diagonalStripes 3s linear infinite;
        }
        .quote-enter {
          animation: quoteEnter 0.4s ease-out forwards;
        }
        .quote-exit {
          animation: quoteExit 0.3s ease-in forwards;
        }
        .milestone-dot {
          animation: milestoneGlow 3s ease-in-out infinite;
        }

        /* scrollbar */
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: #0a0a0a; }
        ::-webkit-scrollbar-thumb { background: #f97316; border-radius: 4px; }
      `}</style>

      {/* ═══ NAV ═══ */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          navSolid
            ? "bg-neutral-950/95 backdrop-blur-md shadow-2xl shadow-orange-500/5"
            : "bg-transparent"
        }`}
        style={{ animation: "navSlideDown 0.6s ease-out" }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center font-black text-lg text-neutral-950">
              МВ
            </div>
            <span className="text-lg font-black tracking-[0.2em] text-orange-500 uppercase">
              Мой Взгляд
            </span>
          </div>
          <div className="hidden md:flex gap-8 text-sm font-bold uppercase tracking-wider">
            {[
              ["#about", "О нас"],
              ["#directions", "Направления"],
              ["#achievements", "Достижения"],
              ["#quotes", "Цитаты"],
              ["#join", "Вступить"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="text-neutral-400 hover:text-orange-400 transition-colors duration-300 relative group"
              >
                {label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 group-hover:w-full transition-all duration-300" />
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* ═══ HERO — kinetic typography ═══ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* animated stripe pattern background */}
        <div
          className="absolute inset-0 stripe-bg opacity-40"
          style={{ transform: `translateY(${scrollY * 0.15}px)` }}
        />
        {/* large ghost text */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20vw] font-black text-orange-500/[0.03] leading-none select-none pointer-events-none whitespace-nowrap"
          style={{ transform: `translate(-50%, calc(-50% + ${scrollY * 0.3}px))` }}
        >
          ВЗГЛЯД
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24">
          <div className="max-w-5xl">
            {/* kinetic lines */}
            <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black leading-[0.85] mb-8 tracking-tight">
              {[heroLine1, heroLine2, heroLine3].map((line, li) => (
                <span key={li} className="block">
                  {line.split("").map((char, ci) => {
                    const globalIdx =
                      (li === 0 ? 0 : li === 1 ? heroLine1.length : heroLine1.length + heroLine2.length) + ci;
                    return (
                      <span
                        key={ci}
                        className="kinetic-letter"
                        style={{
                          animationDelay: `${globalIdx * 60 + 300}ms`,
                          color: li === 1 ? "#f97316" : "#ffffff",
                        }}
                      >
                        {char === " " ? "\u00A0" : char}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h1>

            <p
              className="text-lg md:text-xl text-neutral-400 mb-10 max-w-2xl leading-relaxed kinetic-letter"
              style={{ animationDelay: "1.5s" }}
            >
              ОО «Объединение инвалидов «МОЙ ВЗГЛЯД» — общественное объединение
              людей с инвалидностью в Казахстане, отстаивающих свои права и
              доказывающих, что каждый человек способен на великие дела.
            </p>

            <div
              className="flex flex-wrap gap-4 kinetic-letter"
              style={{ animationDelay: "1.8s" }}
            >
              <a
                href="#about"
                className="px-8 py-4 bg-orange-500 text-neutral-950 rounded-xl font-black uppercase tracking-wider text-sm hover:bg-orange-400 transition-colors duration-300"
              >
                Узнать больше
              </a>
              <a
                href="#join"
                className="px-8 py-4 border-2 border-orange-500/40 text-orange-400 rounded-xl font-black uppercase tracking-wider text-sm hover:border-orange-500 hover:bg-orange-500/10 transition-all duration-300"
              >
                Присоединиться
              </a>
            </div>
          </div>
        </div>

        {/* decorative lines */}
        <div className="absolute bottom-0 right-0 w-1/3 h-full pointer-events-none overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-orange-500/10"
              style={{
                width: "2px",
                height: "120%",
                right: `${i * 40 + 20}px`,
                top: "-10%",
                transform: `rotate(15deg) translateY(${scrollY * (0.1 + i * 0.05)}px)`,
              }}
            />
          ))}
        </div>
      </section>

      {/* ═══ DIAGONAL DIVIDER 1 ═══ */}
      <div className="relative h-24 -mt-1">
        <svg
          viewBox="0 0 1440 100"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="divGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%">
                <animate
                  attributeName="stop-color"
                  values="#f97316;#fbbf24;#f97316"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </stop>
              <stop offset="100%">
                <animate
                  attributeName="stop-color"
                  values="#ea580c;#f59e0b;#ea580c"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </stop>
            </linearGradient>
          </defs>
          <polygon points="0,0 1440,60 1440,100 0,100" fill="#171717" />
          <polygon
            points="0,10 1440,70 1440,74 0,14"
            fill="url(#divGrad1)"
            opacity="0.6"
          />
        </svg>
      </div>

      {/* ═══ STATS ═══ */}
      <section className="relative bg-neutral-900 py-24 overflow-hidden">
        <div className="absolute inset-0 stripe-bg opacity-20" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { ...stat1, target: "2 000+", label: "Членов объединения" },
              { ...stat2, target: "100+", label: "Проведено мероприятий" },
              { ...stat3, target: "15+", label: "Законодательных инициатив" },
              { ...stat4, target: "50+", label: "Партнёрских организаций" },
            ].map((s, i) => (
              <div key={i} ref={s.ref} className="text-center group">
                <div className="text-5xl md:text-7xl font-black text-orange-500 tabular-nums leading-none mb-3 group-hover:scale-110 transition-transform duration-300">
                  {s.count.toLocaleString()}+
                </div>
                <div className="text-neutral-500 text-sm font-bold uppercase tracking-wider">
                  {s.label}
                </div>
                <div className="w-12 h-0.5 bg-orange-500/30 mx-auto mt-4 group-hover:w-20 transition-all duration-500" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ DIAGONAL DIVIDER 2 ═══ */}
      <div className="relative h-24 -mt-1">
        <svg
          viewBox="0 0 1440 100"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="divGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%">
                <animate
                  attributeName="stop-color"
                  values="#ea580c;#fbbf24;#ea580c"
                  dur="5s"
                  repeatCount="indefinite"
                />
              </stop>
              <stop offset="100%">
                <animate
                  attributeName="stop-color"
                  values="#f97316;#f59e0b;#f97316"
                  dur="5s"
                  repeatCount="indefinite"
                />
              </stop>
            </linearGradient>
          </defs>
          <polygon points="0,40 1440,0 1440,100 0,100" fill="#0a0a0a" />
          <polygon
            points="0,44 1440,4 1440,8 0,48"
            fill="url(#divGrad2)"
            opacity="0.5"
          />
        </svg>
      </div>

      {/* ═══ ABOUT with parallax ═══ */}
      <section
        id="about"
        className="relative bg-neutral-950 py-28 overflow-hidden"
      >
        {/* parallax decorative element */}
        <div
          className="absolute -right-20 top-0 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl"
          style={{ transform: `translateY(${scrollY * 0.08}px)` }}
        />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="w-20 h-1 bg-orange-500 mb-8" />
              <h2 className="text-4xl md:text-5xl font-black mb-8 leading-tight">
                МЫ —{" "}
                <span className="text-orange-500">СИЛА,</span>
                <br />
                КОТОРУЮ НЕ
                <br />
                ОСТАНОВИТЬ
              </h2>
              <div className="space-y-5 text-neutral-400 leading-relaxed text-lg">
                <p>
                  «МОЙ ВЗГЛЯД» — общественное объединение инвалидов Республики
                  Казахстан, зарегистрированное в соответствии с Законом РК «Об
                  общественных объединениях». Создано для защиты прав и
                  продвижения интересов людей с различными формами инвалидности.
                </p>
                <p>
                  Организация включена в реестр объединений инвалидов РК и
                  участвует в государственных закупках как организация инвалидов.
                  Мы верим, что инвалидность — не ограничение, а особый взгляд на
                  мир. Наша цель — создание безбарьерной среды, в которой каждый
                  человек может реализовать свой потенциал.
                </p>
              </div>
            </div>

            {/* Before/After accessibility slider */}
            <div className="relative">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-orange-500 mb-4">
                Аудит доступности: до и после
              </h3>
              <div
                ref={sliderRef}
                className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden cursor-ew-resize select-none border border-neutral-800"
                onMouseDown={() => (dragging.current = true)}
                onTouchStart={() => (dragging.current = true)}
              >
                {/* "before" side */}
                <div className="absolute inset-0 bg-gradient-to-br from-red-950 to-neutral-900 flex flex-col items-center justify-center p-8">
                  <div className="text-6xl font-black text-red-500/40 mb-4">
                    ДО
                  </div>
                  <div className="space-y-3 w-full max-w-xs">
                    <div className="h-3 bg-red-500/20 rounded" />
                    <div className="flex gap-2">
                      <div className="h-12 w-12 bg-red-500/20 rounded" />
                      <div className="flex-1 space-y-2">
                        <div className="h-2 bg-red-500/15 rounded w-3/4" />
                        <div className="h-2 bg-red-500/10 rounded w-1/2" />
                      </div>
                    </div>
                    <div className="h-8 bg-red-500/10 rounded text-red-400/50 text-xs flex items-center justify-center font-mono">
                      Нет пандусов
                    </div>
                    <div className="h-8 bg-red-500/10 rounded text-red-400/50 text-xs flex items-center justify-center font-mono">
                      Мелкий шрифт
                    </div>
                    <div className="h-8 bg-red-500/10 rounded text-red-400/50 text-xs flex items-center justify-center font-mono">
                      Нет контраста
                    </div>
                  </div>
                </div>

                {/* "after" side — clipped */}
                <div
                  className="absolute inset-0 bg-gradient-to-br from-green-950 to-neutral-900 flex flex-col items-center justify-center p-8"
                  style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
                >
                  <div className="text-6xl font-black text-green-500/40 mb-4">
                    ПОСЛЕ
                  </div>
                  <div className="space-y-3 w-full max-w-xs">
                    <div className="h-3 bg-green-500/30 rounded" />
                    <div className="flex gap-2">
                      <div className="h-12 w-12 bg-green-500/30 rounded flex items-center justify-center text-green-400 text-lg">
                        ✓
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="h-2 bg-green-500/25 rounded w-3/4" />
                        <div className="h-2 bg-green-500/20 rounded w-1/2" />
                      </div>
                    </div>
                    <div className="h-8 bg-green-500/15 rounded text-green-400/70 text-xs flex items-center justify-center font-mono">
                      Пандусы установлены
                    </div>
                    <div className="h-8 bg-green-500/15 rounded text-green-400/70 text-xs flex items-center justify-center font-mono">
                      Крупный шрифт
                    </div>
                    <div className="h-8 bg-green-500/15 rounded text-green-400/70 text-xs flex items-center justify-center font-mono">
                      Высокий контраст
                    </div>
                  </div>
                </div>

                {/* divider handle */}
                <div
                  className="absolute top-0 bottom-0 w-1 bg-orange-500 z-10"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center shadow-lg shadow-orange-500/30">
                    <span className="text-neutral-950 font-black text-xs">
                      ⟷
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-neutral-600 text-xs mt-3 text-center">
                Перетащите разделитель для сравнения
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ DIAGONAL DIVIDER 3 ═══ */}
      <div className="relative h-24 -mt-1">
        <svg
          viewBox="0 0 1440 100"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="divGrad3" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%">
                <animate
                  attributeName="stop-color"
                  values="#f97316;#dc2626;#f97316"
                  dur="6s"
                  repeatCount="indefinite"
                />
              </stop>
              <stop offset="100%">
                <animate
                  attributeName="stop-color"
                  values="#fbbf24;#f97316;#fbbf24"
                  dur="6s"
                  repeatCount="indefinite"
                />
              </stop>
            </linearGradient>
          </defs>
          <polygon points="0,0 1440,50 1440,100 0,100" fill="#171717" />
          <polygon
            points="0,4 1440,54 1440,58 0,8"
            fill="url(#divGrad3)"
            opacity="0.4"
          />
        </svg>
      </div>

      {/* ═══ DIRECTIONS — 3D rotating cards ═══ */}
      <section id="directions" className="relative bg-neutral-900 py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="w-20 h-1 bg-orange-500 mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">
              Направления{" "}
              <span className="text-orange-500">деятельности</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                title: "Правозащитная деятельность",
                desc: "Мониторинг соблюдения прав людей с инвалидностью в Казахстане, работа с госорганами, подготовка законодательных инициатив и участие в общественных советах.",
              },
              {
                title: "Доступная среда",
                desc: "Аудит доступности зданий и инфраструктуры, разработка рекомендаций и содействие в создании безбарьерной среды в городах Казахстана.",
              },
              {
                title: "Трудоустройство и обучение",
                desc: "Курсы профессиональной подготовки, помощь в составлении резюме, связь с работодателями и создание инклюзивных рабочих мест.",
              },
              {
                title: "Адаптивный спорт и культура",
                desc: "Организация спортивных мероприятий, творческих фестивалей и культурных программ для людей с инвалидностью.",
              },
            ].map((d, i) => (
              <Card3D key={d.title} title={d.title} desc={d.desc} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══ ACHIEVEMENTS — milestone tracker ═══ */}
      <section id="achievements" className="relative bg-neutral-950 py-28 overflow-hidden">
        {/* parallax decorative */}
        <div
          className="absolute -left-32 top-1/4 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl"
          style={{ transform: `translateY(${scrollY * -0.06}px)` }}
        />

        <div className="relative max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="w-20 h-1 bg-orange-500 mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-black uppercase">
              Наш <span className="text-orange-500">путь</span>
            </h2>
          </div>

          {/* vertical timeline */}
          <div className="relative">
            {/* vertical line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-orange-500 via-orange-500/50 to-orange-500/0" />

            <div className="space-y-12">
              {milestones.map((m, i) => (
                <div
                  key={m.year}
                  className={`relative flex items-center gap-6 ${
                    i % 2 === 0
                      ? "md:flex-row"
                      : "md:flex-row-reverse"
                  }`}
                >
                  {/* content */}
                  <div
                    className={`flex-1 pl-20 md:pl-0 ${
                      i % 2 === 0 ? "md:text-right md:pr-12" : "md:text-left md:pl-12"
                    }`}
                  >
                    <div className="inline-block px-4 py-1 bg-orange-500/10 rounded-full mb-2">
                      <span className="text-orange-500 font-black text-sm">
                        {m.year}
                      </span>
                    </div>
                    <p className="text-neutral-300 text-lg">{m.text}</p>
                  </div>

                  {/* dot on line */}
                  <div className="absolute left-8 md:left-1/2 -translate-x-1/2 w-4 h-4 bg-orange-500 rounded-full milestone-dot border-4 border-neutral-950" />

                  {/* spacer for opposite side */}
                  <div className="hidden md:block flex-1" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ QUOTE CAROUSEL ═══ */}
      <section id="quotes" className="relative bg-neutral-900 py-28 overflow-hidden">
        <div className="absolute inset-0 stripe-bg opacity-15" />
        {/* decorative lines */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-500/30 to-transparent" />

        <div className="relative max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <div className="w-20 h-1 bg-orange-500 mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-black uppercase">
              Голоса <span className="text-orange-500">силы</span>
            </h2>
          </div>

          <div className="relative min-h-[200px] flex items-center justify-center">
            <div className={`text-center max-w-2xl ${quoteAnim}`}>
              <div className="text-8xl text-orange-500/20 font-serif leading-none mb-4">
                &ldquo;
              </div>
              <blockquote className="text-2xl md:text-3xl font-black text-white leading-snug mb-6 -mt-12">
                {quotes[quoteIdx].text}
              </blockquote>
              <p className="text-orange-400 font-bold uppercase tracking-wider text-sm">
                — {quotes[quoteIdx].author}
              </p>
            </div>
          </div>

          {/* controls */}
          <div className="flex items-center justify-center gap-6 mt-10">
            <button
              onClick={() => changeQuote(-1)}
              className="w-12 h-12 rounded-full border-2 border-orange-500/30 hover:border-orange-500 hover:bg-orange-500/10 text-orange-400 font-bold transition-all duration-300 flex items-center justify-center"
              aria-label="Предыдущая цитата"
            >
              ←
            </button>
            <div className="flex gap-2">
              {quotes.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    i === quoteIdx
                      ? "bg-orange-500 w-6"
                      : "bg-neutral-700"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => changeQuote(1)}
              className="w-12 h-12 rounded-full border-2 border-orange-500/30 hover:border-orange-500 hover:bg-orange-500/10 text-orange-400 font-bold transition-all duration-300 flex items-center justify-center"
              aria-label="Следующая цитата"
            >
              →
            </button>
          </div>
        </div>
      </section>

      {/* ═══ DIAGONAL DIVIDER 4 ═══ */}
      <div className="relative h-24 -mt-1">
        <svg
          viewBox="0 0 1440 100"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="divGrad4" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%">
                <animate
                  attributeName="stop-color"
                  values="#f97316;#ef4444;#f97316"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </stop>
              <stop offset="100%">
                <animate
                  attributeName="stop-color"
                  values="#fbbf24;#f97316;#fbbf24"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </stop>
            </linearGradient>
          </defs>
          <polygon points="0,60 1440,0 1440,100 0,100" fill="#0a0a0a" />
          <polygon
            points="0,64 1440,4 1440,8 0,68"
            fill="url(#divGrad4)"
            opacity="0.5"
          />
        </svg>
      </div>

      {/* ═══ JOIN CTA — pulsing button ═══ */}
      <section id="join" className="relative bg-neutral-950 py-32 overflow-hidden">
        {/* background burst */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-3xl"
            style={{
              animation: "floatUp 6s ease-in-out infinite",
            }}
          />
        </div>

        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-5xl md:text-6xl font-black uppercase leading-tight mb-6">
            Присоединяйтесь
            <br />
            <span className="text-orange-500">к движению</span>
          </h2>
          <p className="text-neutral-400 text-lg mb-12 max-w-lg mx-auto leading-relaxed">
            Станьте частью движения за равные права и возможности в Казахстане.
            Свяжитесь с нами для получения информации о деятельности объединения.
          </p>

          {/* pulsing CTA */}
          <div className="inline-block">
            <a
              href="#join"
              className="pulse-btn inline-block px-12 py-5 bg-orange-500 text-neutral-950 rounded-2xl font-black uppercase tracking-wider text-lg hover:bg-orange-400 transition-colors duration-300"
            >
              Связаться с нами
            </a>
          </div>

          <div className="flex flex-wrap justify-center gap-6 mt-14 text-sm">
            {[
              ["Страна", "Казахстан"],
              ["Форма", "Общественное объединение (ОО)"],
              ["Контакт", "Свяжитесь с нами для получения информации"],
            ].map(([label, val]) => (
              <div
                key={label}
                className="px-6 py-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-orange-500/30 transition-colors duration-300"
              >
                <span className="text-neutral-600 mr-2">{label}:</span>
                <span className="text-orange-400 font-bold">{val}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="border-t border-neutral-800 bg-neutral-950">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-500 rounded-md flex items-center justify-center font-black text-sm text-neutral-950">
                МВ
              </div>
              <span className="text-neutral-400 text-sm">
                &copy; 2026 ОО Объединение инвалидов «МОЙ ВЗГЛЯД»
              </span>
            </div>
            <div className="flex items-center gap-6 text-sm text-neutral-600">
              <span>Казахстан</span>
              <span className="w-1 h-1 bg-neutral-700 rounded-full" />
              <span>Все права защищены</span>
            </div>
          </div>

          {/* bottom decorative stripe */}
          <div className="mt-8 h-1 w-full rounded-full bg-gradient-to-r from-orange-500/0 via-orange-500/40 to-orange-500/0" />
        </div>
      </footer>
    </div>
  );
}
