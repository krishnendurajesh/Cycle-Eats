// Run this script to set up the database tables
// Usage: node scripts/setup-db.mjs

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fdadgwwdvnpuqwcnefgo.supabase.co'
// Use SERVICE_ROLE key for admin operations (get from Supabase Dashboard > Settings > API)
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY

if (!supabaseServiceKey) {
    console.log('❌ SUPABASE_SERVICE_KEY environment variable is required')
    console.log('')
    console.log('To set up the database, use one of these methods:')
    console.log('')
    console.log('📋 OPTION 1: Supabase Dashboard (Recommended)')
    console.log('1. Go to https://supabase.com/dashboard')
    console.log('2. Select your project > SQL Editor > New Query')
    console.log('3. Copy contents from: supabase/migrations/001_initial_schema.sql')
    console.log('4. Click Run')
    console.log('')
    console.log('🔧 OPTION 2: Run this script with service key')
    console.log('1. Go to Supabase Dashboard > Settings > API')
    console.log('2. Copy the "service_role" key (NOT the anon key)')
    console.log('3. Run: SUPABASE_SERVICE_KEY=your_key node scripts/setup-db.mjs')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
})

const schema = `
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User profiles
CREATE TABLE IF NOT EXISTS profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT,
    display_name TEXT,
    avatar_url TEXT,
    date_of_birth DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User settings
CREATE TABLE IF NOT EXISTS user_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
    cycle_length INTEGER DEFAULT 28,
    period_length INTEGER DEFAULT 5,
    pin_enabled BOOLEAN DEFAULT FALSE,
    anonymous_mode BOOLEAN DEFAULT FALSE,
    discreet_notifications BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Period logs
CREATE TABLE IF NOT EXISTS period_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE,
    cycle_length INTEGER,
    period_length INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily logs
CREATE TABLE IF NOT EXISTS daily_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    flow_intensity INTEGER,
    symptoms TEXT[],
    mood TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, log_date)
);

-- Community posts
CREATE TABLE IF NOT EXISTS community_posts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    section TEXT NOT NULL,
    content TEXT NOT NULL,
    is_anonymous BOOLEAN DEFAULT FALSE,
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE period_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
`

async function setupDatabase() {
    console.log('🚀 Setting up Supabase database...')

    const { error } = await supabase.rpc('exec_sql', { sql: schema })

    if (error) {
        console.log('❌ Error:', error.message)
        console.log('')
        console.log('Try using the SQL Editor in Supabase Dashboard instead.')
    } else {
        console.log('✅ Database setup complete!')
        console.log('')
        console.log('Tables created:')
        console.log('  - profiles')
        console.log('  - user_settings')
        console.log('  - period_logs')
        console.log('  - daily_logs')
        console.log('  - community_posts')
    }
}

setupDatabase()
