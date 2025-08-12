import { v4 as uuidv4 } from 'uuid';

export interface TracingHeaders {
  traceparent?: string;
  'X-Correlation-Id': string;
  'Idempotency-Key'?: string;
}

export function generateTraceparent(): string {
  const traceId = uuidv4().replace(/-/g, '');
  const spanId = uuidv4().replace(/-/g, '').substring(0, 16);
  return `00-${traceId}-${spanId}-01`;
}

export function generateCorrelationId(): string {
  return uuidv4();
}

export function generateIdempotencyKey(body: any, route: string): string {
  const content = JSON.stringify({ body, route });
  // Simple hash function for demo purposes
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return `idemp-${Math.abs(hash).toString(36)}`;
}

export function getTracingHeaders(
  existingTraceparent?: string,
  body?: any,
  route?: string
): TracingHeaders {
  const headers: TracingHeaders = {
    'X-Correlation-Id': generateCorrelationId(),
  };

  if (existingTraceparent) {
    headers.traceparent = existingTraceparent;
  } else {
    headers.traceparent = generateTraceparent();
  }

  if (body && route) {
    headers['Idempotency-Key'] = generateIdempotencyKey(body, route);
  }

  return headers;
}
