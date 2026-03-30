'use server'

import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

const DEMO_EMAIL = 'admin@texthumanizer.local'
const DEMO_PASSWORD = 'admin'
const DEMO_USER_ID = 'demo-user-free-tier'

/**
 * Initialize or login to demo account for free tier access
 * This allows users to try the free tier without creating an account
 */
export async function getDemoSession() {
  try {
    const cookieStore = await cookies()
    
    // Check if demo session already exists
    const demoSessionCookie = cookieStore.get('demo_session_id')
    if (demoSessionCookie?.value === DEMO_USER_ID) {
      return {
        success: true,
        userId: DEMO_USER_ID,
        isDemoUser: true,
        email: DEMO_EMAIL,
      }
    }

    // Create demo session by setting a cookie
    cookieStore.set('demo_session_id', DEMO_USER_ID, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    })

    // Also set a flag indicating this is a demo user
    cookieStore.set('is_demo_user', 'true', {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return {
      success: true,
      userId: DEMO_USER_ID,
      isDemoUser: true,
      email: DEMO_EMAIL,
    }
  } catch (error) {
    console.error('Error getting demo session:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create demo session',
    }
  }
}

/**
 * Check if current user is a demo user
 */
export async function checkIfDemoUser() {
  try {
    const cookieStore = await cookies()
    const demoSessionId = cookieStore.get('demo_session_id')?.value
    const isDemoUser = cookieStore.get('is_demo_user')?.value === 'true'

    return {
      isDemoUser: isDemoUser && demoSessionId === DEMO_USER_ID,
      userId: demoSessionId || null,
    }
  } catch (error) {
    console.error('Error checking demo user:', error)
    return {
      isDemoUser: false,
      userId: null,
    }
  }
}

/**
 * Logout from demo session
 */
export async function logoutDemoSession() {
  try {
    const cookieStore = await cookies()
    cookieStore.delete('demo_session_id')
    cookieStore.delete('is_demo_user')

    return {
      success: true,
    }
  } catch (error) {
    console.error('Error logging out demo session:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to logout',
    }
  }
}

/**
 * Get demo user subscription info
 * Demo users get free tier limits: 900 words/month, 5 requests/day
 */
export async function getDemoUserInfo() {
  return {
    id: DEMO_USER_ID,
    email: DEMO_EMAIL,
    name: 'Demo User',
    subscriptionTier: 'free',
    wordsLimitMonthly: 900,
    wordsUsedThisMonth: 0,
    requestsDaily: 5,
    requestsUsedToday: 0,
    isDemoUser: true,
  }
}
