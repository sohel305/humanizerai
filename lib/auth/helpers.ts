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

  return {
    tier: data.plan || 'free',
    wordsUsed: data.plan === 'free' ? (10 - (data.uses_remaining || 0)) : 0,
    wordsLimit: data.plan === 'free' ? 10 : 9999999, // use uses_remaining for limit logic in old components if needed
    remainingWords: data.plan === 'free' ? data.uses_remaining : 9999999,
  }
}
