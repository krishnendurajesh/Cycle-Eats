import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fdadgwwdvnpuqwcnefgo.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZkYWRnd3dkdm5wdXF3Y25lZmdvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyNzQ1NTMsImV4cCI6MjA4NTg1MDU1M30.2GWXMRi7SLz7GZAW3cBpoInuBUOUSz0IyYdHhdLVqXE'

export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: true,  // Enable session storage for auth to work with RLS
        autoRefreshToken: true // Auto-refresh tokens to maintain session
    }
})

// Helper to subscribe to real-time changes on a table
// Helper to subscribe to real-time changes on a table
export function subscribeToTable(table, options = {}, callback) {
    const { filter, id } = options;

    const onConfig = {
        event: '*',
        schema: 'public',
        table: table
    };

    if (filter) {
        onConfig.filter = filter;
    } else if (id) {
        // Fallback for older calls or simple user_id filtering
        onConfig.filter = `user_id=eq.${id}`;
    }

    const channel = supabase
        .channel(`${table}_changes_${Math.random().toString(36).slice(2)}`)
        .on('postgres_changes', onConfig, (payload) => callback(payload))
        .subscribe();

    return () => {
        supabase.removeChannel(channel);
    };
}

// Helper for profile changes (uses 'id' instead of 'user_id')
export function subscribeToProfile(userId, callback) {
    console.log(`[Supabase] Setting up profile subscription for ${userId}`);
    const channel = supabase
        .channel(`profile_changes_${userId}`)
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'profiles',
                filter: `id=eq.${userId}`
            },
            (payload) => {
                try {
                    console.log('[Supabase] Profile change event received:', payload.event);
                    if (payload) {
                        callback(payload);
                    }
                } catch (error) {
                    console.error('[Supabase] Error in profile subscription callback:', error);
                }
            }
        )
        .subscribe((status) => {
            console.log(`[Supabase] Profile subscription status for ${userId}:`, status);
            if (status === 'CHANNEL_ERROR') {
                console.error('[Supabase] Profile subscription channel error');
            }
        });

    return () => {
        console.log(`[Supabase] Cleaning up profile subscription for ${userId}`);
        supabase.removeChannel(channel);
    };
}
