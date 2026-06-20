'use server'

import { createClient } from '@/lib/supabase/server'

/**
 * Get the current user's profile with subscription info
 */
export async function getCurrentUserProfile() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return null
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profileError) {
    console.error('Error fetching profile:', profileError)
    return null
  }

  return {
    ...user,
    profile,
  }
}

/**
 * Log a feature usage
 */
export async function logUsage(
  userId: string,
  mode: 'humanize' | 'paraphrase' | 'grammar' | 'tone',
  inputWords: number,
  outputWords: number
) {
  const supabase = await createClient()

  // Insert into humanizations table
  const { error } = await supabase.from('humanizations').insert({
    user_id: userId,
    mode: mode,
    word_count: inputWords,
  })

  if (error) throw error

  // Update profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, uses_remaining, total_humanizations')
    .eq('id', userId)
    .single()

  if (profile) {
    const updates: any = {
      total_humanizations: (profile.total_humanizations || 0) + 1
    }
    
    if (profile.plan === 'free' && profile.uses_remaining > 0) {
      updates.uses_remaining = profile.uses_remaining - 1
    }

    await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
  }

  return inputWords + outputWords
}

import { headers } from 'next/headers'

/**
 * Get user's current subscription tier and remaining words
 */
export async function getUserSubscriptionInfo(userId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('plan, uses_remaining, words_per_use')
    .eq('id', userId)
    .single()

  if (error || !data) {
    console.error('Error fetching subscription info:', error)
    return null
  }

  let wordsUsed = 0;
  let remainingWords = 4;

  if (data.plan === 'free' || !data.plan) {
    try {
      const headersList = await headers()
      const forwardedFor = headersList.get('x-forwarded-for')
      const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : 'unknown-ip'

      if (ip !== 'unknown-ip') {
        const { data: ipData, error } = await supabase
          .from('ip_usages')
          .select('uses_count, last_reset_time')
          .eq('ip_address', ip)
          .single()

        if (error && error.code !== 'PGRST116') {
          console.warn("ip_usages table doesn't exist or Supabase offline, using fallback 0 uses.")
        } else if (ipData) {
          const now = new Date()
          const lastReset = new Date(ipData.last_reset_time)
          const hoursSinceReset = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60)
          
          if (hoursSinceReset < 30) {
            wordsUsed = ipData.uses_count || 0
            remainingWords = Math.max(0, 4 - wordsUsed)
          } else {
            // 30 hours passed, resets to 0 used
            wordsUsed = 0
            remainingWords = 4
          }
        }
      }
    } catch (err) {
      console.error('Error fetching IP usage:', err)
    }
  }

  return {
    tier: data.plan || 'free',
    wordsUsed: data.plan === 'free' ? wordsUsed : 0,
    wordsLimit: data.plan === 'free' ? 4 : 9999999, // limit of 4 free uses
    remainingWords: data.plan === 'free' ? remainingWords : 9999999,
  }
}
