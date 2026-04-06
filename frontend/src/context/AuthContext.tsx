/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-refresh/only-export-components */
import React, { useState, useEffect, createContext, useContext } from 'react';
import { BackendAPI } from '../utils/api';

export type UserRole = 'admin' | 'verifier' | 'participant';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  assignedEventId?: string;
  assignedEventIds?: string[];
}

export interface CustomField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'select' | 'textarea' | 'checkbox' | 'number';
  placeholder?: string;
  required: boolean;
  options?: string[];
  enabled: boolean;
  order: number;
}

export interface LandingPageConfig {
  heroTitle?: string;
  heroSubtitle?: string;
  themeColor?: string;
  aboutEvent?: string;
  showImage: boolean;
  showCountdown: boolean;
  showVenue: boolean;
  showSchedule: boolean;
  showMemberBlock: boolean;
  customSections: Array<{
    id: string;
    title: string;
    content: string;
    enabled: boolean;
    imageUrl?: string;
  }>;
  sponsors?: Array<{
    name: string;
    logoUrl: string;
  }>;
  noticeBlock?: {
    enabled: boolean;
    title: string;
    content: string;
    imageUrl?: string;
    type: 'info' | 'warning' | 'success';
  };
}

export interface TicketConfig {
  enabled: boolean;
  prefix: string;
  template: 'standard' | 'premium' | 'minimal';
  showQR: boolean;
  showLogo: boolean;
  customMessage?: string;
}

export interface SuccessPageNote {
  id: string;
  icon: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success';
}

export interface SuccessPageConfig {
  eventBrief: string;
  adminQuote?: string;
  customNotes: SuccessPageNote[];
}

export interface VerifierSchedule {
  eventId: string;
  startDateTime: string;
  endDateTime: string;
}

export interface VerifierAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  assignedEventId: string;
  assignedEventIds: string[];
  schedules: VerifierSchedule[];
}

export interface ScanLog {
  id: string;
  eventId: string;
  verifierId: string;
  verifierEmail: string;
  participantId: string;
  participantName: string;
  timestamp: string;
}

export interface TicketTemplate {
  id: string;
  name: string;
  design: any;
  createdAt: string;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  phone: string;
  eventId: string;
  eventName: string;
  role: UserRole;
  status: 'registered' | 'verified' | 'expired' | 'invalid';
  registeredAt: string;
  verifiedAt?: string;
  qrCode: string;
  designation?: string;
  organization?: string;
  gstNumber?: string;
  tssiaMembershipNumber?: string;
  approvalStatus: 'pending' | 'approved' | 'denied';
  customData?: Record<string, any>;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  address: string;
  description: string;
  participantCount: number;
  imageUrl?: string;
  eventFor?: 'members' | 'all';
  startTime?: string;
  endDate?: string;
  endTime?: string;
  customFields: CustomField[];
  landingPageConfig: LandingPageConfig;
  ticketConfig: TicketConfig;
  successPageConfig?: SuccessPageConfig;
  isDeleted?: boolean;
}

// ── Supabase row → app model converters ──────────────────────────────────
// converter functions updated for backend
function rowToEvent(r: any): Event {
  return {
    id: r.id,
    title: r.title,
    date: r.date,
    address: r.address,
    description: r.description,
    participantCount: r.participantCount ?? r.participant_count ?? 0,
    imageUrl: r.imageUrl ?? r.image_url,
    eventFor: (r.eventFor ?? r.event_for) as 'members' | 'all',
    startTime: r.startTime ?? r.start_time,
    endDate: r.endDate ?? r.end_date,
    endTime: r.endTime ?? r.end_time,
    customFields: typeof r.customFields === 'string' ? JSON.parse(r.customFields) : (r.customFields || []),
    landingPageConfig: typeof r.landingPageConfig === 'string' ? JSON.parse(r.landingPageConfig) : (r.landingPageConfig || defaultLandingPageConfig),
    ticketConfig: typeof r.ticketConfig === 'string' ? JSON.parse(r.ticketConfig) : (r.ticketConfig || defaultTicketConfig),
    successPageConfig: typeof r.successPageConfig === 'string' ? JSON.parse(r.successPageConfig) : (r.successPageConfig || undefined),
    isDeleted: !!r.isDeleted || !!r.is_deleted || r.title?.startsWith('[DELETED]'),
  };
}

