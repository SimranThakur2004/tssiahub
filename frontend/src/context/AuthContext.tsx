/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-refresh/only-export-components */
import React, { useState, useEffect, createContext, useContext } from 'react';
import { supabase } from '../lib/supabase';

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
function rowToEvent(r: any): Event {
  return {
    id: r.id,
    title: r.title,
    date: r.date,
    address: r.address,
    description: r.description,
    participantCount: r.participant_count ?? 0,
    imageUrl: r.image_url,
    eventFor: r.event_for as 'members' | 'all',
    startTime: r.start_time,
    endDate: r.end_date,
    endTime: r.end_time,
    customFields: r.custom_fields ?? [],
    landingPageConfig: r.landing_page_config ?? defaultLandingPageConfig,
    ticketConfig: r.ticket_config ?? defaultTicketConfig,
    successPageConfig: r.success_page_config ?? undefined,
    isDeleted: r.is_deleted ?? false,
  };
}

function rowToParticipant(r: any): Participant {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone ?? '',
    eventId: r.event_id,
    eventName: r.event_name,
    role: r.role as UserRole,
    status: r.status,
    registeredAt: r.registered_at,
    verifiedAt: r.verified_at ?? undefined,
    qrCode: r.qr_code,
    designation: r.designation,
    organization: r.organization,
    gstNumber: r.gst_number,
    tssiaMembershipNumber: r.tssia_membership_number,
    approvalStatus: r.approval_status,
    customData: r.custom_data ?? undefined,
  };
}

function rowToVerifier(r: any): VerifierAccount {
  return {
    id: r.id,
    email: r.email,
    password: r.password,
    name: r.name,
    assignedEventId: r.assigned_event_id ?? '',
    assignedEventIds: r.assigned_event_ids ?? [],
    schedules: r.schedules ?? [],
  };
}

