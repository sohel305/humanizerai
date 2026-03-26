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
 * Update user's word usage for the month
 */
export async function updateMonthlyUsage(
  userId: string,
  wordsConsumed: number
) {
  const supabase = await createClient()

  // First, increment the words used this month
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('words_used_this_month')
    .eq('id', userId)
    .single()

  if (profileError) throw profileError

  const newWordsUsed = (profile.words_used_this_month || 0) + wordsConsumed

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ words_used_this_month: newWordsUsed })
    .eq('id', userId)

  if (updateError) throw updateError

  return newWordsUsed
}

/**
 * Reset monthly word count (called by scheduled job or on month change)
 */
export async function resetMonthlyUsage(userId: string) {
  const supabase = await createClient()

  const today = new Date()
  const monthYear = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`

  // Archive current month's usage to monthly_usage table
  const { data: profile } = await supabase
    .from('profiles')
    .select('words_used_this_month')
    .eq('id', userId)
    .single()

  if (profile && profile.words_used_this_month > 0) {
    await supabase.from('monthly_usage').insert({
      user_id: userId,
      month_year: monthYear,
      words_used: profile.words_used_this_month,
    })
  }

  // Reset the counter
  const { error } = await supabase
    .from('profiles')
    .update({
      words_used_this_month: 0,
      monthly_reset_date: today,
    })
    .eq('id', userId)

  if (error) throw error
}

/**
 * Log a feature usage
 */
export async function logUsage(
  userId: string,
  feature: 'humanize' | 'paraphrase' | 'grammar' | 'tone' | 'copy_optimizer' | 'plagiarism',
  inputWords: number,
  outputWords: number
) {
  const supabase = await createClient()

  const totalWordsConsumed = inputWords + outputWords

  const { error } = await supabase.from('usage_logs').insert({
    user_id: userId,
    feature,
    input_words: inputWords,
    output_words: outputWords,
    total_words_consumed: totalWordsConsumed,
    date_for_monthly_tracking: new Date().toISOString().split('T')[0],
  })

  if (error) throw error

  // Update monthly usage in profiles
  await updateMonthlyUsage(userId, totalWordsConsumed)

  return totalWordsConsumed
}

/**
 * Get user's current subscription tier and remaining words
 */
export async function getUserSubscriptionInfo(userId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('subscription_tier, words_used_this_month, subscription_end_date')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('Error fetching subscription info:', error)
    return null
  }

  const { TIER_LIMITS } = await import('@/lib/utils/word-counter')
  const tier = (data.subscription_tier || 'free') as 'free' | 'pro' | 'business' | 'enterprise'
  const limit = TIER_LIMITS[tier]
  const remaining = Math.max(0, limit - (data.words_used_this_month || 0))

  return {
    tier,
    wordsUsed: data.words_used_this_month || 0,
    wordsLimit: limit,
    remainingWords: remaining,
    subscriptionEndDate: data.subscription_end_date,
  }
}

/**
 * Check if subscription is still valid
 */
export function isSubscriptionActive(subscriptionEndDate: string | null): boolean {
  if (!subscriptionEndDate) return false
  return new Date(subscriptionEndDate) > new Date()
}
