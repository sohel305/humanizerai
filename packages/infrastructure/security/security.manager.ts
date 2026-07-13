import { NextRequest, NextResponse } from 'next/server';
import { PromptInjectionFilter } from '../gateway/ai.gateway';

export class SecurityPlatform {
  private static blacklistedIps: Set<string> = new Set([]);

  static getSecurityHeaders(): Record<string, string> {
    return {
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;",
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    };
  }

  static applyHeaders(res: NextResponse): NextResponse {
    const headers = this.getSecurityHeaders();
    for (const [k, v] of Object.entries(headers)) {
      res.headers.set(k, v);
    }
    return res;
  }

  static isIpBlacklisted(ip: string): boolean {
    return this.blacklistedIps.has(ip);
  }

  static blockIp(ip: string): void {
    this.blacklistedIps.add(ip);
  }

  static checkCsrf(req: NextRequest): boolean {
    // For API routes using x-api-key or Bearer JWT, CSRF is not required
    if (req.headers.has('x-api-key') || req.headers.get('authorization')?.startsWith('Bearer ')) {
      return true;
    }

    // For state-changing session cookie routes, verify Origin / Referer matches Host
    const method = req.method.toUpperCase();
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
      const origin = req.headers.get('origin') || req.headers.get('referer') || '';
      const host = req.headers.get('host') || '';
      if (origin && !origin.includes(host)) {
        return false;
      }
    }
    return true;
  }

  static validateInputSecurity(text: string): { safe: boolean; reason?: string } {
    const injectionCheck = PromptInjectionFilter.scan(text);
    if (!injectionCheck.safe) {
      return { safe: false, reason: injectionCheck.violation };
    }
    return { safe: true };
  }
}
