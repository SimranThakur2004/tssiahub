/* eslint-disable @typescript-eslint/no-explicit-any */
// API helper for communicating with the backend
const API_BASE_URL = 'http://localhost:5000/api';

export interface QRValidationResult {
  status: 'success' | 'invalid' | 'wrong_event' | 'already_verified' | 'not_approved';
  message: string;
  participant?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    designation?: string;
    organization?: string;
    status: string;
    approvalStatus: string;
  };
}

export class BackendAPI {
  static getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  static setToken(token: string) {
    localStorage.setItem('authToken', token);
  }

  static getVerifierToken(): string | null {
    return localStorage.getItem('verifierToken');
  }

  static setVerifierToken(token: string) {
    localStorage.setItem('verifierToken', token);
  }

  // Auth endpoints
  static async adminLogin(email: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/admin-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (response.ok) {
      this.setToken(data.token);
      return data;
    }
    throw new Error(data.error || 'Login failed');
  }

  static async verifierLogin(email: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/verifier-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (response.ok) {
      this.setVerifierToken(data.token);
      localStorage.setItem('assignedEventId', data.user.assignedEventId);
      return data;
    }
    throw new Error(data.error || 'Login failed');
  }

  static logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('verifierToken');
    localStorage.removeItem('assignedEventId');
  }

  // Events endpoints
  static async getEvents() {
    const response = await fetch(`${API_BASE_URL}/events`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch events');
  }

  static async getEvent(eventId: string) {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch event');
  }

  // Participants endpoints
  static async registerForEvent(data: {
    name: string;
    email: string;
    phone?: string;
    eventId: string;
    eventName: string;
    designation?: string;
    organization?: string;
    gstNumber?: string;
    tssiaMembershipNumber?: string;
    customData?: Record<string, any>;
  }) {
    const response = await fetch(`${API_BASE_URL}/participants/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Registration failed');
  }

  static async getParticipantByQR(qrCode: string) {
    const response = await fetch(`${API_BASE_URL}/participants/by-qr/${qrCode}`);
    if (response.ok) {
      return await response.json();
    }
    return null;
  }

  // Verification endpoints
  static async scanQRCode(qrCode: string, eventId: string): Promise<QRValidationResult> {
    const token = this.getVerifierToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_BASE_URL}/verification/scan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ qrCode, eventId })
    });

    const data = await response.json();
    
    if (response.ok) {
      return {
        status: 'success',
        message: data.message,
        participant: data.participant
      };
    } else {
      return {
        status: data.status || 'invalid',
        message: data.message || data.error || 'Validation failed',
        participant: data.participant
      };
    }
  }

  static async getVerificationStats(eventId: string) {
    const token = this.getVerifierToken() || this.getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_BASE_URL}/verification/stats/event/${eventId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch statistics');
  }

  static async getScanLogs(eventId?: string) {
    const token = this.getVerifierToken() || this.getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const endpoint = eventId
      ? `${API_BASE_URL}/verification/logs/event/${eventId}`
      : `${API_BASE_URL}/verification/logs/verifier`;

    const response = await fetch(endpoint, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch scan logs');
  }

  static async verifyParticipant(participantId: string) {
    const token = this.getVerifierToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_BASE_URL}/participants/${participantId}/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      return await response.json();
    }
    throw new Error('Verification failed');
  }

  static async getParticipants(eventId?: string) {
    const token = this.getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const endpoint = eventId
      ? `${API_BASE_URL}/events/${eventId}/participants`
      : `${API_BASE_URL}/participants`;

    const response = await fetch(endpoint, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch participants');
  }

  static async updateParticipantStatus(
    participantId: string,
    status: string,
    approvalStatus?: string
  ) {
    const token = this.getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(
      `${API_BASE_URL}/participants/${participantId}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, approvalStatus })
      }
    );

    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to update participant status');
  }

  static async bulkApproveParticipants(participantIds: string[]) {
    const token = this.getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_BASE_URL}/participants/bulk/approve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ participantIds })
    });

    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to approve participants');
  }

  static async bulkDenyParticipants(participantIds: string[]) {
    const token = this.getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_BASE_URL}/participants/bulk/deny`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ participantIds })
    });

    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to deny participants');
  }
}
