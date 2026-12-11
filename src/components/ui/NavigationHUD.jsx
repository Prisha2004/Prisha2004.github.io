import { ArrowLeft, Map as MapIcon, FileText, Volume2, VolumeX, X, Compass } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ROOM_META, PROFILE } from '../../data/portfolioData';

const ROOM_NODES = [
  { id: null, label: 'Corridor', desc: 'Entrance & Neural Wall', badge: 'START' },
  { id: 'about', label: 'About · Latent Sky', desc: 'Paper Plane, Honors & Skills', badge: '01' },
  { id: 'gallery', label: 'Projects · Gallery', desc: 'SentryGate, Stock RL, CV Systems', badge: '02' },
  { id: 'studio', label: 'Research · Tower', desc: '5 IEEE / Springer Papers & Logs', badge: '03' },
  { id: 'contact', label: 'Contact · Signal Pier', desc: 'GitHub, LinkedIn, Scholar & Email', badge: '04' },
];

const NavigationHUD = () => {
  const {
    hasEntered,
    currentRoom,
    navigateToRoom,
    showMap,
    setShowMap,
    showDossier,
    setShowDossier,
    isMuted,
    toggleMute,
    discovered,
    toast,
  } = usePortfolio();

  const currentMeta = ROOM_META[currentRoom || 'corridor'];

  return (
    <>
      {/* Top Bar */}
      <header className="hud-topbar">
        <div className="hud-left">
          {currentRoom !== null ? (
            <button
              type="button"
              className="sketch-btn sketch-btn--accent"
              onClick={() => navigateToRoom(null)}
              aria-label="Back to Corridor"
              title="Back to Corridor"
            >
              <ArrowLeft size={16} />
              <span>Corridor</span>
            </button>
          ) : (
            <div className="brand-pill">
              <span className="brand-dot" />
              <span>{PROFILE.shortName}</span>
              <span className="brand-sep">/</span>
              <span className="brand-role">AI &amp; ML</span>
            </div>
          )}
        </div>

        <div className="hud-right">
          <button
            type="button"
            className="sketch-btn"
            onClick={() => setShowDossier(!showDossier)}
            aria-label="Open 2D Dossier"
            title="Open 2D Resume / Dossier View"
          >
            <FileText size={16} />
            <span>2D Dossier</span>
          </button>

          <button
            type="button"
            className="sketch-btn"
            onClick={toggleMute}
            aria-label={isMuted ? 'Enable ambient sound' : 'Mute sound'}
            title={isMuted ? 'Enable ambient sound' : 'Mute sound'}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <button
            type="button"
            className="sketch-btn sketch-btn--dark"
            onClick={() => setShowMap(true)}
            aria-label={`Open Blueprint Map (${discovered.length} of 5 explored)`}
            title="Open Blueprint Map"
          >
            <MapIcon size={16} />
            <span>Blueprint ({discovered.length}/5)</span>
          </button>
        </div>
      </header>

      {/* Bottom Guidance & Quick Room Switcher */}
      {hasEntered && (
        <footer className="hud-bottom">
          <div className="hint-pill">
            <Compass size={14} />
            <span>{currentMeta.hint}</span>
          </div>

          <nav className="quick-pills" aria-label="Quick room navigation">
            {ROOM_NODES.map((node) => {
              const active = currentRoom === node.id;
              return (
                <button
                  key={node.label}
                  type="button"
                  className={`quick-pill ${active ? 'is-active' : ''}`}
                  onClick={() => navigateToRoom(node.id)}
                >
                  {node.id === null ? 'Corridor' : node.label.split(' · ')[0]}
                </button>
              );
            })}
          </nav>
        </footer>
      )}

      {/* Discovery Toast */}
      {toast && (
        <div className="hud-toast" role="status">
          <div className="hud-toast-title">{toast.title}</div>
          <div className="hud-toast-sub">{toast.subtitle}</div>
        </div>
      )}

      {/* Blueprint Map Modal */}
      {showMap && (
        <div className="modal-backdrop" onClick={() => setShowMap(false)}>
          <div className="sketch-modal blueprint-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="modal-kicker">SPATIAL TELEPORT</span>
                <h2>Lab Blueprint Map</h2>
              </div>
              <button type="button" className="icon-close" onClick={() => setShowMap(false)} aria-label="Close map">
                <X size={20} />
              </button>
            </div>

            <div className="blueprint-grid">
              {ROOM_NODES.map((node) => {
                const isActive = currentRoom === node.id;
                const isSeen = discovered.includes(node.id || 'corridor');
                return (
                  <button
                    key={node.label}
                    type="button"
                    className={`blueprint-node ${isActive ? 'is-current' : ''}`}
                    onClick={() => navigateToRoom(node.id)}
                  >
                    <div className="blueprint-node-top">
                      <span className="node-badge">{node.badge}</span>
                      <span className="node-status">
                        {isActive ? 'YOU ARE HERE' : isSeen ? 'EXPLORED' : 'UNEXPLORED'}
                      </span>
                    </div>
                    <h3>{node.label}</h3>
                    <p>{node.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default NavigationHUD;
