import { useState } from 'react';
import './Home.css';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import CyclePhaseIndicator from '../components/common/CyclePhaseIndicator';
import { foodSuggestions, products, communityPosts } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { useCycleCalculations } from '../hooks/useCycleCalculations';
import { useData } from '../context/DataContext';

function Home({ onNavigate }) {
    const { profile } = useAuth();
    const { cycleLogs } = useData();

    // Use the cycle calculations hook for all predictions
    const cycleData = useCycleCalculations(profile, cycleLogs);

    const phase = cycleData.currentPhase;
    const phaseData = cycleData.phaseData;
    const todayFoods = foodSuggestions[phase] || foodSuggestions.follicular;
    const [selectedMood, setSelectedMood] = useState(null);
    const [showMoodConfirm, setShowMoodConfirm] = useState(false);

    // Self-care tips based on phase
    const selfCareTips = {
        menstrual: [
            { icon: '🛁', tip: 'Take a warm bath with lavender' },
            { icon: '🧘', tip: 'Try gentle stretching' },
            { icon: '📖', tip: 'Cozy up with a good book' }
        ],
        follicular: [
            { icon: '🏃', tip: 'Try a new workout class' },
            { icon: '🎨', tip: 'Start a creative project' },
            { icon: '👯', tip: 'Plan a social outing' }
        ],
        ovulation: [
            { icon: '💪', tip: 'High intensity workout' },
            { icon: '🗣️', tip: 'Schedule important conversations' },
            { icon: '✨', tip: 'Dress up and feel confident' }
        ],
        luteal: [
            { icon: '🧘', tip: 'Practice mindfulness meditation' },
            { icon: '📝', tip: 'Journal your thoughts' },
            { icon: '🍵', tip: 'Enjoy warm herbal tea' }
        ]
    };

    const moodOptions = [
        { emoji: '😊', label: 'Happy', color: '#A3B89C' },
        { emoji: '😌', label: 'Calm', color: '#D4C5D8' },
        { emoji: '😴', label: 'Tired', color: '#E8D5C8' },
        { emoji: '😢', label: 'Sad', color: '#D9A5A5' },
        { emoji: '😤', label: 'Irritated', color: '#D99B8C' },
        { emoji: '🥰', label: 'Loved', color: '#EACACA' }
    ];

    const handleMoodSelect = (mood) => {
        setSelectedMood(mood);
        setShowMoodConfirm(true);
        setTimeout(() => setShowMoodConfirm(false), 2000);
    };

    // Use calculated values
    const daysUntilPeriod = cycleData.daysUntilPeriod;

    return (
        <div className="page home-page">
            <div className="container stagger">

                {/* Friendly Phase Message */}
                <div className="phase-greeting animate-slide-up">
                    <p className="phase-message">{cycleData.phaseMessage}</p>
                </div>

                {/* Cycle Wheel Card */}
                <Card variant="gradient" padding="large" className="cycle-wheel-card animate-slide-up">
                    <div className="cycle-wheel-content">
                        <div className="cycle-wheel-visual">
                            {/* SVG Cycle Wheel */}
                            <svg viewBox="0 0 200 200" className="cycle-wheel-svg">
                                {/* Background circle */}
                                <circle cx="100" cy="100" r="85" fill="none" stroke="var(--color-secondary)" strokeWidth="20" opacity="0.3" />

                                {/* Phase segments */}
                                <circle
                                    cx="100" cy="100" r="85"
                                    fill="none"
                                    stroke="var(--color-phase-menstrual)"
                                    strokeWidth="20"
                                    strokeDasharray="94 440"
                                    strokeDashoffset="0"
                                    strokeLinecap="round"
                                    className="phase-segment menstrual"
                                />
                                <circle
                                    cx="100" cy="100" r="85"
                                    fill="none"
                                    stroke="var(--color-phase-follicular)"
                                    strokeWidth="20"
                                    strokeDasharray="160 374"
                                    strokeDashoffset="-94"
                                    strokeLinecap="round"
                                    className="phase-segment follicular"
                                />
                                <circle
                                    cx="100" cy="100" r="85"
                                    fill="none"
                                    stroke="var(--color-phase-ovulation)"
                                    strokeWidth="20"
                                    strokeDasharray="53 481"
                                    strokeDashoffset="-254"
                                    strokeLinecap="round"
                                    className="phase-segment ovulation"
                                />
                                <circle
                                    cx="100" cy="100" r="85"
                                    fill="none"
                                    stroke="var(--color-phase-luteal)"
                                    strokeWidth="20"
                                    strokeDasharray="186 348"
                                    strokeDashoffset="-307"
                                    strokeLinecap="round"
                                    className="phase-segment luteal"
                                />

                                {/* Current position indicator */}
                                <circle
                                    cx="100" cy="15" r="8"
                                    fill="var(--color-surface)"
                                    stroke="var(--color-primary)"
                                    strokeWidth="3"
                                    className="current-day-marker"
                                    style={{
                                        transformOrigin: '100px 100px',
                                        transform: `rotate(${cycleData.cycleProgress * 360}deg)`
                                    }}
                                />

                                {/* Center content */}
                                <circle cx="100" cy="100" r="55" fill="var(--color-surface)" />
                            </svg>

                            {/* Center info */}
                            <div className="cycle-wheel-center">
                                <span className="cycle-day">Day {cycleData.currentCycleDay}</span>
                                <span className="cycle-phase-name">{phaseData.name}</span>
                                <span className="cycle-phase-emoji">{phaseData.emoji}</span>
                            </div>
                        </div>

                        <div className="cycle-wheel-info">
                            <div className="next-period-info">
                                <span className="next-period-label">Next period in</span>
                                <span className="next-period-days">{daysUntilPeriod} days</span>
                            </div>
                            <div className="phase-legend">
                                {Object.entries(cycleData.allPhases).map(([key, value]) => (
                                    <div key={key} className={`legend-item ${key === phase ? 'active' : ''}`}>
                                        <span className="legend-dot" style={{ background: value.color }}></span>
                                        <span className="legend-label">{value.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Today's Recommendations Card */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">Today's Recommendations</h2>
                    </div>
                    <Card variant="warm" padding="large" className="recommendations-card">
                        <div className="recommendations-grid">
                            {/* Food Recommendations */}
                            <div className="recommendation-section">
                                <h4 className="recommendation-title">🍽️ Nourish</h4>
                                <div className="recommendation-items">
                                    {todayFoods.breakfast.slice(0, 1).concat(todayFoods.snacks.slice(0, 1)).map((food, i) => (
                                        <div key={i} className="recommendation-item">
                                            <span className="rec-icon">{food.icon}</span>
                                            <div className="rec-text">
                                                <span className="rec-name">{food.name}</span>
                                                <span className="rec-benefit">{food.benefits[0]}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Self-Care Recommendations */}
                            <div className="recommendation-section">
                                <h4 className="recommendation-title">💆 Self-Care</h4>
                                <div className="recommendation-items">
                                    {selfCareTips[phase].slice(0, 2).map((tip, i) => (
                                        <div key={i} className="recommendation-item">
                                            <span className="rec-icon">{tip.icon}</span>
                                            <div className="rec-text">
                                                <span className="rec-name">{tip.tip}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <button className="see-more-btn" onClick={() => onNavigate('cycle')}>
                            View all tips →
                        </button>
                    </Card>
                </section>

                {/* Mood Check-in */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">How are you feeling?</h2>
                    </div>
                    <Card padding="medium" className="mood-card">
                        <div className="mood-options">
                            {moodOptions.map((mood, i) => (
                                <button
                                    key={i}
                                    className={`mood-btn ${selectedMood?.label === mood.label ? 'selected' : ''}`}
                                    onClick={() => handleMoodSelect(mood)}
                                    style={{ '--mood-color': mood.color }}
                                >
                                    <span className="mood-emoji">{mood.emoji}</span>
                                    <span className="mood-label">{mood.label}</span>
                                </button>
                            ))}
                        </div>
                        {showMoodConfirm && (
                            <div className="mood-confirmation">
                                <span>✨ Mood logged! Take care of yourself 💕</span>
                            </div>
                        )}
                    </Card>
                </section>

                {/* Quick Order Button */}
                <section className="section animate-slide-up">
                    <Card variant="accent" padding="medium" className="quick-order-card" onClick={() => onNavigate('delivery')}>
                        <div className="quick-order-content">
                            <div className="quick-order-left">
                                <span className="quick-order-icon">🛒</span>
                                <div className="quick-order-text">
                                    <h3>Quick Order Essentials</h3>
                                    <p>Pads, tampons & comfort items</p>
                                </div>
                            </div>
                            <div className="quick-order-badge">
                                <span className="delivery-time">30 min</span>
                                <span className="delivery-label">delivery</span>
                            </div>
                        </div>
                        <div className="quick-order-products">
                            {products.filter(p => p.category === 'essentials').slice(0, 4).map((product) => (
                                <div key={product.id} className="mini-product">
                                    <span>{product.icon}</span>
                                </div>
                            ))}
                            <div className="mini-product more">+{products.filter(p => p.category === 'essentials').length - 4}</div>
                        </div>
                    </Card>
                </section>

                {/* Community Highlights */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">Community Highlights</h2>
                        <button className="section-link" onClick={() => onNavigate('community')}>See all</button>
                    </div>
                    <div className="community-highlights">
                        {communityPosts.slice(0, 2).map((post) => (
                            <Card key={post.id} padding="medium" className="community-highlight-card" onClick={() => onNavigate('community')}>
                                <div className="highlight-header">
                                    <span className="highlight-topic">{post.topic}</span>
                                    <span className="highlight-time">{post.time}</span>
                                </div>
                                <h4 className="highlight-title">{post.title}</h4>
                                <p className="highlight-preview">{post.preview}</p>
                                <div className="highlight-stats">
                                    <span>❤️ {post.likes}</span>
                                    <span>💬 {post.replies}</span>
                                </div>
                            </Card>
                        ))}
                    </div>
                </section>

                {/* Quick Actions */}
                <section className="section animate-slide-up">
                    <div className="quick-actions-grid">
                        <Card padding="medium" className="action-card" onClick={() => onNavigate('cycle')}>
                            <span className="action-icon">📊</span>
                            <span className="action-label">Track</span>
                        </Card>
                        <Card padding="medium" className="action-card" onClick={() => onNavigate('community')}>
                            <span className="action-icon">💭</span>
                            <span className="action-label">Community</span>
                        </Card>
                        <Card padding="medium" className="action-card" onClick={() => onNavigate('delivery')}>
                            <span className="action-icon">🛍️</span>
                            <span className="action-label">Shop</span>
                        </Card>
                        <Card padding="medium" className="action-card" onClick={() => onNavigate('profile')}>
                            <span className="action-icon">⚙️</span>
                            <span className="action-label">Settings</span>
                        </Card>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Home;
