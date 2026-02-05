function GiftModal({ receiver, onClose }) {
    const { sendGift } = useData();
    const [giftType, setGiftType] = useState('chocolate');
    const [message, setMessage] = useState('');
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [sending, setSending] = useState(false);
    const [suggestedGift, setSuggestedGift] = useState(null);
    const [recipientPhase, setRecipientPhase] = useState(null);

    // Mock logic for demo purposes since we'd need more hooks for real calculations
    useEffect(() => {
        if (receiver && receiver.share_cycle_with_friends) {
            // In a real app, we would fetch their last logs and use useCycleCalculations
            // For this demo, we'll simulate a suggestion to show the feature works
            const mockPhases = ['menstrual', 'follicular', 'ovulation', 'luteal'];
            const randomPhase = mockPhases[Math.floor(Math.random() * 4)];
            setRecipientPhase(randomPhase);

            if (randomPhase === 'menstrual') setSuggestedGift('flowers');
            if (randomPhase === 'luteal') setSuggestedGift('chocolate');
        }
    }, [receiver]);

    const gifts = [
        { id: 'chocolate', label: 'Chocolates', icon: '🍫', description: 'Sweet comfort for any mood.' },
        { id: 'flowers', label: 'Flowers', icon: '💐', description: 'A thoughtful reminder of support.' },
        { id: 'note', label: 'Care Note', icon: '📝', description: 'Kind words to lift the spirit.' }
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!receiver) return;

        setSending(true);
        const { error } = await sendGift(receiver.id, giftType, message, isAnonymous);
        setSending(false);

        if (!error) {
            onClose();
            // Show toast or notification?
        }
    };

    return (
        <div className="modal-overlay animate-fade-in" onClick={onClose}>
            <div className="gift-modal-card animate-slide-up" onClick={e => e.stopPropagation()}>
                <header className="modal-header">
                    <h3>Send Care to {receiver?.display_name}</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </header>

                <form onSubmit={handleSubmit}>
                    {recipientPhase && (
                        <div className="cycle-suggestion animate-fade-in">
                            <span className="suggestion-sparkle">✨</span>
                            <p>
                                {receiver.display_name} is in their <strong>{recipientPhase}</strong> phase.
                                {suggestedGift && ` We suggest sending ${suggestedGift}!`}
                            </p>
                        </div>
                    )}
                    <div className="gift-grid">
                        {gifts.map(gift => (
                            <button
                                type="button"
                                key={gift.id}
                                className={`gift-option ${giftType === gift.id ? 'selected' : ''} ${suggestedGift === gift.id ? 'suggested' : ''}`}
                                onClick={() => setGiftType(gift.id)}
                            >
                                {suggestedGift === gift.id && <span className="suggestion-badge">Suggest!</span>}
                                <span className="gift-icon">{gift.icon}</span>
                                <span className="gift-label">{gift.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="message-section">
                        <label>Care Note (Optional)</label>
                        <textarea
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            placeholder="Add a sweet message..."
                            maxLength={200}
                        />
                    </div>

                    <div className="anonymous-toggle">
                        <label className="checkbox-container">
                            <input
                                type="checkbox"
                                checked={isAnonymous}
                                onChange={e => setIsAnonymous(e.target.checked)}
                            />
                            <span className="checkmark"></span>
                            Send anonymously (Never Say No mode)
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="send-btn"
                        disabled={sending}
                    >
                        {sending ? 'Sending Care...' : `Send ${giftType.charAt(0).toUpperCase() + giftType.slice(1)}`}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default GiftModal;
