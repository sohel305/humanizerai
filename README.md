# TextHumanizer - AI Writing Assistant SaaS

A modern AI-powered writing tool that helps creators, marketers, and businesses humanize AI-generated content and optimize their writing.

## Features

### Core AI Tools
- **Humanize**: Transform AI-generated text to sound naturally human
- **Paraphrase**: Rewrite content with different wording while preserving meaning
- **Grammar Checker**: Fix spelling, grammar, and punctuation errors
- **Tone Adjuster**: Change writing tone (professional, casual, academic, humorous, formal, creative)
- **Copy Optimizer**: Enhance copy for clarity, engagement, and conversion
- **Plagiarism Detector**: Check text for originality and potential plagiarism concerns

### Subscription Tiers
- **Free**: 900 words/month with ads
- **Pro** ($9.99/month): 45,000 words/month, all features, no ads, API access
- **Business** ($49.99/month): 450,000 words/month, team collaboration, advanced features, priority support

### Monetization
- Freemium subscription model with tiered pricing
- Meta Audience Network ads on free tier
- API access for paid tiers

## Tech Stack

- **Frontend**: Next.js 16, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js Server Actions, API Routes
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **Authentication**: Supabase Auth
- **AI/LLM**: OpenAI GPT-4 Turbo via Vercel AI SDK
- **Payments**: Stripe
- **Ads**: Meta Audience Network
- **Deployment**: Vercel

## Project Structure

```
app/
├── auth/                 # Authentication pages
│   ├── login/
│   ├── sign-up/
│   └── error/
├── dashboard/            # User dashboard
│   ├── settings/
│   └── upgrade/
├── api/                  # API routes
│   └── checkout/        # Stripe checkout
├── actions/             # Server actions
│   └── ai-actions.ts   # AI feature implementations
└── page.tsx            # Landing page

components/
├── dashboard/          # Dashboard components
│   ├── tabs/          # Feature tabs
│   │   ├── humanize-tab.tsx
│   │   ├── paraphrase-tab.tsx
│   │   ├── grammar-tab.tsx
│   │   ├── tone-tab.tsx
│   │   ├── copy-optimizer-tab.tsx
│   │   └── plagiarism-tab.tsx
│   ├── dashboard-client.tsx
│   ├── usage-card.tsx
│   ├── settings-client.tsx
│   └── upgrade-client.tsx
├── ads/               # Ad components
│   └── sidebar-ad.tsx
└── ui/               # shadcn/ui components

lib/
├── supabase/         # Supabase client setup
├── auth/
│   └── helpers.ts   # Auth utilities
├── ads.ts          # Ad tracking utilities
├── stripe.ts       # Stripe setup
├── products.ts     # Product definitions
└── utils/
    └── word-counter.ts  # Text analysis utilities

scripts/
├── 001_create_tables.sql      # Database schema
└── 002_profile_trigger.sql    # Database triggers
```

## Database Schema

Core tables created with Row Level Security:
- `profiles`: User subscription and usage information
- `api_keys`: User API keys for programmatic access
- `usage_logs`: Track feature usage per user
- `monthly_usage`: Historical usage analytics
- `subscription_events`: Stripe subscription events
- `ad_impressions`: Track ad views for free users
- `ad_clicks`: Track ad engagement

## Environment Variables

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`
- `OPENAI_API_KEY`
- `NEXT_PUBLIC_META_AUDIENCE_NETWORK_APP_ID`

## Getting Started

1. **Setup Supabase**
   - Create a new Supabase project
   - Run migrations from `/scripts` folder
   - Configure authentication

2. **Configure Stripe**
   - Add Stripe API keys
   - Create products for Pro and Business tiers

3. **Setup OpenAI**
   - Add OpenAI API key for GPT-4 Turbo

4. **Configure Meta Ads**
   - Add Meta Audience Network App ID

5. **Deploy**
   - Connect to GitHub
   - Deploy to Vercel
   - Update environment variables in Vercel dashboard

## Key Features Implementation

### Usage Tracking
- Words are tracked and counted for each feature
- Monthly limits are enforced based on subscription tier
- Free tier resets on monthly basis
- Usage data stored for analytics

### Payment Flow
- Stripe Checkout integration
- Webhook handling for subscription events
- Automatic tier updates on successful payment
- Refund policy support

### AI Features
- All features use OpenAI GPT-4 Turbo
- Server-side processing for security
- Word counting on both input and output
- Error handling and fallbacks

## Security

- Row Level Security (RLS) on all database tables
- Server-side validation of user permissions
- Secure session management with Supabase Auth
- Password hashing and secure authentication
- API key generation and validation

## Future Enhancements

- Batch processing for multiple documents
- Team collaboration features
- Advanced plagiarism detection integration
- Google Docs and Notion integrations
- Mobile app
- Browser extensions
- Custom AI model fine-tuning
- Usage analytics dashboard

## Support

For issues or questions, contact support@texthumanizer.com

## License

MIT License - See LICENSE file for details
