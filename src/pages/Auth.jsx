import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const { signIn, signUp } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            if (isLogin) {
                const { error } = await signIn(email, password);
                if (error) throw error;
            } else {
                if (!displayName.trim()) {
                    throw new Error('Please enter your name');
                }
                const { error } = await signUp(email, password, displayName);
                if (error) throw error;
                setSuccess('Account created! Check your email to confirm.');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                {/* Logo & Welcome */}
                <div className="auth-header">
                    <div className="auth-logo">🌸</div>
                    <h1>Cycle Eats Wellness</h1>
                    <p>Your personal wellness companion</p>
                </div>

                {/* Tab Toggle */}
                <div className="auth-tabs">
                    <button
                        className={`auth-tab ${isLogin ? 'active' : ''}`}
                        onClick={() => setIsLogin(true)}
                    >
                        Sign In
                    </button>
                    <button
                        className={`auth-tab ${!isLogin ? 'active' : ''}`}
                        onClick={() => setIsLogin(false)}
                    >
                        Sign Up
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="auth-form">
                    {!isLogin && (
                        <div className="form-group">
                            <label>Your Name</label>
                            <input
                                type="text"
                                placeholder="Enter your name"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                required={!isLogin}
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                        />
                    </div>

                    {error && <div className="auth-error">{error}</div>}
                    {success && <div className="auth-success">{success}</div>}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
                    </button>
                </form>

                {/* Privacy Note */}
                <div className="auth-privacy">
                    <span>🔒</span>
                    <p>Your data is encrypted and stored securely. We never share your personal information.</p>
                </div>

                {/* Features Preview */}
                <div className="auth-features">
                    <div className="feature-item">
                        <span>📅</span>
                        <span>Track Cycle</span>
                    </div>
                    <div className="feature-item">
                        <span>🥗</span>
                        <span>Nutrition</span>
                    </div>
                    <div className="feature-item">
                        <span>💬</span>
                        <span>Community</span>
                    </div>
                    <div className="feature-item">
                        <span>🚚</span>
                        <span>Delivery</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Auth;
