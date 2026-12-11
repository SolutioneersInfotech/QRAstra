import type { CreateLinkInput, LinkAnalyticsSummaryDto, LinkRecordDto, UpdateLinkInput } from '@qrastra/shared';
import { API_BASE_URL } from './site';

export function getStoredAccessToken(): string {
  if (typeof window === 'undefined') return '';
  return window.sessionStorage.getItem('qrastra_access_token') ?? '';
}

export function setStoredAccessToken(token: string): void {
  if (typeof window === 'undefined') return;
  if (!token.trim()) {
    window.sessionStorage.removeItem('qrastra_access_token');
  } else {
    window.sessionStorage.setItem('qrastra_access_token', token.trim());
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error('Backend API URL (NEXT_PUBLIC_API_BASE_URL) is not configured in this static build.');
  }
  const token = getStoredAccessToken();
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  if (token) {
    headers.set('authorization', `Bearer ${token}`);
  }
  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.message ?? data.error ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export async function listManagedLinks(): Promise<LinkRecordDto[]> {
  const res = await apiRequest<{ items: LinkRecordDto[] }>('/v1/links');
  return res.items;
}

export async function createManagedLink(input: CreateLinkInput): Promise<LinkRecordDto> {
  const res = await apiRequest<{ item: LinkRecordDto }>('/v1/links', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateManagedLink(id: string, input: UpdateLinkInput): Promise<LinkRecordDto> {
  const res = await apiRequest<{ item: LinkRecordDto }>(`/v1/links/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function deleteManagedLink(id: string): Promise<void> {
  await apiRequest(`/v1/links/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function getLinkAnalytics(id: string): Promise<LinkAnalyticsSummaryDto> {
  return apiRequest<LinkAnalyticsSummaryDto>(`/v1/links/${encodeURIComponent(id)}/analytics`);
}

export async function submitAbuseReport(input: {
  shortCodeOrUrl: string;
  reason: string;
  details?: string;
  reporterEmail?: string;
  turnstileToken?: string;
}): Promise<{ id: string; status: string }> {
  return apiRequest('/v1/abuse-reports', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
