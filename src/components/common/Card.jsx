import './Card.css';

function Card({ 
  children, 
  variant = 'default',
  padding = 'medium',
  hover = true,
  onClick,
  className = ''
}) {
  const classes = [
    'card',
    `card-${variant}`,
    `card-padding-${padding}`,
    hover ? 'card-hover' : '',
    onClick ? 'card-clickable' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} onClick={onClick}>
      {children}
    </div>
  );
}

export default Card;
