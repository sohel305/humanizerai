import { EnterpriseEventBus } from '../event-bus/event.bus';

export type JobPriority = 'high' | 'normal' | 'low';
export type JobStatus = 'enqueued' | 'processing' | 'completed' | 'failed' | 'dead_letter';

export interface JobRecord<T = any> {
  jobId: string;
  queueName: string;
  priority: JobPriority;
  status: JobStatus;
  payload: T;
  idempotencyKey?: string;
  attempts: number;
  maxAttempts: number;
  enqueuedAt: string;
  processedAt?: string;
  completedAt?: string;
  result?: any;
  error?: string;
}

export type JobHandler<T = any> = (job: JobRecord<T>) => Promise<any>;

export class JobQueuePlatform {
  private static queues: Map<string, Array<JobRecord>> = new Map([
    ['immediate', []],
    ['background', []],
    ['scheduled', []],
    ['dead_letter', []],
  ]);

  private static jobsById: Map<string, JobRecord> = new Map();
  private static idempotencyIndex: Map<string, JobRecord> = new Map();
  private static handlers: Map<string, JobHandler> = new Map();

  static async enqueue<T = any>(
    queueName: 'immediate' | 'background' | 'scheduled',
    payload: T,
    options: {
      priority?: JobPriority;
      maxAttempts?: number;
      idempotencyKey?: string;
    } = {}
  ): Promise<JobRecord<T>> {
    if (options.idempotencyKey && this.idempotencyIndex.has(options.idempotencyKey)) {
      return this.idempotencyIndex.get(options.idempotencyKey)! as JobRecord<T>;
    }

    const job: JobRecord<T> = {
      jobId: `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      queueName,
      priority: options.priority || 'normal',
      status: 'enqueued',
      payload,
      idempotencyKey: options.idempotencyKey,
      attempts: 0,
      maxAttempts: options.maxAttempts || 3,
      enqueuedAt: new Date().toISOString(),
    };

    const q = this.queues.get(queueName) || [];
    // Insert higher priority jobs closer to the front
    if (job.priority === 'high') {
      q.unshift(job);
    } else {
      q.push(job);
    }
    this.queues.set(queueName, q);
    this.jobsById.set(job.jobId, job);

    if (job.idempotencyKey) {
      this.idempotencyIndex.set(job.idempotencyKey, job);
    }

    // Process immediately in local/in-memory mode if handler exists
    if (queueName === 'immediate') {
      setTimeout(() => this.processNext('immediate'), 10);
    }

    return job;
  }

  static registerHandler<T = any>(queueName: string, handler: JobHandler<T>): void {
    this.handlers.set(queueName, handler);
  }

  static async processNext(queueName: string): Promise<boolean> {
    const q = this.queues.get(queueName);
    if (!q || q.length === 0) return false;

    const job = q.shift()!;
    job.status = 'processing';
    job.processedAt = new Date().toISOString();
    job.attempts++;

    const handler = this.handlers.get(queueName);
    if (!handler) {
      job.status = 'failed';
      job.error = `No handler registered for queue '${queueName}'`;
      return false;
    }

    try {
      const result = await handler(job);
      job.status = 'completed';
      job.completedAt = new Date().toISOString();
      job.result = result;
      return true;
    } catch (err: any) {
      if (job.attempts < job.maxAttempts) {
        job.status = 'enqueued';
        // Re-enqueue for retry
        q.push(job);
      } else {
        job.status = 'dead_letter';
        job.error = err.message || 'Max retry attempts exceeded';
        const dlq = this.queues.get('dead_letter') || [];
        dlq.push(job);
        await EnterpriseEventBus.publish('ModelFailed', {
          jobId: job.jobId,
          queueName: job.queueName,
          error: job.error,
        });
      }
      return false;
    }
  }

  static getJob(jobId: string): JobRecord | undefined {
    return this.jobsById.get(jobId);
  }

  static getQueueLength(queueName: string): number {
    return (this.queues.get(queueName) || []).length;
  }
}
