import { usePortfolio } from '../../context/PortfolioContext';

const PaperTransition = () => {
  const { transitionPhase } = usePortfolio();
  if (transitionPhase === 'idle') return null;

  return (
    <div className={`paper-transition ${transitionPhase === 'closing' ? 'is-closing' : 'is-opening'}`}>
      <div className="paper-sheet paper-sheet--left" />
      <div className="paper-sheet paper-sheet--right" />
    </div>
  );
};

export default PaperTransition;
