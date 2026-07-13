export type EnterpriseEventType =
  | 'UserRegistered'
  | 'PluginInstalled'
  | 'WorkflowExecuted'
  | 'PromptPublished'
  | 'PromptRolledBack'
  | 'ModelFailed'
  | 'ProviderUnavailable'
  | 'EvaluationCompleted'
  | 'BillingCharged'
  | 'WorkspaceCreated'
  | 'SecurityAlert';

export interface EnterpriseEvent<T = any> {
  eventId: string;
  eventType: EnterpriseEventType;
  timestamp: string;
  organizationId?: string;
  workspaceId?: string;
  userId?: string;
  payload: T;
}

export type EventSubscriber<T = any> = (event: EnterpriseEvent<T>) => Promise<void> | void;

export class EnterpriseEventBus {
  private static subscribers: Map<EnterpriseEventType | '*', Array<EventSubscriber>> = new Map();
  private static eventHistory: Array<EnterpriseEvent> = [];
  private static readonly MAX_HISTORY = 1000;

  static subscribe<T = any>(eventType: EnterpriseEventType | '*', subscriber: EventSubscriber<T>): () => void {
    const list = this.subscribers.get(eventType) || [];
    list.push(subscriber as EventSubscriber);
    this.subscribers.set(eventType, list);

    return () => {
      const current = this.subscribers.get(eventType) || [];
      this.subscribers.set(
        eventType,
        current.filter(s => s !== subscriber)
      );
    };
  }

  static async publish<T = any>(
    eventType: EnterpriseEventType,
    payload: T,
    context?: { organizationId?: string; workspaceId?: string; userId?: string }
  ): Promise<EnterpriseEvent<T>> {
    const event: EnterpriseEvent<T> = {
      eventId: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      eventType,
      timestamp: new Date().toISOString(),
      ...context,
      payload,
    };

    // Keep history ring buffer
    this.eventHistory.push(event);
    if (this.eventHistory.length > this.MAX_HISTORY) {
      this.eventHistory.shift();
    }

    // Notify specific subscribers
    const specificSubs = this.subscribers.get(eventType) || [];
    // Notify wildcard '*' subscribers
    const wildcardSubs = this.subscribers.get('*') || [];

    const allSubs = [...specificSubs, ...wildcardSubs];
    for (const sub of allSubs) {
      try {
        await sub(event);
      } catch (err: any) {
        console.error(`[EnterpriseEventBus] Subscriber error for event '${eventType}':`, err.message);
      }
    }

    return event;
  }

  static getRecentEvents(eventType?: EnterpriseEventType, limit = 50): Array<EnterpriseEvent> {
    const list = eventType
      ? this.eventHistory.filter(e => e.eventType === eventType)
      : this.eventHistory;
    return list.slice(-limit);
  }
}
