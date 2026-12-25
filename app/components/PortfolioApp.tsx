"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { TEACHER_PROFILE, type ProfileLink } from "@/app/data/profile";
import { MathBackground } from "@/app/components/MathBackground";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DownloadIcon,
  MapPinIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  ProfileIcon,
  QrCodeIcon,
  RefreshIcon,
  ShareIcon,
  SunIcon,
} from "@/app/components/Icons";

type TabKey = "tautan" | "portofolio";

function FormattedFormula({ formula }: { formula: string }) {
  const parts = formula.split(/(\^\{[^}]+\})/g);
  return (
    <span>
      {parts.map((part, i) =>
        part.startsWith("^{") && part.endsWith("}") ? (
          <sup key={i} className="text-[0.72em]">
            {part.slice(2, -1)}
          </sup>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

const THEME_KEY = "math-portfolio-theme-v2";
const THEME_EVENT = "math-portfolio-theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): "dark" | "light" {
  const saved = window.localStorage.getItem(THEME_KEY);
  return saved === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): "dark" | "light" {
  return "light";
}

export function PortfolioApp() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  const [paused, setPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("tautan");
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [qrModalLink, setQrModalLink] = useState<ProfileLink | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!shareOpen && !qrModalLink) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShareOpen(false);
        setQrModalLink(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shareOpen, qrModalLink]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    window.localStorage.setItem(THEME_KEY, next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const copyText = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast(message);
    } catch {
      setToast("Gagal menyalin tautan");
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${TEACHER_PROFILE.name} — ${TEACHER_PROFILE.role}`,
          text: TEACHER_PROFILE.tagline,
          url,
        });
        return;
      } catch {
        // User cancelled or native share unsupported; fallback to modal
      }
    }
    setShareOpen(true);
  };

  const currentQuote = TEACHER_PROFILE.quotes[quoteIdx];
  const nextQuote = () =>
    setQuoteIdx((prev) => (prev + 1) % TEACHER_PROFILE.quotes.length);

  return (
    <div className="relative min-h-[100svh] w-full overflow-x-hidden">
      <MathBackground theme={theme} paused={paused} />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[600px] flex-col px-4 pb-10 pt-5 sm:px-6 sm:pt-7">
        {/* Top Utility Bar */}
        <header className="animate-rise flex items-end justify-end gap-3">
          {/* <div className="math-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--curve)] opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--curve)]" />
            </span>
            <span className="truncate">{TEACHER_PROFILE.availability}</span>
          </div> */}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Jalankan animasi latar" : "Jeda animasi latar"}
              title={paused ? "Jalankan animasi latar" : "Jeda animasi latar"}
              className="math-pill flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:border-[var(--border-hover)] hover:text-[var(--accent)]"
            >
              {paused ? <PlayIcon className="h-3.5 w-3.5" /> : <PauseIcon className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Ubah ke tema blueprint biru gelap"
                  : "Ubah ke tema putih aksen biru"
              }
              title={theme === "light" ? "Tema Blueprint Gelap" : "Tema Putih Biru"}
              className="math-pill flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:border-[var(--border-hover)] hover:text-[var(--accent)]"
            >
              {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Bagikan tautan profil"
              title="Bagikan profil"
              className="math-pill flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:border-[var(--border-hover)] hover:text-[var(--accent)]"
            >
              <ShareIcon className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main Centered Linktree Column */}
        <main className="math-glass-column mt-4 flex flex-1 flex-col rounded-[28px] px-5 py-7 sm:mt-5 sm:rounded-[32px] sm:px-8 sm:py-9">
          {/* Profile Identity */}
          <section className="animate-rise flex flex-col items-center text-center" style={{ animationDelay: "60ms" }}>
            <div className="relative mb-5 flex h-28 w-28 items-center justify-center">
              {/* Rotating compass / unit-circle ring */}
              <svg
                viewBox="0 0 120 120"
                className="animate-orbit absolute inset-0 h-full w-full text-[var(--accent)] opacity-60"
                style={{ animationPlayState: paused ? "paused" : "running" }}
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="55"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle cx="60" cy="5" r="2.8" fill="currentColor" />
                <circle cx="115" cy="60" r="1.8" fill="currentColor" opacity="0.6" />
                <circle cx="60" cy="115" r="1.8" fill="currentColor" opacity="0.6" />
              </svg>

              {/* Avatar container */}
              <div className="relative flex h-[92px] w-[92px] items-center justify-center overflow-hidden rounded-full border border-[var(--border-featured)] bg-[var(--surface-solid)] shadow-lg">
                {TEACHER_PROFILE.avatarUrl ? (
                  <Image
                    src={TEACHER_PROFILE.avatarUrl}
                    alt={TEACHER_PROFILE.name}
                    fill
                    sizes="92px"
                    priority
                    className="object-cover object-[50%_18%]"
                  />
                ) : (
                  <div className="relative flex h-full w-full items-center justify-center">
                    <svg
                      viewBox="0 0 100 100"
                      className="absolute inset-0 h-full w-full opacity-20"
                      aria-hidden="true"
                    >
                      <line x1="0" y1="50" x2="100" y2="50" stroke="var(--text)" strokeWidth="0.8" />
                      <line x1="50" y1="0" x2="50" y2="100" stroke="var(--text)" strokeWidth="0.8" />
                      <circle cx="50" cy="50" r="34" fill="none" stroke="var(--curve)" strokeWidth="0.9" />
                    </svg>
                    <span className="font-serif text-3xl font-semibold tracking-tight text-[var(--accent)]">
                      {TEACHER_PROFILE.shortInitials}
                    </span>
                  </div>
                )}
              </div>
            </div>


            <h1 className="font-serif text-[26px] mb- font-semibold leading-tight tracking-tight text-[var(--text)] sm:text-[2.25rem]">
              {TEACHER_PROFILE.name}
            </h1>
            {/* <p className="mt-1.5 text-sm font-medium text-[var(--accent)] sm:text-[15px]">
              {TEACHER_PROFILE.role}
            </p> */}
            <p className="mt-1 max-w-[42ch] text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
              “{TEACHER_PROFILE.tagline}”
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
              {TEACHER_PROFILE.socials.map((social) => {
                const isMail = social.icon === "mail";
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target={isMail ? undefined : "_blank"}
                    rel={isMail ? undefined : "noopener noreferrer"}
                    aria-label={social.label}
                    title={social.label}
                    onClick={(e) => {
                      if (isMail) {
                        e.preventDefault();
                        copyText(
                          TEACHER_PROFILE.email,
                          `Email disalin: ${TEACHER_PROFILE.email}`
                        );
                      }
                    }}
                    className="math-pill flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:text-[var(--accent)]"
                  >
                    <ProfileIcon name={social.icon} className="h-[18px] w-[18px]" />
                  </a>
                );
              })}
            </div>

            {/* <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <MapPinIcon className="h-3.5 w-3.5" />
              <span>{TEACHER_PROFILE.location}</span>
            </div> */}

            {/* Compact Stats Row */}
            {/* <div className="math-card mt-6 grid w-full grid-cols-2 divide-x divide-[var(--border)] rounded-2xl px-2 py-3.5">
              {TEACHER_PROFILE.stats.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center px-2">
                  <span className="font-serif text-xl font-semibold tabular-nums text-[var(--text)] sm:text-2xl">
                    {stat.value}
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div> */}
          </section>

          {/* Segmented Tab Switcher */}
          <nav
            aria-label="Navigasi profil"
            className="animate-rise math-pill mx-auto mt-6 grid w-full max-w-[300px] grid-cols-2 rounded-full p-1"
            style={{ animationDelay: "120ms" }}
          >
            {(
              [
                { key: "tautan", label: "Tautan" },
                { key: "portofolio", label: "Portofolio" },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-all sm:text-[13px] ${active
                    ? "bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* TAB: TAUTAN (Linktree View) */}
          {activeTab === "tautan" ? (
            <section className="mt-6 flex flex-col gap-3" aria-label="Daftar tautan utama">
              {(TEACHER_PROFILE.links as ProfileLink[]).map((link, idx) => {
                const cardClassName = `animate-rise group relative flex w-full items-center gap-3.5 rounded-2xl px-4 py-3.5 text-left sm:px-5 sm:py-4 ${link.featured ? "math-card-featured" : "math-card"
                  }`;
                const cardStyle = { animationDelay: `${160 + idx * 55}ms` };
                const cardContent = (
                  <>
                    {/* Icon box with subtle formula index */}
                    <div
                      className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${link.featured
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "bg-[var(--accent-soft)] text-[var(--accent)]"
                        }`}
                    >
                      <ProfileIcon name={link.icon} className="h-5 w-5" />
                    </div>

                    {/* Text content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {/* <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {link.formulaIndex}
                        </span> */}
                        <h2 className="truncate text-[14px] font-semibold text-[var(--text)] sm:text-[15px]">
                          {link.title}
                        </h2>
                        {link.badge ? (
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${link.featured
                              ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                              : "border border-[var(--border)] text-[var(--curve)]"
                              }`}
                          >
                            {link.badge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[var(--text-muted)] sm:text-[13px]">
                        {link.subtitle}
                      </p>
                    </div>

                    {/* Trailing Icon */}
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]">
                      {link.qrImage ? (
                        <QrCodeIcon className="h-4 w-4" />
                      ) : (
                        <ArrowUpRightIcon className="h-4 w-4" />
                      )}
                    </div>
                  </>
                );

                return link.qrImage ? (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => setQrModalLink(link)}
                    style={cardStyle}
                    className={`${cardClassName} cursor-pointer`}
                  >
                    {cardContent}
                  </button>
                ) : (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    style={cardStyle}
                    className={cardClassName}
                  >
                    {cardContent}
                  </a>
                );
              })}

              {/* Daily Math Quote / Formula Card */}
              <div
                className="animate-rise math-card mt-2 rounded-2xl px-5 py-4"
                style={{ animationDelay: "520ms" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-sm italic text-[var(--accent)]">
                    <FormattedFormula formula={currentQuote.formula} />
                  </span>
                  <button
                    type="button"
                    onClick={nextQuote}
                    aria-label="Ganti kutipan matematika"
                    title="Kutipan lain"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition hover:border-[var(--border-hover)] hover:text-[var(--text)]"
                  >
                    <RefreshIcon className="h-3 w-3" />
                    Acak
                  </button>
                </div>
                <p className="mt-2 font-serif text-[14px] leading-relaxed text-[var(--text)] sm:text-[15px]">
                  “{currentQuote.text}”
                </p>
                <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                  — {currentQuote.author}
                </p>
              </div>
            </section>
          ) : (
            /* TAB: PORTOFOLIO (Compact Teacher Profile View) */
            <section className="mt-6 flex flex-col gap-4" aria-label="Ringkasan portofolio guru">
              {/* Bio */}
              <div className="animate-rise math-card rounded-2xl p-5">
                <h2 className="font-serif text-lg font-semibold text-[var(--text)]">
                  Tentang Saya
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {TEACHER_PROFILE.bio}
                </p>
              </div>

              {/* Subjects Grid */}
              {/* <div
                className="animate-rise math-card rounded-2xl p-5"
                style={{ animationDelay: "70ms" }}
              >
                <h2 className="font-serif text-lg font-semibold text-[var(--text)]">
                  Bidang & Materi
                </h2>
                <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {TEACHER_PROFILE.subjects.map((subject) => (
                    <div
                      key={subject.name}
                      className="flex flex-col items-start rounded-xl border border-[var(--border)] bg-[var(--accent-soft)]/40 px-3 py-2.5"
                    >
                      <span className="font-serif text-lg italic text-[var(--accent)]">
                        {subject.symbol}
                      </span>
                      <span className="mt-1 text-xs font-semibold text-[var(--text)]">
                        {subject.name}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {subject.level}
                      </span>
                    </div>
                  ))}
                </div>
              </div> */}

              {/* Teaching Experience Timeline */}
              <div
                className="animate-rise math-card rounded-2xl p-5"
                style={{ animationDelay: "130ms" }}
              >
                <h2 className="font-serif text-lg font-semibold text-[var(--text)]">
                  Pengalaman Mengajar
                </h2>
                <div className="mt-4 space-y-4 border-l border-[var(--border)] pl-4">
                  {TEACHER_PROFILE.experience.map((exp) => (
                    <div key={`${exp.period}-${exp.role}`} className="relative">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--accent)] bg-[var(--surface-solid)]" />
                      <p className="font-mono text-[11px] text-[var(--accent)]">
                        {exp.period}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                        {exp.role}
                      </h3>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        {exp.place}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {exp.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Achievements */}
              {/* <div
                className="animate-rise math-card rounded-2xl p-5"
                style={{ animationDelay: "190ms" }}
              >
                <h2 className="font-serif text-lg font-semibold text-[var(--text)]">
                  Pencapaian & Sertifikasi
                </h2>
                <ul className="mt-3 divide-y divide-[var(--border)]">
                  {TEACHER_PROFILE.achievements.map((item) => (
                    <li
                      key={item.title}
                      className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <div>
                        <p className="text-sm font-medium text-[var(--text)]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {item.detail}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full border border-[var(--border)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                        {item.year}
                      </span>
                    </li>
                  ))}
                </ul>
              </div> */}
            </section>
          )}

          {/* Social Row */}
          <footer className="mt-9 flex flex-col items-center gap-5">
            <p className="text-center font-mono text-[11px] text-[var(--text-muted)]">
              © {TEACHER_PROFILE.copyrightYear} {TEACHER_PROFILE.name.split(",")[0]} ·{" "}
            </p>
          </footer>
        </main>
      </div>

      {/* Share Modal (fallback when native share unavailable) */}
      {shareOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bagikan tautan profil"
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setShareOpen(false)}
        >
          <div
            className="math-card w-full max-w-sm rounded-2xl p-5"
            style={{ background: "var(--surface-solid)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-[var(--text)]">
                Bagikan Profil
              </h3>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                aria-label="Tutup"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--text)]"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
              Salin tautan di bawah untuk dibagikan kepada siswa, orang tua, atau rekan guru.
            </p>
            <button
              type="button"
              onClick={() => {
                copyText(window.location.href, "Tautan profil berhasil disalin!");
                setShareOpen(false);
              }}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition hover:opacity-90"
            >
              <CopyIcon className="h-4 w-4" />
              Salin Tautan Halaman
            </button>
            <button
              type="button"
              onClick={() => {
                const text = `Portofolio & tautan belajar ${TEACHER_PROFILE.name}: ${window.location.href}`;
                window.open(
                  `https://wa.me/?text=${encodeURIComponent(text)}`,
                  "_blank",
                  "noopener,noreferrer"
                );
                setShareOpen(false);
              }}
              className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--border-hover)]"
            >
              <ProfileIcon name="whatsapp" className="h-4 w-4 text-[var(--curve)]" />
              Kirim via WhatsApp
            </button>
          </div>
        </div>
      ) : null}

      {/* QR Support Modal */}
      {qrModalLink?.qrImage ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={qrModalLink.title}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setQrModalLink(null)}
        >
          <div
            className="math-card animate-rise w-full max-w-sm rounded-3xl p-5 sm:p-6"
            style={{ background: "var(--surface-solid)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-xl font-semibold text-[var(--text)]">
                  {qrModalLink.title}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {qrModalLink.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrModalLink(null)}
                aria-label="Tutup"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--text)]"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-white p-3 shadow-sm">
              <div className="relative mx-auto aspect-square w-full max-w-[260px]">
                <Image
                  src={qrModalLink.qrImage}
                  alt={`Kode QR ${qrModalLink.title}`}
                  fill
                  sizes="260px"
                  className="object-contain"
                />
              </div>
            </div>

            <p className="mt-3 text-center text-xs text-[var(--text-muted)]">
              Pindai kode QR dengan aplikasi e-wallet (ShopeePay) atau unduh gambarnya.
            </p>

            <div className="mt-4 flex gap-2.5">
              <a
                href={qrModalLink.qrImage}
                download="qr-traktir.jpeg"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] transition hover:opacity-90"
              >
                <DownloadIcon className="h-4 w-4" />
                Unduh QR
              </a>
              <button
                type="button"
                onClick={() => setQrModalLink(null)}
                className="cursor-pointer rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:border-[var(--border-hover)]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Toast Notification */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--border-featured)] bg-[var(--surface-solid)] px-4 py-2 text-xs font-medium text-[var(--text)] shadow-xl"
        >
          <CheckIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>{toast}</span>
        </div>
      ) : null}
    </div>
  );
}
