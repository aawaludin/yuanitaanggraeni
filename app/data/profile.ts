export type LinkCategory = "featured" | "belajar" | "resource" | "media" | "profil";

export type IconName =
  | "whatsapp"
  | "book"
  | "youtube"
  | "calculator"
  | "file"
  | "compass"
  | "instagram"
  | "tiktok"
  | "linkedin"
  | "mail"
  | "globe"
  | "sparkles"
  | "coffee"
  | "heart";

export interface ProfileLink {
  id: string;
  formulaIndex: string;
  title: string;
  subtitle: string;
  url: string;
  icon: IconName;
  badge?: string;
  featured?: boolean;
  external?: boolean;
  qrImage?: string;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  icon: IconName;
}

export interface SubjectItem {
  symbol: string;
  name: string;
  level: string;
}

export interface ExperienceItem {
  period: string;
  role: string;
  place: string;
  note: string;
}

export interface AchievementItem {
  year: string;
  title: string;
  detail: string;
}

export interface MathQuote {
  formula: string;
  text: string;
  author: string;
}

/**
 * Edit data di file ini untuk menyesuaikan seluruh isi portofolio & tautan.
 * Untuk mengganti foto profil, simpan file gambar di folder /public (misal: /public/foto-profil.jpg)
 * lalu isi avatarUrl: "/foto-profil.jpg". Biarkan kosong ("") untuk menampilkan monogram geometris.
 */
export const TEACHER_PROFILE = {
  name: "Yuanita Anggraeni, S.Pd",
  shortInitials: "YA",
  avatarUrl: "/profil.jpeg",
  role: "Guru Matematika",
  tagline: "Matematika itu bukan sekadar menghafal rumus.",
  location: "Metro, Lampung",
  availability: "Tersedia Les Privat & Kelas Online",
  email: "yuanita_anggraeni03@gmail.com",
  whatsappNumber: "6281373420852",
  copyrightYear: 2026,
  stats: [
    { value: "12+", label: "Thn Mengajar" },
    { value: "450+", label: "Siswa Dibimbing" },
  ],
  bio: "Saya percaya setiap siswa mampu menyukai matematika jika dijelaskan dengan visual yang tepat, alur logika yang jernih, dan contoh dari kehidupan sehari-hari.",
  links: [

    {
      id: "video-pembahasan",
      formulaIndex: "f₂",
      title: "Video Pembahasan & Trik Konsep",
      subtitle: "Penjelasan visual langkah demi langkah di YouTube",
      url: "https://youtube.com",
      icon: "youtube",
      external: true,
    },
    // {
    //   id: "kuis-interaktif",
    //   formulaIndex: "f₄",
    //   title: "Eksplorasi Grafik & Kuis Interaktif",
    //   subtitle: "Visualisasi fungsi interaktif dengan Desmos & GeoGebra",
    //   url: "https://www.desmos.com/calculator",
    //   icon: "calculator",
    //   external: true,
    // },
    {
      id: "catatan-harian",
      formulaIndex: "f₆",
      title: "Catatan Rumus & Soal Harian",
      subtitle: "pembahasan cepat setiap hari di Instagram",
      url: "https://instagram.com/yuanita_anggraeni",
      icon: "book",
      external: true,
    },
    {
      id: "coming soon",
      formulaIndex: "f1",
      title: "Modul & Bank Soal Matematika",
      subtitle: "Rangkuman PDF, cheat sheet rumus, dan latihan per bab",
      url: "https://drive.google.com",
      icon: "file",
      badge: "Coming soon",
      external: true,
    },
    {
      id: "traktir",
      formulaIndex: "f1",
      title: "Traktir Es dan Mochi",
      subtitle: "Beri dukungan saya untuk terus membuat konten belajar",
      url: "#",
      icon: "coffee",
      badge: "Support Me",
      qrImage: "/qr.jpeg",
    },
  ] satisfies ProfileLink[],
  socials: [
    {
      id: "wa",
      label: "WhatsApp",
      url: "https://wa.me/6281373420852",
      icon: "whatsapp",
    },
    {
      id: "ig",
      label: "Instagram",
      url: "https://instagram.com/yuanita_anggraeni",
      icon: "instagram",
    },
    {
      id: "yt",
      label: "YouTube",
      url: "https://youtube.com/@yuanitaanggraeni8006",
      icon: "youtube",
    },
    {
      id: "tt",
      label: "TikTok",
      url: "https://tiktok.com/@yuanitaanggraeni47",
      icon: "tiktok",
    },

    {
      id: "mail",
      label: "Email",
      url: "mailto:yuanita.anggraeni03@gmail.com",
      icon: "mail",
    },
  ] satisfies SocialLink[],
  subjects: [
    { symbol: "x²", name: "Aljabar", level: "SMP & SMA" },
    { symbol: "△", name: "Geometri", level: "SMP & SMA" },
    { symbol: "sin θ", name: "Trigonometri", level: "SMA" },
    { symbol: "∫", name: "Kalkulus", level: "SMA & Kuliah" },
    { symbol: "σ", name: "Statistika & Peluang", level: "SMP & SMA" },
    { symbol: "∑", name: "Olimpiade (OSN)", level: "Pembinaan" },
  ] satisfies SubjectItem[],
  experience: [
    {
      period: "2022 — Sekarang",
      role: "Guru Matematika SMA & Pembina OSN",
      place: "SMA Negeri 1 Metro",
      note: "",
    },
    {
      period: "2023 — Sekarang",
      role: "Guru Matematika SD, SMP & SMA",
      place: "AFM BIMBEL",
      note: "",
    },
    {
      period: "2014 — 2022",
      role: "Guru Matematika SMA",
      place: "SMA Muhammadiyah 2 Metro",
      note: "",
    },
    {
      period: "2014 — 2019",
      role: "Pengajar Matematika SD, SMP & SMA",
      place: "PRIMAGAMA METRO",
      note: "",
    },
  ] satisfies ExperienceItem[],
  achievements: [
    {
      year: "2025",
      title: "Finalis Guru Inovatif Matematika",
      detail: "Pengembangan media belajar interaktif berbasis GeoGebra",
    },
    {
      year: "2024",
      title: "Pembina Medali Perak OSN-K & OSN-P",
      detail: "Bidang Matematika tingkat SMA/MA",
    },
    {
      year: "2022",
      title: "Sertifikasi Pendidik Profesional",
      detail: "Magister Pendidikan Matematika",
    },
  ] satisfies AchievementItem[],
  quotes: [
    {
      formula: "e^{iπ} + 1 = 0",
      text: "Esensi matematika terletak pada kebebasan berpikir secara jernih dan logis.",
      author: "Georg Cantor",
    },
    {
      formula: "a² + b² = c²",
      text: "Matematika bukan tentang menghafal angka, melainkan tentang memahami hubungan.",
      author: "William Paul Thurston",
    },
    {
      formula: "∫ f′(x) dx = f(x) + C",
      text: "Jangan pernah takut pada soal yang sulit; di sanalah cara berpikir kita tumbuh.",
      author: "Terence Tao",
    },
    {
      formula: "φ = (1 + √5) / 2",
      text: "Alam semesta ditulis dalam bahasa matematika dengan simetri dan pola yang indah.",
      author: "Galileo Galilei",
    },
  ] satisfies MathQuote[],
};
