'use server'

import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { countWords } from '@/lib/utils/word-counter'
import { logUsage, getUserSubscriptionInfo } from '@/lib/auth/helpers'
import { hasExceededLimit } from '@/lib/utils/word-counter'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

/**
 * Check if user is a demo user
 */
async function isDemoUser(userId: string): Promise<boolean> {
  return userId === 'demo-user-free-tier'
}

/**
 * Get subscription info - handles both demo and real users
 */
async function getSubscriptionInfoForUser(userId: string) {
  if (await isDemoUser(userId)) {
    return {
      tier: 'free',
      wordsUsed: 0,
      wordsLimit: 4, // 4 free uses
      remainingWords: 4,
    }
  }
  return await getUserSubscriptionInfo(userId)
}

/**
 * Log usage - skips database logging for demo users
 */
async function logUsageForUser(userId: string, feature: any, inputWords: number, outputWords: number) {
  if (await isDemoUser(userId)) {
    // For demo users, just calculate and return the words consumed without database logging
    return inputWords + outputWords
  }
  return await logUsage(userId, feature, inputWords, outputWords)
}

/**
 * Handle IP Tracking and enforce limits for free users.
 * Returns { allowed: boolean, error?: string }
 */
async function enforceIpLimit(tier: string) {
  if (tier !== 'free') return { allowed: true }

  const headersList = await headers()
  const forwardedFor = headersList.get('x-forwarded-for')
  const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : 'unknown-ip'

  if (ip === 'unknown-ip') return { allowed: true } // Fallback if IP cannot be determined

  const supabase = await createClient()

  const { data: ipData, error } = await supabase
    .from('ip_usages')
    .select('*')
    .eq('ip_address', ip)
    .single()

  if (error && error.code !== 'PGRST116') { // PGRST116 is "No rows found"
    console.error('Supabase error checking IP:', error)
    // If it's a relation does not exist error, or invalid URL, fallback to let them use the app
    // but inform the developer
    if (error.code === '42P01' || error.message.includes('fetch failed')) {
      console.warn("ip_usages table doesn't exist or Supabase is offline.")
      return { allowed: true } // allow passthrough if DB not setup
    }
    // Return allowed: true so it doesn't hard-crash the app during local dev without DB
    return { allowed: true } 
  }

  const now = new Date()

  if (!ipData) {
    // First time seeing this IP
    const { error: insertError } = await supabase.from('ip_usages').insert({
      ip_address: ip,
      uses_count: 1,
      last_reset_time: now.toISOString()
    })
    if (insertError) console.error('Failed to insert IP usage:', insertError)
    return { allowed: true }
  }

  // Check if 30 hours have passed
  const lastReset = new Date(ipData.last_reset_time)
  const hoursSinceReset = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60)

  if (hoursSinceReset >= 30) {
    // Reset usages
    await supabase
      .from('ip_usages')
      .update({
        uses_count: 1,
        last_reset_time: now.toISOString()
      })
      .eq('ip_address', ip)
    return { allowed: true }
  }

  // If under 30 hours, check limit (4 free uses)
  if (ipData.uses_count >= 4) {
    const hoursLeft = Math.ceil(30 - hoursSinceReset)
    return { 
      allowed: false, 
      error: `IP limit reached (4 free uses). Please upgrade to Premium or wait ${hoursLeft} hours.` 
    }
  }

  // Increment usage
  await supabase
    .from('ip_usages')
    .update({
      uses_count: ipData.uses_count + 1
    })
    .eq('ip_address', ip)

  return { allowed: true }
}

/**
 * Humanize AI-generated text
 */
export async function humanizeText(userId: string, input: string) {
  try {
    const inputWords = countWords(input)
    const subscriptionInfo = await getSubscriptionInfoForUser(userId)
    const isDemo = await isDemoUser(userId)

    if (!subscriptionInfo) {
      return {
        success: false,
        error: 'User subscription not found',
      }
    }

    if (inputWords > 109 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: 'Word limit exceeded for free tier (109 words max).',
      }
    }

    // IP Enforced Limit for Free Users (4 uses)
    const ipCheck = await enforceIpLimit(subscriptionInfo.tier)
    if (!ipCheck.allowed) {
      return {
        success: false,
        error: ipCheck.error,
      }
    }

    // Call AI API
    const { text } = await (generateText as any)({
      model: openai('gpt-4-turbo'),
      messages: [
        {
          role: 'user',
          content: `Make this text sound more natural and human-like, preserving the original meaning. Fix any awkward phrasing and improve readability. Return only the rewritten text:\n\n${input}`,
        },
      ],
      temperature: 0.7,
      maxTokens: 2000,
    })

    const outputWords = countWords(text)
    const wordsConsumed = await logUsageForUser(userId, 'humanize', inputWords, outputWords)

    return {
      success: true,
      output: text,
      wordsConsumed,
      inputWords,
      outputWords,
    }
  } catch (error) {
    console.error('Error in humanizeText:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to humanize text',
    }
  }
}

