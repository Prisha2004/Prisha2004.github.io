import { X, ExternalLink, Github, Linkedin, GraduationCap, Mail } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PROFILE, EXPERIENCE, PROJECTS, PUBLICATIONS, ABOUT_HONORS } from '../../data/portfolioData';

const DossierModal = () => {
  const { showDossier, setShowDossier } = usePortfolio();
  if (!showDossier) return null;

  return (
    <div className="modal-backdrop" onClick={() => setShowDossier(false)}>
      <div className="sketch-modal dossier-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="dossier-title-wrap">
            <img
              src={`${import.meta.env.BASE_URL}images/avatar-photo.jpg`}
              alt={PROFILE.name}
              className="dossier-avatar"
            />
            <div>
              <span className="modal-kicker">2D QUICK-READ DOSSIER</span>
              <h2>
                {PROFILE.name} — {PROFILE.role}
              </h2>
            </div>
          </div>
          <button type="button" className="icon-close" onClick={() => setShowDossier(false)} aria-label="Close dossier">
            <X size={20} />
          </button>
        </div>

        <div className="dossier-scroll">
          <p className="dossier-summary">{PROFILE.summary}</p>
          <p className="dossier-motto">"{PROFILE.motto}"</p>

          <div className="action-row">
            <a href={PROFILE.links.github} target="_blank" rel="noopener noreferrer" className="sketch-btn">
              <Github size={15} />
              <span>GitHub</span>
            </a>
            <a href={PROFILE.links.linkedin} target="_blank" rel="noopener noreferrer" className="sketch-btn">
              <Linkedin size={15} />
              <span>LinkedIn</span>
            </a>
            <a href={PROFILE.links.scholar} target="_blank" rel="noopener noreferrer" className="sketch-btn">
              <GraduationCap size={15} />
              <span>Google Scholar</span>
            </a>
            <a href={PROFILE.links.email} className="sketch-btn sketch-btn--accent">
              <Mail size={15} />
              <span>{PROFILE.email}</span>
            </a>
          </div>

          <section className="dossier-section">
            <h3>Experience</h3>
            {EXPERIENCE.map((exp) => (
              <div key={exp.id} className="dossier-card">
                <div className="dossier-card-head">
                  <strong>{exp.role}</strong>
                  <span>{exp.period}</span>
                </div>
                <div className="dossier-org">{exp.org}</div>
                <ul>
                  {exp.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="dossier-section">
            <h3>Selected AI &amp; Systems Projects</h3>
            {PROJECTS.map((p) => (
              <div key={p.id} className="dossier-card">
                <div className="dossier-card-head">
                  <strong>{p.title}</strong>
                  <span className="metric-tag">{p.metric}</span>
                </div>
                <p>{p.description}</p>
                <div className="dossier-links">
                  {p.githubUrl && (
                    <a href={p.githubUrl} target="_blank" rel="noopener noreferrer">
                      GitHub <ExternalLink size={12} />
                    </a>
                  )}
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                      {p.liveLabel || 'Live Demo'} <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </section>

          <section className="dossier-section">
            <h3>Publications (5 IEEE &amp; Springer Papers)</h3>
            {PUBLICATIONS.filter((p) => p.kind === 'paper').map((pub) => (
              <div key={pub.id} className="dossier-card">
                <div className="dossier-card-head">
                  <strong>{pub.title}</strong>
                  <span>{pub.venue}</span>
                </div>
                <p>{pub.abstract}</p>
              </div>
            ))}
          </section>

          <section className="dossier-section">
            <h3>Education &amp; Leadership</h3>
            <div className="dossier-card">
              <div className="dossier-card-head">
                <strong>{PROFILE.education.institution}</strong>
                <span>{PROFILE.education.period}</span>
              </div>
              <p>
                {PROFILE.education.degree} · <strong>CGPA {PROFILE.education.cgpa}</strong>
              </p>
              <ul>
                {ABOUT_HONORS.hackathons.items.slice(0, 2).map((item, i) => (
                  <li key={i}>{item.label} ({item.meta})</li>
                ))}
                {ABOUT_HONORS.leadership.items.slice(0, 2).map((item, i) => (
                  <li key={i}>{item.label} — {item.meta}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DossierModal;
