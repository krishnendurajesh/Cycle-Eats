import { useState, useEffect } from 'react';
import './Community.css';
import Card from '../components/common/Card';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

function Community() {
    const { communityPosts, createPost, fetchCommunityPosts } = useData();
    const { profile } = useAuth();

    const [activeSection, setActiveSection] = useState('all');
    const [showCreatePost, setShowCreatePost] = useState(false);
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [newPostContent, setNewPostContent] = useState('');
    const [newPostSection, setNewPostSection] = useState('period');
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportPostId, setReportPostId] = useState(null);
    const [showPostDetail, setShowPostDetail] = useState(null);
    const [newComment, setNewComment] = useState('');
    const [likedPosts, setLikedPosts] = useState([]);
    const [reportedPosts, setReportedPosts] = useState([]);
    const [blockedUsers, setBlockedUsers] = useState([]);

    // Community sections
    const sections = [
        { id: 'all', name: 'All', icon: '✨', color: '#C4836B' },
        { id: 'period', name: 'Period Talk', icon: '🩸', color: '#D99B8C' },
        { id: 'pcos', name: 'PCOS & Health', icon: '🏥', color: '#A3B89C' },
        { id: 'mental', name: 'Mental Wellness', icon: '🧠', color: '#D4C5D8' },
        { id: 'fitness', name: 'Fitness & Diet', icon: '💪', color: '#D4A574' }
    ];

    // Transform Supabase posts to match UI format, fallback to mock if empty
    const posts = communityPosts.length > 0
        ? communityPosts.map(p => ({
            id: p.id,
            section: 'period', // Default section, can add to DB later
            author: p.is_anonymous ? 'Anonymous' : (p.profiles?.display_name || 'User'),
            isAnonymous: p.is_anonymous,
            time: new Date(p.created_at).toLocaleDateString(),
            title: p.content.slice(0, 50) + (p.content.length > 50 ? '...' : ''),
            content: p.content,
            likes: p.likes_count || 0,
            comments: []
        }))
        : [
            // Fallback mock posts for empty database
            {
                id: 1,
                section: 'period',
                author: 'Anonymous',
                isAnonymous: true,
                time: '2h ago',
                title: 'First time using a menstrual cup - tips?',
                content: 'I just switched from pads and I\'m a bit nervous. Any advice?',
                likes: 24,
                comments: []
            }
        ];

    const filteredPosts = activeSection === 'all'
        ? posts.filter(p => !blockedUsers.includes(p.author) && !reportedPosts.includes(p.id))
        : posts.filter(p => p.section === activeSection && !blockedUsers.includes(p.author) && !reportedPosts.includes(p.id));

    const handleLike = (postId) => {
        if (likedPosts.includes(postId)) {
            setLikedPosts(likedPosts.filter(id => id !== postId));
        } else {
            setLikedPosts([...likedPosts, postId]);
        }
    };

    const handleReport = (postId) => {
        setReportPostId(postId);
        setShowReportModal(true);
    };

    const submitReport = (reason) => {
        setReportedPosts([...reportedPosts, reportPostId]);
        setShowReportModal(false);
        setReportPostId(null);
    };

    const handleBlockUser = (author) => {
        if (!blockedUsers.includes(author)) {
            setBlockedUsers([...blockedUsers, author]);
        }
        setShowPostDetail(null);
    };

    const handleCreatePost = async () => {
        if (!newPostContent.trim()) return;

        // Save to Supabase via DataContext
        const { error } = await createPost(newPostContent, isAnonymous);

        if (error) {
            console.error('Failed to create post:', error);
        } else {
            setNewPostContent('');
            setIsAnonymous(false);
            setShowCreatePost(false);
            // Real-time subscription will update the posts list
        }
    };

    const handleAddComment = (postId) => {
        if (!newComment.trim()) return;
        // Comments can be added to DB later - keeping local for now
        setNewComment('');
    };

    const getSectionInfo = (sectionId) => sections.find(s => s.id === sectionId);

    return (
        <div className="page community-page">
            <div className="container">
                {/* Page Header */}
                <div className="page-header animate-slide-up">
                    <h1 className="page-title">Community</h1>
                    <p className="page-subtitle">A safe space for women to share & support</p>
                </div>

                {/* Safe Space Banner */}
                <Card variant="sage" padding="medium" className="safe-space-banner animate-slide-up">
                    <div className="safe-space-content">
                        <div className="safe-space-icon-wrap">
                            <span className="safe-space-icon">💜</span>
                        </div>
                        <div className="safe-space-text">
                            <h3>Women-Only Safe Space</h3>
                            <p>Anonymous posting available. All content is moderated.</p>
                        </div>
                        <span className="verified-badge">🔒 Verified</span>
                    </div>
                </Card>

                {/* Section Tabs */}
                <div className="section-tabs animate-slide-up">
                    {sections.map((section) => (
                        <button
                            key={section.id}
                            className={`section-tab ${activeSection === section.id ? 'active' : ''}`}
                            onClick={() => setActiveSection(section.id)}
                            style={{ '--section-color': section.color }}
                        >
                            <span className="tab-icon">{section.icon}</span>
                            <span className="tab-name">{section.name}</span>
                        </button>
                    ))}
                </div>

                {/* Section Header */}
                {activeSection !== 'all' && (
                    <div className="section-info animate-slide-up">
                        <span className="section-emoji">{getSectionInfo(activeSection)?.icon}</span>
                        <h2 className="section-name">{getSectionInfo(activeSection)?.name}</h2>
                        <span className="post-count">{filteredPosts.length} discussions</span>
                    </div>
                )}

                {/* Posts List */}
                <div className="posts-list animate-slide-up">
                    {filteredPosts.map((post) => (
                        <Card key={post.id} padding="medium" className="post-card">
                            {/* Post Header */}
                            <div className="post-header">
                                <div className="post-avatar" style={{ background: post.isAnonymous ? 'var(--gradient-rose)' : 'var(--gradient-sage)' }}>
                                    {post.isAnonymous ? '🔒' : post.author.charAt(0)}
                                </div>
                                <div className="post-meta">
                                    <span className="post-author">
                                        {post.author}
                                        {post.isAnonymous && <span className="anon-badge">Anonymous</span>}
                                    </span>
                                    <span className="post-time">{post.time}</span>
                                </div>
                                <span
                                    className="post-section-tag"
                                    style={{ background: getSectionInfo(post.section)?.color }}
                                >
                                    {getSectionInfo(post.section)?.icon} {getSectionInfo(post.section)?.name}
                                </span>
                            </div>

                            {/* Post Content */}
                            <h3 className="post-title">{post.title}</h3>
                            <p className="post-content">{post.content}</p>

                            {/* Post Actions */}
                            <div className="post-actions">
                                <button
                                    className={`action-btn like-btn ${likedPosts.includes(post.id) ? 'liked' : ''}`}
                                    onClick={() => handleLike(post.id)}
                                >
                                    <span>{likedPosts.includes(post.id) ? '❤️' : '🤍'}</span>
                                    <span>{post.likes}</span>
                                </button>
                                <button
                                    className="action-btn comment-btn"
                                    onClick={() => setShowPostDetail(post.id)}
                                >
                                    <span>💬</span>
                                    <span>{post.comments.length}</span>
                                </button>
                                <button
                                    className="action-btn share-btn"
                                >
                                    <span>📤</span>
                                </button>
                                <button
                                    className="action-btn more-btn"
                                    onClick={() => handleReport(post.id)}
                                >
                                    <span>⚠️</span>
                                </button>
                            </div>

                            {/* Preview Comments */}
                            {post.comments.length > 0 && (
                                <div className="comments-preview" onClick={() => setShowPostDetail(post.id)}>
                                    <div className="preview-comment">
                                        <span className="preview-author">{post.comments[0].author}:</span>
                                        <span className="preview-text">{post.comments[0].content.slice(0, 50)}...</span>
                                    </div>
                                    {post.comments.length > 1 && (
                                        <span className="more-comments">View all {post.comments.length} comments</span>
                                    )}
                                </div>
                            )}
                        </Card>
                    ))}
                </div>

                {/* Create Post FAB */}
                <button className="create-post-fab" onClick={() => setShowCreatePost(true)}>
                    <span>✏️</span>
                </button>

                {/* Community Guidelines */}
                <section className="section guidelines-section animate-slide-up">
                    <Card padding="medium" className="guidelines-card">
                        <h3 className="guidelines-title">🛡️ Community Guidelines</h3>
                        <ul className="guidelines-list">
                            <li><span className="guideline-icon">💕</span> Be respectful and supportive</li>
                            <li><span className="guideline-icon">🔒</span> Respect everyone's privacy</li>
                            <li><span className="guideline-icon">⚕️</span> No medical advice - consult professionals</li>
                            <li><span className="guideline-icon">⚠️</span> Report inappropriate content</li>
                        </ul>
                    </Card>
                </section>

                {/* Moderation Notice */}
                <div className="moderation-notice animate-slide-up">
                    <span>👩‍⚖️</span>
                    <p>All posts are reviewed by our moderation team within 24 hours</p>
                </div>
            </div>

            {/* Create Post Modal */}
            {showCreatePost && (
                <div className="modal-overlay" onClick={() => setShowCreatePost(false)}>
                    <div className="create-post-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Create Post</h2>
                            <button className="close-btn" onClick={() => setShowCreatePost(false)}>×</button>
                        </div>

                        {/* Anonymous Toggle */}
                        <div className="anonymous-toggle">
                            <span className="toggle-label">
                                {isAnonymous ? '🔒 Posting Anonymously' : '👤 Posting as You'}
                            </span>
                            <button
                                className={`toggle-btn ${isAnonymous ? 'active' : ''}`}
                                onClick={() => setIsAnonymous(!isAnonymous)}
                            >
                                <span className="toggle-thumb"></span>
                            </button>
                        </div>

                        {/* Section Select */}
                        <div className="section-select">
                            <label>Select Topic</label>
                            <div className="section-options">
                                {sections.filter(s => s.id !== 'all').map((section) => (
                                    <button
                                        key={section.id}
                                        className={`section-option ${newPostSection === section.id ? 'selected' : ''}`}
                                        onClick={() => setNewPostSection(section.id)}
                                        style={{ '--section-color': section.color }}
                                    >
                                        <span>{section.icon}</span>
                                        <span>{section.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Post Content */}
                        <textarea
                            className="post-textarea"
                            placeholder="Share your thoughts, questions, or experiences..."
                            value={newPostContent}
                            onChange={(e) => setNewPostContent(e.target.value)}
                            rows={6}
                        />

                        {/* Submit Button */}
                        <button
                            className="submit-post-btn"
                            onClick={handleCreatePost}
                            disabled={!newPostContent.trim()}
                        >
                            {isAnonymous ? '🔒 Post Anonymously' : '📤 Post'}
                        </button>
                    </div>
                </div>
            )}

            {/* Post Detail Modal */}
            {showPostDetail && (
                <div className="modal-overlay" onClick={() => setShowPostDetail(null)}>
                    <div className="post-detail-modal" onClick={(e) => e.stopPropagation()}>
                        {(() => {
                            const post = posts.find(p => p.id === showPostDetail);
                            if (!post) return null;

                            return (
                                <>
                                    <div className="modal-header">
                                        <button className="back-btn" onClick={() => setShowPostDetail(null)}>←</button>
                                        <h2>Discussion</h2>
                                        <button
                                            className="block-btn"
                                            onClick={() => handleBlockUser(post.author)}
                                        >
                                            🚫
                                        </button>
                                    </div>

                                    {/* Original Post */}
                                    <div className="detail-post">
                                        <div className="post-header">
                                            <div className="post-avatar" style={{ background: post.isAnonymous ? 'var(--gradient-rose)' : 'var(--gradient-sage)' }}>
                                                {post.isAnonymous ? '🔒' : post.author.charAt(0)}
                                            </div>
                                            <div className="post-meta">
                                                <span className="post-author">{post.author}</span>
                                                <span className="post-time">{post.time}</span>
                                            </div>
                                        </div>
                                        <h3 className="post-title">{post.title}</h3>
                                        <p className="post-content">{post.content}</p>
                                        <div className="post-actions">
                                            <button
                                                className={`action-btn like-btn ${likedPosts.includes(post.id) ? 'liked' : ''}`}
                                                onClick={() => handleLike(post.id)}
                                            >
                                                <span>{likedPosts.includes(post.id) ? '❤️' : '🤍'}</span>
                                                <span>{post.likes}</span>
                                            </button>
                                            <button className="action-btn">
                                                <span>💬</span>
                                                <span>{post.comments.length}</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Comments Section */}
                                    <div className="comments-section">
                                        <h4>Comments ({post.comments.length})</h4>
                                        <div className="comments-list">
                                            {post.comments.map((comment) => (
                                                <div key={comment.id} className="comment-item">
                                                    <div className="comment-avatar">
                                                        {comment.isAnonymous ? '🔒' : comment.author.charAt(0)}
                                                    </div>
                                                    <div className="comment-content">
                                                        <div className="comment-header">
                                                            <span className="comment-author">{comment.author}</span>
                                                            <span className="comment-time">{comment.time}</span>
                                                        </div>
                                                        <p className="comment-text">{comment.content}</p>
                                                        <div className="comment-actions">
                                                            <button className="like-comment">❤️ {comment.likes}</button>
                                                            <button className="reply-comment">Reply</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Add Comment */}
                                        <div className="add-comment">
                                            <div className="comment-input-wrap">
                                                <input
                                                    type="text"
                                                    placeholder="Add a supportive comment..."
                                                    value={newComment}
                                                    onChange={(e) => setNewComment(e.target.value)}
                                                />
                                                <button
                                                    className="anon-toggle"
                                                    onClick={() => setIsAnonymous(!isAnonymous)}
                                                >
                                                    {isAnonymous ? '🔒' : '👤'}
                                                </button>
                                            </div>
                                            <button
                                                className="send-comment-btn"
                                                onClick={() => handleAddComment(post.id)}
                                                disabled={!newComment.trim()}
                                            >
                                                Send
                                            </button>
                                        </div>
                                    </div>
                                </>
                            );
                        })()}
                    </div>
                </div>
            )}

            {/* Report Modal */}
            {showReportModal && (
                <div className="modal-overlay" onClick={() => setShowReportModal(false)}>
                    <div className="report-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Report Post</h2>
                            <button className="close-btn" onClick={() => setShowReportModal(false)}>×</button>
                        </div>
                        <p className="report-subtitle">Help us keep this space safe. Why are you reporting?</p>
                        <div className="report-options">
                            <button onClick={() => submitReport('spam')}>🚫 Spam or misleading</button>
                            <button onClick={() => submitReport('harassment')}>😠 Harassment or bullying</button>
                            <button onClick={() => submitReport('harmful')}>⚠️ Harmful content</button>
                            <button onClick={() => submitReport('medical')}>💊 Dangerous medical advice</button>
                            <button onClick={() => submitReport('other')}>📝 Other</button>
                        </div>
                        <p className="report-note">Reports are reviewed within 24 hours. Thank you for helping keep our community safe. 💜</p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Community;
