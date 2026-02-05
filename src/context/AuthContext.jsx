import { createContext, useContext, useState, useEffect } from 'react';
import { supabase, subscribeToProfile } from '../supabase';

const AuthContext = createContext({});

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch profile from Supabase (database is source of truth)
    const fetchProfile = async (userId, userEmail = null) => {
        console.log(`[AuthContext] fetchProfile called for ${userId} (${userEmail})`);
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error && (error.code === 'PGRST116' || error.message?.includes('no rows'))) {
                // Profile not found - create one
                console.log('[AuthContext] Profile not found, creating new profile...');
                const newProfile = {
                    id: userId,
                    email: userEmail,
                    display_name: 'User',
                    cycle_length: 28,
                    period_length: 5,
                    onboarding_completed: false
                };

                const { data: createdProfile, error: createError } = await supabase
                    .from('profiles')
                    .insert(newProfile)
                    .select()
                    .single();

                if (createError) {
                    console.error('[AuthContext] Error creating profile:', createError);
                    setProfile(null);
                } else {
                    console.log('[AuthContext] Profile created successfully:', createdProfile);
                    setProfile(createdProfile);
                }
                return;
            }

            if (error) {
                console.error('[AuthContext] Supabase error in fetchProfile:', error);
                setProfile(null);
                return;
            }

            console.log('[AuthContext] Profile fetched successfully:', data);
            setProfile(data || null);
        } catch (error) {
            console.error('[AuthContext] Catch block in fetchProfile:', error);
            setProfile(null);
        }
    };

    useEffect(() => {
        let profileUnsubscribe = null;

        const initSession = async () => {
            console.log('[AuthContext] initSession starting...');
            try {
                const { data, error } = await supabase.auth.getSession();
                if (error) throw error;

                const session = data?.session;
                const currentUser = session?.user ?? null;
                console.log('[AuthContext] initSession user:', currentUser?.id || 'null');
                setUser(currentUser);

                if (currentUser) {
                    await fetchProfile(currentUser.id, currentUser.email);

                    // Subscribe to real-time profile changes
                    profileUnsubscribe = subscribeToProfile(currentUser.id, (payload) => {
                        console.log('[AuthContext] Real-time profile payload:', payload);
                        // Safety check for undefined payload
                        if (payload && payload.new) {
                            console.log('[AuthContext] Updating profile from real-time payload');
                            setProfile(payload.new);
                        }
                    });
                }
            } catch (error) {
                console.warn('[AuthContext] Auth initialization failed:', error.message);
            } finally {
                console.log('[AuthContext] initSession complete, setting loading=false');
                setLoading(false);
            }
        };

        initSession();

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                console.log('[AuthContext] onAuthStateChange event:', event);
                const currentUser = session?.user ?? null;
                setUser(currentUser);

                try {
                    if (currentUser) {
                        await fetchProfile(currentUser.id, currentUser.email);
                    } else {
                        setProfile(null);
                        setLoading(false); // Make sure to stop loading if no user
                    }
                } catch (err) {
                    console.error('[AuthContext] Error in onAuthStateChange handler:', err);
                    setLoading(false);
                } finally {
                    // This finally might run before fetchProfile is done if not awaited properly, 
                    // but fetchProfile is async and we await it above.
                    setLoading(false);
                }
            }
        );

        return () => {
            subscription.unsubscribe();
            if (profileUnsubscribe) profileUnsubscribe();
        };
    }, []);

    // Sign up - creates profile with onboarding_completed = false
    const signUp = async (email, password, displayName) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { display_name: displayName }
            }
        });

        if (data?.user && !error) {
            // Create new profile data
            const newProfile = {
                id: data.user.id,
                display_name: displayName,
                onboarding_completed: false,
                cycle_length: 28,
                period_length: 5
            };

            // Try to insert profile into Supabase
            const { error: profileError } = await supabase.from('profiles').upsert(newProfile);

            if (profileError) {
                console.error('Error creating profile:', profileError);
            }

            // IMMEDIATELY set local profile state so onboarding shows
            setProfile(newProfile);
            setUser(data.user);
        }

        return { data, error };
    };

    // Sign in
    const signIn = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        return { data, error };
    };

    // Sign out - just call Supabase, no local storage to clear
    const signOut = async () => {
        const { error } = await supabase.auth.signOut();
        setUser(null);
        setProfile(null);
        return { error };
    };

    // Update profile in Supabase (real-time subscription will update local state)
    const updateProfile = async (updates) => {
        if (!user) {
            return { data: null, error: 'No user logged in' };
        }

        // Validate updates
        const validatedUpdates = { ...updates };
        if (validatedUpdates.cycle_length) {
            validatedUpdates.cycle_length = Math.min(45, Math.max(21, validatedUpdates.cycle_length));
        }
        if (validatedUpdates.period_length) {
            validatedUpdates.period_length = Math.min(10, Math.max(2, validatedUpdates.period_length));
        }

        try {
            const { data, error } = await supabase
                .from('profiles')
                .upsert({ id: user.id, ...validatedUpdates })
                .select()
                .single();

            if (error) throw error;

            // Update local state immediately (real-time will also sync)
            setProfile(data);
            return { data, error: null };
        } catch (error) {
            console.error('Profile update error:', error);
            return { data: null, error };
        }
    };

    // Delete all user data
    const deleteUserData = async () => {
        if (!user) return { error: 'No user' };

        try {
            // Delete from all tables (cascading should handle related data)
            await supabase.from('cycle_logs').delete().eq('user_id', user.id);
            await supabase.from('community_posts').delete().eq('user_id', user.id);
            await supabase.from('orders').delete().eq('user_id', user.id);
            await supabase.from('profiles').delete().eq('id', user.id);

            setProfile(null);
            return { error: null };
        } catch (error) {
            console.error('Error deleting user data:', error);
            return { error };
        }
    };

    const value = {
        user,
        profile,
        loading,
        signUp,
        signIn,
        signOut,
        updateProfile,
        fetchProfile,
        deleteUserData
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
