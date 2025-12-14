# Lera - Intelligent Workspace

**Lera** is a premium SaaS application built with Vite + React + TypeScript and Supabase. It features AI-powered chat, team collaboration, friend system, premium subscriptions, and a comprehensive admin panel.

## 🎨 Design Philosophy

- **Deep Emerald Accent** - Professional, calm color palette
- **Clean & Minimal** - No neon, no gamer aesthetics, no heavy gradients
- **Premium Feel** - Enterprise-grade intelligent workspace
- **Responsive** - Works flawlessly from 360px to 1440px+

## 🚀 Features

### Core Features
- ✅ **AI Chat** - Gemini 2.0 Flash powered conversations with streaming
- ✅ **Profile Management** - Username, avatar upload, public profile pages
- ✅ **Chat History** - Search, export as JSON, bulk delete
- ✅ **Friends System** - Add friends by @username, request/accept flow
- ✅ **Servers/Teams** - Create teams, invite codes, member management
- ✅ **Premium System** - Premium keys, subscription management
- ✅ **Admin Panel** - Key generation, user stats, system management

### Authentication
- Email/Password authentication
- Google OAuth integration
- Session persistence
- Secure callback handling

### Security
- Row Level Security (RLS) on all tables
- Owner + Admin access patterns
- Public profile visibility control
- Secure file uploads

## 📦 Tech Stack

- **Frontend**: Vite 5 + React 18 + TypeScript 5
- **Styling**: Tailwind CSS with custom design tokens
- **Backend**: Supabase (Auth, Postgres, Storage, Edge Functions)
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod validation
- **AI**: Gemini 2.0 Flash via Emergent LLM Key

## 🛠 Setup Instructions

### Prerequisites
- Node.js 18+ and Yarn
- Supabase account
- (Optional) Google OAuth credentials

### 1. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:
```env
VITE_APP_NAME=Lera
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id (optional)
```

### 2. Install Dependencies

```bash
yarn install
```

### 3. Supabase Setup

#### A. Create Supabase Project
1. Go to https://supabase.com
2. Create a new project
3. Copy the Project URL and anon key to your `.env`

#### B. Run SQL Migrations

Go to your Supabase SQL Editor and run the migration file:
```
supabase/migrations/001_initial_schema.sql
```

This will create:
- All tables (profiles, chats, messages, friends, servers, premium_keys, etc.)
- RLS policies (owner + admin access)
- Admin function `is_admin()`
- Indexes for performance
- Seed admin email: `arelxde@gmail.com`

#### C. Create Storage Bucket

1. Go to Supabase Storage
2. Create a new bucket named `avatars`
3. Make it public or configure signed URLs
4. Set storage policies (see migration file for SQL policies)

#### D. Deploy Edge Function

Install Supabase CLI:
```bash
npm install -g supabase
```

Login and link your project:
```bash
supabase login
supabase link --project-ref your_project_ref
```

Set the Emergent LLM Key as a secret:
```bash
supabase secrets set GEMINI_API_KEY=sk-emergent-773E84549CeD9F1Ed5
```

Deploy the Edge Function:
```bash
cd supabase/functions
supabase functions deploy chat_stream
```

### 4. Google OAuth Setup (Optional)

1. Go to Google Cloud Console
2. Create OAuth credentials
3. Set authorized redirect URIs:
   ```
   http://localhost:3000/auth/callback
   https://your-domain.com/auth/callback
   ```
4. Add Client ID to `.env` as `VITE_GOOGLE_CLIENT_ID`
5. In Supabase:
   - Go to Authentication > Providers
   - Enable Google
   - Add your Client ID and Secret

### 5. Run Development Server

```bash
yarn dev
```

App will be available at `http://localhost:3000`

## 📁 Project Structure

```
/app
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql     # Database schema
│   └── functions/
│       └── chat_stream/
│           └── index.ts                # Gemini Edge Function
├── src/
│   ├── components/
│   │   ├── ui/                         # UI components (Button, Card, etc.)
│   │   └── layouts/                    # Layout components
│   ├── contexts/
│   │   ├── AuthContext.tsx             # Auth state management
│   │   └── ThemeContext.tsx            # Theme management
│   ├── lib/
│   │   ├── supabase.ts                 # Supabase client
│   │   └── utils.ts                    # Utility functions
│   ├── pages/                          # All page components
│   ├── routes/
│   │   └── index.tsx                   # Route configuration
│   ├── types/
│   │   └── database.ts                 # TypeScript types
│   ├── App.tsx                         # Root component
│   ├── main.tsx                        # Entry point
│   └── index.css                       # Global styles + tokens
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── package.json
└── README.md
```

## 🔐 Admin Access

Admin email is hardcoded as `arelxde@gmail.com` and seeded in the database.

Admin capabilities:
- Access `/app/admin` panel
- Generate premium keys
- View all system stats
- Override RLS policies (can access all data)

## 💎 Premium System

