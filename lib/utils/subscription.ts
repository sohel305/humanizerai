/**
 * Check if subscription is still valid (utility function - NOT a server action)
 */
export const isSubscriptionActive = (subscriptionEndDate: string | null): boolean => {
  if (!subscriptionEndDate) return false
  return new Date(subscriptionEndDate) > new Date()
}
