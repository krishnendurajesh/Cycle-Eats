import './Button.css';

function Button({
    children,
    variant = 'primary',
    size = 'medium',
    fullWidth = false,
    icon,
    onClick,
    disabled = false,
    className = ''
}) {
    const classes = [
        'btn',
        `btn-${variant}`,
        `btn-${size}`,
        fullWidth ? 'btn-full' : '',
        className
    ].filter(Boolean).join(' ');

    return (
        <button
            className={classes}
            onClick={onClick}
            disabled={disabled}
        >
            {icon && <span className="btn-icon">{icon}</span>}
            {children}
        </button>
    );
}

export default Button;
