import { cyclePhases } from '../data/mockData';
import { useState } from 'react';
import './CycleTracker.css';
import Card from '../components/common/Card';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useCycleCalculations } from '../hooks/useCycleCalculations';

function CycleTracker() {
    const { profile, updateProfile } = useAuth();
    const { cycleLogs, addCycleLog, deleteCycleLog } = useData();

    // Use the centralized cycle calculations hook
    const cycleData = useCycleCalculations(profile, cycleLogs);

    const [activeTab, setActiveTab] = useState('overview');
    const [selectedDay, setSelectedDay] = useState(null);
    const [flowIntensity, setFlowIntensity] = useState(null);
    const [selectedSymptoms, setSelectedSymptoms] = useState([]);
    const [selectedMood, setSelectedMood] = useState(null);
    const [logConfirmation, setLogConfirmation] = useState(false);
    const [lastSavedLogId, setLastSavedLogId] = useState(null);
    const [prevLastPeriodDate, setPrevLastPeriodDate] = useState(null);
    const [viewDate, setViewDate] = useState(new Date());

    // Period tracking state
    const [currentPeriod, setCurrentPeriod] = useState(null);
    const [showHealthAlert, setShowHealthAlert] = useState(null);

    // Use calculated values from hook
    const phase = cycleData.currentPhase;
    const phaseData = cycleData.phaseData;
    const currentCycleDay = cycleData.currentCycleDay;
    const cycleLength = cycleData.cycleLength;
    const periodLength = cycleData.periodLength;
    const allPhases = Object.entries(cycleData.allPhases);

    // Additional values needed for calendar
    const lastStartDate = cycleData.lastPeriodDate;
    const ovulationDay = cycleData.ovulationDay;
    const msPerDay = 1000 * 60 * 60 * 24;

    // Derive periodHistory from cycleLogs (for backward compatibility with existing UI)
    const periodHistory = cycleLogs
        .filter(log => log.flow_intensity)
        .map(log => ({
            id: log.id,
            startDate: new Date(log.log_date),
            endDate: new Date(log.log_date),
            cycleLength: cycleLength,
            periodLength: periodLength
        }));

    // Calculate cycle and period lengths from history
    const calculateAverageCycleLength = () => {
        if (periodHistory.length < 2) return cycleLength;
        let totalCycleDays = 0;
        for (let i = 1; i < periodHistory.length; i++) {
            const diff = (periodHistory[i].startDate - periodHistory[i - 1].startDate) / (1000 * 60 * 60 * 24);
            totalCycleDays += diff;
        }
        return Math.round(totalCycleDays / (periodHistory.length - 1));
    };

    const calculateAveragePeriodLength = () => {
        if (periodHistory.length === 0) return periodLength;
        const total = periodHistory.reduce((sum, p) => {
            const days = (p.endDate - p.startDate) / (1000 * 60 * 60 * 24) + 1;
            return sum + days;
        }, 0);
        return Math.round(total / periodHistory.length);
    };

    const avgCycleLength = calculateAverageCycleLength();
    const avgPeriodLength = calculateAveragePeriodLength();


    // Log period start
    const handlePeriodStart = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (currentPeriod?.startDate) {
            // Already started, show error
            return;
        }

        setCurrentPeriod({ startDate: today, endDate: null });
        setLogConfirmation(true);
        setTimeout(() => setLogConfirmation(false), 2000);
    };

    // Log period end
    const handlePeriodEnd = () => {
        if (!currentPeriod?.startDate) {
            // No period started
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // periodLength removed as it's unused


        // cycleLength removed as it's unused


        // Save to history
        // Local logic removed as it's vestigial and used undefined variables


        // In this version, we don't use setPeriodHistory as it's derived from cycleLogs
        setCurrentPeriod(null);
        setLogConfirmation(true);
        setTimeout(() => setLogConfirmation(false), 2000);
    };

    // Calculate predictions
    const daysUntilPeriod = cycleLength - currentCycleDay;
    const daysUntilOvulation = Math.max(0, ovulationDay - currentCycleDay);

    // Flow intensity options
    const flowOptions = [
        { level: 1, label: 'Spotting', icon: '💧', color: '#EACACA' },
        { level: 2, label: 'Light', icon: '💧💧', color: '#D9A5A5' },
        { level: 3, label: 'Medium', icon: '💧💧💧', color: '#C4836B' },
        { level: 4, label: 'Heavy', icon: '💧💧💧💧', color: '#A66B55' }
    ];

    // Symptom options
    const symptomOptions = [
        { id: 'cramps', label: 'Cramps', icon: '😣' },
        { id: 'headache', label: 'Headache', icon: '🤕' },
        { id: 'bloating', label: 'Bloating', icon: '😤' },
        { id: 'fatigue', label: 'Fatigue', icon: '😴' },
        { id: 'backpain', label: 'Back Pain', icon: '🔙' },
        { id: 'breast', label: 'Breast Tenderness', icon: '💔' },
        { id: 'acne', label: 'Acne', icon: '😔' },
        { id: 'cravings', label: 'Cravings', icon: '🍫' },
        { id: 'nausea', label: 'Nausea', icon: '🤢' },
        { id: 'insomnia', label: 'Sleep Issues', icon: '😵' }
    ];

    // Mood options
    const moodOptions = [
        { id: 'happy', label: 'Happy', emoji: '😊', color: '#A3B89C' },
        { id: 'calm', label: 'Calm', emoji: '😌', color: '#D4C5D8' },
        { id: 'energetic', label: 'Energetic', emoji: '✨', color: '#D4A574' },
        { id: 'anxious', label: 'Anxious', emoji: '😰', color: '#E8D5C8' },
        { id: 'sad', label: 'Sad', emoji: '😢', color: '#D9A5A5' },
        { id: 'irritated', label: 'Irritated', emoji: '😤', color: '#D99B8C' },
        { id: 'emotional', label: 'Emotional', emoji: '🥺', color: '#EACACA' },
        { id: 'tired', label: 'Tired', emoji: '😴', color: '#B5A9A2' }
    ];

    // Generate calendar with actual month view
    const generateCalendarMonth = (dateToShow) => {
        const year = dateToShow.getFullYear();
        const month = dateToShow.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startingDay = firstDay.getDay();
        const totalDays = lastDay.getDate();
        const today = new Date();

        const days = [];

        // Add empty cells for days before the 1st
        for (let i = 0; i < startingDay; i++) {
            days.push({ day: null, empty: true });
        }

        // Add actual days
        for (let i = 1; i <= totalDays; i++) {
            const date = new Date(year, month, i);
            const diffDays = Math.floor((date - lastStartDate) / msPerDay);
            const cycleDay = ((diffDays % cycleLength) + cycleLength) % cycleLength + 1;

            let phase = 'luteal';
            let isPeriod = false;

            if (cycleDay >= 1 && cycleDay <= 5) {
                phase = 'menstrual';
                isPeriod = true;
            } else if (cycleDay >= 6 && cycleDay <= 14) {
                phase = 'follicular';
            } else if (cycleDay >= 15 && cycleDay <= 17) {
                phase = 'ovulation';
            }

            days.push({
                day: i,
                cycleDay,
                phase,
                isPeriod,
                isOvulation: cycleDay === ovulationDay,
                isToday: i === today.getDate() && month === today.getMonth() && year === today.getFullYear(),
                isFertile: cycleDay >= ovulationDay - 3 && cycleDay <= ovulationDay + 2
            });
        }

        return days;
    };

    const handlePrevMonth = () => {
        setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };

    const calendarDays = generateCalendarMonth(viewDate);
    const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const toggleSymptom = (symptomId) => {
        setSelectedSymptoms(prev =>
            prev.includes(symptomId)
                ? prev.filter(s => s !== symptomId)
                : [...prev, symptomId]
        );
    };

    const handleLogSubmit = async () => {
        const today = new Date().toISOString().split('T')[0];

        // Map flow intensity to text
        const flowMap = { 1: 'spotting', 2: 'light', 3: 'medium', 4: 'heavy' };

        const { data, error } = await addCycleLog({
            log_date: today,
            flow_intensity: flowIntensity ? flowMap[flowIntensity] : null,
            symptoms: selectedSymptoms,
            mood: selectedMood
        });

        if (error) {
            console.error('Failed to save log:', error);
        } else {
            setLastSavedLogId(data.id);
            setPrevLastPeriodDate(profile?.last_period_date);

            // If logging heavy or medium flow, update last_period_date to improve predictions
            // This treats it as a new period start
            if (flowIntensity && flowIntensity >= 3) {
                await updateProfile({ last_period_date: today });
            }

            setLogConfirmation(true);
            setTimeout(() => {
                setLogConfirmation(false);
                setFlowIntensity(null);
                setSelectedSymptoms([]);
                setSelectedMood(null);
            }, 5000); // Keep open longer for undo
        }
    };

    const handleUndo = async () => {
        if (!lastSavedLogId) return;

        console.log('[CycleTracker] Undoing log:', lastSavedLogId);
        const { error } = await deleteCycleLog(lastSavedLogId);

        if (!error) {
            // Revert profile date if it was changed
            if (prevLastPeriodDate !== undefined) {
                await updateProfile({ last_period_date: prevLastPeriodDate });
            }
            setLogConfirmation(false);
            setLastSavedLogId(null);
        }
    };

    const handleDeleteLog = async (logId) => {
        if (!window.confirm('Are you sure you want to delete this log?')) return;
        const { error } = await deleteCycleLog(logId);
        if (error) console.error('Delete error:', error);
    };

    const formatDate = (date) => {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="page cycle-page">
            <div className="container">
                {/* Page Header */}
                <div className="page-header animate-slide-up">
                    <h1 className="page-title">Cycle Tracker</h1>
                    <p className="page-subtitle">Understanding your body's rhythm</p>
                </div>

                {/* Edge Case Alert (late period, short/long cycle) */}
                {cycleData.edgeCaseMessage && (
                    <div className="edge-case-alert animate-slide-up">
                        <Card variant="warm" padding="medium" className={`edge-alert ${cycleData.edgeCaseMessage.severity}`}>
                            <div className="alert-content">
                                <span className="alert-icon">
                                    {cycleData.edgeCaseMessage.type === 'late' ? '📅' : '⚠️'}
                                </span>
                                <div className="alert-text">
                                    <h4>{cycleData.edgeCaseMessage.title}</h4>
                                    <p>{cycleData.edgeCaseMessage.message}</p>
                                </div>
                            </div>
                            {cycleData.edgeCaseMessage.type === 'late' && (
                                <button
                                    className="alert-action-btn"
                                    onClick={() => setActiveTab('log')}
                                >
                                    Log Period Start
                                </button>
                            )}
                        </Card>
                    </div>
                )}

                {/* Health Alert Banner */}
                {showHealthAlert && (
                    <div className="health-alert-banner animate-slide-up">
                        {showHealthAlert.map((alert, index) => (
                            <Card key={index} variant="accent" padding="medium" className={`health-alert ${alert.severity}`}>
                                <div className="alert-content">
                                    <span className="alert-icon">{alert.icon}</span>
                                    <div className="alert-text">
                                        <h4>{alert.title}</h4>
                                        <p>{alert.message}</p>
                                    </div>
                                    <button className="alert-close" onClick={() => setShowHealthAlert(null)}>×</button>
                                </div>
                                <div className="alert-action">
                                    <span className="alert-tip">💡 Consider consulting a healthcare provider if this continues.</span>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Tab Navigation */}
                <div className="tracker-tabs animate-slide-up">
                    <button
                        className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        Overview
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
                        onClick={() => setActiveTab('calendar')}
                    >
                        Calendar
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'log' ? 'active' : ''}`}
                        onClick={() => setActiveTab('log')}
                    >
                        Log Today
                    </button>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="tab-content">
                        {/* Circular Cycle Tracker */}
                        <Card variant="gradient" padding="large" className="cycle-tracker-card animate-slide-up">
                            <div className="circular-tracker">
                                <svg viewBox="0 0 240 240" className="cycle-circle-svg">
                                    {/* Background track */}
                                    <circle cx="120" cy="120" r="100" fill="none" stroke="var(--color-secondary)" strokeWidth="24" opacity="0.3" />

                                    {/* Phase arcs */}
                                    <circle
                                        cx="120" cy="120" r="100"
                                        fill="none"
                                        stroke="var(--color-phase-menstrual)"
                                        strokeWidth="24"
                                        strokeDasharray="112 516"
                                        strokeDashoffset="157"
                                        strokeLinecap="round"
                                    />
                                    <circle
                                        cx="120" cy="120" r="100"
                                        fill="none"
                                        stroke="var(--color-phase-follicular)"
                                        strokeWidth="24"
                                        strokeDasharray="201 427"
                                        strokeDashoffset="45"
                                        strokeLinecap="round"
                                    />
                                    <circle
                                        cx="120" cy="120" r="100"
                                        fill="none"
                                        stroke="var(--color-phase-ovulation)"
                                        strokeWidth="24"
                                        strokeDasharray="67 561"
                                        strokeDashoffset="-156"
                                        strokeLinecap="round"
                                    />
                                    <circle
                                        cx="120" cy="120" r="100"
                                        fill="none"
                                        stroke="var(--color-phase-luteal)"
                                        strokeWidth="24"
                                        strokeDasharray="245 383"
                                        strokeDashoffset="-223"
                                        strokeLinecap="round"
                                    />

                                    {/* Current day indicator */}
                                    <g style={{
                                        transformOrigin: '120px 120px',
                                        transform: `rotate(${(currentCycleDay / avgCycleLength) * 360 - 90}deg)`
                                    }}>
                                        <circle cx="120" cy="20" r="10" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="3" />
                                    </g>

                                    {/* Center circle */}
                                    <circle cx="120" cy="120" r="70" fill="var(--color-surface)" />
                                </svg>

                                {/* Center content */}
                                <div className="tracker-center">
                                    <span className="tracker-day">Day {currentCycleDay}</span>
                                    <span className="tracker-phase">{phaseData.name}</span>
                                    <span className="tracker-emoji">{phaseData.emoji}</span>
                                    <span className="tracker-desc">{phaseData.description}</span>
                                </div>
                            </div>

                            {/* Phase Legend */}
                            <div className="tracker-legend">
                                {allPhases.map(([key, value]) => (
                                    <div key={key} className={`legend-pill ${key === phase ? 'active' : ''}`}>
                                        <span className="legend-color" style={{ background: value.color }}></span>
                                        <span>{value.name}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        {/* Predictions Cards */}
                        <div className="predictions-grid animate-slide-up">
                            <Card padding="medium" className="prediction-card">
                                <div className="prediction-icon">🩸</div>
                                <div className="prediction-info">
                                    <span className="prediction-label">Next Period</span>
                                    <span className="prediction-value">{daysUntilPeriod} days</span>
                                </div>
                            </Card>
                            <Card padding="medium" className="prediction-card ovulation">
                                <div className="prediction-icon">✨</div>
                                <div className="prediction-info">
                                    <span className="prediction-label">Ovulation</span>
                                    <span className="prediction-value">
                                        {daysUntilOvulation > 0 ? `In ${daysUntilOvulation} days` : 'This week'}
                                    </span>
                                </div>
                            </Card>
                        </div>

                        {/* Calculated Stats */}
                        <section className="section animate-slide-up">
                            <div className="section-header">
                                <h2 className="section-title">Your Cycle Stats</h2>
                                <span className="section-badge">Auto-calculated</span>
                            </div>
                            <div className="stats-row">
                                <Card padding="medium" className={`stat-card ${avgCycleLength < 20 ? 'warning' : ''}`}>
                                    <span className="stat-value">{avgCycleLength}</span>
                                    <span className="stat-label">Avg Cycle</span>
                                    <span className="stat-unit">days</span>
                                    {avgCycleLength < 20 && <span className="stat-warning">⚠️ Short</span>}
                                </Card>
                                <Card padding="medium" className={`stat-card ${avgPeriodLength > 10 ? 'warning' : ''}`}>
                                    <span className="stat-value">{avgPeriodLength}</span>
                                    <span className="stat-label">Avg Period</span>
                                    <span className="stat-unit">days</span>
                                    {avgPeriodLength > 10 && <span className="stat-warning">⚠️ Long</span>}
                                </Card>
                                <Card padding="medium" className="stat-card">
                                    <span className="stat-value">{periodHistory.length}</span>
                                    <span className="stat-label">Cycles</span>
                                    <span className="stat-unit">logged</span>
                                </Card>
                            </div>
                        </section>

                        {/* Phase Tips */}
                        <section className="section animate-slide-up">
                            <div className="section-header">
                                <h2 className="section-title">Today's Guidance</h2>
                            </div>
                            <Card variant="warm" padding="large" className="guidance-card">
                                <div className="guidance-phase">
                                    <span className="guidance-emoji">{phaseData.emoji}</span>
                                    <h3>{phaseData.name} Phase Tips</h3>
                                </div>
                                <ul className="guidance-tips">
                                    {phaseData.tips.map((tip, i) => (
                                        <li key={i}>
                                            <span className="tip-bullet">✓</span>
                                            {tip}
                                        </li>
                                    ))}
                                </ul>
                            </Card>
                        </section>
                    </div>
                )}

                {/* Calendar Tab */}
                {activeTab === 'calendar' && (
                    <div className="tab-content">
                        <Card padding="large" className="calendar-card animate-slide-up">
                            {/* Month Header */}
                            <div className="calendar-header">
                                <button className="calendar-nav" onClick={handlePrevMonth}>←</button>
                                <h3 className="calendar-month">{monthName}</h3>
                                <button className="calendar-nav" onClick={handleNextMonth}>→</button>
                            </div>

                            {/* Week Days */}
                            <div className="calendar-weekdays">
                                {weekDays.map(day => (
                                    <span key={day} className="weekday">{day}</span>
                                ))}
                            </div>

                            {/* Calendar Grid */}
                            <div className="calendar-grid">
                                {calendarDays.map((day, index) => (
                                    <div
                                        key={index}
                                        className={`
                                            calendar-cell 
                                            ${day.empty ? 'empty' : ''} 
                                            ${day.isToday ? 'today' : ''} 
                                            ${day.isPeriod ? 'period' : ''} 
                                            ${day.isOvulation ? 'ovulation' : ''}
                                            ${day.isFertile ? 'fertile' : ''}
                                            ${selectedDay === day.day ? 'selected' : ''}
                                        `}
                                        onClick={() => !day.empty && setSelectedDay(day.day)}
                                        style={{ '--phase-color': day.phase ? cyclePhases[day.phase].color : 'transparent' }}
                                    >
                                        {!day.empty && (
                                            <>
                                                <span className="cell-day">{day.day}</span>
                                                {day.isPeriod && <span className="cell-indicator period-dot"></span>}
                                                {day.isOvulation && <span className="cell-indicator ovulation-star">✦</span>}
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Calendar Legend */}
                            <div className="calendar-keys">
                                <div className="key-item">
                                    <span className="key-dot period"></span>
                                    <span>Period</span>
                                </div>
                                <div className="key-item">
                                    <span className="key-dot ovulation">✦</span>
                                    <span>Ovulation</span>
                                </div>
                                <div className="key-item">
                                    <span className="key-dot fertile"></span>
                                    <span>Fertile Window</span>
                                </div>
                            </div>
                        </Card>

                        {/* Cycle Stats */}
                        <div className="cycle-stats animate-slide-up">
                            <Card padding="medium" className={`stat-card ${avgCycleLength < 20 ? 'warning' : ''}`}>
                                <span className="stat-value">{avgCycleLength}</span>
                                <span className="stat-label">Cycle Length</span>
                            </Card>
                            <Card padding="medium" className={`stat-card ${avgPeriodLength > 10 ? 'warning' : ''}`}>
                                <span className="stat-value">{avgPeriodLength}</span>
                                <span className="stat-label">Period Length</span>
                            </Card>
                            <Card padding="medium" className="stat-card">
                                <span className="stat-value">Day {ovulationDay}</span>
                                <span className="stat-label">Ovulation Day</span>
                            </Card>
                        </div>

                        {/* Period History */}
                        <section className="section animate-slide-up">
                            <div className="section-header">
                                <h2 className="section-title">Period History</h2>
                            </div>
                            <div className="period-history">
                                {periodHistory.slice(-4).reverse().map((period, index) => (
                                    <Card key={index} padding="small" className="history-item">
                                        <div className="history-dates">
                                            <span className="history-icon">🩸</span>
                                            <span>{formatDate(period.startDate)} - {formatDate(period.endDate)}</span>
                                        </div>
                                        <div className="history-stats">
                                            <span className={period.cycleLength < 20 ? 'warning' : ''}>
                                                Cycle: {period.cycleLength}d
                                            </span>
                                            <span className={period.periodLength > 10 ? 'warning' : ''}>
                                                Period: {period.periodLength}d
                                            </span>
                                        </div>
                                        <button
                                            className="delete-log-btn"
                                            onClick={() => handleDeleteLog(period.id)}
                                            title="Delete Log"
                                        >
                                            🗑️
                                        </button>
                                    </Card>
                                ))}
                            </div>
                        </section>
                    </div>
                )}

                {/* Log Tab */}
                {activeTab === 'log' && (
                    <div className="tab-content">
                        {/* Period Start/End Logging */}
                        <section className="log-section animate-slide-up">
                            <h3 className="log-section-title">🩸 Period Tracking</h3>

                            {/* Current Period Status */}
                            {currentPeriod?.startDate && (
                                <Card variant="accent" padding="medium" className="period-active-card">
                                    <div className="period-active-content">
                                        <span className="period-pulse">🔴</span>
                                        <div className="period-active-info">
                                            <h4>Period Active</h4>
                                            <p>Started {formatDate(currentPeriod.startDate)}</p>
                                        </div>
                                    </div>
                                </Card>
                            )}

                            <div className="period-actions">
                                <Card
                                    padding="large"
                                    className={`period-action-card start ${currentPeriod?.startDate ? 'disabled' : ''}`}
                                    onClick={!currentPeriod?.startDate ? handlePeriodStart : undefined}
                                >
                                    <span className="period-action-icon">🩸</span>
                                    <h4>Log Period Start</h4>
                                    <p>My period started today</p>
                                    {currentPeriod?.startDate && <span className="action-disabled">Already started</span>}
                                </Card>

                                <Card
                                    padding="large"
                                    className={`period-action-card end ${!currentPeriod?.startDate ? 'disabled' : ''}`}
                                    onClick={currentPeriod?.startDate ? handlePeriodEnd : undefined}
                                >
                                    <span className="period-action-icon">✓</span>
                                    <h4>Log Period End</h4>
                                    <p>My period ended today</p>
                                    {!currentPeriod?.startDate && <span className="action-disabled">Start first</span>}
                                </Card>
                            </div>

                            {/* Quick Info */}
                            <div className="period-info-note">
                                <span>ℹ️</span>
                                <p>Logging start & end dates helps calculate your cycle automatically and detect any health concerns.</p>
                            </div>
                        </section>

                        {/* Flow Intensity */}
                        {currentPeriod?.startDate && (
                            <section className="log-section animate-slide-up">
                                <h3 className="log-section-title">Flow Intensity</h3>
                                <Card padding="medium">
                                    <div className="flow-buttons">
                                        {flowOptions.map(flow => (
                                            <button
                                                key={flow.level}
                                                className={`flow-btn ${flowIntensity === flow.level ? 'selected' : ''}`}
                                                onClick={() => setFlowIntensity(flow.level)}
                                                style={{ '--flow-color': flow.color }}
                                            >
                                                <span className="flow-icon">{flow.icon}</span>
                                                <span className="flow-name">{flow.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </Card>
                            </section>
                        )}

                        {/* Symptoms */}
                        <section className="log-section animate-slide-up">
                            <h3 className="log-section-title">Symptoms</h3>
                            <Card padding="medium">
                                <div className="symptoms-grid">
                                    {symptomOptions.map(symptom => (
                                        <button
                                            key={symptom.id}
                                            className={`symptom-chip ${selectedSymptoms.includes(symptom.id) ? 'selected' : ''}`}
                                            onClick={() => toggleSymptom(symptom.id)}
                                        >
                                            <span className="symptom-icon">{symptom.icon}</span>
                                            <span className="symptom-name">{symptom.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </Card>
                        </section>

                        {/* Mood */}
                        <section className="log-section animate-slide-up">
                            <h3 className="log-section-title">Mood</h3>
                            <Card padding="medium">
                                <div className="mood-grid">
                                    {moodOptions.map(mood => (
                                        <button
                                            key={mood.id}
                                            className={`mood-chip ${selectedMood === mood.id ? 'selected' : ''}`}
                                            onClick={() => setSelectedMood(mood.id)}
                                            style={{ '--mood-color': mood.color }}
                                        >
                                            <span className="mood-emoji">{mood.emoji}</span>
                                            <span className="mood-name">{mood.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </Card>
                        </section>

                        {/* Save Button */}
                        <div className="log-actions animate-slide-up">
                            <button
                                className="save-log-btn"
                                onClick={handleLogSubmit}
                            >
                                Save Today's Log
                            </button>
                            {logConfirmation && (
                                <div className="log-confirmation">
                                    <div className="confirmation-text">
                                        ✨ Log saved! Keep tracking for better insights 💕
                                    </div>
                                    <button className="undo-btn" onClick={handleUndo}>
                                        ↩️ Undo
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CycleTracker;
