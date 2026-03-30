# AI Text Humanizer - Complete Redesign

## New Sections Added

### 1. Social Proof Section (Between Tool & Pricing)
- **Trust Bar**: Shows 6 AI detectors (GPTZero, Originality.ai, Turnitin, Copyleaks, ZeroGPT, Grammarly) as grey pill badges
- **Stats Row**: 3 statistics displayed in columns:
  - 50,000+ Writers
  - 4.8★ Rating
  - 9,000 Free words
- **Testimonials**: 3 testimonial cards with:
  - 5-star amber ratings
  - User quotes about the tool
  - First-name + role attribution
  - Clean white card design with borders

### 2. Pricing Section (Full Page Width)
**Three Pricing Tiers:**
1. **Free** - Current Plan (disabled button)
   - 10 humanizations total
   - 900 words per use
   - Standard mode only
   - No account needed

2. **Pro** - ₹299/month (Most Popular badge with blue highlight)
   - Unlimited humanizations
   - 2,000 words per use
   - All 4 modes (Standard, Academic, Business, Creative)
   - Priority processing

3. **Business** - ₹799/month
   - Unlimited humanizations
   - 5,000 words per use
   - All modes + API access
   - Bulk document upload

### 3. Upgraded Upgrade Modal
- **Triggered**: When user runs out of 10 free uses
- **Non-dismissible**: Cannot close by clicking outside (only via "Maybe later" link)
- **Full-screen overlay** with centered card
- **Headline**: "You've used all 10 free humanizations"
- **Subtext**: "Upgrade to keep going — no limits, no waiting"
- **Pro Plan Card**: Shows plan details and features
- **CTA Button**: "Upgrade to Pro — ₹299/mo"
- **Close Link**: "Maybe later" text link at bottom
- **localStorage**: Tracks "upgrade_modal_shown" to prevent repeated displays

## Design Specifications

### Colors
- Primary Blue: #2563eb
- Neutral Grey: #6b7280
- Accent Amber: #fbbf24 (for star ratings)
- Light Backgrounds: #f9fafb, #f3f4f6
- White: #ffffff

### Typography
- Headlines: Inter 700, 36-48px
- Body: Inter 400, 14-15px
- Buttons: Inter 600, 15px

### Responsive Design
- Mobile: Single-column layouts for stats, testimonials, and pricing
- Tablets: 2-column grids where appropriate
- Desktop: 3-column grid layout for pricing and testimonials

## Features Preserved
- Free trial system with 10 uses
- Word counter (900 word limit)
- 4 text modes (Standard, Academic, Business, Creative)
- Copy to clipboard functionality
- Dot indicators showing remaining uses
- Last use warning banner
- Anthropic Claude API integration

## User Flow
1. Land on homepage with tool visible
2. Scroll through social proof (trust, stats, testimonials)
3. See pricing tiers
4. Use 10 free humanizations
5. On 11th attempt, upgrade modal appears
6. Cannot dismiss modal by clicking outside
7. Must click "Upgrade to Pro" or "Maybe later"
