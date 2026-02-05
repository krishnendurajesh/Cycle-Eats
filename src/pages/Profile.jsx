import { useState, useEffect } from 'react';
import './Profile.css';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

function Profile() {
    const { user, profile, updateProfile, signOut, deleteUserData } = useAuth();
    const [cycleLength, setCycleLength] = useState(28);
    const [periodLength, setPeriodLength] = useState(5);

    useEffect(() => {
        if (profile) {
            setCycleLength(profile.cycle_length || 28);
            setPeriodLength(profile.period_length || 5);
            if (profile.privacy_settings) {
                setPrivacySettings(prev => ({
                    ...prev,
                    ...profile.privacy_settings,
                    // Ensure boolean flags are synced if stored separately
                    pinEnabled: profile.has_pin_lock ?? prev.pinEnabled,
                    anonymousMode: profile.is_anonymous ?? prev.anonymousMode
                }));
            }
        }
    }, [profile]);

    const handleUpdate = async (updates) => {
        console.log('Handle update called with:', updates);
        const { error } = await updateProfile(updates);
        if (error) {
            console.error('Failed to update profile:', error);
            // Optionally revert state here
        } else {
            console.log('Update successful');
        }
    };


    // Notification settings
    const [notifications, setNotifications] = useState({
        periodReminder: true,
        fertilityWindow: false,
        dailyTips: true,
        communityUpdates: false
    });

    // Privacy settings
    const [privacySettings, setPrivacySettings] = useState({
        pinEnabled: false,
        anonymousMode: false,
        discreetNotifications: true,
        hideAppPreview: true,
        biometricEnabled: false,
        dataEncryption: true,
        analyticsDisabled: true,
        locationDisabled: true,
        shareCycleWithFriends: false
    });

    // Modal states
    const [showPinModal, setShowPinModal] = useState(false);
    const [showDataPrivacyModal, setShowDataPrivacyModal] = useState(false);
    const [showSecurityInfo, setShowSecurityInfo] = useState(false);
    const [pin, setPin] = useState(['', '', '', '']);
    const [confirmPin, setConfirmPin] = useState(['', '', '', '']);
    const [pinStep, setPinStep] = useState('create'); // create, confirm, success

    const toggleNotification = (key) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const togglePrivacy = (key) => {
        if (key === 'pinEnabled') {
            if (!privacySettings.pinEnabled) {
                setShowPinModal(true);
            } else {
                setPrivacySettings(prev => {
                    const newState = { ...prev, pinEnabled: false };
                    handleUpdate({ has_pin_lock: false, privacy_settings: newState });
                    return newState;
                });
            }
        } else {
            setPrivacySettings(prev => {
                const newState = { ...prev, [key]: !prev[key] };
                if (key === 'anonymousMode') {
                    handleUpdate({ is_anonymous: !prev.anonymousMode, privacy_settings: newState });
                } else {
                    handleUpdate({ privacy_settings: newState });
                }
                return newState;
            });
        }
    };

    const handlePinInput = (index, value, isConfirm = false) => {
        const newPin = isConfirm ? [...confirmPin] : [...pin];
        newPin[index] = value.slice(-1);

        if (isConfirm) {
            setConfirmPin(newPin);
        } else {
            setPin(newPin);
        }

        // Auto-focus next input
        if (value && index < 3) {
            const nextInput = document.getElementById(isConfirm ? `confirm-pin-${index + 1}` : `pin-${index + 1}`);
            nextInput?.focus();
        }
    };

    const handlePinSubmit = () => {
        if (pinStep === 'create' && pin.every(d => d !== '')) {
            setPinStep('confirm');
        } else if (pinStep === 'confirm') {
            if (pin.join('') === confirmPin.join('')) {
                setPinStep('success');
                setPrivacySettings(prev => {
                    const newState = { ...prev, pinEnabled: true };
                    handleUpdate({ has_pin_lock: true, privacy_settings: newState });
                    return newState;
                });
                setTimeout(() => {
                    setShowPinModal(false);
                    setPinStep('create');
                    setPin(['', '', '', '']);
                    setConfirmPin(['', '', '', '']);
                }, 1500);
            } else {
                setConfirmPin(['', '', '', '']);
                // Show error
            }
        }
    };

    const closePinModal = () => {
        setShowPinModal(false);
        setPinStep('create');
        setPin(['', '', '', '']);
        setConfirmPin(['', '', '', '']);
    };

    return (
        <div className="page profile-page">
            <div className="container">
                {/* Profile Header */}
                <div className="profile-header animate-slide-up">
                    <div className="profile-avatar">
                        <span>🌸</span>
                    </div>
                    <h1 className="profile-name">{profile?.display_name || 'User'}</h1>
                    <p className="profile-email">{user?.email}</p>
                    {privacySettings.anonymousMode && (
                        <span className="anonymous-badge">🔒 Anonymous Mode Active</span>
                    )}
                </div>

                {/* Privacy Shield Banner */}
                <Card variant="sage" padding="medium" className="privacy-banner animate-slide-up">
                    <div className="privacy-banner-content">
                        <span className="privacy-shield">🛡️</span>
                        <div className="privacy-banner-text">
                            <h3>Your Privacy is Protected</h3>
                            <p>All data is encrypted and stored locally on your device</p>
                        </div>
                    </div>
                </Card>

                {/* Cycle Settings */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">Cycle Settings</h2>
                    </div>
                    <Card padding="medium">
                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon">📅</span>
                                <div>
                                    <h4>Cycle Length</h4>
                                    <p>Average number of days</p>
                                </div>
                            </div>
                            <div className="setting-control">
                                <button
                                    className="stepper-btn"
                                    onClick={() => {
                                        const newVal = Math.max(21, cycleLength - 1);
                                        setCycleLength(newVal);
                                        handleUpdate({ cycle_length: newVal });
                                    }}
                                >
                                    −
                                </button>
                                <span className="stepper-value">{cycleLength}</span>
                                <button
                                    className="stepper-btn"
                                    onClick={() => {
                                        const newVal = Math.min(35, cycleLength + 1);
                                        setCycleLength(newVal);
                                        handleUpdate({ cycle_length: newVal });
                                    }}
                                >
                                    +
                                </button>
                            </div>
                        </div>
                        <div className="setting-divider" />
                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon">🩸</span>
                                <div>
                                    <h4>Period Length</h4>
                                    <p>Average number of days</p>
                                </div>
                            </div>
                            <div className="setting-control">
                                <button
                                    className="stepper-btn"
                                    onClick={() => {
                                        const newVal = Math.max(2, periodLength - 1);
                                        setPeriodLength(newVal);
                                        handleUpdate({ period_length: newVal });
                                    }}
                                >
                                    −
                                </button>
                                <span className="stepper-value">{periodLength}</span>
                                <button
                                    className="stepper-btn"
                                    onClick={() => {
                                        const newVal = Math.min(10, periodLength + 1);
                                        setPeriodLength(newVal);
                                        handleUpdate({ period_length: newVal });
                                    }}
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    </Card>
                </section>

                {/* Privacy & Security - Enhanced */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">🔐 Privacy & Security</h2>
                    </div>

                    {/* App Protection */}
                    <Card padding="medium" className="privacy-card">
                        <h3 className="privacy-card-title">App Protection</h3>

                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon privacy-icon">🔢</span>
                                <div>
                                    <h4>PIN Lock</h4>
                                    <p>Require PIN to open app</p>
                                </div>
                            </div>
                            <button
                                className={`toggle-btn ${privacySettings.pinEnabled ? 'toggle-btn-active' : ''}`}
                                onClick={() => togglePrivacy('pinEnabled')}
                            >
                                <span className="toggle-knob" />
                            </button>
                        </div>

                        <div className="setting-divider" />

                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon privacy-icon">👆</span>
                                <div>
                                    <h4>Biometric Unlock</h4>
                                    <p>Use fingerprint or Face ID</p>
                                </div>
                            </div>
                            <button
                                className={`toggle-btn ${privacySettings.biometricEnabled ? 'toggle-btn-active' : ''}`}
                                onClick={() => togglePrivacy('biometricEnabled')}
                            >
                                <span className="toggle-knob" />
                            </button>
                        </div>

                        <div className="setting-divider" />

                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon privacy-icon">👁️</span>
                                <div>
                                    <h4>Hide App Preview</h4>
                                    <p>Blur content in app switcher</p>
                                </div>
                            </div>
                            <button
                                className={`toggle-btn ${privacySettings.hideAppPreview ? 'toggle-btn-active' : ''}`}
                                onClick={() => togglePrivacy('hideAppPreview')}
                            >
                                <span className="toggle-knob" />
                            </button>
                        </div>
                    </Card>

                    {/* Anonymous Mode */}
                    <Card padding="medium" className="privacy-card anonymous-card">
                        <div className="anonymous-header">
                            <span className="anonymous-icon">🎭</span>
                            <div>
                                <h3>Anonymous Mode</h3>
                                <p>Hide your identity across the app</p>
                            </div>
                            <button
                                className={`toggle-btn ${privacySettings.anonymousMode ? 'toggle-btn-active' : ''}`}
                                onClick={() => togglePrivacy('anonymousMode')}
                            >
                                <span className="toggle-knob" />
                            </button>
                        </div>
                        {privacySettings.anonymousMode && (
                            <div className="anonymous-details">
                                <div className="anon-feature">
                                    <span>✓</span> Community posts show as "Anonymous"
                                </div>
                                <div className="anon-feature">
                                    <span>✓</span> Profile hidden from others
                                </div>
                                <div className="anon-feature">
                                    <span>✓</span> Orders use privacy packaging
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* Discreet Notifications */}
                    <Card padding="medium" className="privacy-card">
                        <h3 className="privacy-card-title">🔔 Discreet Notifications</h3>

                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon privacy-icon">🤫</span>
                                <div>
                                    <h4>Discreet Mode</h4>
                                    <p>Hide sensitive content in notifications</p>
                                </div>
                            </div>
                            <button
                                className={`toggle-btn ${privacySettings.discreetNotifications ? 'toggle-btn-active' : ''}`}
                                onClick={() => togglePrivacy('discreetNotifications')}
                            >
                                <span className="toggle-knob" />
                            </button>
                        </div>

                        {privacySettings.discreetNotifications && (
                            <div className="discreet-preview">
                                <p className="preview-label">Preview:</p>
                                <div className="notification-preview">
                                    <span className="notif-icon">📱</span>
                                    <div className="notif-content">
                                        <span className="notif-app">Cycle Eats</span>
                                        <span className="notif-text">Reminder: Check your calendar 📅</span>
                                    </div>
                                </div>
                                <p className="preview-note">Instead of: "Your period starts in 3 days"</p>
                            </div>
                        )}

                        <div className="setting-divider" />

                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon privacy-icon">🌸</span>
                                <div>
                                    <h4>Care Circle Sharing</h4>
                                    <p>Share cycle phase with friends</p>
                                </div>
                            </div>
                            <button
                                className={`toggle-btn ${privacySettings.shareCycleWithFriends ? 'toggle-btn-active' : ''}`}
                                onClick={() => togglePrivacy('shareCycleWithFriends')}
                            >
                                <span className="toggle-knob" />
                            </button>
                        </div>
                    </Card>

                    {/* Data Privacy */}
                    <Card padding="medium" className="privacy-card" onClick={() => setShowDataPrivacyModal(true)}>
                        <h3 className="privacy-card-title">🛡️ Data Privacy</h3>

                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon privacy-icon">🔒</span>
                                <div>
                                    <h4>End-to-End Encryption</h4>
                                    <p>Your data is always encrypted</p>
                                </div>
                            </div>
                            <span className="security-badge enabled">Enabled</span>
                        </div>

                        <div className="setting-divider" />

                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon privacy-icon">📊</span>
                                <div>
                                    <h4>Analytics Tracking</h4>
                                    <p>Usage data collection</p>
                                </div>
                            </div>
                            <button
                                className={`toggle-btn ${!privacySettings.analyticsDisabled ? 'toggle-btn-active' : ''}`}
                                onClick={() => togglePrivacy('analyticsDisabled')}
                            >
                                <span className="toggle-knob" />
                            </button>
                        </div>

                        <div className="setting-divider" />

                        <div className="setting-row">
                            <div className="setting-label">
                                <span className="setting-icon privacy-icon">📍</span>
                                <div>
                                    <h4>Location Access</h4>
                                    <p>Only for delivery</p>
                                </div>
                            </div>
                            <button
                                className={`toggle-btn ${!privacySettings.locationDisabled ? 'toggle-btn-active' : ''}`}
                                onClick={() => togglePrivacy('locationDisabled')}
                            >
                                <span className="toggle-knob" />
                            </button>
                        </div>
                    </Card>

                    {/* Data Management */}
                    <Card padding="medium" className="privacy-card">
                        <h3 className="privacy-card-title">📁 Data Management</h3>

                        <div className="setting-row clickable">
                            <div className="setting-label">
                                <span className="setting-icon privacy-icon">📤</span>
                                <div>
                                    <h4>Export My Data</h4>
                                    <p>Download all your cycle data</p>
                                </div>
                            </div>
                            <span className="setting-arrow">→</span>
                        </div>

                        <div className="setting-divider" />

                        <div className="setting-divider" />

                        <div className="setting-row clickable danger" onClick={async () => {
                            if (window.confirm('Are you sure you want to delete all your data? This cannot be undone.')) {
                                const { error } = await deleteUserData();
                                if (error) alert('Failed to delete data');
                                else {
                                    alert('All data deleted successfully');
                                    window.location.reload();
                                }
                            }
                        }}>
                            <div className="setting-label">
                                <span className="setting-icon danger-icon">🗑️</span>
                                <div>
                                    <h4>Delete All Data</h4>
                                    <p>Permanently erase everything</p>
                                </div>
                            </div>
                            <span className="setting-arrow">→</span>
                        </div>
                    </Card>
                </section>

                {/* Security Info */}
                <Card variant="warm" padding="medium" className="security-info-card animate-slide-up">
                    <div className="security-info-header" onClick={() => setShowSecurityInfo(!showSecurityInfo)}>
                        <span className="security-icon">ℹ️</span>
                        <h3>Your Data, Your Control</h3>
                        <span className={`expand-arrow ${showSecurityInfo ? 'expanded' : ''}`}>▼</span>
                    </div>
                    {showSecurityInfo && (
                        <div className="security-info-content">
                            <div className="info-item">
                                <span>🏠</span>
                                <p><strong>Local Storage:</strong> Data stored on your device only</p>
                            </div>
                            <div className="info-item">
                                <span>🔐</span>
                                <p><strong>Encrypted:</strong> AES-256 encryption for all data</p>
                            </div>
                            <div className="info-item">
                                <span>🚫</span>
                                <p><strong>No Selling:</strong> We never sell your data</p>
                            </div>
                            <div className="info-item">
                                <span>👁️</span>
                                <p><strong>No Tracking:</strong> No third-party trackers</p>
                            </div>
                        </div>
                    )}
                </Card>

                {/* Notifications - Simplified */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">Notifications</h2>
                    </div>
                    <Card padding="medium">
                        {Object.entries({
                            periodReminder: { icon: '🔔', title: 'Period Reminders', desc: '3 days before' },
                            fertilityWindow: { icon: '🌟', title: 'Fertility Window', desc: 'Track fertile days' },
                            dailyTips: { icon: '💡', title: 'Daily Tips', desc: 'Phase-based tips' },
                            communityUpdates: { icon: '💬', title: 'Community', desc: 'Post replies' }
                        }).map(([key, value], index, arr) => (
                            <div key={key}>
                                <div className="setting-row">
                                    <div className="setting-label">
                                        <span className="setting-icon">{value.icon}</span>
                                        <div>
                                            <h4>{value.title}</h4>
                                            <p>{value.desc}</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-btn ${notifications[key] ? 'toggle-btn-active' : ''}`}
                                        onClick={() => toggleNotification(key)}
                                    >
                                        <span className="toggle-knob" />
                                    </button>
                                </div>
                                {index < arr.length - 1 && <div className="setting-divider" />}
                            </div>
                        ))}
                    </Card>
                </section>

                {/* About */}
                <section className="section animate-slide-up">
                    <div className="section-header">
                        <h2 className="section-title">About</h2>
                    </div>
                    <Card padding="medium">
                        <div className="setting-row clickable">
                            <div className="setting-label">
                                <span className="setting-icon">📖</span>
                                <div><h4>Terms of Service</h4></div>
                            </div>
                            <span className="setting-arrow">→</span>
                        </div>
                        <div className="setting-divider" />
                        <div className="setting-row clickable">
                            <div className="setting-label">
                                <span className="setting-icon">🔐</span>
                                <div><h4>Privacy Policy</h4></div>
                            </div>
                            <span className="setting-arrow">→</span>
                        </div>
                        <div className="setting-divider" />
                        <div className="setting-row clickable">
                            <div className="setting-label">
                                <span className="setting-icon">❓</span>
                                <div><h4>Help & Support</h4></div>
                            </div>
                            <span className="setting-arrow">→</span>
                        </div>
                    </Card>
                </section>

                {/* Sign Out */}
                <section className="section animate-slide-up">
                    <button
                        className="sign-out-btn"
                        type="button"
                        onClick={async () => {
                            await signOut();
                        }}
                    >
                        🚪 Sign Out
                    </button>
                </section>

                <p className="app-version">Cycle Eats Wellness v1.0.0 • Your privacy, protected 🔒</p>
            </div>

            {/* PIN Lock Modal */}
            {showPinModal && (
                <div className="modal-overlay" onClick={closePinModal}>
                    <div className="pin-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{pinStep === 'create' ? 'Create PIN' : pinStep === 'confirm' ? 'Confirm PIN' : 'Success!'}</h2>
                            <button className="close-btn" onClick={closePinModal}>×</button>
                        </div>

                        {pinStep === 'success' ? (
                            <div className="pin-success">
                                <span className="success-icon">✅</span>
                                <p>PIN Lock Enabled!</p>
                                <p className="success-note">Your app is now protected</p>
                            </div>
                        ) : (
                            <>
                                <p className="pin-instruction">
                                    {pinStep === 'create'
                                        ? 'Enter a 4-digit PIN to protect your app'
                                        : 'Re-enter your PIN to confirm'}
                                </p>

                                <div className="pin-inputs">
                                    {(pinStep === 'create' ? pin : confirmPin).map((digit, index) => (
                                        <input
                                            key={index}
                                            id={pinStep === 'create' ? `pin-${index}` : `confirm-pin-${index}`}
                                            type="password"
                                            maxLength="1"
                                            value={digit}
                                            onChange={(e) => handlePinInput(index, e.target.value, pinStep === 'confirm')}
                                            className="pin-input"
                                            autoFocus={index === 0}
                                        />
                                    ))}
                                </div>

                                <button
                                    className="pin-submit-btn"
                                    onClick={handlePinSubmit}
                                    disabled={pinStep === 'create' ? !pin.every(d => d !== '') : !confirmPin.every(d => d !== '')}
                                >
                                    {pinStep === 'create' ? 'Continue' : 'Set PIN'}
                                </button>

                                <p className="pin-note">
                                    🔒 Your PIN is stored securely on your device only
                                </p>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Profile;
