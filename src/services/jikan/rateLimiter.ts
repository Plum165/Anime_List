export interface RateLimiterConfig {
  /** Minimum gap between dispatches, enforcing the ~3 req/sec instantaneous cap. */
  minGapMs: number;
  /** Sliding window size for the requests-per-window cap (the actual binding constraint). */
  windowMs: number;
  /** Max dispatches allowed within `windowMs`. */
  maxPerWindow: number;
  /** Backoff step multiplier base, in ms, doubled on each consecutive 429. */
  backoffBaseMs: number;
  /** Ceiling for the exponential backoff. */
  backoffMaxMs: number;
}

export const DEFAULT_JIKAN_RATE_LIMIT: RateLimiterConfig = {
  minGapMs: 1_100,
  windowMs: 60_000,
  maxPerWindow: 45,
  backoffBaseMs: 2_000,
  backoffMaxMs: 120_000,
};

type Task<T> = {
  fn: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
};

/**
 * Queue enforcing Jikan's rate limits. Callers push work via `schedule`; on a
 * 429 or 5xx response, call `reportFailure` to pause the queue with
 * exponential backoff before the next dispatch is attempted.
 */
export class JikanRateLimiter {
  private queue: Task<unknown>[] = [];
  private dispatchTimestamps: number[] = [];
  private lastDispatchAt = 0;
  private processing = false;
  private pausedUntil = 0;
  private consecutiveFailures = 0;

  constructor(
    private readonly config: RateLimiterConfig = DEFAULT_JIKAN_RATE_LIMIT,
    private readonly now: () => number = Date.now,
    private readonly sleep: (ms: number) => Promise<void> = (ms) =>
      new Promise((resolve) => setTimeout(resolve, ms)),
  ) {}

  schedule<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push({ fn, resolve, reject } as Task<unknown>);
      void this.processQueue();
    });
  }

  /** Call after a 429 or 5xx response to pause the queue with exponential
   * backoff (honoring `Retry-After` when the server sends one). */
  reportFailure(retryAfterSeconds?: number): void {
    this.consecutiveFailures += 1;
    const backoff = retryAfterSeconds
      ? retryAfterSeconds * 1000
      : Math.min(
          this.config.backoffBaseMs * 2 ** (this.consecutiveFailures - 1),
          this.config.backoffMaxMs,
        );
    this.pausedUntil = this.now() + backoff;
  }

  reportSuccess(): void {
    this.consecutiveFailures = 0;
  }

  private async processQueue(): Promise<void> {
    if (this.processing) return;
    this.processing = true;
    try {
      while (this.queue.length > 0) {
        await this.waitForSlot();
        const task = this.queue.shift();
        if (!task) break;
        this.recordDispatch();
        try {
          const result = await task.fn();
          task.resolve(result);
        } catch (error) {
          task.reject(error);
        }
      }
    } finally {
      this.processing = false;
    }
  }

  private async waitForSlot(): Promise<void> {
    for (;;) {
      const now = this.now();

      if (now < this.pausedUntil) {
        await this.sleep(this.pausedUntil - now);
        continue;
      }

      this.dispatchTimestamps = this.dispatchTimestamps.filter(
        (t) => now - t < this.config.windowMs,
      );

      const gapRemaining = this.config.minGapMs - (now - this.lastDispatchAt);
      if (gapRemaining > 0) {
        await this.sleep(gapRemaining);
        continue;
      }

      if (this.dispatchTimestamps.length >= this.config.maxPerWindow) {
        const oldest = this.dispatchTimestamps[0];
        const waitMs = this.config.windowMs - (now - oldest) + 1;
        await this.sleep(Math.max(waitMs, 0));
        continue;
      }

      return;
    }
  }

  private recordDispatch(): void {
    const now = this.now();
    this.lastDispatchAt = now;
    this.dispatchTimestamps.push(now);
  }
}

export const jikanRateLimiter = new JikanRateLimiter();
