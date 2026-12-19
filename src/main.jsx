import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";
import {
  GraduationCap, Cpu, Sparkles, BookOpen, Code2, Award,
  ArrowRight, ArrowUpRight, Mail, Send, CheckCircle2, Copy,
  Terminal, Brain, Users, Briefcase, Menu, X, ExternalLink,
  Github, Linkedin, Play, MessageSquare, ScrollText, Feather,
  ShieldCheck, Bot
} from "lucide-react";

// ============================================================================
// KONFIGURASI PROFIL GURU (UBAH MAKLUMAT ANDA DI SINI)
// ============================================================================
const PORTFOLIO_CONFIG = {
  brandShort: "CIKGU.AI",
  fullName: "Cikgu Amirul Hakim", // Tukar kepada nama anda
  titleBadge: "GURU SEJARAH & BAHASA MELAYU · INOVATOR EDTECH & AI",
  email: "cikgu.amirul@example.com",
  location: "Malaysia",
  availability: "Terbuka untuk Bengkel AI & Perkongsian PdPc",
  roles: [
    "Guru Sejarah & Bahasa Melayu",
    "Pembina Bahan PdPc Berbantukan AI",
    "Fasilitator Teknologi Pendidikan (EdTech)"
  ],
  bio: "Menggabungkan pedagogi Sejarah dan Bahasa Melayu berteraskan KSSM dengan kecerdasan buatan (AI) serta teknologi web interaktif bagi melahirkan pembelajaran bilik darjah yang aktif, kritis, dan relevan dengan era digital.",
  githubUrl: "https://github.com",
  linkedinUrl: "https://linkedin.com",
  metrics: [
    { label: "Murid Dibimbing", value: "1,850+", icon: Users },
    { label: "Bengkel PdPc & AI", value: "36", icon: GraduationCap },
    { label: "Inovasi Bahan Digital", value: "14", icon: Cpu },
    { label: "Impak Minat Murid", value: "96.8%", icon: Award }
  ]
};

// PENJANA RPH DIGITAL & AKTIVITI PDPC (SEJARAH + BAHASA MELAYU)
const RPH_BLUEPRINTS = {
  sejarah: {
    title: "PdPc Sejarah KSSM Berbantukan AI",
    tools: ["SejarahVerse AI", "Garis Masa Interaktif", "Quizizz / Kahoot"],
    levels: {
      menengahRendah: {
        objektif: "Murid dapat menyusun kronologi Kesultanan Melayu Melaka serta menjelaskan faktor kegemilangannya secara berstruktur.",
        aktiviti: "Simulasi 'Temu Bual Tokoh Sejarah' menggunakan AI berpandukan fakta buku teks, diikuti aktiviti peta minda berkumpulan.",
        pentaksiran: "PBD Tahap Penguasaan (TP4–TP6): Pembentangan bukti sejarah dan kuiz kronologi pantas."
      },
      spm: {
        objektif: "Murid dapat menganalisis isu Perlembagaan Persekutuan dan menjawab soalan KBAT Sejarah SPM dengan huraian fakta yang tepat.",
        aktiviti: "Debat berpandukan dokumen sejarah digital bersama semakan hujah dan pembinaan rangka esei berbantukan AI.",
        pentaksiran: "Penilaian rubrik kertas 2 SPM: Fakta (40%), Huraian bersebab-akibat (35%), Contoh & inferens (25%)."
      },
      guru: {
        objektif: "Guru dapat membina bahan visual zaman silam dan soalan KBAT Sejarah yang menarik dalam masa kurang 15 minit.",
        aktiviti: "Bengkel praktikal penulisan prompt berfakta KSSM untuk mengelakkan halusinasi sejarah dan menghasilkan infografik PdPc.",
        pentaksiran: "Penghasilan 1 set RPH lengkap berserta slaid interaktif dan modul pentaksiran digital."
      }
    }
  },
  bm: {
    title: "PdPc Bahasa Melayu & Penulisan Pintar",
    tools: ["KalamPintar AI", "Korpus DBP", "Padlet / Google Classroom"],
    levels: {
      menengahRendah: {
        objektif: "Murid dapat mengenal pasti kesalahan tatabahasa (sintaksis & morfologi) serta menggunakan peribahasa yang tepat dalam ayat.",
        aktiviti: "Permainan 'Detektif Bahasa': Murid mengesan dan membetulkan ayat janaan AI yang mengandungi kesilapan imbuhan serta ejaan.",
        pentaksiran: "PBD Lisan & Penulisan: Skor ketepatan tatabahasa dan pembinaan perenggan isi yang kohesif."
      },
      spm: {
        objektif: "Murid dapat menghasilkan karangan respons terbuka SPM yang matang menggunakan penanda wacana dan kosa kata luas.",
        aktiviti: "Bimbingan langkah demi langkah bersama tutor AI (mod Sokratik: memberi cadangan penambahbaikan gaya bahasa tanpa menulis keseluruhan karangan).",
        pentaksiran: "Semakan berdasarkan rubrik Cemerlang SPM: Idea relevan (40%), Bahasa gramatis (40%), Pengolahan (20%)."
      },
      guru: {
        objektif: "Guru Bahasa Melayu dapat memanfaatkan AI untuk menyediakan bahan rangsangan karangan dan pembezaan tahap murid (differentiated learning).",
        aktiviti: "Makmal pembinaan rubrik semakan karangan pantas dan penjanaan teks pemahaman pelbagai aras kebolehan.",
        pentaksiran: "Portfolio mini bahan bantu mengajar (BBM) digital sedia guna untuk bilik darjah."
      }
    }
  }
};

