import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,   // 'development' or 'production'
  
  // Only send errors in production — don't pollute Sentry with dev errors
  enabled: process.env.NODE_ENV === "production",

  // Capture 10% of sessions for performance monitoring (free tier friendly)
  tracesSampleRate: 0.1,

  // Capture replays only when an error occurs
  replaysOnErrorSampleRate: 1.0,
  replaysSessionSampleRate: 0.0,

  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,      // hide user text for privacy
      blockAllMedia: false,
    }),
  ],
});
