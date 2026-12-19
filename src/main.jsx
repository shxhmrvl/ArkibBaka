import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import "./style.css";
import {
  GraduationCap, Cpu, Sparkles, BookOpen, Code2, Layers, Award,
  ArrowRight, ArrowUpRight, Mail, Send, CheckCircle2, Copy,
  Terminal, Brain, Users, Briefcase, Menu, X, ExternalLink,
  Github, Linkedin, Play, Compass
} from "lucide-react";

// ============================================================================
// EDITABLE PORTFOLIO CONFIGURATION (SWAP WITH YOUR PERSONAL DETAILS)
// ============================================================================
const PORTFOLIO_CONFIG = {
  brandShort: "NEXUS.EDU",
  fullName: "Dr. Amirul Hakim", // Tukar kepada nama anda
  email: "amirul.edtech@example.com",
  location: "Kuala Lumpur, Malaysia",
  availability: "Open for AI Workshops & EdTech Advisory",
  roles: [
    "AI Curriculum Architect",
    "EdTech Systems Engineer",
    "Technical Educator & Mentor"
  ],
  bio: "Bridging foundational computer science pedagogy with applied artificial intelligence. Designing production-grade learning platforms, LLM-powered tutoring workflows, and industry-aligned engineering bootcamps.",
  githubUrl: "https://github.com",
  linkedinUrl: "https://linkedin.com",
  metrics: [
    { label: "Learners Mentored", value: "2,400+", icon: Users },
    { label: "AI & Tech Workshops", value: "48", icon: GraduationCap },
    { label: "Deployed EdTech Systems", value: "14", icon: Cpu },
    { label: "Curriculum Satisfaction", value: "98.4%", icon: Award }
  ]
};

const LESSON_BLUEPRINTS = {
  ml: {
    title: "Applied Machine Learning Foundations",
    tools: ["Python", "Scikit-Learn", "JupyterLab"],
    levels: {
      student: {
        outcome: "Build and evaluate a real-world classification model from raw CSV data.",
        lab: "Hands-on Titanic & Campus Grade Predictor notebook with visual decision boundaries.",
        rubric: "Data cleaning (30%), Model evaluation metrics (40%), Clear visual storytelling (30%)."
      },
      educator: {
        outcome: "Design intuitive visual metaphors to explain gradient descent and overfitting without heavy calculus.",
        lab: "Interactive slider simulation lab for classroom projection and live student polling.",
        rubric: "Concept accessibility (40%), Guided inquiry prompts (30%), Misconception checks (30%)."
      },
      engineer: {
        outcome: "Transition notebooks into reproducible training pipelines with feature validation and model versioning.",
        lab: "FastAPI inference microservice wrapped in Docker with automated drift checks.",
        rubric: "Pipeline modularity (35%), Latency benchmarks (35%), Test coverage (30%)."
      }
    }
  },
  llm: {
    title: "Prompt Engineering & RAG Architecture",
    tools: ["OpenAI / Gemini API", "Vector DB", "LangChain"],
    levels: {
      student: {
        outcome: "Craft structured system prompts and reduce hallucinations using grounded context.",
        lab: "Build a personal study-notes Q&A assistant over PDF lecture slides.",
        rubric: "Prompt clarity (30%), Citation accuracy (40%), Edge-case handling (30%)."
      },
      educator: {
        outcome: "Establish safe, ethical AI co-pilots for automated formative feedback and rubric drafting.",
        lab: "Configure a Socratic AI tutor that guides students with hints instead of direct answers.",
        rubric: "Pedagogical alignment (45%), Guardrail safety (30%), Bias audit (25%)."
      },
      engineer: {
        outcome: "Architect hybrid semantic + keyword retrieval pipelines with streaming responses and eval suites.",
        lab: "Production RAG service with chunking optimization, reranking, and hallucination scoring.",
        rubric: "Retrieval precision@k (40%), Token cost efficiency (30%), Eval automation (30%)."
      }
    }
  },
  fullstack: {
    title: "Modern Full-Stack Web & API Systems",
    tools: ["React 18", "Node.js", "PostgreSQL"],
    levels: {
      student: {
        outcome: "Ship a responsive single-page application connected to a live REST API.",
        lab: "Interactive campus resource booking app with state management and form validation.",
        rubric: "UI responsiveness (35%), Clean component hierarchy (35%), API error handling (30%)."
      },
      educator: {
        outcome: "Structure project-based coding assessments that deter copy-paste and encourage debugging.",
        lab: "Broken-code diagnostic workshop with live pair-programming checkpoints.",
        rubric: "Diagnostic clarity (40%), Incremental milestones (30%), Code review rubric (30%)."
      },
      engineer: {
        outcome: "Implement scalable authentication, optimistic UI updates, and zero-downtime CI/CD.",
        lab: "Multi-tenant dashboard with role-based access control and automated Playwright tests.",
        rubric: "Security posture (40%), Query optimization (30%), CI pipeline reliability (30%)."
      }
    }
  }
};

