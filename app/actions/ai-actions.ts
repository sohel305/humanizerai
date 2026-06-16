'use server'

import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { countWords } from '@/lib/utils/word-counter'
import { logUsage, getUserSubscriptionInfo } from '@/lib/auth/helpers'
import { hasExceededLimit } from '@/lib/utils/word-counter'
import { cookies } from 'next/headers'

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
      wordsLimit: 900,
      remainingWords: 900,
    }
  }
  return await getUserSubscriptionInfo(userId)
}

/**
 * Log usage - skips database logging for demo users
 */
async function logUsageForUser(userId: string, feature: string, inputWords: number, outputWords: number) {
  if (await isDemoUser(userId)) {
    // For demo users, just calculate and return the words consumed without database logging
    return inputWords + outputWords
  }
  return await logUsage(userId, feature, inputWords, outputWords)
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

    if (inputWords > 270 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: 'Word limit exceeded for free tier (270 words max).',
      }
    }

    // Check if user has exceeded their use limit
    if (subscriptionInfo.remainingWords <= 0 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: `Insufficient word limit. You need ${inputWords * 2} words but only have ${subscriptionInfo.remainingWords} remaining.`,
      }
    }

    // Call AI API
    const { text } = await generateText({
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

    if (inputWords > 270 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: 'Word limit exceeded for free tier (270 words max).',
      }
    }

    if (subscriptionInfo.remainingWords <= 0 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: `Insufficient word limit. You need ${inputWords * 2} words but only have ${subscriptionInfo.remainingWords} remaining.`,
      }
    }

    const { text } = await generateText({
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

    if (inputWords > 270 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: 'Word limit exceeded for free tier (270 words max).',
      }
    }

    if (subscriptionInfo.remainingWords <= 0 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: `Insufficient word limit. You need ${inputWords * 2} words but only have ${subscriptionInfo.remainingWords} remaining.`,
      }
    }

    const { text } = await generateText({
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

    if (inputWords > 270 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: 'Word limit exceeded for free tier (270 words max).',
      }
    }

    if (subscriptionInfo.remainingWords <= 0 && subscriptionInfo.tier === 'free') {
      return {
        success: false,
        error: `Insufficient word limit. You need ${inputWords * 2} words but only have ${subscriptionInfo.remainingWords} remaining.`,
      }
    }

    const { text } = await generateText({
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


