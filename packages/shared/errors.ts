export class BaseException extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class RateLimitException extends BaseException {
  constructor(
    message = 'Too many requests. Please wait a moment.',
    public resetTime?: string,
    public usageRemaining?: number,
    public showLoginPrompt?: boolean,
    public showWaitlistPrompt?: boolean
  ) {
    super(429, message);
  }
}

export class InvalidInputException extends BaseException {
  constructor(message = 'Invalid request parameters.') {
    super(400, message);
  }
}

export class UnauthorizedException extends BaseException {
  constructor(message = 'Unauthorized access.') {
    super(401, message);
  }
}

export class ForbiddenException extends BaseException {
  constructor(message = 'Access forbidden.') {
    super(403, message);
  }
}

export class InternalServerException extends BaseException {
  constructor(message = 'Failed to process request.') {
    super(500, message);
  }
}
