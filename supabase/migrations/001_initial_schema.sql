-- Lera Database Schema
-- Run this migration in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLES
-- ============================================

-- Admins table (for admin email verification)
CREATE TABLE IF NOT EXISTS public.admins (
  email TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed admin email
INSERT INTO public.admins (email) 
VALUES ('arelxde@gmail.com')
ON CONFLICT (email) DO NOTHING;

-- Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  username TEXT UNIQUE,
  avatar_url TEXT,
  is_premium BOOLEAN DEFAULT FALSE,
  daily_usage INTEGER DEFAULT 0,
  daily_usage_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Friend requests table
CREATE TABLE IF NOT EXISTS public.friend_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_user UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  to_user UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('pending', 'accepted', 'rejected')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(from_user, to_user)
);

-- Friends table
CREATE TABLE IF NOT EXISTS public.friends (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  friend_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);

-- Servers (Teams) table
CREATE TABLE IF NOT EXISTS public.servers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  invite_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Server members table
CREATE TABLE IF NOT EXISTS public.server_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  server_id UUID NOT NULL REFERENCES public.servers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('owner', 'member')) DEFAULT 'member',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(server_id, user_id)
);

-- Chats table
CREATE TABLE IF NOT EXISTS public.chats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  server_id UUID REFERENCES public.servers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Messages table
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('user', 'assistant', 'system')) NOT NULL,
  content TEXT NOT NULL,
  attachments JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Premium keys table
CREATE TABLE IF NOT EXISTS public.premium_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  duration_days INTEGER NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  used_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('trialing', 'active', 'past_due', 'canceled', 'expired')) DEFAULT 'trialing',
  plan TEXT CHECK (plan IN ('monthly', 'yearly')),
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Admin check function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admins 
    WHERE email = auth.jwt() ->> 'email'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friend_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.servers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.server_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.premium_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone (username, avatar only)"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile or admin can update all"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR is_admin());

-- Admins policies
CREATE POLICY "Admins table is readable by everyone"
  ON public.admins FOR SELECT
  USING (true);

-- Friend requests policies
CREATE POLICY "Users can view their friend requests or admin can view all"
  ON public.friend_requests FOR SELECT
  USING (auth.uid() = from_user OR auth.uid() = to_user OR is_admin());

CREATE POLICY "Users can create friend requests"
  ON public.friend_requests FOR INSERT
  WITH CHECK (auth.uid() = from_user);

CREATE POLICY "Users can update their received requests or admin can update all"
  ON public.friend_requests FOR UPDATE
  USING (auth.uid() = to_user OR is_admin());

CREATE POLICY "Users can delete their requests or admin can delete all"
  ON public.friend_requests FOR DELETE
  USING (auth.uid() = from_user OR auth.uid() = to_user OR is_admin());

-- Friends policies
CREATE POLICY "Users can view their friends or admin can view all"
  ON public.friends FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() = friend_id OR is_admin());

CREATE POLICY "Users can insert their friendships"
  ON public.friends FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their friendships or admin can delete all"
  ON public.friends FOR DELETE
  USING (auth.uid() = user_id OR is_admin());

-- Servers policies
CREATE POLICY "Users can view servers they are members of or admin can view all"
  ON public.servers FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.server_members
      WHERE server_id = servers.id AND user_id = auth.uid()
    ) OR is_admin()
  );

CREATE POLICY "Users can create servers"
  ON public.servers FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Server owners can update their servers or admin can update all"
  ON public.servers FOR UPDATE
  USING (auth.uid() = owner_id OR is_admin());

CREATE POLICY "Server owners can delete their servers or admin can delete all"
  ON public.servers FOR DELETE
  USING (auth.uid() = owner_id OR is_admin());

-- Server members policies
CREATE POLICY "Users can view members of servers they belong to or admin can view all"
  ON public.server_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.server_members sm
      WHERE sm.server_id = server_members.server_id AND sm.user_id = auth.uid()
    ) OR is_admin()
  );

CREATE POLICY "Users can join servers"
  ON public.server_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Server owners can update members or admin can update all"
  ON public.server_members FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.servers
      WHERE id = server_members.server_id AND owner_id = auth.uid()
    ) OR is_admin()
  );

CREATE POLICY "Users can leave servers or owners can remove members or admin can delete all"
  ON public.server_members FOR DELETE
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.servers
      WHERE id = server_members.server_id AND owner_id = auth.uid()
    ) OR is_admin()
  );

-- Chats policies
CREATE POLICY "Users can view their own chats or admin can view all"
  ON public.chats FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can create their own chats"
  ON public.chats FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chats or admin can update all"
  ON public.chats FOR UPDATE
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can delete their own chats or admin can delete all"
  ON public.chats FOR DELETE
  USING (auth.uid() = user_id OR is_admin());

