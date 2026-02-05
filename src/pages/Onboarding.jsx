import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Onboarding.css';

const STEPS = [
    { id: 'welcome', title: 'Welcome' },
    { id: 'cycle', title: 'Your Cycle' },
    { id: 'symptoms', title: 'Wellness' },
    { id: 'preferences', title: 'Preferences' }
];

const SYMPTOMS_LIST = [
    'Cramps', 'Mood Swings', 'Fatigue', 'Headaches',
    'Bloating', 'Acne', 'Cravings', 'Insomnia',
    'Back Pain', 'Breast Tenderness', 'Nausea'
];

const DIETARY_PREFERENCES = [
    'None', 'Vegetarian', 'Vegan', 'Gluten-Free',
    'Dairy-Free', 'Keto', 'Paleo', 'Iron-Rich'
];

function Onboarding() {
    const { updateProfile } = useAuth();
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        lastPeriodStart: '',
        cycleLength: 28,
        periodDuration: 5,
        symptoms: [],
        dietary: [],
        privacy: {
            anonymous: false,
            notifications: true,
            dataVisibility: 'private'
        }
    });

    const handleNext = () => {
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(c => c + 1);
        } else {
            handleComplete();
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(c => c - 1);
        }
    };

    const handleSkip = () => {
        handleNext();
    };

    const handleComplete = async () => {
        setLoading(true);
        try {
            await updateProfile({
                onboarding_completed: true,
                onboarding_data: formData,
                cycle_length: formData.cycleLength,
                period_length: formData.periodDuration,
                last_period_date: formData.lastPeriodStart || null
            });
            // The AuthContext/App will handle the redirect once profile updates
            window.location.reload(); // Force refresh to pick up new state if needed
        } catch (error) {
            console.error('Onboarding failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleArrayItem = (field, item) => {
        setFormData(prev => {
            const list = prev[field];
            return {
                ...prev,
                [field]: list.includes(item)
                    ? list.filter(i => i !== item)
                    : [...list, item]
            };
        });
    };

    // --- RENDER STEPS ---

    const renderWelcome = () => (
        <div className="onboarding-step text-center">
            <div className="welcome-hero">🌸</div>
            <div className="step-header">
                <h2>Welcome to Cycle Eats</h2>
                <p>Let's get to know you better. We'll personalize your experience to support your unique cycle and wellness needs.</p>
            </div>
        </div>
    );

    const renderCycle = () => (
        <div className="onboarding-step">
            <div className="step-header">
                <h2>Cycle Details</h2>
                <p>Helping us predict your next phase.</p>
            </div>

            <div className="form-section">
                <label className="form-label">When did your last period start?</label>
                <input
                    type="date"
                    className="onboarding-input"
                    value={formData.lastPeriodStart}
                    onChange={e => setFormData({ ...formData, lastPeriodStart: e.target.value })}
                    max={new Date().toISOString().split('T')[0]}
                />
            </div>

            <div className="form-section">
                <label className="form-label">Average Cycle Length (Days)</label>
                <div className="range-container">
                    <input
                        type="range"
                        min="21"
                        max="35"
                        className="range-input"
                        value={formData.cycleLength}
                        onChange={e => setFormData({ ...formData, cycleLength: parseInt(e.target.value) })}
                    />
                    <div className="range-value">{formData.cycleLength} days</div>
                </div>
            </div>

            <div className="form-section">
                <label className="form-label">Average Period Duration (Days)</label>
                <div className="range-container">
                    <input
                        type="range"
                        min="3"
                        max="10"
                        className="range-input"
                        value={formData.periodDuration}
                        onChange={e => setFormData({ ...formData, periodDuration: parseInt(e.target.value) })}
                    />
                    <div className="range-value">{formData.periodDuration} days</div>
                </div>
            </div>
        </div>
    );

    const renderSymptoms = () => (
        <div className="onboarding-step">
            <div className="step-header">
                <h2>Common Symptoms</h2>
                <p>Select what you usually experience so we can suggest remedies.</p>
            </div>

            <div className="chip-group">
                {SYMPTOMS_LIST.map(symptom => (
                    <button
                        key={symptom}
                        className={`chip-option ${formData.symptoms.includes(symptom) ? 'selected' : ''}`}
                        onClick={() => toggleArrayItem('symptoms', symptom)}
                    >
                        {symptom}
                    </button>
                ))}
            </div>
        </div>
    );

    const renderPreferences = () => (
        <div className="onboarding-step">
            <div className="step-header">
                <h2>Final Touches</h2>
                <p>Customize your privacy and dietary needs.</p>
            </div>

            <div className="form-section">
                <label className="form-label">Dietary Preferences</label>
                <div className="chip-group">
                    {DIETARY_PREFERENCES.map(diet => (
                        <button
                            key={diet}
                            className={`chip-option ${formData.dietary.includes(diet) ? 'selected' : ''}`}
                            onClick={() => toggleArrayItem('dietary', diet)}
                        >
                            {diet}
                        </button>
                    ))}
                </div>
            </div>

            <div className="form-section">
                <label className="form-label">Privacy Controls</label>
                <div className="toggle-group">
                    <div
                        className={`toggle-option ${formData.privacy.anonymous ? 'active' : ''}`}
                        onClick={() => setFormData(prev => ({
                            ...prev,
                            privacy: { ...prev.privacy, anonymous: !prev.privacy.anonymous }
                        }))}
                    >
                        <div className="toggle-label">
                            <h4>Anonymous Mode</h4>
                            <p>Hide my name in community posts</p>
                        </div>
                        <div className="toggle-switch"><div className="toggle-knob"></div></div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderCheck = () => {
        switch (STEPS[currentStep].id) {
            case 'welcome': return renderWelcome();
            case 'cycle': return renderCycle();
            case 'symptoms': return renderSymptoms();
            case 'preferences': return renderPreferences();
            default: return renderWelcome();
        }
    };

    const progress = ((currentStep + 1) / STEPS.length) * 100;

    return (
        <div className="onboarding-page">
            <div className="onboarding-container">
                {loading && (
                    <div className="loading-overlay">
                        <div className="warning-spinner">🌸</div>
                        <p>Setting up your profile...</p>
                    </div>
                )}

                <div className="progress-container">
                    <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                    <div className="step-indicator">
                        Step {currentStep + 1} of {STEPS.length}
                    </div>
                </div>

                {renderCheck()}

                <div className="step-nav">
                    {currentStep > 0 ? (
                        <button className="btn-text" onClick={handleBack}>
                            Back
                        </button>
                    ) : (
                        <div></div> /* Spacer */
                    )}

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        {currentStep > 0 && currentStep < STEPS.length - 1 && (
                            <button className="btn-text" onClick={handleSkip}>
                                Skip
                            </button>
                        )}
                        <button className="btn-primary" onClick={handleNext}>
                            {currentStep === STEPS.length - 1 ? 'Finish' : 'Next'}
                            <span>→</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Onboarding;
