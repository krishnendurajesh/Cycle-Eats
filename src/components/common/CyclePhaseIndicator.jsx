import './CyclePhaseIndicator.css';
import { cyclePhases } from '../../data/mockData';

function CyclePhaseIndicator({ phase = 'menstrual', currentDay = 1, cycleLength = 28, size = 'large' }) {
    const phaseData = cyclePhases[phase];
    const progress = (currentDay / cycleLength) * 100;
    const circumference = 2 * Math.PI * 45; // radius = 45
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <div className={`cycle-indicator cycle-indicator-${size}`}>
            <div className="cycle-ring-container">
                <svg className="cycle-ring" viewBox="0 0 100 100">
                    {/* Background ring */}
                    <circle
                        className="cycle-ring-bg"
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        strokeWidth="8"
                    />
                    {/* Progress ring */}
                    <circle
                        className="cycle-ring-progress"
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        strokeWidth="8"
                        strokeLinecap="round"
                        style={{
                            strokeDasharray: circumference,
                            strokeDashoffset: strokeDashoffset,
                            stroke: phaseData.color
                        }}
                    />
                </svg>
                <div className="cycle-ring-content">
                    <span className="cycle-emoji">{phaseData.emoji}</span>
                    <span className="cycle-day">Day {currentDay}</span>
                </div>
            </div>

            <div className="cycle-info">
                <h3 className="cycle-phase-name" style={{ color: phaseData.color }}>
                    {phaseData.name} Phase
                </h3>
                <p className="cycle-description">{phaseData.description}</p>
            </div>
        </div>
    );
}

export default CyclePhaseIndicator;
