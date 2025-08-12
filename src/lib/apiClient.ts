import { getTracingHeaders, TracingHeaders } from './tracing';

const API_BASE = 'http://localhost:8080';

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PresignedResponse {
  url: string;
  key: string;
  headers?: Record<string, string>;
}

export interface SessionResponse {
  sessionId: string;
}

export interface StatusResponse {
  id: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  score?: number;
  ocrFields?: Record<string, any>;
  faceScore?: number;
  livenessScore?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SessionListItem {
  id: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
}

export interface AdminDecisionRequest {
  status: 'APPROVED' | 'REJECTED';
  note?: string;
}

class ApiClient {
  private baseUrl: string;
  private traceparent?: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  public async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const tracingHeaders = getTracingHeaders(
      this.traceparent,
      options.body,
      endpoint
    );
    
    this.traceparent = tracingHeaders.traceparent;

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...tracingHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          error: errorData.message || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      const data = await response.json();
      return { data };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  async createSession(): Promise<ApiResponse<SessionResponse>> {
    return this.request<SessionResponse>('/api/v1/ekyc/session', {
      method: 'POST',
    });
  }

  async getStatus(sessionId: string): Promise<ApiResponse<StatusResponse>> {
    return this.request<StatusResponse>(`/api/v1/ekyc/${sessionId}/status`);
  }

  async getDocumentPresignedUrl(
    sessionId: string
  ): Promise<ApiResponse<PresignedResponse>> {
    return this.request<PresignedResponse>(
      `/api/v1/ekyc/${sessionId}/document?action=PRESIGN`,
      { method: 'POST' }
    );
  }

  async confirmDocument(
    sessionId: string,
    key: string,
    type: string
  ): Promise<ApiResponse<void>> {
    return this.request(`/api/v1/ekyc/${sessionId}/document`, {
      method: 'POST',
      body: JSON.stringify({ key, type }),
    });
  }

  async getSelfiePresignedUrl(
    sessionId: string
  ): Promise<ApiResponse<PresignedResponse>> {
    return this.request<PresignedResponse>(
      `/api/v1/ekyc/${sessionId}/selfie?action=PRESIGN`,
      { method: 'POST' }
    );
  }

  async confirmSelfie(sessionId: string, key: string): Promise<ApiResponse<void>> {
    return this.request(`/api/v1/ekyc/${sessionId}/selfie`, {
      method: 'POST',
      body: JSON.stringify({ key }),
    });
  }

  async getLivenessPresignedUrl(
    sessionId: string
  ): Promise<ApiResponse<PresignedResponse>> {
    return this.request<PresignedResponse>(
      `/api/v1/ekyc/${sessionId}/liveness?action=PRESIGN`,
      { method: 'POST' }
    );
  }

  async confirmLiveness(sessionId: string, key: string): Promise<ApiResponse<void>> {
    return this.request(`/api/v1/ekyc/${sessionId}/liveness`, {
      method: 'POST',
      body: JSON.stringify({ key }),
    });
  }

  async getSessionsList(
    params: {
      status?: string;
      q?: string;
      page?: number;
      size?: number;
    } = {}
  ): Promise<ApiResponse<{ sessions: SessionListItem[]; total: number }>> {
    const searchParams = new URLSearchParams();
    if (params.status) searchParams.append('status', params.status);
    if (params.q) searchParams.append('q', params.q);
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.size) searchParams.append('size', params.size.toString());

    return this.request(
      `/api/v1/admin/sessions?${searchParams.toString()}`
    );
  }

  async getSessionDetail(sessionId: string): Promise<ApiResponse<StatusResponse>> {
    return this.request<StatusResponse>(`/api/v1/admin/sessions/${sessionId}`);
  }

  async makeDecision(
    sessionId: string,
    decision: AdminDecisionRequest
  ): Promise<ApiResponse<void>> {
    return this.request(`/api/v1/admin/sessions/${sessionId}/decision`, {
      method: 'POST',
      body: JSON.stringify(decision),
    });
  }

  async healthCheck(): Promise<ApiResponse<{ status: string }>> {
    return this.request('/api-health');
  }
}

export const apiClient = new ApiClient(API_BASE);

export async function presignAndUpload(
  file: File,
  presignPath: string,
  confirmPath: string,
  confirmBodyExtras: Record<string, any> = {}
): Promise<{ success: boolean; error?: string; key?: string }> {
  try {
    const presignResponse = await apiClient.request<PresignedResponse>(presignPath, {
      method: 'POST',
    });

    if (presignResponse.error || !presignResponse.data) {
      return { success: false, error: presignResponse.error || 'Failed to get presigned URL' };
    }

    const { url, key, headers } = presignResponse.data;

    const uploadResponse = await fetch(url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
        ...headers,
      },
    });

    if (!uploadResponse.ok) {
      return { success: false, error: `Upload failed: ${uploadResponse.statusText}` };
    }

    const confirmResponse = await apiClient.request(confirmPath, {
      method: 'POST',
      body: JSON.stringify({ key, ...confirmBodyExtras }),
    });

    if (confirmResponse.error) {
      return { success: false, error: confirmResponse.error };
    }

    return { success: true, key };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed',
    };
  }
}