### For Users
1. Go to `/app/premium`
2. Enter a Premium Key
3. Activate to unlock:
   - 300 daily messages (vs 25 free)
   - File attachments (max 5 files, 10MB each)
   - Priority support
   - JSON export
   - PRO badge

### For Admins
1. Go to `/app/admin`
2. Enter duration (days)
3. Click "Generate"
4. Share key with user

## 🧪 Testing

### Manual Test Plan

1. **Auth Flow**
   - Register with email/password
   - Login with email/password
   - (Optional) Login with Google
   - Session persists across refresh
   - Logout works

2. **Profile**
   - Upload avatar
   - Change username
   - Copy public profile link
   - Visit `/u/username` (public view)

3. **Chat**
   - Send message
   - Receive AI response
   - File attachments (Premium only, max 5 files, 10MB each)
   - Daily usage counter increments
   - Limit enforcement (25 for free, 300 for premium)

4. **History**
   - List all chats
   - Search by title
   - Export chat as JSON
   - Delete single chat
   - Bulk delete multiple chats

5. **Friends**
   - Send friend request by @username
   - Accept/reject requests
   - View friends list
   - Remove friend

6. **Servers**
   - Create server
   - Copy invite code
   - Join server with code
   - Leave server

7. **Premium**
   - Activate premium key
   - Verify PRO badge appears
   - Check increased limits

8. **Admin** (as arelxde@gmail.com)
   - Access admin panel
   - View stats
   - Generate premium keys
   - Copy keys

## 🎯 Key Implementation Details

### RLS Policies
- Every table has RLS enabled
- All policies follow: `owner OR admin` pattern
- Admin check via `is_admin()` function
- Public profiles: username + avatar only

### Daily Usage Limits
- Tracked in `profiles.daily_usage`
- Resets daily via `daily_usage_date`
- Enforced in Edge Function
- Free: 25/day, Premium: 300/day
- Admin users bypass all limits

### AI Chat Flow
1. Client sends message to Edge Function
2. Edge Function checks auth + limits
3. Saves user message to DB
4. Calls Gemini API with Emergent LLM Key
5. Saves assistant message to DB
6. Returns response + updated usage

### File Uploads (Avatars)
- Stored in Supabase Storage `avatars` bucket
- Path: `{user_id}/{timestamp}.{ext}`
- Public or signed URL (configurable)
- RLS: users can only upload to their folder

## 🚨 Common Issues & Solutions

### Issue: "Missing Supabase environment variables"
**Solution**: Ensure `.env` file exists and has valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

### Issue: "Google OAuth not configured"
**Solution**: This is optional. Either:
1. Add `VITE_GOOGLE_CLIENT_ID` to `.env`, OR
2. Use email/password only (button will show graceful error)

### Issue: "Edge Function failing"
**Solution**: 
1. Check if function is deployed: `supabase functions list`
2. Verify secret is set: `supabase secrets list`
3. Check function logs in Supabase dashboard

### Issue: "RLS policy errors"
**Solution**: 
1. Verify migrations ran successfully
2. Check if `is_admin()` function exists
3. Ensure user is authenticated (auth.uid() returns value)

### Issue: "Avatar upload fails"
**Solution**:
1. Check if `avatars` bucket exists
2. Verify storage policies are set
3. Check file size (should be < 2MB)

## 📝 Database Schema Summary

### Tables
- `profiles` - User profiles (username, avatar, premium status)
- `admins` - Admin emails (arelxde@gmail.com)
- `chats` - Chat sessions
- `messages` - Chat messages (user/assistant)
- `friend_requests` - Friend request flow
- `friends` - Active friendships
- `servers` - Teams/servers
- `server_members` - Server membership
- `premium_keys` - Generated premium keys
- `subscriptions` - User subscriptions

### Functions
- `is_admin()` - Check if current user is admin

### Storage
- `avatars` bucket - User profile pictures

## 🎨 Design Tokens

Colors are defined in `src/index.css`:

```css
/* Light theme */
--primary: 158 64% 32%        /* Deep Emerald */
--background: 0 0% 98%         /* Off-white */
--foreground: 160 10% 10%      /* Dark text */

/* Dark theme */
--primary: 158 64% 42%         /* Emerald */
--background: 160 10% 8%       /* Deep graphite */
--foreground: 160 5% 95%       /* Light text */
```

Typography: Inter font with OpenType features

## 🔄 Deployment

### Vite Build
```bash
yarn build
```

Output: `/dist` directory

### Environment Variables in Production
Set the same variables from `.env.example` in your hosting platform

### Supabase Production Setup
1. Use production Supabase project URL and keys
2. Update redirect URLs in Google OAuth
3. Deploy Edge Function to production
4. Set secrets in production Supabase

## 📄 License

Proprietary - All rights reserved

## 👤 Contact

For admin access or support, contact: arelxde@gmail.com

---

Built with ❤️ using Vite + React + Supabase + Gemini AI
