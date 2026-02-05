import './BottomNav.css';

function BottomNav({ activePage, onNavigate }) {
    const navItems = [
        { id: 'home', label: 'Home', icon: '🏠', activeIcon: '🏡' },
        { id: 'cycle', label: 'Cycle', icon: '📅', activeIcon: '📆' },
        { id: 'nutrition', label: 'Nutrition', icon: '🥗', activeIcon: '🍽️' },
        { id: 'community', label: 'Community', icon: '💬', activeIcon: '💭' },
        { id: 'care', label: 'Circle', icon: '🌸', activeIcon: '✨' },
        { id: 'profile', label: 'Profile', icon: '👤', activeIcon: '👩' }
    ];

    return (
        <nav className="bottom-nav">
            <div className="bottom-nav-content">
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        className={`nav-item ${activePage === item.id ? 'nav-item-active' : ''}`}
                        onClick={() => onNavigate(item.id)}
                    >
                        <span className="nav-icon">
                            {activePage === item.id ? item.activeIcon : item.icon}
                        </span>
                        <span className="nav-label">{item.label}</span>
                        {activePage === item.id && <span className="nav-indicator" />}
                    </button>
                ))}
            </div>
        </nav>
    );
}

export default BottomNav;