function rowToParticipant(r: any): Participant {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone ?? '',
    eventId: r.eventId ?? r.event_id,
    eventName: r.eventName ?? r.event_name,
    role: (r.role as UserRole) || 'participant',
    status: (r.status as any) || 'registered',
    registeredAt: r.registeredAt ?? r.registered_at,
    verifiedAt: r.verifiedAt ?? r.verified_at,
    qrCode: r.qrCode ?? r.qr_code,
    designation: r.designation,
    organization: r.organization,
    gstNumber: r.gstNumber ?? r.gst_number,
    tssiaMembershipNumber: r.tssiaMembershipNumber ?? r.tssia_membership_number,
    approvalStatus: (r.approvalStatus ?? r.approval_status) as any || 'pending',
    customData: typeof r.customData === 'string' ? JSON.parse(r.customData) : (r.customData ?? undefined),
  };
}

function rowToVerifier(r: any): VerifierAccount {
  return {
    id: r.id,
    email: r.email,
    password: r.password,
    name: r.name,
    assignedEventId: r.assignedEventId ?? r.assigned_event_id ?? '',
    assignedEventIds: typeof r.assignedEventIds === 'string' ? JSON.parse(r.assignedEventIds) : (r.assignedEventIds ?? []),
    schedules: typeof r.schedules === 'string' ? JSON.parse(r.schedules) : (r.schedules ?? []),
  };
}

function rowToScanLog(r: any): ScanLog {
  return {
    id: r.id,
    eventId: r.eventId ?? r.event_id,
    verifierId: r.verifierId ?? r.verifier_id,
    verifierEmail: r.verifierEmail ?? r.verifier_email,
    participantId: r.participantId ?? r.participant_id,
    participantName: r.participantName ?? r.participant_name,
    timestamp: r.timestamp,
  };
}

// ── Defaults ──────────────────────────────────────────────────────────────
const defaultLandingPageConfig: LandingPageConfig = {
  themeColor: 'blue',
  aboutEvent: '',
  showImage: true,
  showCountdown: true,
  showVenue: true,
  showSchedule: true,
  showMemberBlock: true,
  customSections: [],
  sponsors: [],
};

const defaultTicketConfig: TicketConfig = {
  enabled: true,
  prefix: 'TSSIA',
  template: 'standard',
  showQR: true,
  showLogo: true,
};

const defaultCustomFields: CustomField[] = [
  { id: 'name',                    label: 'Name',                     type: 'text',  required: true,  enabled: true, order: 1 },
  { id: 'email',                   label: 'Email Address',            type: 'email', required: true,  enabled: true, order: 2 },
  { id: 'phone',                   label: 'Mobile Number',            type: 'tel',   required: true,  enabled: true, order: 3 },
  { id: 'designation',             label: 'Designation',              type: 'text',  required: true,  enabled: true, order: 4 },
  { id: 'organization',            label: 'Organization/Company',     type: 'text',  required: true,  enabled: true, order: 5 },
  { id: 'gstNumber',               label: 'Organization GST Number',  type: 'text',  required: false, enabled: true, order: 6 },
  { id: 'tssiaMembershipNumber',   label: 'TSSIA Membership Number',  type: 'text',  required: false, enabled: true, order: 7 },
];

export { defaultCustomFields };

