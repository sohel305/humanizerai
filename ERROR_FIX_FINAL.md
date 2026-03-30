# Error Fix: Server Actions Must Be Async

## Root Cause
The `isSubscriptionActive` function was in `lib/auth/helpers.ts` which has `'use server'` at the top. In Next.js 16, any file with the `'use server'` directive treats ALL exports as Server Actions, which must be async functions.

## Solution
Moved `isSubscriptionActive` to a new file `/lib/utils/subscription.ts` WITHOUT the `'use server'` directive, making it a pure utility function rather than a Server Action.

### Files Changed
1. **Created:** `/lib/utils/subscription.ts`
   - Contains `isSubscriptionActive` utility function
   - No `'use server'` directive
   - Can be imported in any context without async requirements

2. **Updated:** `/lib/auth/helpers.ts`
   - Removed `isSubscriptionActive` export
   - Keeps `'use server'` directive for other server actions

## Result
✅ Dashboard now loads without errors
✅ All AI feature tabs work correctly
✅ Upgrade prompts display when limits exceeded
✅ Users can navigate to pricing page

## Technical Details
- **File without `'use server'`**: Pure utility functions, can be synchronous
- **File with `'use server'`**: All exports must be async (Server Actions)
- This separation allows optimal code organization and prevents async requirement errors
