'use server'

import { createClient } from '@/lib/supabase/server'

/**
 * Track ad impression
 */
export async function trackAdImpression(
  userId: string,
  placement: 'sidebar' | 'between_features' | 'leaderboard' | 'interstitial',
  adType?: string
) {
  try {
    const supabase = await createClient()

    const { error } = await supabase.from('ad_impressions').insert({
      user_id: userId,
      placement_type: placement,
      ad_type: adType || 'meta',
      created_at: new Date().toISOString(),
    })

    if (error) {
      console.error('Error tracking ad impression:', error)
    }
  } catch (error) {
    console.error('Error tracking ad impression:', error)
  }
}

/**
 * Track ad click
 */
export async function trackAdClick(
  userId: string,
  placement: 'sidebar' | 'between_features' | 'leaderboard' | 'interstitial',
  adType?: string
) {
  try {
    const supabase = await createClient()

    const { error } = await supabase.from('ad_clicks').insert({
      user_id: userId,
      placement_type: placement,
      ad_type: adType || 'meta',
      created_at: new Date().toISOString(),
    })

    if (error) {
      console.error('Error tracking ad click:', error)
    }
  } catch (error) {
    console.error('Error tracking ad click:', error)
  }
}

/**
 * Check if user should see ads (free tier only)
 */
export async function shouldShowAds(userId: string): Promise<boolean> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('profiles')
      .select('subscription_tier')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error checking subscription:', error)
      return true // Default to showing ads if there's an error
    }

    return data.subscription_tier === 'free'
  } catch (error) {
    console.error('Error checking if should show ads:', error)
    return true
  }
}

/**
 * Initialize Meta Audience Network SDK
 */
export function initializeMetaAds() {
  if (typeof window === 'undefined') return

  // Load Meta Audience Network SDK
  const script = document.createElement('script')
  script.async = true
  script.defer = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)

  // Initialize
  if (window.fbq) {
    window.fbq('init', process.env.NEXT_PUBLIC_META_AUDIENCE_NETWORK_APP_ID || '')
  }
}
