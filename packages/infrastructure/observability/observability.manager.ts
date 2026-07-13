import { EnterpriseEventBus } from '../event-bus/event.bus';

export interface TraceSpan {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  startTime: number;
  endTime?: number;
  durationMs?: number;
  tags: Record<string, any>;
  error?: string;
}

export interface MetricRecord {
  name: string;
  value: number;
  unit: 'ms' | 'usd' | 'tokens' | 'count' | 'percent';
  tags: Record<string, string>;
  timestamp: string;
}

export class ObservabilityHub {
  private static spans: Map<string, TraceSpan> = new Map();
  private static metricsBuffer: Array<MetricRecord> = [];
  private static alertsHistory: Array<{ id: string; level: 'warning' | 'critical'; message: string; timestamp: string }> = [];

  static startSpan(name: string, traceId?: string, parentSpanId?: string, tags: Record<string, any> = {}): TraceSpan {
    const tid = traceId || `trc_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const spanId = `spn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    const span: TraceSpan = {
      traceId: tid,
      spanId,
      parentSpanId,
      name,
      startTime: Date.now(),
      tags,
    };

    this.spans.set(spanId, span);
    return span;
  }

  static endSpan(spanId: string, error?: string): TraceSpan | undefined {
    const span = this.spans.get(spanId);
    if (!span) return undefined;

    span.endTime = Date.now();
    span.durationMs = span.endTime - span.startTime;
    if (error) span.error = error;

    // Log structured trace span
    if (span.durationMs > 5000) {
      this.triggerAlert('warning', `High latency detected in span '${span.name}': ${span.durationMs}ms`);
    }

    return span;
  }

  static recordMetric(name: string, value: number, unit: 'ms' | 'usd' | 'tokens' | 'count' | 'percent', tags: Record<string, string> = {}): void {
    const metric: MetricRecord = {
      name,
      value,
      unit,
      tags,
      timestamp: new Date().toISOString(),
    };
    this.metricsBuffer.push(metric);
    if (this.metricsBuffer.length > 5000) {
      this.metricsBuffer.shift();
    }
  }

  static triggerAlert(level: 'warning' | 'critical', message: string): void {
    const alert = {
      id: `alt_${Date.now()}`,
      level,
      message,
      timestamp: new Date().toISOString(),
    };
    this.alertsHistory.push(alert);
    EnterpriseEventBus.publish('SecurityAlert', alert).catch(() => {});
  }

  static getRecentMetrics(name?: string, limit = 100): Array<MetricRecord> {
    const list = name ? this.metricsBuffer.filter(m => m.name === name) : this.metricsBuffer;
    return list.slice(-limit);
  }

  static getAlerts(limit = 20) {
    return this.alertsHistory.slice(-limit);
  }
}
