import { useState } from 'react';
import { X, ExternalLink, Github, Copy, Check, Send } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

const DetailOverlay = () => {
  const { overlayContent, closeOverlay } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  if (!overlayContent) return null;

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(overlayContent.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendSignal = (e) => {
    e.preventDefault();
    const mailto = `mailto:${overlayContent.email}?subject=${encodeURIComponent(
      subject || 'Portfolio Inquiry — Prisha Sharma'
    )}&body=${encodeURIComponent(message)}`;
    window.location.href = mailto;
  };

  return (
    <div className="modal-backdrop" onClick={closeOverlay}>
      <div className="sketch-modal detail-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="icon-close detail-close" onClick={closeOverlay} aria-label="Close detail">
          <X size={20} />
        </button>

        {/* PROJECT DOSSIER */}
        {overlayContent.type === 'project' && (
          <div className="detail-body">
            <span className="modal-kicker">{overlayContent.category}</span>
            <h2>{overlayContent.title}</h2>
            <p className="detail-sub">{overlayContent.subtitle}</p>

            <div className="metric-banner">{overlayContent.metric}</div>

            <p className="detail-desc">{overlayContent.description}</p>

            <div className="chip-row">
              {overlayContent.stack?.map((tech) => (
                <span key={tech} className="tech-chip">
                  {tech}
                </span>
              ))}
            </div>

            <div className="action-row">
              {overlayContent.githubUrl && (
                <a
                  href={overlayContent.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sketch-btn sketch-btn--dark"
                >
                  <Github size={16} />
                  <span>View Repository</span>
                </a>
              )}
              {overlayContent.liveUrl && (
                <a
                  href={overlayContent.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sketch-btn sketch-btn--accent"
                >
                  <ExternalLink size={16} />
                  <span>{overlayContent.liveLabel || 'Live Deployment'}</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* PUBLICATION / EXPERIMENT CARD */}
        {overlayContent.type === 'publication' && (
          <div className="detail-body">
            <span className="modal-kicker">
              {overlayContent.venue} · {overlayContent.year}
            </span>
            <h2>{overlayContent.title}</h2>
            <p className="detail-sub">{overlayContent.domain}</p>

            <p className="detail-desc">{overlayContent.abstract}</p>

            <div className="chip-row">
              {overlayContent.stack?.map((tech) => (
                <span key={tech} className="tech-chip">
                  {tech}
                </span>
              ))}
            </div>

            {overlayContent.url && (
              <div className="action-row">
                <a
                  href={overlayContent.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sketch-btn sketch-btn--accent"
                >
                  <ExternalLink size={16} />
                  <span>Open Reference / Scholar</span>
                </a>
              </div>
            )}
          </div>
        )}

        {/* ABOUT HONORS GRID */}
        {overlayContent.type === 'honors' && (
          <div className="detail-body">
            <span className="modal-kicker">{overlayContent.badge}</span>
            <h2>{overlayContent.title}</h2>
            <p className="detail-sub">{overlayContent.subtitle}</p>

            <div className="honors-list">
              {overlayContent.items?.map((item, idx) => (
                <div key={idx} className="honor-item">
                  <div className="honor-item-head">
                    <h3>{item.label}</h3>
                    {item.url && (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-link">
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                  <div className="honor-meta">{item.meta}</div>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT SIGNAL DISPATCH */}
        {overlayContent.type === 'contact' && (
          <div className="detail-body">
            <span className="modal-kicker">DIRECT UPLINK</span>
            <h2>{overlayContent.title}</h2>
            <p className="detail-sub">{overlayContent.location}</p>

            <div className="contact-quickbar">
              <code>{overlayContent.email}</code>
              <button type="button" className="sketch-btn" onClick={handleCopyEmail}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <form className="signal-form" onSubmit={handleSendSignal}>
              <input
                type="text"
                placeholder="Subject (e.g., AI/ML Role or Research Collaboration)"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
              <textarea
                rows={4}
                placeholder="Write your note for Prisha..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <button type="submit" className="sketch-btn sketch-btn--accent">
                <Send size={15} />
                <span>Dispatch via Email Client</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailOverlay;
