-- Migration for Cycle Sharing Privacy
-- Add sharing preference to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS share_cycle_with_friends BOOLEAN DEFAULT FALSE;

-- Update RLS for profiles: allow friends to view each other's display info
-- AND allow all authenticated users to see basic info for search
CREATE POLICY "Allow public search for profiles" ON public.profiles
    FOR SELECT USING (auth.role() = 'authenticated');

-- Update RLS for cycle_logs: allow friends to view logs if shared
CREATE POLICY "Friends can view shared cycle logs" ON public.cycle_logs
    FOR SELECT USING (
        user_id IN (
            SELECT id FROM profiles 
            WHERE share_cycle_with_friends = TRUE 
            AND id IN (
                SELECT sender_id FROM friendships WHERE receiver_id = auth.uid() AND status = 'accepted'
                UNION
                SELECT receiver_id FROM friendships WHERE sender_id = auth.uid() AND status = 'accepted'
            )
        )
    );
