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

  static async getDashboardStats() {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/events/dashboard-stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch dashboard stats');
  }

  static async getEvent(eventId: string) {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}`);
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch event');
  }

  static async addEvent(eventData: any) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(eventData)
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Failed to create event');
  }

  static async updateEvent(id: string, eventData: any) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(eventData)
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Failed to update event');
  }

  static async deleteEvent(id: string) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to delete event');
  }

  // Scan Logs
  static async getScanLogs(eventId?: string) {
    const token = this.getToken() || this.getVerifierToken();
    const endpoint = eventId
      ? `${API_BASE_URL}/verification/logs?eventId=${eventId}`
      : `${API_BASE_URL}/verification/logs`;

    const response = await fetch(endpoint, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      return await response.json();
    }
    return [];
  }

  static async addScanLog(logData: any) {
    const token = this.getToken() || this.getVerifierToken();
    const response = await fetch(`${API_BASE_URL}/verification/logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(logData)
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Failed to add scan log');
  }

  // Participants
  static async getParticipants(eventId?: string, search?: string, status?: string, approvalStatus?: string) {
    const token = this.getToken() || this.getVerifierToken();
    let endpoint = `${API_BASE_URL}/participants`;
    
    const params = new URLSearchParams();
    if (eventId) params.append('eventId', eventId);
    if (search) params.append('search', search);
    if (status) params.append('status', status);
    if (approvalStatus) params.append('approvalStatus', approvalStatus);
    
    if (params.toString()) {
      endpoint += `?${params.toString()}`;
    }

    const response = await fetch(endpoint, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch participants');
  }

  static async registerForEvent(eventId: string, formData: any) {
    const response = await fetch(`${API_BASE_URL}/participants/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, formData })
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Registration failed');
  }

  static async updateParticipant(id: string, data: any) {
    const token = this.getToken() || this.getVerifierToken();
    const response = await fetch(`${API_BASE_URL}/participants/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Failed to update participant');
  }

  static async updateParticipantStatus(id: string, status: string, approvalStatus?: string) {
    return this.updateParticipant(id, { status, approvalStatus });
  }

  static async addParticipantByAdmin(eventId: string, formData: any) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/participants/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ eventId, formData: { ...formData, approvalStatus: 'approved' } })
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Failed to add participant');
  }

  static async deleteParticipant(id: string) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/participants/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to delete participant');
  }

  // Verification
  static async scanQRCode(qrCode: string, eventId: string): Promise<QRValidationResult> {
    const token = this.getVerifierToken();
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
      return { status: 'success', message: data.message, participant: data.participant };
    } else {
      return { status: data.status || 'invalid', message: data.message || data.error || 'Validation failed', participant: data.participant };
    }
  }

  // Verifiers
  static async getVerifierAccounts() {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/verifiers`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to fetch verifiers');
  }

  static async addVerifierAccount(data: any) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/verifiers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Failed to create verifier');
  }

  static async updateVerifierAccount(id: string, data: any) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/verifiers/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Failed to update verifier');
  }

  static async removeVerifierAccount(id: string) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/verifiers/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to delete verifier');
  }

  // Templates
  static async getTicketTemplates() {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/templates/tickets`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      return await response.json();
    }
    return [];
  }

  static async saveTicketTemplate(data: any) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/templates/tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (response.ok) {
      return result;
    }
    throw new Error(result.error || 'Failed to save template');
  }

  static async deleteTicketTemplate(id: string) {
    const token = this.getToken();
    const response = await fetch(`${API_BASE_URL}/templates/tickets/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (response.ok) {
      return await response.json();
    }
    throw new Error('Failed to delete template');
  }
}