const PROJECTS = [
  {
    id: "socratic-ai",
    category: "ai",
    categoryLabel: "AI Systems",
    title: "SocraticLab – Adaptive AI Coding Mentor",
    summary: "An LLM-driven tutoring engine that guides programming students through debugging via Socratic questioning rather than revealing raw solutions.",
    impact: "Reduced average student debugging frustration time by 41% across 3 cohort trials.",
    architecture: "React frontend + Node.js orchestration layer + custom pedagogical guardrail prompts & AST code parser.",
    stack: ["React", "LLM APIs", "Node.js", "AST Parser"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "edupulse-lms",
    category: "edtech",
    categoryLabel: "EdTech Platforms",
    title: "EduPulse – Interactive Cohort Analytics Portal",
    summary: "Real-time classroom telemetry dashboard enabling lecturers to spot struggling learners early through lab completion velocity.",
    impact: "Adopted by 18 instructors managing over 900 undergraduate computing students.",
    architecture: "Event-driven telemetry collector with PostgreSQL materialized views and responsive Recharts/SVG visualizations.",
    stack: ["TypeScript", "Next.js", "PostgreSQL", "Tailwind"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "ai-ethics-kit",
    category: "curriculum",
    categoryLabel: "Curriculum & Labs",
    title: "AI Literacy & Ethics Open Syllabus",
    summary: "A modular 8-week curriculum package equipping non-technical educators and school leaders to integrate generative AI responsibly.",
    impact: "Downloaded by 120+ educators across ASEAN vocational and secondary institutions.",
    architecture: "Interactive markdown workbooks, classroom slide decks, grading rubrics, and sandbox prompt exercises.",
    stack: ["Instructional Design", "Markdown", "Prompt Frameworks"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "vision-grader",
    category: "ai",
    categoryLabel: "AI Systems",
    title: "DiagramEval – Multimodal Lab Reviewer",
    summary: "Computer-vision assisted feedback tool that evaluates student-drawn system architecture and ERD diagrams against rubric criteria.",
    impact: "Cut grading turnaround from 5 days to under 4 hours for 200-student database courses.",
    architecture: "Multimodal vision API pipeline paired with human-in-the-loop lecturer verification console.",
    stack: ["Python", "Vision LLM", "FastAPI", "React"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "code-sandbox",
    category: "edtech",
    categoryLabel: "EdTech Platforms",
    title: "BrowserLab – Zero-Setup Web Dev Studio",
    summary: "Lightweight browser-based coding environment tailored for low-spec school Chromebooks with instant live preview.",
    impact: "Eliminated 100% of local environment setup delays during 3-hour public workshops.",
    architecture: "Sandboxed iframe execution runner with local persistence and shareable snapshot URLs.",
    stack: ["React", "Web Workers", "Monaco / CodeMirror"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  },
  {
    id: "ml-bootcamp",
    category: "curriculum",
    categoryLabel: "Curriculum & Labs",
    title: "Practical ML & Data Engineering Track",
    summary: "12-week industry-ready syllabus bridging Python fundamentals, SQL analytics, and deployable machine learning APIs.",
    impact: "86% graduate placement rate into junior data and software engineering roles.",
    architecture: "Weekly capstone sprints, automated GitHub Classroom grading, and mock technical interviews.",
    stack: ["Python", "FastAPI", "SQL", "GitHub Actions"],
    demoUrl: "https://github.com",
    repoUrl: "https://github.com"
  }
];

const SKILLS = [
  { name: "Generative AI & RAG Architectures", domain: "ai", level: 94 },
  { name: "Python, Scikit-Learn & FastAPI", domain: "ai", level: 90 },
  { name: "React, TypeScript & Next.js", domain: "tech", level: 95 },
  { name: "Cloud Deployment & API Security", domain: "tech", level: 88 },
  { name: "Curriculum Design & Bloom's Taxonomy", domain: "edu", level: 96 },
  { name: "Technical Workshop Facilitation", domain: "edu", level: 95 }
];

const TIMELINE_DATA = {
  educator: [
    {
      period: "2023 – Present",
      role: "Lead AI & Software Engineering Educator",
      org: "Nexus Tech Academy",
      detail: "Designed and delivered intensive AI engineering, full-stack React, and prompt architecture cohorts for university faculty and industry upskilling."
    },
    {
      period: "2020 – 2023",
      role: "Senior Lecturer in Computing & EdTech",
      org: "Faculty of Computing & Digital Innovation",
      detail: "Taught Software Engineering, Human-Computer Interaction, and Applied AI while supervising 30+ final-year capstone systems."
    }
  ],
  engineering: [
    {
      period: "2022 – Present",
      role: "Principal EdTech & AI Systems Consultant",
      org: "Independent Advisory",
      detail: "Architected custom LMS analytics dashboards, AI rubric assistants, and automated assessment pipelines for training providers."
    },
    {
      period: "2018 – 2020",
      role: "Full-Stack Software Engineer",
      org: "CloudScale Digital",
      detail: "Built enterprise web portals, RESTful microservices, and real-time analytics interfaces serving 50,000+ monthly active users."
    }
  ],
  credentials: [
    {
      period: "2025",
      role: "Certified Generative AI Solutions Architect",
      org: "Cloud & AI Standards Board",
      detail: "Specialized in enterprise RAG evaluation, safety guardrails, and cost-efficient inference architecture."
    },
    {
      period: "2022",
      role: "HRD Corp Certified Technical Trainer",
      org: "National Human Resource Development",
      detail: "Accredited facilitator for corporate AI literacy, software engineering, and digital transformation bootcamps."
    }
  ]
};

function App() {
  const [roleIdx, setRoleIdx] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);

  // Interactive AI Lesson Lab state
  const [labTopic, setLabTopic] = useState("llm");
  const [labLevel, setLabLevel] = useState("educator");
  const [labGeneratedCount, setLabGeneratedCount] = useState(1);

  // Projects & Skills filters
  const [projFilter, setProjFilter] = useState("all");
  const [activeProject, setActiveProject] = useState(null);
  const [skillDomain, setSkillDomain] = useState("all");
  const [timelineTab, setTimelineTab] = useState("educator");

  // Contact form
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    topic: "AI & Tech Corporate Workshop",
    message: ""
  });
  const [submittedNote, setSubmittedNote] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  // Rotate hero role titles smoothly
  useEffect(() => {
    const id = setInterval(() => {
      setRoleIdx((prev) => (prev + 1) % PORTFOLIO_CONFIG.roles.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  // Close modal on Escape
  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") {
        setActiveProject(null);
        setMobileMenu(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  const copyEmail = () => {
    navigator.clipboard?.writeText(PORTFOLIO_CONFIG.email);
    showToast(`Email copied: ${PORTFOLIO_CONFIG.email}`);
  };

  const scrollToSection = (id) => {
    setMobileMenu(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      return showToast("Please complete all required inquiry fields.");
    }
    setSubmittedNote(true);
    showToast("Inquiry recorded. Opening email client fallback or confirmation.");
    setContactForm({
      name: "",
      email: "",
      topic: "AI & Tech Corporate Workshop",
      message: ""
    });
  };

  const currentBlueprint = LESSON_BLUEPRINTS[labTopic];
  const currentLevelPlan = currentBlueprint.levels[labLevel];

  const filteredProjects = PROJECTS.filter(
    (p) => projFilter === "all" || p.category === projFilter
  );
  const filteredSkills = SKILLS.filter(
    (s) => skillDomain === "all" || s.domain === skillDomain
  );

  return (
    <div className="pf-wrapper">
      {toast && <div className="pf-toast mono">{toast}</div>}

      {/* STICKY NAVIGATION */}
      <header className="pf-nav">
        <div className="pf-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <div className="pf-brand-badge">
            <Brain size={20} />
          </div>
          <div>
            <span className="mono" style={{ fontWeight: 800, fontSize: "0.95rem", letterSpacing: "0.5px" }}>
              {PORTFOLIO_CONFIG.brandShort}
            </span>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
              Educator · Tech · AI
            </div>
          </div>
        </div>

        <nav className="pf-nav-links mono">
          <button className="pf-nav-link" onClick={() => scrollToSection("ai-lab")}>Pedagogy Lab</button>
          <button className="pf-nav-link" onClick={() => scrollToSection("projects")}>Projects</button>
          <button className="pf-nav-link" onClick={() => scrollToSection("experience")}>Experience</button>
          <button className="pf-nav-link" onClick={() => scrollToSection("contact")}>Collaborate</button>
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <div className="pf-status-pill mono">
            <span className="pf-dot" /> {PORTFOLIO_CONFIG.availability}
          </div>
          <button
            className="pf-mobile-btn"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle Menu"
          >
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileMenu && (
          <div className="pf-mobile-drawer mono">
            <button className="pf-nav-link" onClick={() => scrollToSection("ai-lab")}>Pedagogy Lab</button>
            <button className="pf-nav-link" onClick={() => scrollToSection("projects")}>Projects</button>
            <button className="pf-nav-link" onClick={() => scrollToSection("experience")}>Experience</button>
            <button className="pf-nav-link" onClick={() => scrollToSection("contact")}>Collaborate</button>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="pf-hero">
        <div className="pf-hero-grid">
          <div>
            <div className="pf-eyebrow mono">
              <Sparkles size={14} /> PROFESSIONAL EDUCATOR &amp; AI SYSTEMS ARCHITECT
            </div>
            <h1 className="pf-hero-title">
              Designing Intelligent Learning &amp;{" "}
              <span className="pf-grad-text">Human-Centered AI</span> Systems.
            </h1>
            <div className="pf-role-rotator mono">
              <Terminal size={15} color="#06B6D4" />
              <span>Active Focus: </span>
              <strong>{PORTFOLIO_CONFIG.roles[roleIdx]}</strong>
            </div>
            <p className="pf-hero-desc">{PORTFOLIO_CONFIG.bio}</p>

            <div className="pf-hero-actions">
              <button className="pf-btn-primary mono" onClick={() => scrollToSection("projects")}>
                Explore Case Studies <ArrowRight size={16} />
              </button>
              <button className="pf-btn-ghost mono" onClick={() => scrollToSection("ai-lab")}>
                <Play size={15} /> Try Interactive AI Lab
              </button>
              <a
                href={PORTFOLIO_CONFIG.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="pf-btn-ghost mono"
              >
                <Github size={15} /> GitHub
              </a>
            </div>
          </div>

          {/* INTERACTIVE PROFILE TERMINAL CARD */}
          <div className="pf-hero-card">
            <div className="pf-terminal-head mono">
              <div className="pf-terminal-dots">
                <span style={{ background: "#F43F5E" }} />
                <span style={{ background: "#F59E0B" }} />
                <span style={{ background: "#10B981" }} />
              </div>
              <span>educator_profile.json</span>
            </div>
            <div className="pf-terminal-body mono">
              <div><span className="c-key">"name"</span>: <span className="c-str">"{PORTFOLIO_CONFIG.fullName}"</span>,</div>
              <div><span className="c-key">"location"</span>: <span className="c-str">"{PORTFOLIO_CONFIG.location}"</span>,</div>
              <div><span className="c-key">"pillars"</span>: [</div>
              <div style={{ paddingLeft: "1rem" }}><span className="c-str">"Technical Pedagogy"</span>,</div>
              <div style={{ paddingLeft: "1rem" }}><span className="c-str">"Full-Stack EdTech"</span>,</div>
              <div style={{ paddingLeft: "1rem" }}><span className="c-str">"Applied Generative AI"</span></div>
              <div>],</div>
              <div><span className="c-key">"mission"</span>: <span className="c-acc">"Make complex AI &amp; software engineering intuitive, ethical, and practical."</span></div>
            </div>
          </div>
        </div>

        {/* IMPACT METRICS */}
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

      {/* INTERACTIVE AI PEDAGOGY SIMULATOR */}
      <section id="ai-lab" className="pf-section">
        <div className="pf-sec-head">
          <span className="pf-sec-kicker mono">INTERACTIVE TEACHING SIMULATOR</span>
          <h2 className="pf-sec-title">Live Curriculum &amp; AI Pedagogy Lab</h2>
          <p className="pf-sec-sub">
            Select a technical subject and target audience below to inspect how I adapt depth, lab tooling, and assessment rubrics in real time.
          </p>
        </div>

        <div className="pf-lab-card">
          <div className="pf-lab-controls">
            <div>
              <label className="mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)", display: "block", marginBottom: "0.45rem" }}>
                1. SELECT SUBJECT DOMAIN
              </label>
              <div className="pf-pill-group mono">
                {[
                  { id: "ml", label: "Machine Learning" },
                  { id: "llm", label: "Prompt & RAG AI" },
                  { id: "fullstack", label: "Full-Stack Web" }
                ].map((t) => (
                  <button
                    key={t.id}
                    className={`pf-pill-btn ${labTopic === t.id ? "active" : ""}`}
                    onClick={() => {
                      setLabTopic(t.id);
                      setLabGeneratedCount((c) => c + 1);
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)", display: "block", marginBottom: "0.45rem" }}>
                2. SELECT LEARNER AUDIENCE
              </label>
              <div className="pf-pill-group mono">
                {[
                  { id: "student", label: "Students / Beginners" },
                  { id: "educator", label: "Educators / Faculty" },
                  { id: "engineer", label: "Industry Engineers" }
                ].map((lvl) => (
                  <button
                    key={lvl.id}
                    className={`pf-pill-btn ${labLevel === lvl.id ? "active" : ""}`}
                    onClick={() => {
                      setLabLevel(lvl.id);
                      setLabGeneratedCount((c) => c + 1);
                    }}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pf-lab-output" key={`${labTopic}-${labLevel}-${labGeneratedCount}`}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.18rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.5rem" }}>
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
                  LEARNING OUTCOME
                </span>
                <p>{currentLevelPlan.outcome}</p>
              </div>
              <div className="pf-lab-box">
                <span className="mono" style={{ color: "#06B6D4", fontSize: "0.72rem", fontWeight: 700 }}>
                  HANDS-ON LAB DESIGN
                </span>
                <p>{currentLevelPlan.lab}</p>
              </div>
              <div className="pf-lab-box">
                <span className="mono" style={{ color: "#10B981", fontSize: "0.72rem", fontWeight: 700 }}>
                  ASSESSMENT RUBRIC
                </span>
                <p>{currentLevelPlan.rubric}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FILTERABLE PROJECTS SHOWCASE */}
      <section id="projects" className="pf-section">
        <div className="pf-sec-head">
          <span className="pf-sec-kicker mono">SELECTED WORKS</span>
          <h2 className="pf-sec-title">AI Systems, EdTech Platforms &amp; Curricula</h2>
          <p className="pf-sec-sub">
            Click any project card to inspect system architecture, measurable educational impact, and technology stack.
          </p>
        </div>

        <div className="pf-filter-row mono">
          {[
            { id: "all", label: "All Works (6)" },
            { id: "ai", label: "AI Systems" },
            { id: "edtech", label: "EdTech Platforms" },
            { id: "curriculum", label: "Curriculum & Labs" }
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
                  <span>Inspect Case Study</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SKILLS MATRIX & EXPERIENCE TIMELINE */}
      <section id="experience" className="pf-section">
        <div className="pf-sec-head">
          <span className="pf-sec-kicker mono">CAPABILITIES &amp; TRACK RECORD</span>
          <h2 className="pf-sec-title">Technical Proficiency &amp; Career Journey</h2>
        </div>

        <div className="pf-skills-layout">
          {/* SKILLS */}
          <div className="pf-skill-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <Code2 size={18} color="#06B6D4" /> Core Competencies
              </h3>
              <div className="pf-pill-group mono">
                {[
                  { id: "all", label: "All" },
                  { id: "ai", label: "AI" },
                  { id: "tech", label: "Tech" },
                  { id: "edu", label: "Pedagogy" }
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

          {/* TIMELINE */}
          <div className="pf-skill-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.45rem" }}>
                <Briefcase size={18} color="#818CF8" /> Experience &amp; Credentials
              </h3>
              <div className="pf-pill-group mono">
                {[
                  { id: "educator", label: "Educator" },
                  { id: "engineering", label: "Engineering" },
                  { id: "credentials", label: "Certs" }
                ].map((t) => (
                  <button
                    key={t.id}
                    className={`pf-pill-btn ${timelineTab === t.id ? "active" : ""}`}
                    style={{ padding: "0.3rem 0.65rem", fontSize: "0.7rem" }}
                    onClick={() => setTimelineTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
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

      {/* COLLABORATION & BOOKING SECTION */}
      <section id="contact" className="pf-section">
        <div className="pf-contact-grid">
          <div className="pf-contact-card">
            <span className="pf-sec-kicker mono">INVITATIONS &amp; ADVISORY</span>
            <h2 style={{ fontSize: "1.65rem", fontWeight: 800, marginTop: "0.35rem", marginBottom: "0.65rem" }}>
              Let's Build or Teach Together
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", lineHeight: 1.65, marginBottom: "1.25rem" }}>
              Available for keynote talks, institutional AI curriculum design, faculty upskilling workshops, and custom EdTech architecture.
            </p>

            <div className="mono" style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#050914", padding: "0.75rem 0.9rem", borderRadius: "10px", border: "1px solid var(--border)" }}>
                <span style={{ fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Mail size={15} color="#06B6D4" /> {PORTFOLIO_CONFIG.email}
                </span>
                <button className="pf-pill-btn" style={{ padding: "0.3rem 0.65rem", fontSize: "0.72rem" }} onClick={copyEmail}>
                  <Copy size={12} /> Copy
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
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800 }}>Proposal Received</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: "0.5rem 0 1.2rem" }}>
                  Thank you for reaching out. Your inquiry has been logged for follow-up.
                </p>
                <button className="pf-btn-primary mono" onClick={() => setSubmittedNote(false)}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
                  <input
                    type="text"
                    className="pf-input mono"
                    placeholder="Your Name"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    required
                  />
                  <input
                    type="email"
                    className="pf-input mono"
                    placeholder="Work / Academic Email"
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
                  <option value="AI & Tech Corporate Workshop">AI &amp; Tech Corporate Workshop</option>
                  <option value="Curriculum & Syllabus Advisory">Curriculum &amp; Syllabus Advisory</option>
                  <option value="EdTech Platform Engineering">EdTech Platform Engineering</option>
                  <option value="Keynote Speaking / Panel">Keynote Speaking / Panel</option>
                </select>
                <textarea
                  rows="4"
                  className="pf-input mono"
                  placeholder="Share your goals, timeline, or cohort size..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  required
                />
                <button type="submit" className="pf-btn-primary mono" style={{ justifyContent: "center" }}>
                  <Send size={15} /> Dispatch Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="pf-footer mono">
        <span>&copy; {new Date().getFullYear()} {PORTFOLIO_CONFIG.fullName} · Educator, Tech &amp; AI Portfolio</span>
        <span>Built with React &amp; Precision Pedagogy</span>
      </footer>

      {/* PROJECT CASE STUDY MODAL */}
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
                MEASURABLE IMPACT
              </span>
              <p>{activeProject.impact}</p>
            </div>

            <div className="pf-lab-box" style={{ marginBottom: "1rem" }}>
              <span className="mono" style={{ color: "#06B6D4", fontSize: "0.72rem", fontWeight: 700 }}>
                SYSTEM ARCHITECTURE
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
                <ExternalLink size={15} /> Live Preview
              </a>
              <a href={activeProject.repoUrl} target="_blank" rel="noreferrer" className="pf-btn-ghost mono">
                <Github size={15} /> Source Repository
              </a>
            </div>
          </div>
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
