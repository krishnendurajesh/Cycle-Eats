import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import Card from '../components/common/Card';
import './CareCircle.css';
import GiftModal from '../components/social/GiftModal';

function CareCircle() {
    const {
        friends,
        friendRequests,
        receivedGifts,
        notifications,
        respondToRequest,
        markNotificationRead,
        sendFriendRequest,
        allProfiles,
        fetchCareCircleData
    } = useData();
    const { profile } = useAuth();

    const [activeTab, setActiveTab] = useState('friends');
    const [showGiftModal, setShowGiftModal] = useState(false);
    const [selectedReceiver, setSelectedReceiver] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        fetchCareCircleData();
    }, [fetchCareCircleData]);

    useEffect(() => {
        if (searchQuery.trim().length < 2) {
            setSearchResults([]);
            return;
        }

        const filtered = allProfiles.filter(p => {
            // Don't show current user
            if (p.id === profile.id) return false;
            // Don't show existing friends or pending requests
            const isFriend = friends.some(f => f.sender_id === p.id || f.receiver_id === p.id);
            const hasPending = friendRequests.some(r => r.sender_id === p.id || r.receiver_id === p.id);
            if (isFriend || hasPending) return false;

            return p.display_name?.toLowerCase().includes(searchQuery.toLowerCase());
        });

        setSearchResults(filtered);
    }, [searchQuery, allProfiles, profile.id, friends, friendRequests]);

    const handleSendRequest = async (receiverId) => {
        setIsSearching(true);
        await sendFriendRequest(receiverId);
        setSearchQuery('');
        setSearchResults([]);
        setIsSearching(false);
        // Toast notification would go here
    };

    const handleSendGift = (friend) => {
        setSelectedReceiver(friend);
        setShowGiftModal(true);
    };

    const renderFriends = () => (
        <div className="friends-list">
            <div className="friend-search">
                <input
                    type="text"
                    placeholder="Search for friends..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input"
                />
                {searchResults.length > 0 && (
                    <div className="search-results-dropdown shadow-lg">
                        {searchResults.map(user => (
                            <div key={user.id} className="search-result-item">
                                <div className="user-info">
                                    <div className="user-avatar-small">
                                        {user.display_name?.charAt(0) || 'U'}
                                    </div>
                                    <span>{user.display_name}</span>
                                </div>
                                <button
                                    className="add-friend-btn"
                                    onClick={() => handleSendRequest(user.id)}
                                    disabled={isSearching}
                                >
                                    Add ➕
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {friends.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-emoji">🌸</span>
                    <p>Your care circle is waiting to grow.</p>
                </div>
            ) : (
                friends.map(friendship => {
                    const friend = friendship.sender_id === profile.id ? friendship.receiver : friendship.sender;
                    return (
                        <Card key={friendship.id} className="friend-card" padding="medium">
                            <div className="friend-info">
                                <div className="friend-avatar">
                                    {friend.avatar_url ? <img src={friend.avatar_url} alt={friend.display_name} /> : <span>{friend.display_name?.charAt(0) || 'U'}</span>}
                                </div>
                                <div className="friend-details">
                                    <h4>{friend.display_name}</h4>
                                    <p className="friend-status">In your care circle</p>
                                </div>
                            </div>
                            <button className="send-gift-btn" onClick={() => handleSendGift(friend)}>
                                Send Care 🎁
                            </button>
                        </Card>
                    );
                })
            )}
        </div>
    );

    const renderGifts = () => (
        <div className="gifts-list">
            {receivedGifts.length === 0 ? (
                <div className="empty-state">
                    <span className="empty-emoji">🎁</span>
                    <p>No gifts yet. They'll appear here when friends send care.</p>
                </div>
            ) : (
                receivedGifts.map(gift => (
                    <Card key={gift.id} className="gift-card" padding="medium">
                        <div className="gift-header">
                            <span className="gift-type-icon">
                                {gift.gift_type === 'chocolate' ? '🍫' : gift.gift_type === 'flowers' ? '💐' : '📝'}
                            </span>
                            <div className="gift-meta">
                                <h4>{gift.is_anonymous ? 'A Secret Supporter' : gift.sender?.display_name}</h4>
                                <span className="gift-date">{new Date(gift.created_at).toLocaleDateString()}</span>
                            </div>
                        </div>
                        {gift.message && (
                            <div className="gift-message">
                                <p>"{gift.message}"</p>
                            </div>
                        )}
                    </Card>
                ))
            )}
        </div>
    );

    const renderRequests = () => (
        <div className="requests-list">
            {friendRequests.length === 0 ? (
                <div className="empty-state">
                    <p>No pending friend requests.</p>
                </div>
            ) : (
                friendRequests.filter(r => r.receiver_id === profile.id).map(request => (
                    <Card key={request.id} className="request-card" padding="medium">
                        <div className="request-info">
                            <h4>{request.sender?.display_name}</h4>
                            <p>wants to join your care circle</p>
                        </div>
                        <div className="request-actions">
                            <button className="accept-btn" onClick={() => respondToRequest(request.id, true)}>Accept</button>
                            <button className="reject-btn" onClick={() => respondToRequest(request.id, false)}>Ignore</button>
                        </div>
                    </Card>
                ))
            )}
        </div>
    );

    return (
        <div className="care-circle-page animate-fade-in">
            <header className="page-header">
                <h2 className="page-title">Care Circle</h2>
                <p className="page-subtitle">Send support, share love, and stay connected.</p>
            </header>

            <div className="care-tabs">
                <button
                    className={`tab-btn ${activeTab === 'friends' ? 'active' : ''}`}
                    onClick={() => setActiveTab('friends')}
                >
                    Friends
                </button>
                <button
                    className={`tab-btn ${activeTab === 'gifts' ? 'active' : ''}`}
                    onClick={() => setActiveTab('gifts')}
                >
                    Gifts {receivedGifts.filter(g => !g.is_read).length > 0 && <span className="badge"></span>}
                </button>
                <button
                    className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
                    onClick={() => setActiveTab('requests')}
                >
                    Requests {friendRequests.filter(r => r.receiver_id === profile.id).length > 0 && <span className="badge"></span>}
                </button>
            </div>

            <div className="tab-content">
                {activeTab === 'friends' && renderFriends()}
                {activeTab === 'gifts' && renderGifts()}
                {activeTab === 'requests' && renderRequests()}
            </div>

            {showGiftModal && (
                <GiftModal
                    receiver={selectedReceiver}
                    onClose={() => setShowGiftModal(false)}
                />
            )}
        </div>
    );
}

export default CareCircle;