function rowToScanLog(r: any): ScanLog {
  return {
    id: r.id,
    eventId: r.event_id,
    verifierId: r.verifier_id,
    verifierEmail: r.verifier_email,
    participantId: r.participant_id,
    participantName: r.participant_name,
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
  updateParticipantStatus: (participantId: string, status: Participant['status']) => Promise<void>;
  updateParticipant: (participantId: string, data: Partial<Participant>) => Promise<void>;
  getParticipantByQR: (qrCode: string) => Participant | undefined;
  registerForEvent: (data: Omit<Participant, 'id' | 'role' | 'status' | 'registeredAt' | 'qrCode' | 'approvalStatus' | 'eventName'>) => Promise<void>;
  addParticipantByAdmin: (data: Omit<Participant, 'id' | 'status' | 'registeredAt' | 'qrCode' | 'approvalStatus' | 'eventName'> & { role: UserRole }) => Promise<void>;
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

  // ── Initial data fetch ──────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setIsLoadingEvents(true);
      try {
        const [evRes, partRes, verRes, logRes, tmplRes] = await Promise.all([
          supabase.from('events').select('*').order('date', { ascending: true }),
          supabase.from('participants').select('*').order('registered_at', { ascending: false }),
          supabase.from('verifier_accounts').select('*'),
          supabase.from('scan_logs').select('*').order('timestamp', { ascending: false }),
          supabase.from('ticket_templates').select('*'),
        ]);

        if (evRes.data)   setEvents(evRes.data.map(rowToEvent));
        if (partRes.data) setParticipants(partRes.data.map(rowToParticipant));
        if (verRes.data)  setVerifierAccounts(verRes.data.map(rowToVerifier));
        if (logRes.data)  setScanLogs(logRes.data.map(rowToScanLog));
        if (tmplRes.data) setTicketTemplates(
          tmplRes.data.map((r: any): TicketTemplate => ({ id: r.id, name: r.name, design: r.design, createdAt: r.created_at }))
        );
      } catch (err) {
        console.error('Failed to load initial data from Supabase:', err);
      } finally {
        setIsLoadingEvents(false);
      }
    };
    load();
  }, []);

  // ── Auth ──────────────────────────────────────────────────────────────
  const login = async (email: string, password: string, role: UserRole): Promise<boolean> => {
    if (role === 'admin' && email === 'admin@tssia.com' && password === 'admin123') {
      setUser({ id: 'admin-1', email, name: 'Admin User', role });
      return true;
    }

    if (role === 'verifier') {
      const { data } = await supabase
        .from('verifier_accounts')
        .select('*')
        .eq('email', email)
        .eq('password', password)
        .single();

      if (data) {
        const account = rowToVerifier(data);
        setUser({
          id: `verifier-${account.id}`,
          email: account.email,
          name: account.name,
          role: 'verifier',
          assignedEventId: account.assignedEventIds[0] || account.assignedEventId,
          assignedEventIds: account.assignedEventIds.length > 0 ? account.assignedEventIds : [account.assignedEventId],
        });
        return true;
      }
    }
    return false;
  };

  const logout = () => setUser(null);

  const selectVerifierEvent = (eventId: string) => {
    if (user) setUser({ ...user, assignedEventId: eventId });
  };

  // ── Events CRUD ──────────────────────────────────────────────────────────
  const addEvent = async (eventData: Omit<Event, 'id' | 'participantCount'>) => {
    const { data, error } = await supabase.from('events').insert({
      title: eventData.title,
      date: eventData.date,
      start_time: eventData.startTime,
      end_date: eventData.endDate,
      end_time: eventData.endTime,
      address: eventData.address,
      description: eventData.description,
      image_url: eventData.imageUrl,
      event_for: eventData.eventFor ?? 'all',
      custom_fields: eventData.customFields,
      landing_page_config: eventData.landingPageConfig,
      ticket_config: eventData.ticketConfig,
      success_page_config: eventData.successPageConfig ?? {},
      participant_count: 0,
      is_deleted: false,
    }).select().single();

    if (!error && data) {
      setEvents((prev) => [...prev, rowToEvent(data)]);
    } else {
      console.error('addEvent error:', error);
    }
  };

  const updateEvent = async (id: string, eventData: Partial<Event>) => {
    const patch: Record<string, any> = {};
    if (eventData.title !== undefined) patch.title = eventData.title;
    if (eventData.date !== undefined) patch.date = eventData.date;
    if (eventData.startTime !== undefined) patch.start_time = eventData.startTime;
    if (eventData.endDate !== undefined) patch.end_date = eventData.endDate;
    if (eventData.endTime !== undefined) patch.end_time = eventData.endTime;
    if (eventData.address !== undefined) patch.address = eventData.address;
    if (eventData.description !== undefined) patch.description = eventData.description;
    if (eventData.imageUrl !== undefined) patch.image_url = eventData.imageUrl;
    if (eventData.eventFor !== undefined) patch.event_for = eventData.eventFor;
    if (eventData.customFields !== undefined) patch.custom_fields = eventData.customFields;
    if (eventData.landingPageConfig !== undefined) patch.landing_page_config = eventData.landingPageConfig;
    if (eventData.ticketConfig !== undefined) patch.ticket_config = eventData.ticketConfig;
    if (eventData.successPageConfig !== undefined) patch.success_page_config = eventData.successPageConfig;
    if (eventData.participantCount !== undefined) patch.participant_count = eventData.participantCount;

    const { data, error } = await supabase.from('events').update(patch).eq('id', id).select().single();
    if (!error && data) {
      setEvents((prev) => prev.map((e) => (e.id === id ? rowToEvent(data) : e)));
    } else {
      console.error('updateEvent error:', error);
    }
  };

  const deleteEvent = async (id: string) => {
    // Try to soft delete using is_deleted column first
    const { error: softError } = await supabase.from('events').update({ is_deleted: true }).eq('id', id);
    
    if (!softError) {
      setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, isDeleted: true } : e)));
    } else {
      console.warn('Soft delete column is_deleted might not exist, using title fallback:', softError);
      
      // Fallback: Prefix title with [DELETED] if is_deleted column doesn't exist
      const event = events.find(e => e.id === id);
      if (event) {
        const { error: fallbackError } = await supabase.from('events').update({ 
          title: `[DELETED] ${event.title}` 
        }).eq('id', id);
        
        if (!fallbackError) {
          setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, title: `[DELETED] ${e.title}`, isDeleted: true } : e)));
        } else {
          console.error('deleteEvent fallback error:', fallbackError);
        }
      }
    }
  };

  // ── Participants CRUD ────────────────────────────────────────────────────
  const updateParticipantRole = async (participantId: string, role: UserRole) => {
    const { error } = await supabase.from('participants').update({ role }).eq('id', participantId);
    if (!error) setParticipants((prev) => prev.map((p) => p.id === participantId ? { ...p, role } : p));
  };

  const updateParticipantStatus = async (participantId: string, status: Participant['status']) => {
    const patch: Record<string, any> = { status };
    if (status === 'verified') patch.verified_at = new Date().toISOString();
    const { error } = await supabase.from('participants').update(patch).eq('id', participantId);
    if (!error) setParticipants((prev) => prev.map((p) => p.id === participantId ? { ...p, status, verifiedAt: patch.verified_at } : p));
  };

  const updateParticipant = async (participantId: string, data: Partial<Participant>) => {
    const patch: Record<string, any> = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.email !== undefined) patch.email = data.email;
    if (data.phone !== undefined) patch.phone = data.phone;
    if (data.designation !== undefined) patch.designation = data.designation;
    if (data.organization !== undefined) patch.organization = data.organization;
    if (data.gstNumber !== undefined) patch.gst_number = data.gstNumber;
    if (data.tssiaMembershipNumber !== undefined) patch.tssia_membership_number = data.tssiaMembershipNumber;
    if (data.approvalStatus !== undefined) patch.approval_status = data.approvalStatus;
    if (data.status !== undefined) patch.status = data.status;
    if (data.customData !== undefined) patch.custom_data = data.customData;

    const { error } = await supabase.from('participants').update(patch).eq('id', participantId);
    if (!error) setParticipants((prev) => prev.map((p) => p.id === participantId ? { ...p, ...data } : p));
  };

  const getParticipantByQR = (qrCode: string) => participants.find((p) => p.qrCode === qrCode);

  const registerForEvent = async (data: Omit<Participant, 'id' | 'role' | 'status' | 'registeredAt' | 'qrCode' | 'approvalStatus' | 'eventName'>) => {
    const event = events.find((e) => e.id === data.eventId);
    if (!event) return;

    // ── Duplicate checks (per-event, granular messages) ──────────────────
    const sameEvent = participants.filter(p => p.eventId === data.eventId);

    const emailDup = sameEvent.some(p => p.email.toLowerCase() === data.email.toLowerCase());
    if (emailDup) {
      throw new Error('your data has been already passed wait for the approval');
    }

    const phoneDup = data.phone && sameEvent.some(p => p.phone && p.phone === data.phone);
    if (phoneDup) {
      throw new Error('your data has been already passed wait for the approval');
    }

    const randomSuffix = Math.random().toString(16).substring(2, 10).toUpperCase();
    const qrCode = `${event.ticketConfig.prefix || 'TSSIA'}-${Date.now()}-${randomSuffix}`;

    const { data: row, error } = await supabase.from('participants').insert({
      event_id: data.eventId,
      event_name: event.title,
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: 'participant',
      status: 'registered',
      approval_status: 'pending',
      qr_code: qrCode,
      designation: data.designation,
      organization: data.organization,
      gst_number: data.gstNumber,
      tssia_membership_number: data.tssiaMembershipNumber,
      custom_data: data.customData,
    }).select().single();

    if (!error && row) {
      setParticipants((prev) => [rowToParticipant(row), ...prev]);
      await supabase.from('events').update({ participant_count: event.participantCount + 1 }).eq('id', event.id);
      setEvents((prev) => prev.map((e) => e.id === event.id ? { ...e, participantCount: e.participantCount + 1 } : e));
    } else {
      console.error('registerForEvent error:', error);
    }
  };

  const addParticipantByAdmin = async (data: Omit<Participant, 'id' | 'status' | 'registeredAt' | 'qrCode' | 'approvalStatus' | 'eventName'> & { role: UserRole }) => {
    const event = events.find((e) => e.id === data.eventId);
    if (!event) return;

    const randomSuffix = Math.random().toString(16).substring(2, 10).toUpperCase();
    const qrCode = `${event.ticketConfig.prefix || 'TSSIA'}-${Date.now()}-${randomSuffix}`;

    const { data: row, error } = await supabase.from('participants').insert({
      event_id: data.eventId,
      event_name: event.title,
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role,
      status: 'registered',
      approval_status: 'approved',
      qr_code: qrCode,
      designation: data.designation,
      organization: data.organization,
      gst_number: data.gstNumber,
      tssia_membership_number: data.tssiaMembershipNumber,
      custom_data: data.customData,
    }).select().single();

    if (!error && row) {
      setParticipants((prev) => [rowToParticipant(row), ...prev]);
      await supabase.from('events').update({ participant_count: event.participantCount + 1 }).eq('id', event.id);
      setEvents((prev) => prev.map((e) => e.id === event.id ? { ...e, participantCount: e.participantCount + 1 } : e));
    } else {
      console.error('addParticipantByAdmin error:', error);
    }
  };

  const approveRegistration = async (participantId: string) => {
    const { error } = await supabase.from('participants').update({ approval_status: 'approved' }).eq('id', participantId);
    if (!error) setParticipants((prev) => prev.map((p) => p.id === participantId ? { ...p, approvalStatus: 'approved' } : p));
  };

  const denyRegistration = async (participantId: string) => {
    const { error } = await supabase.from('participants').update({ approval_status: 'denied' }).eq('id', participantId);
    if (!error) setParticipants((prev) => prev.map((p) => p.id === participantId ? { ...p, approvalStatus: 'denied' } : p));
  };

  const deleteParticipant = async (participantId: string) => {
    const participant = participants.find(p => p.id === participantId);
    if (!participant) return;
    
    const { error } = await supabase.from('participants').delete().eq('id', participantId);
    if (!error) {
      setParticipants((prev) => prev.filter((p) => p.id !== participantId));
      // Decrement count
      const event = events.find(e => e.id === participant.eventId);
      if (event) {
        await supabase.from('events').update({ participant_count: Math.max(0, event.participantCount - 1) }).eq('id', event.id);
        setEvents((prev) => prev.map((e) => e.id === event.id ? { ...e, participantCount: Math.max(0, e.participantCount - 1) } : e));
      }
    } else {
      console.error('deleteParticipant error:', error);
    }
  };

  // ── Verifiers CRUD ───────────────────────────────────────────────────────
  const addVerifierAccount = async (account: Omit<VerifierAccount, 'id'>) => {
    const ids = account.assignedEventIds?.length > 0 ? account.assignedEventIds : [account.assignedEventId];
    const { data, error } = await supabase.from('verifier_accounts').insert({
      email: account.email,
      password: account.password,
      name: account.name,
      assigned_event_id: account.assignedEventId || null,
      assigned_event_ids: ids,
      schedules: account.schedules,
    }).select().single();

    if (!error && data) {
      setVerifierAccounts((prev) => [...prev, rowToVerifier(data)]);
    } else {
      console.error('addVerifierAccount error:', error);
    }
  };

  const updateVerifierAccount = async (id: string, account: Omit<VerifierAccount, 'id'>) => {
    const ids = account.assignedEventIds?.length > 0 ? account.assignedEventIds : [account.assignedEventId];
    const { error } = await supabase.from('verifier_accounts').update({
      email: account.email,
      password: account.password,
      name: account.name,
      assigned_event_id: account.assignedEventId || null,
      assigned_event_ids: ids,
      schedules: account.schedules,
    }).eq('id', id);

    if (!error) setVerifierAccounts((prev) => prev.map((va) => va.id === id ? { ...account, assignedEventIds: ids, id } : va));
  };

  const removeVerifierAccount = async (id: string) => {
    const { error } = await supabase.from('verifier_accounts').delete().eq('id', id);
    if (!error) setVerifierAccounts((prev) => prev.filter((va) => va.id !== id));
  };

  // ── Scan Logs ────────────────────────────────────────────────────────────
  const addScanLog = async (log: Omit<ScanLog, 'id' | 'timestamp'>) => {
    const { data, error } = await supabase.from('scan_logs').insert({
      event_id: log.eventId,
      verifier_id: log.verifierId,
      verifier_email: log.verifierEmail,
      participant_id: log.participantId,
      participant_name: log.participantName,
    }).select().single();

    if (!error && data) {
      setScanLogs((prev) => [rowToScanLog(data), ...prev]);
    } else {
      console.error('addScanLog error:', error);
    }
  };

  const getScanLogsForEvent = (eventId: string, verifierId?: string) =>
    scanLogs.filter((log) => log.eventId === eventId && (!verifierId || log.verifierId === verifierId));

  // ── Ticket Templates ─────────────────────────────────────────────────────
  const saveTicketTemplate = async (template: Omit<TicketTemplate, 'id' | 'createdAt'>) => {
    const { data, error } = await supabase.from('ticket_templates').insert({
      name: template.name,
      design: template.design,
    }).select().single();

    if (!error && data) {
      setTicketTemplates((prev) => [...prev, { id: data.id, name: data.name, design: data.design, createdAt: data.created_at }]);
    } else {
      console.error('saveTicketTemplate error:', error);
    }
  };

  const deleteTicketTemplate = async (id: string) => {
    const { error } = await supabase.from('ticket_templates').delete().eq('id', id);
    if (!error) setTicketTemplates((prev) => prev.filter((t) => t.id !== id));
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