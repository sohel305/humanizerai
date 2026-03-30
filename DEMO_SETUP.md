# Demo Account Setup Guide

## Overview
TextHumanizer now includes a free demo account that allows users to try the tool without creating an account or logging in.

## Demo Account Details

- **Demo User ID:** `demo-user-free-tier`
- **Demo Email:** `admin@texthumanizer.local`
- **Access Method:** Click "Try Free Demo" button on landing page or `/dashboard` directly
- **Tier:** Free (900 words/month)
- **Features Available:** All basic features without ads
- **Database Logging:** None (demo usage is not tracked in the database)

## How It Works

### Demo Session Management
1. When users click "Try Free Demo", they're assigned a session cookie:
   - `demo_session_id`: Stores the demo user ID
   - `is_demo_user`: Flags them as a demo user

2. The dashboard recognizes demo users and:
   - Skips authentication checks
   - Uses hardcoded demo user limits (900 words/month)
   - Doesn't log usage to the database
   - Shows a "Demo" badge next to their email
   - Hides the Settings link (since demo users can't manage API keys)

### Demo User Limitations
- 900 words/month limit (cannot upgrade)
- Free tier only
- No API key access
- Usage not tracked in database
- Session expires after 7 days

### Demo Session Expiration
- Cookie expires after 7 days of inactivity
- Users can manually logout by clicking the logout button
- After logout, users are redirected to homepage

## File Structure

### New Files Created
- `/lib/ads.ts` - Ad utilities and tracking
- `/app/actions/demo-auth.ts` - Demo session management
- `/components/demo-button.tsx` - Demo button component
- `/components/ads/sidebar-ad.tsx` - Ad component
- `/scripts/003_create_demo_user.sql` - Demo user creation reference

### Modified Files
- `/app/page.tsx` - Added "Try Free Demo" button to hero section and navigation
- `/app/dashboard/page.tsx` - Updated to support demo users
- `/components/dashboard/dashboard-client.tsx` - Added demo badge and logout handling
- `/app/actions/ai-actions.ts` - Updated to skip database logging for demo users

## Database Considerations

The demo user is handled entirely through cookies and doesn't require a database entry. This means:
- No Supabase auth user created for demo
- No profile record in the database
- All demo usage happens in-memory (no tracking)
- This is ideal for marketing/freemium conversions

## To Add a Real Demo User to Database (Optional)

If you want to track demo usage in the database, you can:

1. Create a real Supabase auth user via the dashboard
2. Run the SQL from `/scripts/003_create_demo_user.sql`
3. Update `DEMO_USER_ID` in `/app/actions/demo-auth.ts` to use the real user ID
4. Update the demo auth functions to create a session instead of just setting cookies

## Testing the Demo

1. Go to the homepage
2. Click "Try Free Demo" button
3. You should be redirected to `/dashboard`
4. You'll see "Demo" badge next to the email
5. Try using the humanize, paraphrase, grammar, tone, copy optimizer, or plagiarism tools
6. Click logout to end the demo session

## Future Enhancements

- [ ] Add demo conversion prompt after 3 features used
- [ ] Track demo user behavior without storing data (GA4 events)
- [ ] Limit demo to 1 per IP address (optional anti-abuse)
- [ ] Add tutorial overlay for new demo users
- [ ] Send signup email prompt after demo session ends
