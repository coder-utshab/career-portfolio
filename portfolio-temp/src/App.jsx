
import { useState, useEffect } from "react";
import "./App.css";
import Admin from "./Admin";
import { useContent } from "./content";

function App() {
  const { profile, education, certificates, skills, projects } = useContent();
  const [activeTab, setActiveTab] = useState("education");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (hash === "#/admin") return <Admin />;

  const closeMenu = () => setMenuOpen(false);

  const nameParts = profile.name.trim().split(" ");
  const lastName = nameParts.length > 1 ? nameParts.pop() : "";
  const firstName = nameParts.join(" ");
  const shortName = firstName.split(" ")[0];
  const [roleA, roleB] = profile.role.split("|").map((part) => part.trim());
  const whatsappHref = profile.whatsapp;
  const telHref = `tel:${profile.phone.replace(/\s+/g, "")}`;

  const liveEducation = education.filter((item) => item.published);
  const liveCertificates = certificates.filter((item) => item.published);
  const liveSkills = skills.filter((item) => item.published);
  const liveProjects = projects.filter((item) => item.published);

  return (
    <div className="portfolio">
      {/* NAVBAR */}
      <header className="navbar">
        <a className="logo" href="#home" onClick={closeMenu}>
          {shortName}<span>.</span>
        </a>

        <nav className={`nav-links ${menuOpen ? "show-menu" : ""}`}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#journey" onClick={closeMenu}>Education</a>
          <a href="#skills" onClick={closeMenu}>Skills</a>
          <a href="#projects" onClick={closeMenu}>Projects</a>
        </nav>

        <a className="nav-contact" href="#contact">
          Let&apos;s Talk <span>↗</span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </header>

      <main>
        {/* HERO */}
        <section className="hero section" id="home">
          <div className="hero-content">
            <div className="available-tag">
              <span className="status-dot" />
              Open to Learning & Opportunities
            </div>

            <p className="hero-intro">HELLO, I&apos;M</p>

            <h1>
              {firstName}
              {lastName && (
                <>
                  <br />
                  <span>{lastName}.</span>
                </>
              )}
            </h1>

            <h2>
              {roleA}
              {roleB && (
                <>
                  {" "}
                  <span>|</span> {roleB}
                </>
              )}
            </h2>

            <p className="hero-description">{profile.about}</p>

            <div className="hero-buttons">
              <a className="btn-primary" href="/resume.pdf" download>
                Download CV <span>↓</span>
              </a>

              <a className="btn-secondary" href="#projects">
                Explore Projects <span>↗</span>
              </a>
            </div>

            <div className="hero-socials">
              <a href={profile.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
              <a href={`mailto:${profile.email}`}>Email ↗</a>
              <a href={whatsappHref} target="_blank" rel="noreferrer">
                WhatsApp ↗
              </a>
            </div>
          </div>

          <div className="hero-visual" aria-label="Profile image">
            <div className="profile-orbit orbit-one" />
            <div className="profile-orbit orbit-two" />

            <div className="profile-circle">
              <img
                src={profile.photo}
                alt={`Portrait of ${profile.name}`}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>

            <div className="profile-floating-card card-code">
              <span>⌘</span>
              <div>
                <strong>Clean Code</strong>
                <small>Building with care</small>
              </div>
            </div>

            <div className="profile-floating-card card-tech">
              <span>✦</span>
              <div>
                <strong>Web Developer</strong>
                <small>Always learning</small>
              </div>
            </div>

            <span className="hero-decor decor-one" />
            <span className="hero-decor decor-two" />
          </div>

          <a className="scroll-down" href="#about">
            SCROLL TO EXPLORE <span>↓</span>
          </a>
        </section>

        {/* ABOUT */}
        <section className="section about-section" id="about">
          <div className="section-heading">
            <p className="section-label">GET TO KNOW ME</p>
            <h2>
              About <span>Me</span>
            </h2>
            <p className="section-subtitle">
              Get to know my background, interests and passion for technology.
            </p>
          </div>

          <div className="about-grid">
            <div className="about-main">
              <p className="about-lead">
                Hello! I&apos;m <strong>{profile.name}</strong>, a
                Computer Science and Engineering student with a passion for
                technology and web development.
              </p>

              <p>
                I am currently pursuing my B.Tech at Parul University in
                Vadodara, Gujarat. My academic journey and hands-on practice
                have helped me develop an interest in frontend development,
                programming and building practical web applications.
              </p>

              <p>
                I enjoy exploring new technologies, solving problems and
                improving my coding skills through projects. My goal is to
                become a skilled web developer and contribute to building
                useful, accessible and meaningful digital experiences.
              </p>

              <a
                className="text-link"
                href={profile.github}
                target="_blank"
                rel="noreferrer"
              >
                Explore My GitHub <span>↗</span>
              </a>
            </div>

            <div className="about-highlight">
              <div className="highlight-symbol">✳</div>
              <h3>Learning Today.</h3>
              <h3 className="highlight-green">Building Tomorrow.</h3>
              <p>
                Growing through continuous learning, hands-on development
                and practical project experience.
              </p>
            </div>
          </div>
        </section>

        {/* EDUCATION & CERTIFICATES */}
        <section className="section journey-section" id="journey">
          <div className="section-heading">
            <p className="section-label">MY BACKGROUND</p>
            <h2>
              My <span>Journey</span>
            </h2>
            <p className="section-subtitle">
              My academic background and certifications reflect my commitment
              to continuous learning.
            </p>
          </div>

          <div className="journey-tabs">
            <button
              className={`tab-btn ${
                activeTab === "education" ? "active" : ""
              }`}
              onClick={() => setActiveTab("education")}
              type="button"
            >
              Education
            </button>

            <button
              className={`tab-btn ${
                activeTab === "certificates" ? "active" : ""
              }`}
              onClick={() => setActiveTab("certificates")}
              type="button"
            >
              Certificates &amp; Learning
            </button>
          </div>

          {activeTab === "education" ? (
            <div className="education-grid">
              {liveEducation.map((item) => (
                <article className="education-card" key={item.id}>
                  <div className="education-card-top">
                    <span className="education-icon">🎓</span>
                    <span className="education-date">{item.duration}</span>
                  </div>

                  <h3>{item.title}</h3>
                  <h4>{item.institute}</h4>
                  <p className="education-location">{item.location}</p>
                  <span className="education-result">{item.result}</span>
                </article>
              ))}
            </div>
          ) : (
            <div className="certificate-grid">
              {liveCertificates.map((certificate) => (
                <article className="certificate-card" key={certificate.id}>
                  <button
                    className="certificate-image-wrap"
                    type="button"
                    onClick={() => setSelectedCertificate(certificate)}
                    aria-label={`View ${certificate.title}`}
                    style={{
                      width: "100%",
                      padding: 0,
                      border: 0,
                      cursor: "pointer",
                    }}
                  >
                    <img
                      src={certificate.image}
                      alt={certificate.title}
                    />
                    <span className="certificate-image-overlay">
                      View Certificate ↗
                    </span>
                  </button>

                  <div className="certificate-content">
                    <span className="certificate-tag">
                      {certificate.type}
                    </span>
                    <h3>{certificate.title}</h3>
                    <h4>{certificate.institute}</h4>
                    <p>{certificate.duration}</p>

                    <button
                      className="certificate-link"
                      type="button"
                      onClick={() => setSelectedCertificate(certificate)}
                      style={{
                        background: "none",
                        border: 0,
                        padding: 0,
                        cursor: "pointer",
                      }}
                    >
                      View Certificate ↗
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* SKILLS */}
        <section className="section skills-section" id="skills">
          <div className="section-heading">
            <p className="section-label">WHAT I WORK WITH</p>
            <h2>
              My <span>Skills</span>
            </h2>
            <p className="section-subtitle">
              Technologies and tools I have been learning and practicing
              through my development projects.
            </p>
          </div>

          <div className="skills-grid">
            {liveSkills.map((skill, index) => (
              <div className="skill-item" key={skill.id}>
                <span className="skill-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{skill.name}</span>
                <span className="skill-arrow">↗</span>
              </div>
            ))}
          </div>
        </section>

        {/* PROJECTS */}
        <section className="section projects-section" id="projects">
          <div className="section-heading">
            <p className="section-label">SELECTED WORK</p>
            <h2>
              Featured <span>Projects</span>
            </h2>
            <p className="section-subtitle">
              A selection of projects where I have applied my development
              knowledge and strengthened my practical skills.
            </p>
          </div>

          <div className="projects-grid">
            {liveProjects.map((project, index) => (
              <article className="project-card" key={project.id}>
                <div className="project-top">
                  <span>
                    {String(index + 1).padStart(2, "0")} / PROJECT
                  </span>
                  <span className="project-star">✳</span>
                </div>

                <h3>{project.title}</h3>
                <p>{project.description}</p>

                <div className="project-bottom">
                  <span className="project-tech">{project.tech}</span>
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${project.title} on GitHub`}
                  >
                    ↗
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="all-projects">
            <a
              className="btn-secondary"
              href={profile.github}
              target="_blank"
              rel="noreferrer"
            >
              Explore More on GitHub <span>↗</span>
            </a>
          </div>
        </section>

        {/* CONTACT */}
        <section className="section contact-section" id="contact">
          <div className="contact-box">
            <p className="section-label">GET IN TOUCH</p>

            <h2>
              Have a project in <span>mind?</span>
            </h2>

            <p>
              Interested in connecting, sharing ideas or collaborating on
              projects? I&apos;d be happy to hear from you. Feel free to get
              in touch.
            </p>

            <a className="btn-primary" href={`mailto:${profile.email}`}>
              Say Hello <span>↗</span>
            </a>

            <div className="contact-details">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={telHref}>{profile.phone}</a>
              <a href={whatsappHref} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-top">
            <div className="footer-brand">
              <a className="footer-logo" href="#home">
                {shortName}<span>.</span>
              </a>

              <p>
                Computer Science and Engineering student passionate about
                web development, technology and continuous learning.
              </p>

              <div className="footer-socials">
                <a href={profile.github} target="_blank" rel="noreferrer">
                  GitHub
                </a>
                <a href={`mailto:${profile.email}`}>Email</a>
                <a href={whatsappHref} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="footer-links">
              <h3>Quick Links</h3>
              <a href="#home">Home</a>
              <a href="#about">About</a>
              <a href="#journey">Education</a>
              <a href="#skills">Skills</a>
              <a href="#projects">Projects</a>
            </div>

            <div className="footer-contact">
              <h3>Contact</h3>
              <p>
                Have a question or an idea? Feel free to connect with me.
              </p>
              <a className="footer-email" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <p>
              © {new Date().getFullYear()} {profile.name}. All rights
              reserved.
            </p>
            <a className="back-to-top" href="#home">
              Back to Top ↑
            </a>
          </div>
        </div>
      </footer>

      {/* ADMIN BUTTON (local development only) */}
      {import.meta.env.DEV && (
        <a className="admin-fab" href="#/admin">
          <span aria-hidden="true">⚙</span> Admin Dashboard
        </a>
      )}

      {/* CERTIFICATE PREVIEW */}
      {selectedCertificate && (
        <div
          role="presentation"
          onClick={() => setSelectedCertificate(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            background: "rgba(0,0,0,0.88)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedCertificate.title}
            onClick={(event) => event.stopPropagation()}
            style={{
              position: "relative",
              width: "min(900px, 100%)",
              maxHeight: "90vh",
              padding: "14px",
              borderRadius: "14px",
              background: "#141715",
              border: "1px solid rgba(163,230,53,0.35)",
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedCertificate(null)}
              aria-label="Close certificate preview"
              style={{
                position: "absolute",
                top: "-14px",
                right: "-14px",
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                border: 0,
                background: "#a3e635",
                color: "#10150b",
                fontSize: "22px",
                cursor: "pointer",
              }}
            >
              ×
            </button>

            <img
              src={selectedCertificate.image}
              alt={selectedCertificate.title}
              style={{
                display: "block",
                width: "100%",
                maxHeight: "calc(90vh - 28px)",
                objectFit: "contain",
                borderRadius: "7px",
                background: "#fff",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;