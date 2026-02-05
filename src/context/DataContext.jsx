import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, subscribeToTable } from '../supabase';
import { useAuth } from './AuthContext';

const DataContext = createContext({});

export const useData = () => useContext(DataContext);

export function DataProvider({ children }) {
    const { user } = useAuth();

    // State for all data types
    const [cycleLogs, setCycleLogs] = useState([]);
    const [communityPosts, setCommunityPosts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [friends, setFriends] = useState([]);
    const [friendRequests, setFriendRequests] = useState([]);
    const [receivedGifts, setReceivedGifts] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [allProfiles, setAllProfiles] = useState([]);
    const [dataLoading, setDataLoading] = useState(true);

    // ============ CYCLE LOGS ============

    const fetchCycleLogs = useCallback(async () => {
        if (!user) return;

        const { data, error } = await supabase
            .from('cycle_logs')
            .select('*')
            .eq('user_id', user.id)
            .order('log_date', { ascending: false });

        if (error) {
            console.error('Error fetching cycle logs:', error);
        } else {
            setCycleLogs(data || []);
        }
    }, [user]);

    const addCycleLog = async (logData) => {
        if (!user) return { error: 'Not logged in' };

        // Validate
        if (!logData.log_date) {
            return { error: 'Date is required' };
        }

        const { data, error } = await supabase
            .from('cycle_logs')
            .upsert({
                user_id: user.id,
                log_date: logData.log_date,
                flow_intensity: logData.flow_intensity || null,
                symptoms: logData.symptoms || [],
                mood: logData.mood || null,
                notes: logData.notes || null
            }, { onConflict: 'user_id,log_date' })
            .select()
            .single();

        if (error) {
            console.error('Error adding cycle log:', error);
            return { error };
        }

        // Real-time subscription will update the list
        return { data, error: null };
    };

    const deleteCycleLog = async (logId) => {
        if (!user) return { error: 'Not logged in' };

        const { error } = await supabase
            .from('cycle_logs')
            .delete()
            .eq('id', logId)
            .eq('user_id', user.id);

        return { error };
    };

    // ============ COMMUNITY POSTS ============

    const fetchCommunityPosts = useCallback(async () => {
        const { data, error } = await supabase
            .from('community_posts')
            .select('*, profiles(display_name)')
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) {
            console.error('Error fetching community posts:', error);
        } else {
            setCommunityPosts(data || []);
        }
    }, []);

    const createPost = async (content, isAnonymous = false) => {
        if (!user) return { error: 'Not logged in' };

        // Validate
        if (!content || content.trim().length < 1) {
            return { error: 'Post content is required' };
        }
        if (content.length > 1000) {
            return { error: 'Post too long (max 1000 characters)' };
        }

        const { data, error } = await supabase
            .from('community_posts')
            .insert({
                user_id: user.id,
                content: content.trim(),
                is_anonymous: isAnonymous
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating post:', error);
            return { error };
        }

        // Real-time will update the list
        return { data, error: null };
    };

    const deletePost = async (postId) => {
        if (!user) return { error: 'Not logged in' };

        const { error } = await supabase
            .from('community_posts')
            .delete()
            .eq('id', postId)
            .eq('user_id', user.id);

        return { error };
    };

    // ============ ORDERS ============

    const fetchOrders = useCallback(async () => {
        if (!user) return;

        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching orders:', error);
        } else {
            setOrders(data || []);
        }
    }, [user]);

    const createOrder = async (items, totalAmount, deliveryAddress) => {
        if (!user) return { error: 'Not logged in' };

        // Validate
        if (!items || items.length === 0) {
            return { error: 'Order must have items' };
        }
        if (!totalAmount || totalAmount <= 0) {
            return { error: 'Invalid total amount' };
        }

        const { data, error } = await supabase
            .from('orders')
            .insert({
                user_id: user.id,
                items,
                total_amount: totalAmount,
                delivery_address: deliveryAddress,
                status: 'pending'
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating order:', error);
            return { error };
        }

        return { data, error: null };
    };

    // ============ CARE CIRCLE (SOCIAL) ============

    const fetchCareCircleData = useCallback(async () => {
        if (!user) return;

        // Fetch friendships (both sent and received)
        const { data: friendshipsData, error: friendsError } = await supabase
            .from('friendships')
            .select(`
                *,
                sender:sender_id(id, display_name, avatar_url),
                receiver:receiver_id(id, display_name, avatar_url)
            `)
            .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);

        if (friendsError) {
            console.error('Error fetching friendships:', friendsError);
        } else {
            const accepted = friendshipsData?.filter(f => f.status === 'accepted') || [];
            const pending = friendshipsData?.filter(f => f.status === 'pending') || [];
            setFriends(accepted);
            setFriendRequests(pending);
        }

        // Fetch gifts
        const { data: giftsData, error: giftsError } = await supabase
            .from('gifts')
            .select('*, sender:sender_id(display_name)')
            .eq('receiver_id', user.id)
            .order('created_at', { ascending: false });

        if (giftsError) {
            console.error('Error fetching gifts:', giftsError);
        } else {
            setReceivedGifts(giftsData || []);
        }

        // Fetch notifications
        const { data: notifData, error: notifError } = await supabase
            .from('notifications')
            .select('*, actor:actor_id(display_name)')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (notifError) {
            console.error('Error fetching notifications:', notifError);
        } else {
            setNotifications(notifData || []);
        }
    }, [user]);

    const sendFriendRequest = async (receiverId) => {
        if (!user) return { error: 'Not logged in' };
        const { data, error } = await supabase
            .from('friendships')
            .insert({ sender_id: user.id, receiver_id: receiverId, status: 'pending' });

        if (!error) {
            // Also create a notification for the receiver
            await supabase.from('notifications').insert({
                user_id: receiverId,
                type: 'friend_request',
                actor_id: user.id
            });
        }
        return { data, error };
    };

    const respondToRequest = async (requestId, accepted) => {
        const status = accepted ? 'accepted' : 'blocked';
        const { data, error } = await supabase
            .from('friendships')
            .update({ status })
            .eq('id', requestId);

        if (!error && accepted) {
            // Notify the sender that the request was accepted
            const request = friendRequests.find(r => r.id === requestId);
            if (request) {
                await supabase.from('notifications').insert({
                    user_id: request.sender_id,
                    type: 'request_accepted',
                    actor_id: user.id
                });
            }
        }
        return { data, error };
    };

    const sendGift = async (receiverId, giftType, message, isAnonymous = false) => {
        if (!user) return { error: 'Not logged in' };
        const { data, error } = await supabase
            .from('gifts')
            .insert({
                sender_id: user.id,
                receiver_id: receiverId,
                gift_type: giftType,
                message,
                is_anonymous: isAnonymous
            });

        if (!error) {
            await supabase.from('notifications').insert({
                user_id: receiverId,
                type: 'gift_received',
                actor_id: user.id
            });
        }
        return { data, error };
    };

    const markNotificationRead = async (notifId) => {
        await supabase.from('notifications').update({ is_read: true }).eq('id', notifId);
    };

    const fetchAllProfiles = useCallback(async () => {
        const { data, error } = await supabase
            .from('profiles')
            .select('id, display_name, avatar_url');

        if (!error) {
            setAllProfiles(data || []);
        }
    }, []);

    // ============ REAL-TIME SUBSCRIPTIONS ============

    useEffect(() => {
        if (!user) {
            setCycleLogs([]);
            setCommunityPosts([]);
            setOrders([]);
            setDataLoading(false);
            return;
        }

        setDataLoading(true);

        // Fetch initial data
        Promise.all([
            fetchCycleLogs(),
            fetchCommunityPosts(),
            fetchOrders(),
            fetchCareCircleData(),
            fetchAllProfiles()
        ]).then(() => setDataLoading(false));

        // Set up real-time subscriptions
        const unsubCycleLogs = subscribeToTable('cycle_logs', { id: user.id }, () => fetchCycleLogs());
        const unsubOrders = subscribeToTable('orders', { id: user.id }, () => fetchOrders());
        const unsubFriends = subscribeToTable('friendships', {}, () => fetchCareCircleData());
        const unsubGifts = subscribeToTable('gifts', {}, () => fetchCareCircleData());
        const unsubNotifs = subscribeToTable('notifications', { id: user.id }, () => fetchCareCircleData());

        // Community posts subscription (all posts, not just user's)
        const communityChannel = supabase
            .channel('community_posts_all')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'community_posts'
            }, () => {
                fetchCommunityPosts();
            })
            .subscribe();

        return () => {
            unsubCycleLogs();
            unsubOrders();
            unsubFriends();
            unsubGifts();
            unsubNotifs();
            supabase.removeChannel(communityChannel);
        };
    }, [user, fetchCycleLogs, fetchCommunityPosts, fetchOrders, fetchCareCircleData]);

    const value = {
        // Cycle logs
        cycleLogs,
        addCycleLog,
        deleteCycleLog,
        fetchCycleLogs,

        // Community
        communityPosts,
        createPost,
        deletePost,
        fetchCommunityPosts,

        // Orders
        orders,
        createOrder,
        fetchOrders,

        // Care Circle
        friends,
        friendRequests,
        receivedGifts,
        notifications,
        sendFriendRequest,
        respondToRequest,
        sendGift,
        markNotificationRead,
        fetchCareCircleData,
        allProfiles,
        fetchAllProfiles,

        // Loading state
        dataLoading
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
}