// ── Context type ──────────────────────────────────────────────────────────
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  selectVerifierEvent: (eventId: string) => void;
  events: Event[];
  participants: Participant[];
  verifierAccounts: VerifierAccount[];
  scanLogs: ScanLog[];
  ticketTemplates: TicketTemplate[];
  addEvent: (event: Omit<Event, 'id' | 'participantCount'>) => Promise<void>;
  updateEvent: (id: string, event: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  updateParticipantRole: (participantId: string, role: UserRole) => Promise<void>;
  updateParticipantStatus: (participantId: string, status: Participant['status'], approvalStatus?: Participant['approvalStatus']) => Promise<void>;
  updateParticipant: (participantId: string, data: Partial<Participant>) => Promise<void>;
  getParticipantByQR: (qrCode: string) => Participant | undefined;
  registerForEvent: (eventId: string, formData: any) => Promise<void>;
  addParticipantByAdmin: (eventId: string, formData: any) => Promise<void>;
  approveRegistration: (participantId: string) => Promise<void>;
  denyRegistration: (participantId: string) => Promise<void>;
  deleteParticipant: (participantId: string) => Promise<void>;
  addVerifierAccount: (account: Omit<VerifierAccount, 'id'>) => Promise<void>;
  updateVerifierAccount: (id: string, account: Omit<VerifierAccount, 'id'>) => Promise<void>;
  removeVerifierAccount: (id: string) => Promise<void>;
  addScanLog: (log: Omit<ScanLog, 'id' | 'timestamp'>) => Promise<void>;
  getScanLogsForEvent: (eventId: string, verifierId?: string) => ScanLog[];
  saveTicketTemplate: (template: Omit<TicketTemplate, 'id' | 'createdAt'>) => Promise<void>;
  deleteTicketTemplate: (id: string) => Promise<void>;
  fetchParticipants: (eventId?: string, search?: string, status?: string, approvalStatus?: string) => Promise<void>;
  getDashboardStats: () => Promise<any>;
  stats: {
    totalEvents: number;
    totalParticipants: number;
    totalRegistrations: number;
    totalVerifiers: number;
  };
  isLoadingEvents: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─────────────────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [verifierAccounts, setVerifierAccounts] = useState<VerifierAccount[]>([]);
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
  const [ticketTemplates, setTicketTemplates] = useState<TicketTemplate[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalParticipants: 0,
    totalRegistrations: 0,
    totalVerifiers: 0
  });

  // Load user from token on startup
  useEffect(() => {
    const token = BackendAPI.getToken() || BackendAPI.getVerifierToken();
    if (token) {
      fetch('http://localhost:5000/api/auth/verify', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.valid) {
          setUser(data.user);
        } else {
          BackendAPI.logout();
        }
      })
      .catch(err => {
        console.error('Auth verification failed', err);
        BackendAPI.logout();
      });
    }
  }, []);

  // Sync data when authenticated
  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      setIsLoadingEvents(true);
      try {
        if (user.role === 'admin') {
          const [evData, partData, verData, tmplData, statsData] = await Promise.all([
            BackendAPI.getEvents(),
            BackendAPI.getParticipants(),
            BackendAPI.getVerifierAccounts(),
            BackendAPI.getTicketTemplates(),
            BackendAPI.getDashboardStats(),
          ]);

          setEvents(evData.map(rowToEvent));
          setParticipants(partData.map(rowToParticipant));
          setVerifierAccounts(verData.map(rowToVerifier));
          setTicketTemplates(tmplData.map((r: any): TicketTemplate => ({ id: r.id, name: r.name, design: r.design, createdAt: r.createdAt ?? r.created_at })));
          setStats(statsData);
          
          try {
            const logsData = await BackendAPI.getScanLogs();
            setScanLogs(logsData.map(rowToScanLog));
          } catch (e) {
            console.warn('Failed to load scan logs:', e);
          }
        } else if (user.role === 'verifier') {
          // Verifiers fetch assigned event and participants for that event
          const assignedId = user.assignedEventId;
          const assignedIds = user.assignedEventIds || (assignedId ? [assignedId] : []);
          
          if (assignedIds.length > 0) {
            const evPromises = assignedIds.map(id => BackendAPI.getEvent(id));
            const partPromises = assignedIds.map(id => BackendAPI.getParticipants(id));
            const logsPromises = assignedIds.map(id => BackendAPI.getScanLogs(id));
            
            const [evs, parts, logs] = await Promise.all([
              Promise.all(evPromises),
              Promise.all(partPromises),
              Promise.all(logsPromises)
            ]);
            
            setEvents(evs.flat().map(rowToEvent));
            setParticipants(parts.flat().map(rowToParticipant));
            setScanLogs(logs.flat().map(rowToScanLog));
          }
        }

      } catch (err) {
        console.error('Failed to load data from backend:', err);
      } finally {
        setIsLoadingEvents(false);
      }
    };
    loadData();
  }, [user]);

  // ── Auth ──────────────────────────────────────────────────────────────
  const login = async (email: string, password: string, role: UserRole): Promise<boolean> => {
    try {
      let result;
      if (role === 'admin') {
        result = await BackendAPI.adminLogin(email, password);
      } else {
        result = await BackendAPI.verifierLogin(email, password);
      }
      
      if (result && result.user) {
        setUser(result.user);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Login error:', err);
      return false;
    }
  };

  const logout = () => {
    BackendAPI.logout();
    setUser(null);
  };

  const selectVerifierEvent = (eventId: string) => {
    if (user) setUser({ ...user, assignedEventId: eventId });
  };

  // ── Events CRUD ──────────────────────────────────────────────────────────
  const addEvent = async (eventData: Omit<Event, 'id' | 'participantCount'>) => {
    try {
      const newEvent = await BackendAPI.addEvent(eventData);
      setEvents((prev) => [...prev, rowToEvent(newEvent)]);
    } catch (err) {
      console.error('addEvent error:', err);
      throw err;
    }
  };

  const updateEvent = async (id: string, eventData: Partial<Event>) => {
    try {
      const updated = await BackendAPI.updateEvent(id, eventData);
      setEvents((prev) => prev.map((e) => (e.id === id ? rowToEvent(updated) : e)));
    } catch (err) {
      console.error('updateEvent error:', err);
      throw err;
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      await BackendAPI.deleteEvent(id);
      setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, isDeleted: true } : e)));
    } catch (err) {
      console.error('deleteEvent error:', err);
    }
  };

  // ── Participants CRUD ────────────────────────────────────────────────────
  const updateParticipantRole = async (participantId: string, role: UserRole) => {
    try {
      const updated = await BackendAPI.updateParticipant(participantId, { role });
      setParticipants((prev) => prev.map((p) => p.id === participantId ? rowToParticipant(updated) : p));
    } catch (err) {
      console.error('updateParticipantRole error:', err);
    }
  };

  const updateParticipantStatus = async (participantId: string, status: Participant['status'], approvalStatus?: Participant['approvalStatus']) => {
    try {
      const patch: Partial<Participant> = { status };
      if (status === 'verified') patch.verifiedAt = new Date().toISOString();
      if (approvalStatus) patch.approvalStatus = approvalStatus;
      
      const updated = await BackendAPI.updateParticipant(participantId, patch);
      setParticipants((prev) => prev.map((p) => p.id === participantId ? rowToParticipant(updated) : p));
    } catch (err) {
      console.error('updateParticipantStatus error:', err);
    }
  };

  const updateParticipant = async (participantId: string, data: Partial<Participant>) => {
    try {
      const updated = await BackendAPI.updateParticipant(participantId, data);
      setParticipants((prev) => prev.map((p) => p.id === participantId ? rowToParticipant(updated) : p));
    } catch (err) {
      console.error('updateParticipant error:', err);
    }
  };

  const getParticipantByQR = (qrCode: string) => participants.find((p) => p.qrCode === qrCode);

  const registerForEvent = async (eventId: string, formData: any) => {
    try {
      const result = await BackendAPI.registerForEvent(eventId, formData);
      setParticipants((prev) => [rowToParticipant(result), ...prev]);
      // Locall update stats or refresh them
      getDashboardStats();
    } catch (err) {
      console.error('Registration error:', err);
      throw err;
    }
  };

  const addParticipantByAdmin = async (eventId: string, formData: any) => {
    try {
      const newParticipant = await BackendAPI.addParticipantByAdmin(eventId, formData);
      setParticipants((prev) => [rowToParticipant(newParticipant), ...prev]);
      getDashboardStats();
    } catch (err) {
      console.error('addParticipantByAdmin error:', err);
      throw err;
    }
  };

  const approveRegistration = async (participantId: string) => {
    await updateParticipantStatus(participantId, 'registered', 'approved');
  };

  const denyRegistration = async (participantId: string) => {
    await updateParticipantStatus(participantId, 'registered', 'denied');
  };

  const deleteParticipant = async (participantId: string) => {
    const participant = participants.find(p => p.id === participantId);
    if (!participant) return;

    try {
      await BackendAPI.deleteParticipant(participantId);
      setParticipants((prev) => prev.filter((p) => p.id !== participantId));
      // Decrement count
      setEvents((prev) => prev.map((e) => e.id === participant.eventId ? { ...e, participantCount: Math.max(0, e.participantCount - 1) } : e));
    } catch (err) {
      console.error('deleteParticipant error:', err);
    }
  };

  // ── Verifiers CRUD ───────────────────────────────────────────────────────
  const addVerifierAccount = async (account: Omit<VerifierAccount, 'id'>) => {
    try {
      const newVerifier = await BackendAPI.addVerifierAccount(account);
      setVerifierAccounts((prev) => [...prev, rowToVerifier(newVerifier)]);
    } catch (err) {
      console.error('addVerifierAccount error:', err);
      throw err;
    }
  };

  const updateVerifierAccount = async (id: string, account: Omit<VerifierAccount, 'id'>) => {
    try {
      const updated = await BackendAPI.updateVerifierAccount(id, account);
      setVerifierAccounts((prev) => prev.map((va) => va.id === id ? rowToVerifier(updated) : va));
    } catch (err) {
      console.error('updateVerifierAccount error:', err);
      throw err;
    }
  };

  const removeVerifierAccount = async (id: string) => {
    try {
      await BackendAPI.removeVerifierAccount(id);
      setVerifierAccounts((prev) => prev.filter((va) => va.id !== id));
    } catch (err) {
      console.error('removeVerifierAccount error:', err);
    }
  };

  // ── Scan Logs ────────────────────────────────────────────────────────────
  const addScanLog = async (log: Omit<ScanLog, 'id' | 'timestamp'>) => {
    try {
      const result = await BackendAPI.addScanLog(log);
      setScanLogs((prev) => [rowToScanLog(result), ...prev]);
    } catch (err) {
      console.error('addScanLog error:', err);
    }
  };

  const getScanLogsForEvent = (eventId: string, verifierId?: string) =>
    scanLogs.filter((log) => log.eventId === eventId && (!verifierId || log.verifierId === verifierId));

  // ── Ticket Templates ─────────────────────────────────────────────────────
  const saveTicketTemplate = async (template: Omit<TicketTemplate, 'id' | 'createdAt'>) => {
    try {
      const result = await BackendAPI.saveTicketTemplate(template);
      setTicketTemplates((prev) => [...prev, { id: result.id, name: result.name, design: result.design, createdAt: result.createdAt }]);
    } catch (err) {
      console.error('saveTicketTemplate error:', err);
    }
  };

  const deleteTicketTemplate = async (id: string) => {
    try {
      await BackendAPI.deleteTicketTemplate(id);
      setTicketTemplates((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error('deleteTicketTemplate error:', err);
    }
  };

  const fetchParticipants = async (eventId?: string, search?: string, status?: string, approvalStatus?: string) => {
    try {
      const data = await BackendAPI.getParticipants(eventId, search, status, approvalStatus);
      setParticipants(data.map(rowToParticipant));
    } catch (err) {
      console.error('fetchParticipants error:', err);
    }
  };

  const getDashboardStats = async () => {
    try {
      const data = await BackendAPI.getDashboardStats();
      setStats(data);
      return data;
    } catch (err) {
      console.error('getDashboardStats error:', err);
      return stats;
    }
  };

  // ────────────────────────────────────────────────────────────────────────
  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        selectVerifierEvent,
        events,
        participants,
        verifierAccounts,
        scanLogs,
        ticketTemplates,
        addEvent,
        updateEvent,
        deleteEvent,
        updateParticipantRole,
        updateParticipantStatus,
        updateParticipant,
        getParticipantByQR,
        registerForEvent,
        addParticipantByAdmin,
        approveRegistration,
        denyRegistration,
        deleteParticipant,
        addVerifierAccount,
        updateVerifierAccount,
        removeVerifierAccount,
        addScanLog,
        getScanLogsForEvent,
        saveTicketTemplate,
        deleteTicketTemplate,
        fetchParticipants,
        getDashboardStats,
        stats,
        isLoadingEvents,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}