/**
 * Paraphrase text
 */
export async function paraphraseText(userId: string, input: string) {
  try {
    const inputWords = countWords(input)
    const subscriptionInfo = await getSubscriptionInfoForUser(userId)

    if (!subscriptionInfo) {
      return {
        success: false,
        error: 'User subscription not found',
      }
    }

    if (inputWords > 109 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: 'Word limit exceeded for free tier (109 words max).',
      }
    }

    const ipCheck = await enforceIpLimit(subscriptionInfo.tier)
    if (!ipCheck.allowed) {
      return {
        success: false,
        error: ipCheck.error,
      }
    }

    const { text } = await (generateText as any)({
      model: openai('gpt-4-turbo'),
      messages: [
        {
          role: 'user',
          content: `Paraphrase this text while keeping the same meaning and length. Use different words and sentence structure:\n\n${input}`,
        },
      ],
      temperature: 0.7,
      maxTokens: 2000,
    })

    const outputWords = countWords(text)
    const wordsConsumed = await logUsageForUser(userId, 'paraphrase', inputWords, outputWords)

    return {
      success: true,
      output: text,
      wordsConsumed,
      inputWords,
      outputWords,
    }
  } catch (error) {
    console.error('Error in paraphraseText:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to paraphrase text',
    }
  }
}

/**
 * Check and fix grammar
 */
export async function checkGrammar(userId: string, input: string) {
  try {
    const inputWords = countWords(input)
    const subscriptionInfo = await getSubscriptionInfoForUser(userId)

    if (!subscriptionInfo) {
      return {
        success: false,
        error: 'User subscription not found',
      }
    }

    if (inputWords > 109 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: 'Word limit exceeded for free tier (109 words max).',
      }
    }

    const ipCheck = await enforceIpLimit(subscriptionInfo.tier)
    if (!ipCheck.allowed) {
      return {
        success: false,
        error: ipCheck.error,
      }
    }

    const { text } = await (generateText as any)({
      model: openai('gpt-4-turbo'),
      messages: [
        {
          role: 'user',
          content: `Fix all grammar, spelling, and punctuation errors in this text. Maintain the original style and meaning. Return only the corrected text:\n\n${input}`,
        },
      ],
      temperature: 0.3,
      maxTokens: 2000,
    })

    const outputWords = countWords(text)
    const wordsConsumed = await logUsageForUser(userId, 'grammar', inputWords, outputWords)

    return {
      success: true,
      output: text,
      wordsConsumed,
      inputWords,
      outputWords,
      corrections: [],
    }
  } catch (error) {
    console.error('Error in checkGrammar:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to check grammar',
    }
  }
}

/**
 * Change text tone
 */
export async function changeTone(
  userId: string,
  input: string,
  tone: string
) {
  try {
    const inputWords = countWords(input)
    const subscriptionInfo = await getSubscriptionInfoForUser(userId)

    if (!subscriptionInfo) {
      return {
        success: false,
        error: 'User subscription not found',
      }
    }

    if (inputWords > 109 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: 'Word limit exceeded for free tier (109 words max).',
      }
    }

    const ipCheck = await enforceIpLimit(subscriptionInfo.tier)
    if (!ipCheck.allowed) {
      return {
        success: false,
        error: ipCheck.error,
      }
    }

    const { text } = await (generateText as any)({
      model: openai('gpt-4-turbo'),
      messages: [
        {
          role: 'user',
          content: `Rewrite this text with a ${tone} tone. Keep the message and main points but change the writing style to match the requested tone. Return only the rewritten text:\n\n${input}`,
        },
      ],
      temperature: 0.7,
      maxTokens: 2000,
    })

    const outputWords = countWords(text)
    const wordsConsumed = await logUsageForUser(userId, 'tone', inputWords, outputWords)

    return {
      success: true,
      output: text,
      wordsConsumed,
      inputWords,
      outputWords,
    }
  } catch (error) {
    console.error('Error in changeTone:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to change tone',
    }
  }
}