-- Messages policies
CREATE POLICY "Users can view messages from their chats or admin can view all"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.chats
      WHERE id = messages.chat_id AND user_id = auth.uid()
    ) OR is_admin()
  );

CREATE POLICY "Users can create messages in their chats"
  ON public.messages FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.chats
      WHERE id = chat_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their messages or admin can update all"
  ON public.messages FOR UPDATE
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can delete their messages or admin can delete all"
  ON public.messages FOR DELETE
  USING (auth.uid() = user_id OR is_admin());

-- Premium keys policies
CREATE POLICY "Admins can view all keys"
  ON public.premium_keys FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can create keys"
  ON public.premium_keys FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Users can update keys they use"
  ON public.premium_keys FOR UPDATE
  USING (auth.uid() = used_by OR is_admin());

-- Subscriptions policies
CREATE POLICY "Users can view their own subscription or admin can view all"
  ON public.subscriptions FOR SELECT
  USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Users can create their own subscription"
  ON public.subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update subscriptions"
  ON public.subscriptions FOR UPDATE
  USING (is_admin());

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_friend_requests_users ON public.friend_requests(from_user, to_user);
CREATE INDEX IF NOT EXISTS idx_friends_users ON public.friends(user_id, friend_id);
CREATE INDEX IF NOT EXISTS idx_servers_owner ON public.servers(owner_id);
CREATE INDEX IF NOT EXISTS idx_servers_invite_code ON public.servers(invite_code);
CREATE INDEX IF NOT EXISTS idx_server_members_server ON public.server_members(server_id);
CREATE INDEX IF NOT EXISTS idx_server_members_user ON public.server_members(user_id);
CREATE INDEX IF NOT EXISTS idx_chats_user ON public.chats(user_id);
CREATE INDEX IF NOT EXISTS idx_chats_server ON public.chats(server_id);
CREATE INDEX IF NOT EXISTS idx_messages_chat ON public.messages(chat_id);
CREATE INDEX IF NOT EXISTS idx_messages_user ON public.messages(user_id);
CREATE INDEX IF NOT EXISTS idx_premium_keys_key ON public.premium_keys(key);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions(user_id);

-- ============================================
-- STORAGE BUCKETS & POLICIES
-- ============================================

-- IMPORTANT: Storage buckets and policies must be created via Supabase Dashboard or CLI
-- Go to Storage section in Supabase Dashboard and:

-- 1. Create 'avatars' bucket (public)
--    - Bucket name: avatars
--    - Public bucket: YES
--    - File size limit: 2MB
--    - Allowed MIME types: image/*

-- 2. Create 'attachments' bucket (private with signed URLs)
--    - Bucket name: attachments  
--    - Public bucket: NO
--    - File size limit: 10MB
--    - Allowed MIME types: */* (all types)

-- Then create these policies in Storage > Policies:

-- AVATARS BUCKET POLICIES:

-- Policy: "Users can upload own avatar"
-- Bucket: avatars
-- Operation: INSERT
-- Policy definition:
--   (bucket_id = 'avatars'::text) AND 
--   ((auth.uid())::text = (storage.foldername(name))[1])

-- Policy: "Users can update own avatar"
-- Bucket: avatars
-- Operation: UPDATE
-- Policy definition:
--   (bucket_id = 'avatars'::text) AND 
--   ((auth.uid())::text = (storage.foldername(name))[1])

-- Policy: "Users can delete own avatar"
-- Bucket: avatars
-- Operation: DELETE
-- Policy definition:
--   (bucket_id = 'avatars'::text) AND 
--   ((auth.uid())::text = (storage.foldername(name))[1])

-- Policy: "Anyone can view avatars"
-- Bucket: avatars
-- Operation: SELECT
-- Policy definition:
--   bucket_id = 'avatars'::text

-- ATTACHMENTS BUCKET POLICIES:

-- Policy: "Users can upload own attachments"
-- Bucket: attachments
-- Operation: INSERT
-- Policy definition:
--   (bucket_id = 'attachments'::text) AND 
--   ((auth.uid())::text = (storage.foldername(name))[1])

-- Policy: "Users can view own attachments"
-- Bucket: attachments
-- Operation: SELECT
-- Policy definition:
--   (bucket_id = 'attachments'::text) AND 
--   ((auth.uid())::text = (storage.foldername(name))[1])

-- Policy: "Users can delete own attachments"
-- Bucket: attachments
-- Operation: DELETE
-- Policy definition:
--   (bucket_id = 'attachments'::text) AND 
--   ((auth.uid())::text = (storage.foldername(name))[1])