const PROJECTS = [
  {
    id: "sejarahverse",
    category: "sejarah",
    categoryLabel: "Inovasi Sejarah",
    title: "SejarahVerse AI – Simulasi Dialog Tokoh & Garis Masa",
    summary: "Aplikasi web interaktif yang membolehkan murid menemu bual tokoh sejarah secara simulasi berpandukan fakta buku teks KSSM.",
    impact: "Meningkatkan penglibatan aktif murid sebanyak 44% dalam topik Sejarah Tingkatan 4 & 5.",
    architecture: "Antara muka React + prompt kawalan fakta KSSM + garis masa visual interaktif.",
    stack: ["React", "AI Prompt Guardrail", "KSSM Sejarah"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "kalampintar",
    category: "bm",
    categoryLabel: "Inovasi Bahasa Melayu",
    title: "KalamPintar – Jurulatih Karangan & Tatabahasa SPM",
    summary: "Sistem bimbingan penulisan Bahasa Melayu berasaskan AI yang menilai struktur perenggan, kata hubung, dan penggunaan peribahasa.",
    impact: "Membantu 180+ calon SPM meningkatkan kelancaran huraian isi dan ketepatan tatabahasa.",
    architecture: "Enjin analisis teks BM + maklum balas Sokratik tanpa menjana jawapan tiruan secara terus.",
    stack: ["EdTech AI", "Rubrik SPM", "JavaScript"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "arkib-kssm",
    category: "tech",
    categoryLabel: "Platform EdTech",
    title: "ArkibDigital – Portal Nota & PBD Sejarah / BM",
    summary: "Pusat sehenti nota padat, audio ringkasan, dan kuiz adaptif untuk ulang kaji pantas murid sebelum peperiksaan.",
    impact: "Digunakan secara aktif oleh lebih 600 murid dan 12 guru panitia di peringkat daerah.",
    architecture: "Aplikasi web ringan mesra telefon pintar dengan penjejak penguasaan topik PBD.",
    stack: ["React", "Web Audio", "Analitik PBD"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "detektif-bahasa",
    category: "bm",
    categoryLabel: "Inovasi Bahasa Melayu",
    title: "Detektif Bahasa – Gamifikasi Morfologi & Sintaksis",
    summary: "Permainan web interaktif bagi melatih murid mengesan kesilapan imbuhan, kata sendi nama, dan struktur ayat majmuk.",
    impact: "Mengurangkan kesilapan lazim tatabahasa murid dalam ujian bertulis sebanyak 35%.",
    architecture: "Enjin kuiz berasaskan tahap kesukaran dengan papan skor bilik darjah.",
    stack: ["HTML5 / CSS", "React", "Gamifikasi"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "kit-ai-guru",
    category: "tech",
    categoryLabel: "Latihan Guru & AI",
    title: "Kit AI Guru Kemanusiaan & Bahasa",
    summary: "Modul panduan praktikal untuk guru membina RPH, soalan KBAT, dan poster pengajaran menggunakan AI secara beretika.",
    impact: "Dimuat turun dan digunakan dalam 15 sesi LDP peringkat sekolah dan PPD.",
    architecture: "Himpunan templat prompt berstruktur untuk subjek Sejarah, Bahasa Melayu, dan Geografi.",
    stack: ["AI Literacy", "RPH Digital", "LDP Guru"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "peta-empayar",
    category: "sejarah",
    categoryLabel: "Inovasi Sejarah",
    title: "Atlas Sejarah Interaktif Nusantara",
    summary: "Peta laluan perdagangan, kerajaan awal Alam Melayu, dan titik peristiwa kemerdekaan lengkap dengan kad fakta ringkas.",
    impact: "Memudahkan murid memvisualisasikan lokasi geografi sejarah tanpa hafalan semata-mata.",
    architecture: "Komponen peta SVG interaktif dengan penapis era zaman dan soalan pengukuhan.",
    stack: ["SVG Interaktif", "React", "Visual PdPc"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  }
];

const CERTIFICATES = [
  {
    year: "2025",
    title: "Ikon Guru Inovatif Teknologi Pendidikan & AI",
    issuer: "Kolokium Inovasi Pendidikan Peringkat Negeri",
    badge: "Anugerah Utama"
  },
  {
    year: "2024",
    title: "Google Certified Educator (Level 1 & 2)",
    issuer: "Google for Education",
    badge: "Disahkan"
  },
  {
    year: "2024",
    title: "Pembentang Kajian Tindakan: AI dalam Penulisan BM",
    issuer: "Simposium Pendidikan Bahasa & Sastera",
    badge: "Pembentang"
  },
  {
    year: "2023",
    title: "Pembangun Modul PdPc Digital Sejarah KSSM",
    issuer: "Bengkel Pemerkasaan Panitia Daerah",
    badge: "Jurulatih"
  }
];

const SKILLS = [
  { name: "Pedagogi Sejarah KSSM & KBAT", domain: "edu", level: 96 },
  { name: "Pengajaran Bahasa Melayu, Karangan & Tatabahasa", domain: "edu", level: 97 },
  { name: "Integrasi AI dalam PdPc & Reka Bentuk Prompt", domain: "ai", level: 93 },
  { name: "Etika AI Pendidikan & Pentaksiran PBD", domain: "ai", level: 90 },
  { name: "Pembangunan Web EdTech (React, HTML, CSS)", domain: "tech", level: 88 },
  { name: "Gamifikasi & Analitik Pembelajaran Murid", domain: "tech", level: 91 }
];

const TIMELINE_DATA = {
  mengajar: [
    {
      period: "2021 – Kini",
      role: "Guru Sejarah & Bahasa Melayu (Menengah Atas & Rendah)",
      org: "Sekolah Menengah Kebangsaan",
      detail: "Mengajar Sejarah dan Bahasa Melayu KSSM, membimbing calon SPM, serta menerajui inovasi PdPc digital di peringkat panitia."
    },
    {
      period: "2019 – 2021",
      role: "Penyelaras Teknologi Pendidikan & Kelab Inovasi",
      org: "Unit Akademik & ICT Sekolah",
      detail: "Melatih guru menggunakan pelantar pembelajaran digital, kuiz interaktif, dan pengurusan data PBD secara berpusat."
    }
  ],
  teknologi: [
    {
      period: "2023 – Kini",
      role: "Pembangun Alat Bantu Mengajar Berasaskan AI & Web",
      org: "Inisiatif EdTech Kendiri",
      detail: "Membina aplikasi mikro seperti SejarahVerse AI dan KalamPintar untuk membantu ulang kaji kendiri murid di luar waktu kelas."
    },
    {
      period: "2022 – Kini",
      role: "Penceramah & Fasilitator Bengkel AI untuk Pendidik",
      org: "LDP Sekolah & Komuniti Guru",
      detail: "Mengendalikan sesi perkongsian praktikal cara menggunakan AI untuk menjana RPH, bahan visual Sejarah, dan latihan tatabahasa."
    }
  ]
};

// ENJIN BALASAN CHATBOT PORTFOLIO
const generateBotReply = (query) => {
  const q = query.toLowerCase();
  if (q.includes("sejarah")) {
    return "Dalam subjek Sejarah, saya menggabungkan garis masa interaktif (Atlas Nusantara) dan simulasi dialog tokoh berbantukan AI (SejarahVerse AI) yang dikawal rapi mengikut fakta buku teks KSSM serta fokus kepada soalan KBAT SPM.";
  }
  if (q.includes("bahasa") || q.includes("bm") || q.includes("karangan")) {
    return "Untuk Bahasa Melayu, saya membangunkan KalamPintar dan Detektif Bahasa bagi melatih murid menulis karangan yang kohesif, menggunakan peribahasa yang tepat, serta mengesan kesalahan tatabahasa secara gamifikasi.";
  }
  if (q.includes("ai") || q.includes("tech") || q.includes("teknologi")) {
    return "Pendekatan saya ialah 'AI sebagai Pembantu Pedagogi, bukan pengganti guru'. AI digunakan untuk memperibadikan latihan murid, memvisualisasikan peristiwa sejarah, dan menjimatkan masa guru membina BBM.";
  }
  if (q.includes("sijil") || q.includes("anugerah") || q.includes("bengkel") || q.includes("jemput")) {
    return `Saya menerima pengiktirafan Ikon Guru Inovatif EdTech & Google Certified Educator, serta aktif mengendalikan bengkel AI dalam PdPc. Untuk jemputan ceramah atau kolaborasi, hubungi ${PORTFOLIO_CONFIG.email} atau guna borang di bahagian bawah.`;
  }
  return "Terima kasih kerana bertanya! Saya ialah pembantu maya portfolio Cikgu. Anda boleh bertanya tentang pendekatan PdPc Sejarah, inovasi Bahasa Melayu, projek EdTech & AI, atau cara menjemput saya untuk bengkel guru.";
};

function App() {
  const [roleIdx, setRoleIdx] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);

  // Interactive RPH / PdPc Lab
  const [labSubject, setLabSubject] = useState("sejarah");
  const [labLevel, setLabLevel] = useState("spm");

  // Projects, Skills & Timeline
  const [projFilter, setProjFilter] = useState("all");
  const [activeProject, setActiveProject] = useState(null);
  const [skillDomain, setSkillDomain] = useState("all");
  const [timelineTab, setTimelineTab] = useState("mengajar");

  // Contact form
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    topic: "Jemputan Bengkel AI dalam PdPc",
    message: ""
  });
  const [submittedNote, setSubmittedNote] = useState(false);

  // Floating AI Assistant Chatbot
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "bot",
      text: "Salam sejahtera! Saya pembantu AI portfolio ini. Ingin tahu tentang PdPc Sejarah, Bahasa Melayu, atau projek EdTech Cikgu?"
    }
  ]);

  const [toast, setToast] = useState("");
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  useEffect(() => {
    const id = setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % PORTFOLIO_CONFIG.roles.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") {
        setActiveProject(null);
        setMobileMenu(false);
        setChatOpen(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  const copyEmail = () => {
    navigator.clipboard?.writeText(PORTFOLIO_CONFIG.email);
    showToast(`E-mel disalin: ${PORTFOLIO_CONFIG.email}`);
  };

  const scrollToSection = (id) => {
    setMobileMenu(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      return showToast("Sila lengkapkan semua ruangan borang.");
    }
    setSubmittedNote(true);
    showToast("Mesej jemputan/kolaborasi berjaya direkodkan!");
    setContactForm({
      name: "",
      email: "",
      topic: "Jemputan Bengkel AI dalam PdPc",
      message: ""
    });
  };

  const handleSendChat = (textToSend) => {
    const msg = (textToSend ?? chatInput).trim();
    if (!msg) return;
    const reply = generateBotReply(msg);
    setChatMessages((prev) => [
      ...prev,
      { sender: "user", text: msg },
      { sender: "bot", text: reply }
    ]);
    if (!textToSend) setChatInput("");
  };

  const currentBlueprint = RPH_BLUEPRINTS[labSubject];
  const currentPlan = currentBlueprint.levels[labLevel];
  const filteredProjects = PROJECTS.filter(
    (p) => projFilter === "all" || p.category === projFilter
  );
  const filteredSkills = SKILLS.filter(
    (s) => skillDomain === "all" || s.domain === skillDomain
  );

  return (
    <div className="pf-wrapper">
      {toast && <div className="pf-toast mono">{toast}</div>}

      {/* NAVIGASI */}
      <header className="pf-nav">
        <div className="pf-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <div className="pf-brand-badge">
            <Brain size={20} />
          </div>
          <div>
            <span className="mono" style={{ fontWeight: 800, fontSize: "0.95rem" }}>
              {PORTFOLIO_CONFIG.brandShort}
            </span>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
              Sejarah · Bahasa Melayu · AI
            </div>
          </div>
        </div>

        <nav className="pf-nav-links mono">
          <button className="pf-nav-link" onClick={() => scrollToSection("pdpc-lab")}>Makmal RPH</button>
          <button className="pf-nav-link" onClick={() => scrollToSection("projects")}>Inovasi</button>
          <button className="pf-nav-link" onClick={() => scrollToSection("certs")}>Sijil</button>
          <button className="pf-nav-link" onClick={() => scrollToSection("experience")}>Pengalaman</button>
          <button className="pf-nav-link" onClick={() => scrollToSection("contact")}>Jemputan</button>
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <div className="pf-status-pill mono">
            <span className="pf-dot" /> {PORTFOLIO_CONFIG.availability}
          </div>
          <button
            className="pf-mobile-btn"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Menu"
          >
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileMenu && (
          <div className="pf-mobile-drawer mono">
            <button className="pf-nav-link" onClick={() => scrollToSection("pdpc-lab")}>Makmal RPH</button>
            <button className="pf-nav-link" onClick={() => scrollToSection("projects")}>Inovasi</button>
            <button className="pf-nav-link" onClick={() => scrollToSection("certs")}>Sijil</button>
            <button className="pf-nav-link" onClick={() => scrollToSection("experience")}>Pengalaman</button>
            <button className="pf-nav-link" onClick={() => scrollToSection("contact")}>Jemputan</button>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="pf-hero">
        <div className="pf-hero-grid">
          <div>
            <div className="pf-eyebrow mono">
              <Sparkles size={14} /> {PORTFOLIO_CONFIG.titleBadge}
            </div>
            <h1 className="pf-hero-title">
              Memperkasakan Pendidikan{" "}
              <span className="pf-grad-text">Sejarah &amp; Bahasa Melayu</span> Melalui Tech &amp; AI.
            </h1>
            <div className="pf-role-rotator mono">
              <Terminal size={15} color="#06B6D4" />
              <span>Fokus Utama: </span>
              <strong>{PORTFOLIO_CONFIG.roles[roleIdx]}</strong>
            </div>
            <p className="pf-hero-desc">{PORTFOLIO_CONFIG.bio}</p>

            <div className="pf-hero-actions">
              <button className="pf-btn-primary mono" onClick={() => scrollToSection("projects")}>
                Terokai Inovasi PdPc <ArrowRight size={16} />
              </button>
              <button className="pf-btn-ghost mono" onClick={() => scrollToSection("pdpc-lab")}>
                <Play size={15} /> Cuba Penjana RPH AI
              </button>
              <button className="pf-btn-ghost mono" onClick={() => setChatOpen(true)}>
                <Bot size={15} /> Tanya Pembantu AI
              </button>
            </div>
          </div>

          {/* PROFIL TERMINAL GURU */}
          <div className="pf-hero-card">
            <div className="pf-terminal-head mono">
              <div className="pf-terminal-dots">
                <span style={{ background: "#F43F5E" }} />
                <span style={{ background: "#F59E0B" }} />
                <span style={{ background: "#10B981" }} />
              </div>
              <span>profil_pendidik.json</span>
            </div>
            <div className="pf-terminal-body mono">
              <div><span className="c-key">"nama"</span>: <span className="c-str">"{PORTFOLIO_CONFIG.fullName}"</span>,</div>
              <div><span className="c-key">"subjek_teras"</span>: [<span className="c-str">"Sejarah KSSM"</span>, <span className="c-str">"Bahasa Melayu"</span>],</div>
              <div><span className="c-key">"kepakaran_digital"</span>: [</div>
              <div style={{ paddingLeft: "1rem" }}><span className="c-str">"AI dalam Bilik Darjah"</span>,</div>
              <div style={{ paddingLeft: "1rem" }}><span className="c-str">"Aplikasi Web PdPc"</span>,</div>
              <div style={{ paddingLeft: "1rem" }}><span className="c-str">"Gamifikasi &amp; Analitik PBD"</span></div>
              <div>],</div>
              <div><span className="c-key">"falsafah"</span>: <span className="c-acc">"Menghidupkan jiwa sejarah dan keindahan bahasa melalui teknologi masa hadapan."</span></div>
            </div>
          </div>
        </div>

        {/* METRIK IMPAK */}
        <div className="pf-metrics-strip">
          {PORTFOLIO_CONFIG.metrics.map((m, i) => {
            const Icon = m.icon;
            return (
              <div key={i} className="pf-metric-box">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                    {m.label}
                  </span>
                  <Icon size={16} color="#06B6D4" />
                </div>
                <strong className="mono" style={{ fontSize: "1.65rem", marginTop: "0.35rem", display: "block" }}>
                  {m.value}
                </strong>
              </div>
            );
          })}
        </div>
      </section>

      {/* MAKMAL INTERAKTIF RPH & PDPC AI */}
      <section id="pdpc-lab" className="pf-section">
        <div className="pf-sec-head">
          <span className="pf-sec-kicker mono">SIMULASI PEDAGOGI INTERAKTIF</span>
          <h2 className="pf-sec-title">Makmal RPH Digital &amp; Strategi PdPc AI</h2>
          <p className="pf-sec-sub">
            Pilih mata pelajaran dan kumpulan sasaran untuk melihat contoh pelan pengajaran interaktif yang saya laksanakan di bilik darjah dan bengkel guru.
          </p>
        </div>

        <div className="pf-lab-card">
          <div className="pf-lab-controls">
            <div>
              <label className="mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)", display: "block", marginBottom: "0.45rem" }}>
                1. PILIH MATA PELAJARAN
              </label>
              <div className="pf-pill-group mono">
                <button
                  className={`pf-pill-btn ${labSubject === "sejarah" ? "active" : ""}`}
                  onClick={() => setLabSubject("sejarah")}
                >
                  <ScrollText size={14} /> Sejarah KSSM
                </button>
                <button
                  className={`pf-pill-btn ${labSubject === "bm" ? "active" : ""}`}
                  onClick={() => setLabSubject("bm")}
                >
                  <Feather size={14} /> Bahasa Melayu
                </button>
              </div>
            </div>

            <div>
              <label className="mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)", display: "block", marginBottom: "0.45rem" }}>
                2. PILIH SASARAN / TINGKATAN
              </label>
              <div className="pf-pill-group mono">
                {[
                  { id: "menengahRendah", label: "Menengah Rendah (T1–T3)" },
                  { id: "spm", label: "Menengah Atas (SPM)" },
                  { id: "guru", label: "Bengkel LDP Guru" }
                ].map((lvl) => (
                  <button
                    key={lvl.id}
                    className={`pf-pill-btn ${labLevel === lvl.id ? "active" : ""}`}
                    onClick={() => setLabLevel(lvl.id)}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pf-lab-output" key={`${labSubject}-${labLevel}`}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <BookOpen size={18} color="#818CF8" /> {currentBlueprint.title}
              </h3>
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                {currentBlueprint.tools.map((tool, i) => (
                  <span key={i} className="pf-tag mono">{tool}</span>
                ))}
              </div>
            </div>

            <div className="pf-lab-grid">
              <div className="pf-lab-box">
                <span className="mono" style={{ color: "#818CF8", fontSize: "0.72rem", fontWeight: 700 }}>
                  OBJEKTIF PEMBELAJARAN
                </span>
                <p>{currentPlan.objektif}</p>
              </div>
              <div className="pf-lab-box">
                <span className="mono" style={{ color: "#06B6D4", fontSize: "0.72rem", fontWeight: 700 }}>
                  AKTIVITI PDPC &amp; AI
                </span>
                <p>{currentPlan.aktiviti}</p>
              </div>
              <div className="pf-lab-box">
                <span className="mono" style={{ color: "#10B981", fontSize: "0.72rem", fontWeight: 700 }}>
                  PENTAKSIRAN (PBD / RUBRIK)
                </span>
                <p>{currentPlan.pentaksiran}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PAMERAN PROJEK INOVASI */}
      <section id="projects" className="pf-section">
        <div className="pf-sec-head">
          <span className="pf-sec-kicker mono">HASIL KARYA &amp; INOVASI DIGITAL</span>
          <h2 className="pf-sec-title">Projek EdTech, AI &amp; Modul Subjek</h2>
          <p className="pf-sec-sub">
            Klik mana-mana kad projek untuk meneliti impak di bilik darjah, seni bina sistem, dan teknologi yang digunakan.
          </p>
        </div>

        <div className="pf-filter-row mono">
          {[
            { id: "all", label: "Semua Projek (6)" },
            { id: "sejarah", label: "Inovasi Sejarah" },
            { id: "bm", label: "Inovasi Bahasa Melayu" },
            { id: "tech", label: "Platform & Latihan Guru" }
          ].map((f) => (
            <button
              key={f.id}
              className={`pf-pill-btn ${projFilter === f.id ? "active" : ""}`}
              onClick={() => setProjFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="pf-projects-grid">
          {filteredProjects.map((proj) => (
            <article
              key={proj.id}
              className="pf-proj-card"
              onClick={() => setActiveProject(proj)}
            >
              <div>
                <div className="pf-proj-top">
                  <span className="pf-tag mono">{proj.categoryLabel}</span>
                  <div className="pf-proj-icon">
                    <ArrowUpRight size={16} />
                  </div>
                </div>
                <h3 className="pf-proj-title">{proj.title}</h3>
                <p className="pf-proj-desc">{proj.summary}</p>
              </div>

              <div>
                <div className="pf-stack-row mono">
                  {proj.stack.map((s, idx) => (
                    <span key={idx} className="pf-stack-chip">{s}</span>
                  ))}
                </div>
                <div className="pf-proj-foot mono">
                  <span>Lihat Kajian Kes</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* GALERI SIJIL & PENGIKTIRAFAN */}
      <section id="certs" className="pf-section">
        <div className="pf-sec-head">
          <span className="pf-sec-kicker mono">PENCAPAIAN &amp; PENTAULIAHAN</span>
          <h2 className="pf-sec-title">Sijil Profesional, Anugerah &amp; Pembentangan</h2>
        </div>

        <div className="pf-certs-grid">
          {CERTIFICATES.map((cert, i) => (
            <div key={i} className="pf-cert-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                <span className="mono" style={{ fontSize: "0.72rem", color: "#06B6D4", fontWeight: 700 }}>
                  {cert.year}
                </span>
                <span className="pf-tag mono" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <ShieldCheck size={12} /> {cert.badge}
                </span>
              </div>
              <h3 style={{ fontSize: "1rem", fontWeight: 800, lineHeight: 1.4, marginBottom: "0.4rem" }}>
                {cert.title}
              </h3>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{cert.issuer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* KEMAHIRAN & GARIS MASA KERJAYA */}
      <section id="experience" className="pf-section">
        <div className="pf-sec-head">
          <span className="pf-sec-kicker mono">KEPAKARAN &amp; REKOD PERKHIDMATAN</span>
          <h2 className="pf-sec-title">Kompetensi Guru &amp; Pengalaman Teknologi</h2>
        </div>

        <div className="pf-skills-layout">
          <div className="pf-skill-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <Code2 size={18} color="#06B6D4" /> Matriks Kemahiran
              </h3>
              <div className="pf-pill-group mono">
                {[
                  { id: "all", label: "Semua" },
                  { id: "edu", label: "Pedagogi" },
                  { id: "ai", label: "AI" },
                  { id: "tech", label: "Tech" }
                ].map((d) => (
                  <button
                    key={d.id}
                    className={`pf-pill-btn ${skillDomain === d.id ? "active" : ""}`}
                    style={{ padding: "0.3rem 0.65rem", fontSize: "0.7rem" }}
                    onClick={() => setSkillDomain(d.id)}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem" }}>
              {filteredSkills.map((sk, idx) => (
                <div key={idx}>
                  <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", marginBottom: "0.35rem" }}>
                    <span>{sk.name}</span>
                    <strong style={{ color: "#818CF8" }}>{sk.level}%</strong>
                  </div>
                  <div className="pf-bar-track">
                    <div className="pf-bar-fill" style={{ width: `${sk.level}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pf-skill-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <Briefcase size={18} color="#818CF8" /> Garis Masa Kerjaya
              </h3>
              <div className="pf-pill-group mono">
                <button
                  className={`pf-pill-btn ${timelineTab === "mengajar" ? "active" : ""}`}
                  style={{ padding: "0.3rem 0.65rem", fontSize: "0.7rem" }}
                  onClick={() => setTimelineTab("mengajar")}
                >
                  Pengajaran
                </button>
                <button
                  className={`pf-pill-btn ${timelineTab === "teknologi" ? "active" : ""}`}
                  style={{ padding: "0.3rem 0.65rem", fontSize: "0.7rem" }}
                  onClick={() => setTimelineTab("teknologi")}
                >
                  Tech &amp; AI
                </button>
              </div>
            </div>

            <div className="pf-timeline">
              {TIMELINE_DATA[timelineTab].map((item, i) => (
                <div key={i} className="pf-tl-item">
                  <span className="pf-tl-dot" />
                  <span className="mono" style={{ fontSize: "0.72rem", color: "#06B6D4", fontWeight: 700 }}>
                    {item.period}
                  </span>
                  <h4 style={{ fontSize: "0.96rem", fontWeight: 800, marginTop: "0.15rem" }}>
                    {item.role}
                  </h4>
                  <div style={{ fontSize: "0.8rem", color: "#818CF8", marginBottom: "0.3rem" }}>
                    {item.org}
                  </div>
                  <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.55 }}>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BORANG JEMPUTAN & KOLABORASI */}
      <section id="contact" className="pf-section">
        <div className="pf-contact-grid">
          <div className="pf-contact-card">
            <span className="pf-sec-kicker mono">JEMPUTAN &amp; KOLABORASI</span>
            <h2 style={{ fontSize: "1.65rem", fontWeight: 800, marginTop: "0.35rem", marginBottom: "0.65rem" }}>
              Mari Berkolaborasi dalam Pendidikan Digital
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.65, marginBottom: "1.25rem" }}>
              Terbuka untuk jemputan bengkel LDP guru, perkongsian teknik menjawab SPM Sejarah &amp; Bahasa Melayu, serta pembangunan bahan bantu mengajar berbantukan AI.
            </p>

            <div className="mono" style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#050914", padding: "0.75rem 0.9rem", borderRadius: "10px", border: "1px solid var(--border)" }}>
                <span style={{ fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Mail size={15} color="#06B6D4" /> {PORTFOLIO_CONFIG.email}
                </span>
                <button className="pf-pill-btn" style={{ padding: "0.3rem 0.65rem", fontSize: "0.72rem" }} onClick={copyEmail}>
                  <Copy size={12} /> Salin
                </button>
              </div>

              <div style={{ display: "flex", gap: "0.6rem" }}>
                <a href={PORTFOLIO_CONFIG.linkedinUrl} target="_blank" rel="noreferrer" className="pf-btn-ghost" style={{ flex: 1, justifyContent: "center" }}>
                  <Linkedin size={15} /> LinkedIn
                </a>
                <a href={PORTFOLIO_CONFIG.githubUrl} target="_blank" rel="noreferrer" className="pf-btn-ghost" style={{ flex: 1, justifyContent: "center" }}>
                  <Github size={15} /> GitHub
                </a>
              </div>
            </div>
          </div>

          <div className="pf-contact-card">
            {submittedNote ? (
              <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                <CheckCircle2 size={42} color="#10B981" style={{ marginBottom: "0.75rem" }} />
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800 }}>Mesej Diterima</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: "0.5rem 0 1.2rem" }}>
                  Terima kasih kerana menghubungi saya. Maklum balas akan diberikan dalam kadar segera.
                </p>
                <button className="pf-btn-primary mono" onClick={() => setSubmittedNote(false)}>
                  Hantar Mesej Baharu
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
                  <input
                    type="text"
                    className="pf-input mono"
                    placeholder="Nama Anda"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    required
                  />
                  <input
                    type="email"
                    className="pf-input mono"
                    placeholder="E-mel Rasmi / Sekolah"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    required
                  />
                </div>
                <select
                  className="pf-input mono"
                  value={contactForm.topic}
                  onChange={(e) => setContactForm({ ...contactForm, topic: e.target.value })}
                >
                  <option value="Jemputan Bengkel AI dalam PdPc">Jemputan Bengkel AI dalam PdPc</option>
                  <option value="Ceramah Teknik Menjawab Sejarah / BM SPM">Ceramah Teknik Menjawab Sejarah / BM SPM</option>
                  <option value="Kolaborasi Pembangunan Aplikasi EdTech">Kolaborasi Pembangunan Aplikasi EdTech</option>
                  <option value="Pertanyaan Umum">Pertanyaan Umum</option>
                </select>
                <textarea
                  rows="4"
                  className="pf-input mono"
                  placeholder="Nyatakan tarikh cadangan, sekolah/institusi, atau tujuan jemputan..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  required
                />
                <button type="submit" className="pf-btn-primary mono" style={{ justifyContent: "center" }}>
                  <Send size={15} /> Hantar Jemputan
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="pf-footer mono">
        <span>&copy; {new Date().getFullYear()} {PORTFOLIO_CONFIG.fullName} · Guru Sejarah, Bahasa Melayu &amp; Inovator AI</span>
        <span>Dibina dengan React &amp; Pedagogi Digital</span>
      </footer>

      {/* MODAL KAJIAN KES PROJEK */}
      {activeProject && (
        <div className="pf-modal-backdrop" onClick={() => setActiveProject(null)}>
          <div className="pf-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.9rem" }}>
              <div>
                <span className="pf-tag mono">{activeProject.categoryLabel}</span>
                <h3 style={{ fontSize: "1.3rem", fontWeight: 800, marginTop: "0.4rem" }}>
                  {activeProject.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveProject(null)}
                style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", lineHeight: 1.65, marginBottom: "1rem" }}>
              {activeProject.summary}
            </p>

            <div className="pf-lab-box" style={{ marginBottom: "0.8rem" }}>
              <span className="mono" style={{ color: "#10B981", fontSize: "0.72rem", fontWeight: 700 }}>
                IMPAK BILIK DARJAH
              </span>
              <p>{activeProject.impact}</p>
            </div>

            <div className="pf-lab-box" style={{ marginBottom: "1rem" }}>
              <span className="mono" style={{ color: "#06B6D4", fontSize: "0.72rem", fontWeight: 700 }}>
                SENI BINA &amp; PENDEKATAN
              </span>
              <p>{activeProject.architecture}</p>
            </div>

            <div className="pf-stack-row mono" style={{ marginBottom: "1.25rem" }}>
              {activeProject.stack.map((s, idx) => (
                <span key={idx} className="pf-stack-chip">{s}</span>
              ))}
            </div>

            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <a href={activeProject.demoUrl} target="_blank" rel="noreferrer" className="pf-btn-primary mono">
                <ExternalLink size={15} /> Paparan Demo
              </a>
              <a href={activeProject.repoUrl} target="_blank" rel="noreferrer" className="pf-btn-ghost mono">
                <Github size={15} /> Kod Sumber
              </a>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING AI PORTFOLIO ASSISTANT */}
      <button
        className="pf-chat-fab"
        onClick={() => setChatOpen(!chatOpen)}
        aria-label="Pembantu AI Portfolio"
      >
        {chatOpen ? <X size={22} /> : <MessageSquare size={22} />}
      </button>

      {chatOpen && (
        <div className="pf-chat-box">
          <div className="pf-chat-head mono">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Bot size={18} color="#06B6D4" />
              <span>Pembantu AI Portfolio</span>
            </div>
            <button onClick={() => setChatOpen(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer" }}>
              <X size={16} />
            </button>
          </div>

          <div className="pf-chat-msgs">
            {chatMessages.map((m, i) => (
              <div key={i} className={`pf-chat-bubble ${m.sender === "user" ? "is-user" : "is-bot"}`}>
                {m.text}
              </div>
            ))}
          </div>

          <div className="pf-chat-chips mono">
            {["PdPc Sejarah AI?", "Inovasi Bahasa Melayu?", "Jemputan Bengkel?"].map((q, i) => (
              <button key={i} className="pf-chat-chip" onClick={() => handleSendChat(q)}>
                {q}
              </button>
            ))}
          </div>

          <form
            className="pf-chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
          >
            <input
              type="text"
              placeholder="Tulis soalan anda..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit" aria-label="Hantar">
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
