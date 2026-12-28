import { createHmac } from 'node:crypto';

/**
 * Tells the API which visitor a request is for, so visitors do not share one rate limit.
 * The address comes from the hosting platform, never from a header the visitor can set,
 * and the API believes it only because it is signed with a secret both servers know.
 */
export function clientIpHeaders(request: { headers: Pick<Headers, 'get'> }): Record<string, string> {
  const secret = process.env.BLU_CLIENT_IP_SECRET || '';
  const ip =
    request.headers.get('x-real-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (!ip) return {};
  if (secret.length < 32) return { 'X-Forwarded-For': ip };
  return {
    'X-Forwarded-For': ip,
    'X-Blu-Client-Ip': ip,
    'X-Blu-Client-Ip-Signature': createHmac('sha256', secret).update(ip).digest('hex'),
  };
}
