/**
 * ============================================================================
 * CBC TOPPER LMS - Frontend API Service (api.ts)
 * ============================================================================
 * REST API client for communicating with the Google Apps Script Backend.
 * Handles /login/request, /login/verify, /session/validate, /logout, etc.
 */

export interface ApiResponse<T = any> {
  status: 'success' | 'error';
  code: number;
  message: string;
  data: T | null;
  timestamp?: string;
}

export interface RequestLoginPayload {
  mobile: string;
  email: string;
  identifier?: string;
}

export interface VerifyOtpPayload {
  mobile?: string;
  email?: string;
  identifier: string;
  otp: string;
}

export interface SessionValidatePayload {
  sessionToken: string;
}

export interface AuthUserResponse {
  user_id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  status: string;
  session_token: string;
  created_at?: string;
  user?: {
    user_id: string;
    name: string;
    email: string;
    mobile: string;
    role: string;
    status: string;
    created_at?: string;
  };
}

// Configurable Apps Script Web App URL from environment variable or fallback proxy
const APPS_SCRIPT_URL =
  (import.meta as any).env?.VITE_APPS_SCRIPT_URL ||
  '/api/gas';

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = APPS_SCRIPT_URL;
  }

  /**
   * Helper method to send POST requests to Google Apps Script web app endpoint.
   */
  private async post<T>(route: string, payload: Record<string, any>): Promise<ApiResponse<T>> {
    try {
      const requestData = {
        route,
        ...payload
      };

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8' // Standard header for Google Apps Script CORS
        },
        body: JSON.stringify(requestData),
        redirect: 'follow'
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP status ${response.status}`);
      }

      const text = await response.text();
      let json: ApiResponse<T>;
      try {
        json = JSON.parse(text);
      } catch (parseErr) {
        throw new Error('Invalid JSON response from backend server.');
      }

      return json;
    } catch (error: any) {
      console.error(`API Request Error [${route}]:`, error);
      return {
        status: 'error',
        code: 500,
        message: error.message || 'Network error connecting to backend service.',
        data: null
      };
    }
  }

  /**
   * Step 1: Request OTP for login
   */
  async requestLogin(payload: RequestLoginPayload): Promise<ApiResponse<{ identifier: string; expires_in_minutes: number }>> {
    return this.post<{ identifier: string; expires_in_minutes: number }>('/login/request', {
      email: payload.email,
      mobile: payload.mobile,
      identifier: payload.email || payload.mobile
    });
  }

  /**
   * Step 2: Verify OTP code and retrieve session token + user profile
   */
  async verifyOtp(payload: VerifyOtpPayload): Promise<ApiResponse<AuthUserResponse>> {
    return this.post<AuthUserResponse>('/login/verify', {
      email: payload.email,
      mobile: payload.mobile,
      identifier: payload.identifier || payload.email || payload.mobile,
      otp: payload.otp
    });
  }

  /**
   * Validate session token
   */
  async validateSession(sessionToken: string): Promise<ApiResponse<{ valid: boolean; user: any }>> {
    return this.post<{ valid: boolean; user: any }>('/session/validate', {
      sessionToken,
      session_token: sessionToken
    });
  }

  /**
   * User logout
   */
  async logout(sessionToken: string): Promise<ApiResponse<null>> {
    return this.post<null>('/logout', {
      sessionToken,
      session_token: sessionToken
    });
  }
}

export const apiService = new ApiService();
