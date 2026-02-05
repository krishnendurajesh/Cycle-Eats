import { useData } from '../../context/DataContext';
import './Header.css';

function Header({ userName = 'Luna', greeting, onNavigate }) {
    const { notifications } = useData();
    const unreadCount = notifications ? notifications.filter(n => !n.is_read).length : 0;
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    const handleAvatarClick = () => {
        if (onNavigate) {
            onNavigate('profile');
        }
    };

    return (
        <header className="header">
            <div className="header-content">
                <div className="header-left">
                    <div className="header-greeting">
                        <span className="greeting-text">{greeting || getGreeting()},</span>
                        <h1 className="user-name">{userName}</h1>
                    </div>
                </div>
                <div className="header-right">
                    <div className="header-avatar" onClick={handleAvatarClick} style={{ cursor: 'pointer', position: 'relative' }}>
                        <span className="avatar-emoji">🌸</span>
                        {unreadCount > 0 && <span className="notification-badge" />}
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;
