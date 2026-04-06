import React, { useEffect, useState, useRef, useMemo } from "react";
import * as XLSX from "xlsx";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarIcon,
  MapPinIcon,
  UsersIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  LogOutIcon,
  XIcon,
  CheckIcon,
  ShieldIcon,
  ShieldCheckIcon,
  UserCheckIcon,
  UserIcon,
  SearchIcon,
  CheckCircleIcon,
  XCircleIcon,
  TicketIcon,
  UploadIcon,
  DownloadIcon,
  PaletteIcon,
  TypeIcon,
  FilterIcon,
  UserPlusIcon,
  KeyIcon,
  MailIcon,
  LockIcon,
  AlertTriangleIcon,
  ClockIcon,
  StarIcon,
  PhoneIcon,
  GlobeIcon,
  FileTextIcon,
  EyeIcon,
  CopyIcon,
  EyeOffIcon,
  EditIcon,
} from "lucide-react";
import {
  useAuth,
  Event,
  Participant,
  VerifierAccount,
} from "../context/AuthContext";
import { CreateEventPage } from "./CreateEventPage";
// xlsx is imported at the top
interface AdminDashboardProps {
  onLogout: () => void;
}

// ReadMore component for descriptions
function ReadMoreText({
  text,
  maxLength = 150,
  className = "",
}: {
  text: string;
  maxLength?: number;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  if (!text) return null;
  const needsTruncation = text.length > maxLength;
  return (
    <div className={className}>
      <p className="break-words whitespace-pre-wrap">
        {expanded || !needsTruncation ? text : `${text.slice(0, maxLength)}...`}
      </p>
      {needsTruncation && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-blue-600 hover:text-blue-700 text-sm font-bold mt-1 transition-colors"
        >
          {expanded ? "Show Less" : "Read More"}
        </button>
      )}
    </div>
  );
}
export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const {
    user,
    logout,
    events,
    participants,
    verifierAccounts,
    deleteEvent,
    approveRegistration,
    denyRegistration,
    addParticipantByAdmin,
    deleteParticipant,
    addVerifierAccount,
    updateVerifierAccount,
    removeVerifierAccount,
    updateParticipant,
    fetchParticipants,
    stats,
    isLoadingEvents,
  } = useAuth();
  const [activeTab, setActiveTab] = useState<
    "events" | "participants" | "verifiers" | "tickets" | "reports" | "event-builder"
  >("events");
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [selectedEventFilter, setSelectedEventFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [eventSearchTerm, setEventSearchTerm] = useState("");
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [selectedParticipant, setSelectedParticipant] =
    useState<Participant | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);


  useEffect(() => {
    if (activeTab === "participants") {
      fetchParticipants(selectedEventFilter, searchTerm);
    }
  }, [selectedEventFilter, searchTerm, activeTab]);

  const handleLogout = () => {
    logout();
    onLogout();
  };
  const totalParticipants = stats.totalParticipants;
  const filteredParticipants = participants;
  if (isLoadingEvents) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-bento animate-bounce logo-glow">
            <img
              src="/pp-removebg-preview.png"
              alt="Logo"
              className="w-10 h-10 object-contain"
            />
          </div>
          <div className="h-1.5 w-48 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-blue-600"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>
          <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">
            Synchronizing Data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] bg-gray-50 font-sans text-gray-900 overflow-hidden selection:bg-blue-500/20">
      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="md:hidden fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-40"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Left Sidebar (Desktop) / Flying Drawer (Mobile) ── */}
      <aside
        className={`fixed inset-y-0 left-0 bg-white border-r border-gray-200 flex flex-col w-64 z-50 transform transition-transform duration-300 ease-in-out shadow-2xl md:shadow-sm md:relative md:translate-x-0 ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Brand */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-transparent flex items-center justify-center logo-animate logo-glow cursor-pointer">
              <img
                src="/pp-removebg-preview.png"
                alt="TSSIA Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-sm font-black text-gray-900 tracking-tight uppercase leading-none">
                TSSIA
              </h1>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest mt-0.5">
                EVENT HUB
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden p-2 text-gray-400 hover:bg-gray-50 rounded-lg"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] px-3 mb-3">
            Management
          </p>
          {(
            [
              { id: "events", label: "Events", icon: CalendarIcon },
              { id: "participants", label: "Participants", icon: UsersIcon },
              { id: "verifiers", label: "Verifiers", icon: UserCheckIcon },
              { id: "tickets", label: "Tickets", icon: TicketIcon },
              { id: "reports", label: "Reports", icon: FileTextIcon },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-start gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-semibold ${
                activeTab === tab.id
                  ? "bg-blue-50 text-blue-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <tab.icon
                className={`w-4 h-4 flex-shrink-0 ${activeTab === tab.id ? "text-blue-600" : "text-gray-400"}`}
              />
              <span className="truncate">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* User & Logout */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          <div className="px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-100">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
              Signed in as
            </p>
            <p className="text-xs font-bold text-gray-700 truncate mt-0.5">
              {user?.email || "admin@tssia.com"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-all group"
          >
            <LogOutIcon className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 overflow-y-auto order-1 md:order-2">
        {/* Top Bar */}
        <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 md:px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <div>
              <h2 className="text-xl font-black text-gray-900 capitalize">
                {activeTab === "tickets" ? "Tickets" : activeTab}
              </h2>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5 hidden sm:block">
                {activeTab === "events" &&
                  "Create, manage, and track your events"}
                {activeTab === "participants" &&
                  "Review and manage participant registrations"}
                {activeTab === "verifiers" &&
                  "Manage verifier accounts and permissions"}
                {activeTab === "tickets" && "Manage and design branded tickets"}
                {activeTab === "reports" &&
                  "Generate and download participant reports"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === "events" && (
              <button
                onClick={() => {
                  setEditingEvent(null);
                  setActiveTab("event-builder");
                }}
                className="flex items-center justify-center w-full md:w-auto gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all active:scale-95 shadow-sm"
              >
                <PlusIcon className="w-4 h-4" />
                Create Event
              </button>
            )}
            {activeTab === "participants" && (
              <button
                onClick={() => setShowAddUserModal(true)}
                className="flex items-center justify-center w-full md:w-auto gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all active:scale-95 shadow-sm"
              >
                <UserPlusIcon className="w-4 h-4" />
                Register Participant
              </button>
            )}
            {activeTab === "events" && (
              <button
                onClick={() => {
                  setActiveTab("participants");
                  setShowAddUserModal(true);
                }}
                className="flex items-center justify-center w-full md:w-auto gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 transition-all active:scale-95 shadow-sm"
              >
                <UserPlusIcon className="w-4 h-4" />
                Register Participant
              </button>
            )}

            {/* Mobile Logout Removed from header since it is in drawer now */}
          </div>
        </div>

        <div className="p-4 md:p-8 space-y-6 md:space-y-8">
          {/* Metric Cards */}
          {activeTab !== "event-builder" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[
              {
                label: "Total Events",
                value: events.filter(e => !e.isDeleted).length,
                icon: CalendarIcon,
                color: "blue",
              },
              {
                label: "Participants",
                value: totalParticipants,
                icon: UsersIcon,
                color: "violet",
              },
              {
                label: "Registrations",
                value: participants.length,
                icon: UserCheckIcon,
                color: "emerald",
              },
              {
                label: "Verifiers",
                value: verifierAccounts.length,
                icon: ShieldCheckIcon,
                color: "amber",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl border border-gray-200 p-6 flex items-start gap-4 hover:shadow-md hover:border-blue-100 transition-all"
              >
                <div
                  className={`p-3 rounded-xl ${
                    stat.color === "blue"
                      ? "bg-blue-50 text-blue-600"
                      : stat.color === "violet"
                        ? "bg-violet-50 text-violet-600"
                        : stat.color === "emerald"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-amber-50 text-amber-600"
                  }`}
                >
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-black text-gray-900 tracking-tight mt-1">
                    {stat.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
          )}

          {/* Tab Content */}
          <div>
            {activeTab === "events" && (
              <EventsTab
                events={events}
                searchTerm={eventSearchTerm}
                setSearchTerm={setEventSearchTerm}
                onEditEvent={(event) => {
                  setEditingEvent(event);
                  setActiveTab("event-builder");
                }}
                onDeleteEvent={deleteEvent}
              />
            )}
            {activeTab === "participants" && (
              <ParticipantsTab
                events={events}
                participants={filteredParticipants}
                selectedEventFilter={selectedEventFilter}
                setSelectedEventFilter={setSelectedEventFilter}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                approveRegistration={approveRegistration}
                denyRegistration={denyRegistration}
                cancelRegistration={(id) =>
                  updateParticipant(id, { approvalStatus: "pending" })
                }
                deleteParticipant={deleteParticipant}
                onViewDetails={(p) => setSelectedParticipant(p)}
                setShowAddUserModal={setShowAddUserModal}
              />
            )}
            {activeTab === "verifiers" && (
              <VerifierManagementTab
                events={events}
                verifierAccounts={verifierAccounts}
                addVerifierAccount={addVerifierAccount}
                updateVerifierAccount={updateVerifierAccount}
                removeVerifierAccount={removeVerifierAccount}
              />
            )}
            {activeTab === "tickets" && (
              <TicketDesigner events={events} participants={participants} />
            )}
            {activeTab === "reports" && (
              <ReportsTab events={events} participants={participants} activeTab={activeTab} />
            )}
            {activeTab === "event-builder" && (
              <div className="-m-4 md:-m-8">
                <CreateEventPage eventId={editingEvent?.id} onBack={() => setActiveTab("events")} />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modals */}

      {showAddUserModal && (
        <AddUserModal
          events={events}
          onClose={() => setShowAddUserModal(false)}
          onSave={(eventId, formData) => {
            addParticipantByAdmin(eventId, formData);
            setShowAddUserModal(false);
          }}
        />
      )}

      {selectedParticipant && (
        <ParticipantProfileModal
          participant={selectedParticipant}
          onClose={() => setSelectedParticipant(null)}
        />
      )}
    </div>
  );
}

function EventsTab({
  events,
  searchTerm,
  setSearchTerm,
  onEditEvent,
  onDeleteEvent,
}: {
  events: Event[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  onEditEvent: (event: Event) => void;
  onDeleteEvent: (id: string) => void;
}) {
  const filteredEvents = events
    .filter((e) => !e.isDeleted)
    .filter((e) => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        e.title.toLowerCase().includes(term) ||
        e.description.toLowerCase().includes(term) ||
        e.address.toLowerCase().includes(term)
      );
    });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1 group">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Search events by title, description, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-gray-900 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredEvents.map((event) => (
          <motion.div
            key={event.id}
            layout
            className="bg-white border border-gray-200 rounded-2xl p-6 overflow-hidden shadow-sm hover:shadow-md hover:border-blue-100 transition-all group flex flex-col"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900 break-words line-clamp-1">
                    {event.title}
                  </h3>
                  <span className="px-2 py-1 bg-blue-50 text-blue-600 text-[10px] rounded-md uppercase font-black tracking-widest whitespace-nowrap shrink-0">
                    {event.eventFor === "members"
                      ? "Members Only"
                      : "All Participants"}
                  </span>
                </div>
                <div className="flex flex-col gap-2 mt-4 text-sm text-gray-500 font-medium">
                  <span className="flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-gray-400 shrink-0" />
                    <span>
                      {new Date(event.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                      {event.startTime && ` at ${event.startTime}`}
                    </span>
                  </span>
                  <span className="flex items-start gap-2">
                    <MapPinIcon className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                    <span className="break-words line-clamp-2">
                      {event.address}
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <UsersIcon className="w-4 h-4 text-gray-400 shrink-0" />
                    <span>{event.participantCount} participants</span>
                  </span>
                </div>
              </div>
            </div>

            <ReadMoreText
              text={event.description}
              maxLength={150}
              className="mt-2 text-gray-500 text-sm flex-1"
            />

            <div className="flex gap-2 shrink-0 border-t border-gray-100 pt-4 mt-4 transition-opacity px-1">
              <button
                onClick={() => window.open(`#/event/${event.id}`, "_blank")}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-50 border border-blue-50 text-blue-600 hover:bg-blue-100 text-sm font-bold transition-colors"
                title="Preview Event"
              >
                <EyeIcon className="w-4 h-4" /> Preview
              </button>
              <button
                onClick={() => onEditEvent(event)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-gray-600 hover:bg-gray-100 hover:text-gray-900 text-sm font-bold transition-colors"
                title="Edit Event"
              >
                <PencilIcon className="w-4 h-4" /> Edit
              </button>
              <button
                onClick={() => onDeleteEvent(event.id)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-50 border border-red-50 text-red-600 hover:bg-red-100 text-sm font-bold transition-colors"
                title="Delete Event"
              >
                <TrashIcon className="w-4 h-4" /> Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredEvents.length === 0 && (
        <div className="text-center py-20 bg-white border border-gray-200 rounded-2xl border-dashed">
          <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-bold text-lg">No events found</p>
          <p className="text-gray-400 font-medium text-sm mt-1">
            {searchTerm ? "Try adjusting your search terms" : "Create your first event to get started"}
          </p>
        </div>
      )}
    </motion.div>
  );
}
/* ========== PARTICIPANTS TAB ========== */
function ParticipantsTab({
  events,
  participants,
  selectedEventFilter,
  setSelectedEventFilter,
  searchTerm,
  setSearchTerm,
  approveRegistration,
  denyRegistration,
  cancelRegistration,
  deleteParticipant,
  onViewDetails,
  setShowAddUserModal,
}: {
  events: Event[];
  participants: Participant[];
  selectedEventFilter: string;
  setSelectedEventFilter: (v: string) => void;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  approveRegistration: (id: string) => void;
  denyRegistration: (id: string) => void;
  cancelRegistration: (id: string) => void;
  deleteParticipant: (id: string) => void;
  onViewDetails: (p: Participant) => void;
  setShowAddUserModal: (v: boolean) => void;
}) {
  const { fetchParticipants } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedEventFilter, searchTerm]);

  const totalPages = Math.ceil(participants.length / pageSize);
  const currentParticipants = participants.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex items-center gap-4 flex-1">
          <select
            value={selectedEventFilter}
            onChange={(e) => {
              setSelectedEventFilter(e.target.value);
              fetchParticipants(e.target.value, searchTerm);
            }}
            className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 text-sm font-semibold focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 w-full md:w-auto shadow-sm"
          >
            <option value="all">All Events</option>
            {(() => {
              const eventMap = new Map<string, { id: string; title: string; isDeleted: boolean }>();
              events.forEach(e => eventMap.set(e.id, { id: e.id, title: e.title, isDeleted: !!e.isDeleted }));
              participants.forEach(p => {
                if (!eventMap.has(p.eventId)) {
                  eventMap.set(p.eventId, { id: p.eventId, title: `${p.eventName || 'Unknown'} (Deleted)`, isDeleted: true });
                }
              });
              return Array.from(eventMap.values()).map(e => (
                <option key={e.id} value={e.id}>
                  {e.title} {e.isDeleted && e.title.indexOf('(Deleted)') === -1 ? '(Deleted)' : ''}
                </option>
              ));
            })()}
          </select>
        </div>
        <div className="relative flex-1 group">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Search by name, email, org, GST, etc..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-gray-900 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddUserModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-600/20"
          >
            <UserPlusIcon className="w-4 h-4" /> 
            <span className="hidden sm:inline">Register Participant</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest w-[30%]">
                  Details
                </th>
                <th className="text-left px-6 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest w-[25%]">
                  Organization
                </th>
                <th className="text-left px-6 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest w-[25%]">
                  Event
                </th>
                <th className="text-left px-6 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest w-[20%]">
                  Approval
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {currentParticipants.map((participant) => (
                <tr
                  key={participant.id}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900 break-words text-sm">
                        {participant.name}
                      </div>
                      <div className="text-sm text-gray-500 font-medium break-all mt-0.5">
                        {participant.email}
                      </div>
                      <div className="text-xs text-gray-400 break-words mt-0.5">
                        {participant.phone}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-gray-700 break-words">
                        {participant.organization || "-"}
                      </div>
                      <div className="text-xs text-gray-500 font-medium break-words mt-0.5">
                        {participant.designation || "-"}
                      </div>
                      {participant.tssiaMembershipNumber && (
                        <div className="text-[10px] font-bold tracking-widest uppercase text-blue-600 mt-1.5 break-words">
                          TSSIA: {participant.tssiaMembershipNumber}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-600 font-medium text-sm break-words block">
                      {participant.eventName}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onViewDetails(participant)}
                        className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                        title="View Details"
                      >
                        <EyeIcon className="w-5 h-5" />
                      </button>

                      {participant.approvalStatus === "pending" ? (
                        <>
                          <button
                            onClick={() => approveRegistration(participant.id)}
                            className="p-2 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                            title="Approve"
                          >
                            <CheckCircleIcon className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => denyRegistration(participant.id)}
                            className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                            title="Deny"
                          >
                            <XCircleIcon className="w-5 h-5" />
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex px-3 py-1 rounded-lg text-[11px] font-black uppercase tracking-widest ${participant.approvalStatus === "approved" ? "text-emerald-700 bg-emerald-50" : "text-red-700 bg-red-50"}`}
                          >
                            {participant.approvalStatus}
                          </span>
                          {participant.approvalStatus === "approved" ? (
                            <button
                              onClick={() => cancelRegistration(participant.id)}
                              className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors"
                              title="Revert to Pending"
                            >
                              <XCircleIcon className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                approveRegistration(participant.id)
                              }
                              className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                              title="Approve"
                            >
                              <CheckCircleIcon className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}

                      <button
                        onClick={() => {
                          if (
                            window.confirm(
                              "Are you sure you want to delete this participant?",
                            )
                          ) {
                            deleteParticipant(participant.id);
                          }
                        }}
                        className="p-2 rounded-xl bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-all"
                        title="Delete Registration"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {participants.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <UsersIcon className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium text-base">
                      No participants found
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      No participants match your search criteria
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {participants.length > 0 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest text-center sm:text-left">
              Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, participants.length)} of {participants.length} participants
            </div>
            
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-all shadow-sm"
                >
                  Previous
                </button>
                <div className="flex items-center gap-1 mx-2">
                  {Array.from({ length: totalPages }).map((_, i) => {
                    const page = i + 1;
                    if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                      return (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`w-8 h-8 rounded-lg text-[10px] font-black transition-all ${currentPage === page ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}
                        >
                          {page}
                        </button>
                      );
                    }
                    if (page === currentPage - 2 || page === currentPage + 2) {
                      return <span key={page} className="text-gray-400 text-xs">...</span>;
                    }
                    return null;
                  })}
                </div>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-all shadow-sm"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
/* ========== ADD USER MODAL ========== */
function AddUserModal({
  events,
  onClose,
  onSave,
}: {
  events: Event[];
  onClose: () => void;
  onSave: (eventId: string, formData: any) => void;
}) {
  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || "");
  const event = events.find((e) => e.id === selectedEventId);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const activeFields =
    event?.customFields
      .filter((f) => f.enabled)
      .sort((a, b) => a.order - b.order) || [];
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!selectedEventId) newErrors._event = "Please select an event";
    activeFields.forEach((field) => {
      if (field.required && !formData[field.id]?.toString().trim()) {
        newErrors[field.id] = `${field.label} is required`;
      }
      if (field.type === "email" && formData[field.id]) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData[field.id])) {
          newErrors[field.id] = "Please enter a valid email";
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = () => {
    if (!validate()) return;
    onSave(selectedEventId, formData);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white border border-gray-200 rounded-2xl w-full max-w-2xl shadow-xl flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100 shrink-0">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <UserPlusIcon className="w-5 h-5 text-blue-600" /> Add New User
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Select Event
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-semibold focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {activeFields.map((field) => (
              <div
                key={field.id}
                className={
                  field.type === "textarea" || field.type === "checkbox"
                    ? "md:col-span-2"
                    : ""
                }
              >
                {field.type !== "checkbox" && (
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                    {field.label}{" "}
                    {field.required && <span className="text-red-500">*</span>}
                  </label>
                )}
                {field.type === "textarea" ? (
                  <textarea
                    value={formData[field.id] || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [field.id]: e.target.value,
                      })
                    }
                    placeholder={field.placeholder || field.label}
                    className={`w-full bg-gray-50 border ${errors[field.id] ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl px-4 py-3 text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm resize-none shadow-sm transition-all`}
                    rows={2}
                  />
                ) : field.type === "select" ? (
                  <select
                    value={formData[field.id] || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [field.id]: e.target.value,
                      })
                    }
                    className={`w-full bg-gray-50 border ${errors[field.id] ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl px-4 py-3 text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm shadow-sm transition-all`}
                  >
                    <option value="" disabled>
                      Select {field.label}
                    </option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : field.type === "checkbox" ? (
                  <label className="flex items-center gap-3 cursor-pointer mt-2 bg-gray-50 p-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData[field.id] || false}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          [field.id]: e.target.checked,
                        })
                      }
                      className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white"
                    />

                    <span className="text-gray-700 font-bold text-sm">
                      {field.label}{" "}
                      {field.required && (
                        <span className="text-red-500">*</span>
                      )}
                    </span>
                  </label>
                ) : (
                  <input
                    type={field.type}
                    value={formData[field.id] || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [field.id]: e.target.value,
                      })
                    }
                    placeholder={field.placeholder || field.label}
                    className={`w-full bg-gray-50 border ${errors[field.id] ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl px-4 py-3 text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm shadow-sm transition-all`}
                  />
                )}
                {errors[field.id] && (
                  <p className="mt-1.5 text-xs font-bold text-red-500">
                    {errors[field.id]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="p-6 border-t border-gray-100 shrink-0 flex gap-3 bg-gray-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-sm active:scale-95"
          >
            Add User
          </button>
        </div>
      </motion.div>
    </div>
  );
}
/* ========== VERIFIER MANAGEMENT TAB ========== */
function VerifierManagementTab({
  events,
  verifierAccounts,
  addVerifierAccount,
  updateVerifierAccount,
  removeVerifierAccount,
}: {
  events: Event[];
  verifierAccounts: VerifierAccount[];
  addVerifierAccount: (account: Omit<VerifierAccount, "id">) => void;
  updateVerifierAccount: (
    id: string,
    account: Omit<VerifierAccount, "id">,
  ) => void;
  removeVerifierAccount: (id: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [eventFilter, setEventFilter] = useState<string>("all");
  const [showCreateVerifier, setShowCreateVerifier] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({
    name: "",
    email: "",
    password: "",
    assignedEventIds: [] as string[],
    shiftStart: "",
    shiftEnd: "",
  });
  const [revealedPasswords, setRevealedPasswords] = useState<Set<string>>(
    new Set(),
  );
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [newVerifier, setNewVerifier] = useState({
    name: "",
    email: "",
    password: "",
    assignedEventIds: [] as string[],
    shiftStart: "",
    shiftEnd: "",
  });
  const [verifierErrors, setVerifierErrors] = useState<Record<string, string>>(
    {},
  );
  const filteredVerifiers = verifierAccounts
    .filter((va) => eventFilter === "all" || va.assignedEventId === eventFilter)
    .filter((va) => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        va.name.toLowerCase().includes(term) ||
        va.email.toLowerCase().includes(term)
      );
    });
  const eventsWithVerifiers = new Set(
    verifierAccounts.map((va) => va.assignedEventId),
  );
  const handleCreateVerifier = () => {
    const errors: Record<string, string> = {};
    if (!newVerifier.name.trim()) errors.name = "Name is required";
    if (!newVerifier.email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newVerifier.email))
      errors.email = "Invalid email";
    if (!newVerifier.password.trim()) errors.password = "Password is required";
    else if (newVerifier.password.length < 6)
      errors.password = "Min 6 characters";
    if (newVerifier.assignedEventIds.length === 0)
      errors.assignedEventIds = "Select at least one event";
    if (!newVerifier.shiftStart) errors.shiftStart = "Start time required";
    if (!newVerifier.shiftEnd) errors.shiftEnd = "End time required";
    setVerifierErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const startDate = new Date(newVerifier.shiftStart);
    const endDate = new Date(newVerifier.shiftEnd);

    addVerifierAccount({
      name: newVerifier.name,
      email: newVerifier.email,
      password: newVerifier.password,
      assignedEventId: newVerifier.assignedEventIds[0] || "",
      assignedEventIds: newVerifier.assignedEventIds,
      schedules: newVerifier.assignedEventIds.map((eventId) => ({
        eventId,
        startDateTime: startDate.toISOString(),
        endDateTime: endDate.toISOString(),
      })),
    });
    setNewVerifier({
      name: "",
      email: "",
      password: "",
      assignedEventIds: [],
      shiftStart: "",
      shiftEnd: "",
    });
    setShowCreateVerifier(false);
  };
  const togglePasswordReveal = (id: string) => {
    setRevealedPasswords((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const copyToClipboard = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(fieldId);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };
  const startEditing = (va: VerifierAccount) => {
    setEditingId(va.id);
    // Pre-populate from existing schedule if available
    const firstSchedule = va.schedules?.[0];
    const shiftStart = firstSchedule?.startDateTime
      ? new Date(firstSchedule.startDateTime).toISOString().slice(0, 16)
      : "";
    const shiftEnd = firstSchedule?.endDateTime
      ? new Date(firstSchedule.endDateTime).toISOString().slice(0, 16)
      : "";
    setEditData({
      name: va.name,
      email: va.email,
      password: va.password,
      assignedEventIds:
        va.assignedEventIds?.length > 0
          ? va.assignedEventIds
          : [va.assignedEventId].filter(Boolean),
      shiftStart,
      shiftEnd,
    });
  };
  const saveEdit = (id: string) => {
    const startDate = editData.shiftStart
      ? new Date(editData.shiftStart)
      : null;
    const endDate = editData.shiftEnd ? new Date(editData.shiftEnd) : null;
    updateVerifierAccount(id, {
      ...editData,
      assignedEventId: editData.assignedEventIds[0] || "",
      assignedEventIds: editData.assignedEventIds,
      schedules:
        startDate && endDate
          ? editData.assignedEventIds.map((eventId) => ({
              eventId,
              startDateTime: startDate.toISOString(),
              endDateTime: endDate.toISOString(),
            }))
          : [],
    });
    setEditingId(null);
  };
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
            <UserCheckIcon className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">
              Total Verifiers
            </p>
            <p className="text-3xl font-black text-gray-900 mt-0.5">
              {verifierAccounts.length}
            </p>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
            <CalendarIcon className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">
              Events with Verifiers
            </p>
            <p className="text-3xl font-black text-gray-900 mt-0.5">
              {eventsWithVerifiers.size}
            </p>
          </div>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex items-center gap-3">
          <FilterIcon className="w-4 h-4 text-gray-400" />
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
          >
            <option value="all">All Events</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>
        </div>
        <div className="relative flex-1 group">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Search verifiers by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
          />
        </div>
        <button
          onClick={() => setShowCreateVerifier(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 active:scale-95 transition-all whitespace-nowrap text-sm shadow-sm"
        >
          <KeyIcon className="w-4 h-4" /> Create Verifier
        </button>
      </div>

      {/* Verifier Cards */}
      <div className="space-y-4">
        {filteredVerifiers.map((va) => {
          const assignedEvent = events.find((e) => e.id === va.assignedEventId);
          const isEditing = editingId === va.id;
          const isRevealed = revealedPasswords.has(va.id);
          return (
            <motion.div
              key={va.id}
              layout
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {isEditing /* Edit Mode */ ? (
                <div className="p-6 space-y-4">
                  <h3 className="text-gray-900 font-black flex items-center gap-2 mb-4 text-lg">
                    <EditIcon className="w-5 h-5 text-blue-600" /> Edit Verifier
                    Credentials
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={editData.name}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            name: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                        Email
                      </label>
                      <input
                        type="email"
                        value={editData.email}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            email: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                        Password
                      </label>
                      <input
                        type="text"
                        value={editData.password}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            password: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                        Assigned Events
                      </label>
                      <div className="bg-white border border-gray-200 rounded-xl max-h-32 overflow-y-auto p-2 no-scrollbar shadow-sm">
                        {events.map((ev) => (
                          <label
                            key={ev.id}
                            className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={editData.assignedEventIds.includes(
                                ev.id,
                              )}
                              onChange={(e) => {
                                const newIds = e.target.checked
                                  ? [...editData.assignedEventIds, ev.id]
                                  : editData.assignedEventIds.filter(
                                      (id) => id !== ev.id,
                                    );
                                setEditData({
                                  ...editData,
                                  assignedEventIds: newIds,
                                });
                              }}
                              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-sm font-medium text-gray-700 break-words">
                              {ev.title}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                        Shift Start
                      </label>
                      <input
                        type="datetime-local"
                        value={editData.shiftStart}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            shiftStart: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wide">
                        Shift End
                      </label>
                      <input
                        type="datetime-local"
                        value={editData.shiftEnd}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            shiftEnd: e.target.value,
                          })
                        }
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-4 border-t border-gray-100 mt-4">
                    <button
                      onClick={() => saveEdit(va.id)}
                      className="flex-1 lg:flex-none px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold shadow-sm hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <CheckIcon className="w-4 h-4" /> Save Changes
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="flex-1 lg:flex-none px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 bg-white text-sm font-bold shadow-sm hover:bg-gray-50 hover:text-gray-900 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div> /* View Mode */
              ) : (
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                    <div className="flex items-start gap-5 flex-1">
                      <div className="w-14 h-14 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0 border border-emerald-100">
                        <UserCheckIcon className="w-7 h-7 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold text-gray-900">
                          {va.name}
                        </h3>
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 mt-1">
                          Events:{" "}
                          {va.assignedEventIds?.length > 0
                            ? va.assignedEventIds
                                .map(
                                  (id) =>
                                    events.find((e) => e.id === id)?.title,
                                )
                                .filter(Boolean)
                                .join(", ")
                            : assignedEvent?.title || "Unknown"}
                        </p>

                        {/* Credential Cards */}
                        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Email */}
                          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm group">
                            <div className="flex items-center gap-2 mb-1.5">
                              <MailIcon className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                Email
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-gray-700 truncate flex-1">
                                {va.email}
                              </span>
                              <button
                                onClick={() =>
                                  copyToClipboard(va.email, `email-${va.id}`)
                                }
                                className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors shrink-0"
                                title="Copy email"
                              >
                                {copiedField === `email-${va.id}` ? (
                                  <CheckIcon className="w-4 h-4 text-emerald-500" />
                                ) : (
                                  <CopyIcon className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Password */}
                          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm group">
                            <div className="flex items-center gap-2 mb-1.5">
                              <LockIcon className="w-4 h-4 text-gray-400 group-hover:text-amber-500 transition-colors" />
                              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                Password
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-base font-medium text-gray-700 truncate flex-1 tracking-wider">
                                {isRevealed ? va.password : "••••••••"}
                              </span>
                              <button
                                onClick={() => togglePasswordReveal(va.id)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors shrink-0"
                                title={
                                  isRevealed ? "Hide password" : "Show password"
                                }
                              >
                                {isRevealed ? (
                                  <EyeOffIcon className="w-4 h-4" />
                                ) : (
                                  <EyeIcon className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={() =>
                                  copyToClipboard(va.password, `pass-${va.id}`)
                                }
                                className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors shrink-0"
                                title="Copy password"
                              >
                                {copiedField === `pass-${va.id}` ? (
                                  <CheckIcon className="w-4 h-4 text-emerald-500" />
                                ) : (
                                  <CopyIcon className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 shrink-0 border-t border-gray-100 pt-4 mt-2 lg:border-t-0 lg:pt-0 lg:mt-0 w-full lg:w-auto">
                      <button
                        onClick={() => startEditing(va)}
                        className="flex-1 lg:flex-none flex items-center justify-center p-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors shadow-sm"
                        title="Edit Credentials"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeVerifierAccount(va.id)}
                        className="flex-1 lg:flex-none flex items-center justify-center p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 hover:bg-red-100 transition-colors shadow-sm"
                        title="Remove Verifier"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}

        {filteredVerifiers.length === 0 && (
          <div className="bg-white border border-gray-200 border-dashed rounded-2xl p-12 text-center shadow-sm">
            <UserCheckIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-900 text-lg font-bold mb-2">
              No Verifiers Found
            </p>
            <p className="text-gray-500 font-medium text-sm mb-6">
              {searchTerm || eventFilter !== "all"
                ? "No verifiers match your search criteria."
                : "Create your first verifier account to get started."}
            </p>
            {!searchTerm && eventFilter === "all" && (
              <button
                onClick={() => setShowCreateVerifier(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 active:scale-95 transition-all shadow-sm"
              >
                <KeyIcon className="w-4 h-4" /> Create Verifier Account
              </button>
            )}
          </div>
        )}
      </div>

      {/* Create Verifier Modal */}
      <AnimatePresence>
        {showCreateVerifier && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowCreateVerifier(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white border border-gray-200 rounded-2xl w-full max-w-full h-[96.4vh] shadow-xl flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-100 shrink-0">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <KeyIcon className="w-5 h-5 text-blue-600" /> Create Verifier
                  Account
                </h2>
                <button
                  onClick={() => setShowCreateVerifier(false)}
                  className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-6 flex-1 overflow-y-auto no-scrollbar">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Full Name
                  </label>
                  <div className="relative group">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                      type="text"
                      value={newVerifier.name}
                      onChange={(e) =>
                        setNewVerifier({
                          ...newVerifier,
                          name: e.target.value,
                        })
                      }
                      className={`w-full bg-gray-50 border ${verifierErrors.name ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl pl-10 pr-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all`}
                      placeholder="Verifier name"
                    />
                  </div>
                  {verifierErrors.name && (
                    <p className="mt-1.5 text-xs font-bold text-red-500">
                      {verifierErrors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Email
                  </label>
                  <div className="relative group">
                    <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                      type="email"
                      value={newVerifier.email}
                      onChange={(e) =>
                        setNewVerifier({
                          ...newVerifier,
                          email: e.target.value,
                        })
                      }
                      className={`w-full bg-gray-50 border ${verifierErrors.email ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl pl-10 pr-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all`}
                      placeholder="verifier@example.com"
                    />
                  </div>
                  {verifierErrors.email && (
                    <p className="mt-1.5 text-xs font-bold text-red-500">
                      {verifierErrors.email}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative group">
                    <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                      type="text"
                      value={newVerifier.password}
                      onChange={(e) =>
                        setNewVerifier({
                          ...newVerifier,
                          password: e.target.value,
                        })
                      }
                      className={`w-full bg-gray-50 border ${verifierErrors.password ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl pl-10 pr-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all`}
                      placeholder="Min 6 characters"
                    />
                  </div>
                  {verifierErrors.password && (
                    <p className="mt-1.5 text-xs font-bold text-red-500">
                      {verifierErrors.password}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Assign to Events
                  </label>
                  <div
                    className={`bg-gray-50 border ${verifierErrors.assignedEventIds ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl p-3 max-h-40 overflow-y-auto shadow-sm`}
                  >
                    {events.map((ev) => (
                      <label
                        key={ev.id}
                        className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer transition-colors mb-1 shadow-sm"
                      >
                        <input
                          type="checkbox"
                          checked={newVerifier.assignedEventIds.includes(ev.id)}
                          onChange={(e) => {
                            const newIds = e.target.checked
                              ? [...newVerifier.assignedEventIds, ev.id]
                              : newVerifier.assignedEventIds.filter(
                                  (id) => id !== ev.id,
                                );
                            setNewVerifier({
                              ...newVerifier,
                              assignedEventIds: newIds,
                            });
                          }}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span className="text-sm font-semibold text-gray-700">
                          {ev.title}
                        </span>
                      </label>
                    ))}
                  </div>
                  {verifierErrors.assignedEventIds && (
                    <p className="mt-1.5 text-xs font-bold text-red-500">
                      {verifierErrors.assignedEventIds}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Shift Start
                    </label>
                    <input
                      type="datetime-local"
                      value={newVerifier.shiftStart}
                      onChange={(e) =>
                        setNewVerifier({
                          ...newVerifier,
                          shiftStart: e.target.value,
                        })
                      }
                      className={`w-full bg-gray-50 border ${verifierErrors.shiftStart ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl px-4 py-3 text-gray-900 font-semibold text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all`}
                    />
                    {verifierErrors.shiftStart && (
                      <p className="mt-1.5 text-xs font-bold text-red-500">
                        {verifierErrors.shiftStart}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Shift End
                    </label>
                    <input
                      type="datetime-local"
                      value={newVerifier.shiftEnd}
                      onChange={(e) =>
                        setNewVerifier({
                          ...newVerifier,
                          shiftEnd: e.target.value,
                        })
                      }
                      className={`w-full bg-gray-50 border ${verifierErrors.shiftEnd ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl px-4 py-3 text-gray-900 font-semibold text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all`}
                    />
                    {verifierErrors.shiftEnd && (
                      <p className="mt-1.5 text-xs font-bold text-red-500">
                        {verifierErrors.shiftEnd}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="p-6 border-t border-gray-100 shrink-0 flex gap-3 bg-gray-50 rounded-b-2xl">
                <button
                  onClick={() => setShowCreateVerifier(false)}
                  className="flex-1 py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateVerifier}
                  className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 active:scale-95 transition-all shadow-sm"
                >
                  Create Account
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
/* ========== EVENT BUILDER MODAL ========== */
/* ========== TICKET DESIGNER ========== */
interface TicketElement {
  enabled: boolean;
  x: number;
  y: number;
  fontSize?: number;
  color?: string;
  fontWeight?: string;
  fontFamily?: string;
  content?: string;
  imageUrl?: string;
  width?: number;
  height?: number;
}
interface TicketDesign {
  bgColor: string;
  bgImage: string | null;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  elements: {
    sponsorImage: TicketElement;
    sponsorName: TicketElement;
    eventName: TicketElement;
    eventDate: TicketElement;
    eventVenue: TicketElement;
    participantName: TicketElement;
    designation: TicketElement;
    organization: TicketElement;
    ticketId: TicketElement;
    qrCode: TicketElement;
  };
}
function TicketDesigner({
  events,
  participants,
}: {
  events: Event[];
  participants: Participant[];
}) {
  const { ticketTemplates, saveTicketTemplate } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<"management" | "designer">(
    "management",
  );
  const [selectedEventId, setSelectedEventId] = useState<string>(
    events[0]?.id || "",
  );

  useEffect(() => {
    if (!selectedEventId && events.length > 0) {
      setSelectedEventId(events[0].id);
    }
  }, [events]);

  const [searchTerm, setSearchTerm] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState<"approved" | "all">(
    "approved",
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState({
    current: 0,
    total: 0,
  });
  const defaultDesign: TicketDesign = {
    bgColor: "#ffffff",
    bgImage: null,
    borderColor: "#3b82f6",
    borderWidth: 8,
    borderRadius: 20,
    elements: {
      sponsorImage: {
        enabled: false,
        x: 50,
        y: 8,
        imageUrl: "",
        width: 120,
        height: 60,
      },
      sponsorName: {
        enabled: false,
        x: 50,
        y: 15,
        fontSize: 16,
        color: "#2563eb",
        content: "Sponsored by",
        fontWeight: "normal",
      },
      eventName: {
        enabled: true,
        x: 50,
        y: 25,
        fontSize: 32,
        color: "#111827",
        fontWeight: "bold",
      },
      eventDate: {
        enabled: true,
        x: 50,
        y: 35,
        fontSize: 18,
        color: "#4b5563",
        fontWeight: "normal",
      },
      eventVenue: {
        enabled: true,
        x: 50,
        y: 42,
        fontSize: 14,
        color: "#6b7280",
        fontWeight: "normal",
      },
      participantName: {
        enabled: true,
        x: 50,
        y: 55,
        fontSize: 28,
        color: "#2563eb",
        fontWeight: "bold",
      },
      designation: {
        enabled: false,
        x: 50,
        y: 60,
        fontSize: 18,
        color: "#4b5563",
        fontWeight: "normal",
      },
      organization: {
        enabled: false,
        x: 50,
        y: 65,
        fontSize: 18,
        color: "#4b5563",
        fontWeight: "normal",
      },
      ticketId: {
        enabled: true,
        x: 50,
        y: 72,
        fontSize: 12,
        color: "#9ca3af",
        fontWeight: "normal",
      },
      qrCode: {
        enabled: true,
        x: 50,
        y: 80,
        width: 160,
        height: 160,
      },
    },
  };
  const [design, setDesign] = useState<TicketDesign>(defaultDesign);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [draggingElementId, setDraggingElementId] = useState<string | null>(
    null,
  );
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = 800 / rect.width;
    const scaleY = 1200 / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    // Check elements for hit
    const elementsArray = Object.entries(design.elements).map(([id, el]) => ({
      id,
      ...el,
    }));
    // Reverse to check top-most elements first
    const hitElement = [...elementsArray].reverse().find((el) => {
      if (!el.enabled) return false;
      const ex = (el.x / 100) * 800;
      const ey = (el.y / 100) * 1200;

      // Simple hit area detection
      const hitWidth = 200;
      const hitHeight = 40;
      return (
        mouseX >= ex - hitWidth / 2 &&
        mouseX <= ex + hitWidth / 2 &&
        mouseY >= ey - hitHeight / 2 &&
        mouseY <= ey + hitHeight / 2
      );
    });

    if (hitElement) {
      setDraggingElementId(hitElement.id);
      setDragOffset({
        x: mouseX - (hitElement.x / 100) * 800,
        y: mouseY - (hitElement.y / 100) * 1200,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingElementId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = 800 / rect.width;
    const scaleY = 1200 / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    let newX = ((mouseX - dragOffset.x) / 800) * 100;
    let newY = ((mouseY - dragOffset.y) / 1200) * 100;

    // Constrain within 0-100
    newX = Math.max(0, Math.min(100, newX));
    newY = Math.max(0, Math.min(100, newY));

    updateElement(draggingElementId as any, { x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setDraggingElementId(null);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = 800 / rect.width;
    const scaleY = 1200 / rect.height;
    const mouseX = (touch.clientX - rect.left) * scaleX;
    const mouseY = (touch.clientY - rect.top) * scaleY;

    const elementsArray = Object.entries(design.elements).map(([id, el]) => ({
      id,
      ...el,
    }));
    const hitElement = [...elementsArray].reverse().find((el) => {
      if (!el.enabled) return false;
      const ex = (el.x / 100) * 800;
      const ey = (el.y / 100) * 1200;
      const hitWidth = 200;
      const hitHeight = 80; // Larger hit area for touch
      return (
        mouseX >= ex - hitWidth / 2 &&
        mouseX <= ex + hitWidth / 2 &&
        mouseY >= ey - hitHeight / 2 &&
        mouseY <= ey + hitHeight / 2
      );
    });

    if (hitElement) {
      setDraggingElementId(hitElement.id);
      setDragOffset({
        x: mouseX - (hitElement.x / 100) * 800,
        y: mouseY - (hitElement.y / 100) * 1200,
      });
      e.preventDefault(); // Prevent scrolling while dragging
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!draggingElementId || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = 800 / rect.width;
    const scaleY = 1200 / rect.height;
    const mouseX = (touch.clientX - rect.left) * scaleX;
    const mouseY = (touch.clientY - rect.top) * scaleY;

    let newX = ((mouseX - dragOffset.x) / 800) * 100;
    let newY = ((mouseY - dragOffset.y) / 1200) * 100;

    newX = Math.max(0, Math.min(100, newX));
    newY = Math.max(0, Math.min(100, newY));

    updateElement(draggingElementId as any, { x: newX, y: newY });
    e.preventDefault();
  };
  const event = events.find((e) => e.id === selectedEventId);
  const currentEventParticipants = participants.filter((p) => p.eventId === selectedEventId);
  const approvedParticipants = participants.filter(
    (p) => p.eventId === selectedEventId && p.approvalStatus === "approved",
  );
  const displayedParticipants = ticketStatusFilter === "all" 
    ? currentEventParticipants 
    : approvedParticipants;
  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setDesign({
          ...design,
          bgImage: event.target?.result as string,
        });
      };
      reader.readAsDataURL(file);
    }
  };
  const handleSponsorUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setDesign({
          ...design,
          elements: {
            ...design.elements,
            sponsorImage: {
              ...design.elements.sponsorImage,
              imageUrl: event.target?.result as string,
            },
          },
        });
      };
      reader.readAsDataURL(file);
    }
  };
  const updateElement = (
    key: keyof TicketDesign["elements"],
    updates: Partial<TicketElement>,
  ) => {
    setDesign({
      ...design,
      elements: {
        ...design.elements,
        [key]: {
          ...design.elements[key],
          ...updates,
        },
      },
    });
  };
  // Render a single ticket on a canvas for a specific participant
  const renderTicketOnCanvas = (
    canvas: HTMLCanvasElement,
    participant: {
      name: string;
      qrCode: string;
      designation?: string;
      organization?: string;
    },
    currentEvent: Event,
  ): Promise<void> => {
    return new Promise((resolve) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve();
        return;
      }
      canvas.width = 800;
      canvas.height = 1200;
      const drawSolidBg = () => {
        ctx.fillStyle = design.bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      };
      const drawBorderAndElements = () => {
        const w = canvas.width;
        const h = canvas.height;
        if (design.borderWidth > 0) {
          ctx.strokeStyle = design.borderColor;
          ctx.lineWidth = design.borderWidth;
          const r = design.borderRadius;
          const bw = design.borderWidth / 2;
          ctx.beginPath();
          ctx.moveTo(bw + r, bw);
          ctx.lineTo(w - bw - r, bw);
          ctx.quadraticCurveTo(w - bw, bw, w - bw, bw + r);
          ctx.lineTo(w - bw, h - bw - r);
          ctx.quadraticCurveTo(w - bw, h - bw, w - bw - r, h - bw);
          ctx.lineTo(bw + r, h - bw);
          ctx.quadraticCurveTo(bw, h - bw, bw, h - bw - r);
          ctx.lineTo(bw, bw + r);
          ctx.quadraticCurveTo(bw, bw, bw + r, bw);
          ctx.closePath();
          ctx.stroke();
        }
        const drawText = (el: TicketElement, text: string) => {
          if (!el.enabled) return;
          ctx.fillStyle = el.color || "#FFFFFF";
          const weight = el.fontWeight === "bold" ? "bold" : "";
          const family = el.fontFamily || "sans-serif";
          ctx.font = `${weight} ${el.fontSize || 24}px ${family}`;
          ctx.textAlign = "center";
          ctx.fillText(text, (el.x / 100) * w, (el.y / 100) * h);
        };
        drawText(design.elements.eventName, currentEvent.title);
        drawText(
          design.elements.eventDate,
          new Date(currentEvent.date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }),
        );
        drawText(design.elements.eventVenue, currentEvent.address);
        drawText(design.elements.participantName, participant.name);
        if (design.elements.designation?.enabled && participant.designation) {
          drawText(design.elements.designation, participant.designation);
        }
        if (design.elements.organization?.enabled && participant.organization) {
          drawText(design.elements.organization, participant.organization);
        }
        drawText(design.elements.ticketId, participant.qrCode);
        if (design.elements.sponsorName.enabled) {
          drawText(
            design.elements.sponsorName,
            design.elements.sponsorName.content || "",
          );
        }
        // QR Code
        const qrPromise = new Promise<void>((qrResolve) => {
          if (design.elements.qrCode.enabled) {
            const qrSize = design.elements.qrCode.width || 160;
            const qx = (design.elements.qrCode.x / 100) * w - qrSize / 2;
            const qy = (design.elements.qrCode.y / 100) * h - qrSize / 2;
            const qrImg = new Image();
            qrImg.crossOrigin = "anonymous";
            qrImg.onload = () => {
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(qx - 10, qy - 10, qrSize + 20, qrSize + 20);
              ctx.drawImage(qrImg, qx, qy, qrSize, qrSize);
              qrResolve();
            };
            qrImg.onerror = () => {
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(qx - 10, qy - 10, qrSize + 20, qrSize + 20);
              ctx.fillStyle = "#000000";
              ctx.fillRect(qx, qy, qrSize, qrSize);
              ctx.fillStyle = "#FFFFFF";
              ctx.fillRect(qx + 15, qy + 15, qrSize - 30, qrSize - 30);
              ctx.fillStyle = "#000000";
              ctx.font = "16px monospace";
              ctx.textAlign = "center";
              ctx.fillText("QR CODE", qx + qrSize / 2, qy + qrSize / 2 + 6);
              qrResolve();
            };
            qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(participant.qrCode)}&bgcolor=FFFFFF&color=000000`;
          } else {
            qrResolve();
          }
        });
        // Sponsor Image
        const sponsorPromise = new Promise<void>((spResolve) => {
          if (
            design.elements.sponsorImage.enabled &&
            design.elements.sponsorImage.imageUrl
          ) {
            const img = new Image();
            img.crossOrigin = "anonymous"; // Ensure CORS for sponsor image too
            img.onload = () => {
              const imgW = design.elements.sponsorImage.width || 120;
              const imgH = design.elements.sponsorImage.height || 60;
              ctx.drawImage(
                img,
                (design.elements.sponsorImage.x / 100) * w - imgW / 2,
                (design.elements.sponsorImage.y / 100) * h - imgH / 2,
                imgW,
                imgH,
              );
              spResolve();
            };
            img.onerror = () => {
              console.warn("Failed to load sponsor image for ticket");
              spResolve();
            };
            img.src = design.elements.sponsorImage.imageUrl;
          } else {
            spResolve();
          }
        });
        Promise.all([qrPromise, sponsorPromise])
          .then(() => resolve())
          .catch((err) => {
            console.error("Ticket element render error:", err);
            resolve(); // Still resolve to allow other tickets to generate
          });
      };
      if (design.bgImage) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const canvasRatio = canvas.width / canvas.height;
          const imgRatio = img.width / img.height;
          let drawWidth, drawHeight, offsetX, offsetY;

          if (imgRatio > canvasRatio) {
            drawHeight = canvas.height;
            drawWidth = img.width * (canvas.height / img.height);
            offsetX = (canvas.width - drawWidth) / 2;
            offsetY = 0;
          } else {
            drawWidth = canvas.width;
            drawHeight = img.height * (canvas.width / img.width);
            offsetX = 0;
            offsetY = (canvas.height - drawHeight) / 2;
          }
          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
          drawBorderAndElements();
        };
        img.onerror = () => {
          drawSolidBg();
          drawBorderAndElements();
        };
        img.src = design.bgImage;
      } else {
        drawSolidBg();
        drawBorderAndElements();
      }
    });
  };
  // Preview rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !event) return;
    const mockParticipant = approvedParticipants[0] || {
      name: "John Doe",
      qrCode: "TSSIA-DEMO-0001",
      designation: "Manager",
      organization: "TSSIA Industries",
    };
    renderTicketOnCanvas(canvas, mockParticipant, event);
  }, [design, event, approvedParticipants]);
  // Generate PDF with all tickets
  const handleDownloadAll = async () => {
    if (!event || displayedParticipants.length === 0) {
      alert("No participants found to generate tickets for.");
      return;
    }
    if (
      !confirm(
        `Generate and download ${displayedParticipants.length} ticket(s) as PDF?`,
      )
    )
      return;
    setIsGenerating(true);
    setGenerationProgress({
      current: 0,
      total: displayedParticipants.length,
    });
    try {
      // Dynamically import jspdf
      const { jsPDF } = await import("jspdf");
      // A4 dimensions in mm
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      const pageWidth = 210;
      const pageHeight = 297;
      // Ticket dimensions on page (stretched, minimal 1mm border)
      const ticketWidthMM = pageWidth - 2;
      const ticketHeightMM = pageHeight - 2;
      const offsetX = 1;
      const offsetY = 1;
      const offscreenCanvas = document.createElement("canvas");
      offscreenCanvas.width = 800;
      offscreenCanvas.height = 1200;
      for (let i = 0; i < displayedParticipants.length; i++) {
        const participant = displayedParticipants[i];
        setGenerationProgress({
          current: i + 1,
          total: displayedParticipants.length,
        });

        try {
          await renderTicketOnCanvas(offscreenCanvas, participant, event);
          // Wait a bit for potential async renders to settle
          await new Promise((r) => setTimeout(r, 400));

          const imgData = offscreenCanvas.toDataURL("image/jpeg", 0.95);
          if (i > 0) {
            pdf.addPage();
          }
          pdf.addImage(
            imgData,
            "JPEG",
            offsetX,
            offsetY,
            ticketWidthMM,
            ticketHeightMM,
            undefined,
            "FAST",
          );
        } catch (canvasErr) {
          console.error(
            `Error rendering ticket for ${participant.name}:`,
            canvasErr,
          );
        }
      }
      pdf.save(
        `Tickets_${event.title.replace(/[^\w\s-]/g, "").replace(/\s+/g, "_")}.pdf`,
      );
    } catch (err) {
      console.error("PDF generation error:", err);
      alert(
        "Error generating PDF. This might be due to image CORS issues or memory limits. Try downloading tickets individually.",
      );
    }
    setIsGenerating(false);
    setGenerationProgress({
      current: 0,
      total: 0,
    });
  };

  const handleDownloadSingle = async (participant: Participant) => {
    if (!event) return;
    setIsGenerating(true);
    setGenerationProgress({ current: 1, total: 1 });
    try {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      const offscreenCanvas = document.createElement("canvas");
      offscreenCanvas.width = 800;
      offscreenCanvas.height = 1200;
      await renderTicketOnCanvas(offscreenCanvas, participant, event);
      await new Promise((r) => setTimeout(r, 600));
      const imgData = offscreenCanvas.toDataURL("image/png", 1.0);
      pdf.addImage(imgData, "PNG", 1, 1, 208, 295);
      pdf.save(`Ticket_${participant.name.replace(/\s+/g, "_")}.pdf`);
    } catch (err) {
      console.error("PDF generation error:", err);
      alert("Error generating ticket PDF. Please try again.");
    } finally {
      setIsGenerating(false);
      setGenerationProgress({ current: 0, total: 0 });
    }
  };

  const filteredParticipants = displayedParticipants.filter((p) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      p.email.toLowerCase().includes(term)
    );
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-6 mb-8 border-b border-gray-100 pb-4">
          <button
            onClick={() => setActiveSubTab("management")}
            className={`px-4 py-2 text-sm font-bold transition-all border-b-2 ${activeSubTab === "management" ? "text-blue-600 border-blue-600" : "text-gray-500 border-transparent hover:text-gray-900"}`}
          >
            Ticket Management
          </button>
          <button
            onClick={() => setActiveSubTab("designer")}
            className={`px-4 py-2 text-sm font-bold transition-all border-b-2 ${activeSubTab === "designer" ? "text-blue-600 border-blue-600" : "text-gray-500 border-transparent hover:text-gray-900"}`}
          >
            Design Editor
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between mb-8">
          <div className="flex-1 w-full flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex-1 w-full">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Select Event
              </label>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="w-full md:max-w-md bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-semibold focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
              >
                {events.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title}
                  </option>
                ))}
              </select>
            </div>
            {activeSubTab === "management" && (
              <div className="flex-1 w-full md:max-w-xs pt-0 md:pt-7 flex gap-2">
                <select 
                  value={ticketStatusFilter}
                  onChange={(e) => setTicketStatusFilter(e.target.value as any)}
                  className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-900 text-sm font-bold focus:outline-none focus:border-blue-500 shadow-sm"
                >
                  <option value="approved">Approved Only</option>
                  <option value="all">All Registered</option>
                </select>
                <div className="relative group flex-1">
                  <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    placeholder="Search participants..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-gray-900 text-sm font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                  />
                </div>
              </div>
            )}
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center min-w-[200px]">
            <p className="text-sm font-bold text-gray-600">
              Approved Participants
            </p>
            <p className="text-3xl font-black text-blue-600">
              {approvedParticipants.length}
            </p>
          </div>
        </div>

        {activeSubTab === "management" && (
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm mb-6">
            <div className="overflow-x-auto">
              <table className="w-full table-fixed">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-6 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest w-[40%]">
                      Participant
                    </th>
                    <th className="text-left px-6 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest w-[30%]">
                      Ticket ID
                    </th>
                    <th className="text-right px-6 py-4 text-[11px] font-black text-gray-500 uppercase tracking-widest w-[30%]">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredParticipants.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900 text-sm">
                          {p.name}
                        </div>
                        <div className="text-sm text-gray-500 font-medium mt-0.5">
                          {p.email}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-600 font-medium text-xs font-mono bg-white border border-gray-200 px-2.5 py-1 rounded-lg">
                          {p.qrCode}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDownloadSingle(p)}
                          disabled={isGenerating}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold hover:bg-blue-100 transition-colors disabled:opacity-50"
                        >
                          <DownloadIcon className="w-4 h-4" /> Download
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredParticipants.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-6 py-12 text-center">
                        <UserIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 text-sm font-medium">
                          No participants found matching your criteria.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="border-t border-gray-100 p-5 bg-gray-50 flex justify-end">
              <button
                onClick={handleDownloadAll}
                disabled={isGenerating || approvedParticipants.length === 0}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all active:scale-95 shadow-sm disabled:opacity-50 disabled:hover:scale-100 disabled:active:scale-100"
              >
                <DownloadIcon className="w-4 h-4" /> Bulk Download All (
                {approvedParticipants.length})
              </button>
            </div>
          </div>
        )}

        {/* Generate Progress overlay in management tab */}
        {activeSubTab === "management" && isGenerating && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed bottom-6 right-6 z-50 bg-white border border-gray-200 rounded-xl p-5 shadow-2xl w-80"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-gray-900">
                Generating Ticket(s)...
              </span>
              <span className="text-sm text-blue-600 font-mono font-bold">
                {generationProgress.current} / {generationProgress.total}
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <motion.div
                className="bg-blue-600 h-2 rounded-full"
                initial={{ width: "0%" }}
                animate={{
                  width: `${(generationProgress.current / generationProgress.total) * 100}%`,
                }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </motion.div>
        )}

        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 ${activeSubTab === "management" ? "absolute opacity-0 pointer-events-none -translate-x-[9999px]" : ""}`}
        >
          {/* Controls */}
          <div className="lg:col-span-5 space-y-6">
            {/* Background Controls */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-5">
              <h3 className="text-gray-900 font-bold flex items-center gap-2">
                <PaletteIcon className="w-5 h-5 text-blue-500" /> Background &
                Border
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    Background Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={design.bgColor}
                      onChange={(e) =>
                        setDesign({
                          ...design,
                          bgColor: e.target.value,
                        })
                      }
                      className="w-10 h-10 rounded-lg border border-gray-300 cursor-pointer bg-white shadow-sm"
                    />
                    <input
                      type="text"
                      value={design.bgColor}
                      onChange={(e) =>
                        setDesign({
                          ...design,
                          bgColor: e.target.value,
                        })
                      }
                      className="flex-1 bg-white border border-gray-200 rounded-lg px-2 py-2 text-xs text-gray-900 font-mono focus:outline-none focus:border-blue-500 shadow-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    Border Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={design.borderColor}
                      onChange={(e) =>
                        setDesign({
                          ...design,
                          borderColor: e.target.value,
                        })
                      }
                      className="w-10 h-10 rounded-lg border border-gray-300 cursor-pointer bg-white shadow-sm"
                    />
                    <input
                      type="text"
                      value={design.borderColor}
                      onChange={(e) =>
                        setDesign({
                          ...design,
                          borderColor: e.target.value,
                        })
                      }
                      className="flex-1 bg-white border border-gray-200 rounded-lg px-2 py-2 text-xs text-gray-900 font-mono focus:outline-none focus:border-blue-500 shadow-sm"
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    Border Width
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={design.borderWidth}
                    onChange={(e) =>
                      setDesign({
                        ...design,
                        borderWidth: Number(e.target.value),
                      })
                    }
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>
                <span className="text-xs font-medium text-gray-500 w-8 mt-5">
                  {design.borderWidth}px
                </span>
              </div>
              <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-white hover:bg-gray-50 transition-colors group">
                <div className="flex items-center gap-2">
                  <UploadIcon className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  <p className="text-sm font-medium text-gray-600">
                    <span className="font-bold text-blue-600">Upload</span>{" "}
                    background image
                  </p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleBgUpload}
                />
              </label>
              {design.bgImage && (
                <button
                  onClick={() =>
                    setDesign({
                      ...design,
                      bgImage: null,
                    })
                  }
                  className="text-sm font-bold text-red-500 hover:text-red-600"
                >
                  Remove Background Image
                </button>
              )}
            </div>

            {/* Elements Controls */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-5 max-h-[600px] overflow-y-auto custom-scrollbar">
              <h3 className="text-gray-900 font-bold flex items-center gap-2">
                <TypeIcon className="w-5 h-5 text-blue-500" /> Ticket Elements
              </h3>
              <ElementControl
                label="Event Name"
                element={design.elements.eventName}
                onChange={(u) => updateElement("eventName", u)}
                showColor
              />

              <ElementControl
                label="Event Date"
                element={design.elements.eventDate}
                onChange={(u) => updateElement("eventDate", u)}
                showColor
              />

              <ElementControl
                label="Event Venue"
                element={design.elements.eventVenue}
                onChange={(u) => updateElement("eventVenue", u)}
                showColor
              />

              <ElementControl
                label="Participant Name"
                element={design.elements.participantName}
                onChange={(u) => updateElement("participantName", u)}
                showColor
              />

              <ElementControl
                label="Designation"
                element={design.elements.designation}
                onChange={(u) => updateElement("designation", u)}
                showColor
              />

              <ElementControl
                label="Organization"
                element={design.elements.organization}
                onChange={(u) => updateElement("organization", u)}
                showColor
              />

              <ElementControl
                label="Ticket ID"
                element={design.elements.ticketId}
                onChange={(u) => updateElement("ticketId", u)}
                showColor
              />

              <ElementControl
                label="QR Code"
                element={design.elements.qrCode}
                onChange={(u) => updateElement("qrCode", u)}
                hideFontSize
                showSize
              />

              <div className="border-t border-gray-200 pt-5">
                <ElementControl
                  label="Sponsor Text"
                  element={design.elements.sponsorName}
                  onChange={(u) => updateElement("sponsorName", u)}
                  showColor
                />

                {design.elements.sponsorName.enabled && (
                  <input
                    type="text"
                    value={design.elements.sponsorName.content}
                    onChange={(e) =>
                      updateElement("sponsorName", {
                        content: e.target.value,
                      })
                    }
                    className="mt-3 w-full bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                    placeholder="Sponsor Name"
                  />
                )}
              </div>

              <div className="border-t border-gray-200 pt-5">
                <ElementControl
                  label="Sponsor Logo"
                  element={design.elements.sponsorImage}
                  onChange={(u) => updateElement("sponsorImage", u)}
                  hideFontSize
                  showSize
                />

                {design.elements.sponsorImage.enabled && (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSponsorUpload}
                    className="mt-3 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                  />
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 w-full flex flex-wrap justify-between items-center gap-4 mb-6">
              <h3 className="text-gray-900 font-bold flex items-center gap-2">
                <EyeIcon className="w-5 h-5 text-blue-500" /> Live Preview
              </h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    const name = prompt("Enter a name for this template:");
                    if (name) saveTicketTemplate({ name, design });
                  }}
                  className="px-4 py-2 rounded-xl bg-gray-200 text-gray-700 font-bold hover:bg-gray-300 transition-colors text-sm"
                >
                  Save Template
                </button>
                <div className="relative">
                  <select
                    onChange={(e) => {
                      const t = ticketTemplates.find(
                        (x) => x.id === e.target.value,
                      );
                      if (t) setDesign(t.design);
                      e.target.value = ""; // reset selection
                    }}
                    className="appearance-none bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer shadow-sm pr-8"
                  >
                    <option value="" disabled selected>
                      Load Template
                    </option>
                    {ticketTemplates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleDownloadAll}
                  disabled={isGenerating || approvedParticipants.length === 0}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none ml-2"
                >
                  {isGenerating ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Gen {generationProgress.current}/
                      {generationProgress.total}
                    </span>
                  ) : (
                    <>
                      <DownloadIcon className="w-4 h-4" /> Export (
                      {approvedParticipants.length})
                    </>
                  )}
                </button>
              </div>
            </div>

            <div
              className={`relative w-full max-w-[400px] aspect-[2/3] rounded-xl overflow-hidden shadow-xl shadow-blue-900/10 border border-gray-200 bg-white ${draggingElementId ? "cursor-grabbing" : "cursor-crosshair"}`}
            >
              <canvas
                ref={canvasRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleMouseUp}
                className="w-full h-full object-contain bg-gray-50"
              />
            </div>

            {approvedParticipants.length === 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-6 flex items-start gap-3 w-full max-w-[400px]">
                <AlertTriangleIcon className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-amber-800 text-sm font-medium">
                  No approved participants yet. Tickets are generated only for
                  approved registrations.
                </p>
              </div>
            )}

            {/* Generation Progress Overlay */}
            <AnimatePresence>
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mt-6 w-full max-w-[400px] bg-white border border-gray-200 rounded-xl p-5 shadow-lg"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-gray-700">
                      Generating tickets...
                    </span>
                    <span className="text-sm text-blue-600 font-mono font-bold">
                      {generationProgress.current} / {generationProgress.total}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <motion.div
                      className="bg-blue-600 h-2 rounded-full"
                      initial={{ width: "0%" }}
                      animate={{
                        width: `${(generationProgress.current / generationProgress.total) * 100}%`,
                      }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-xs font-medium text-gray-500 mt-3 text-center">
                    Each ticket is rendered individually with unique QR codes.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
function ElementControl({
  label,
  element,
  onChange,
  hideFontSize = false,
  showColor = false,
  showSize = false,
}: {
  label: string;
  element: TicketElement;
  onChange: (u: Partial<TicketElement>) => void;
  hideFontSize?: boolean;
  showColor?: boolean;
  showSize?: boolean;
}) {
  return (
    <div className="space-y-4 bg-white border border-gray-200 p-4 rounded-xl shadow-sm">
      <label className="flex items-center justify-between cursor-pointer">
        <span className="text-sm font-bold text-gray-800">{label}</span>
        <input
          type="checkbox"
          checked={element.enabled}
          onChange={(e) =>
            onChange({
              enabled: e.target.checked,
            })
          }
          className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white"
        />
      </label>

      {element.enabled && (
        <div className="pl-4 border-l-2 border-blue-200 space-y-4 pt-2">
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-gray-500 w-4">X</span>
            <input
              type="range"
              min="0"
              max="100"
              value={element.x}
              onChange={(e) =>
                onChange({
                  x: Number(e.target.value),
                })
              }
              className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <span className="text-xs font-medium text-gray-600 w-8">
              {element.x}%
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-gray-500 w-4">Y</span>
            <input
              type="range"
              min="0"
              max="100"
              value={element.y}
              onChange={(e) =>
                onChange({
                  y: Number(e.target.value),
                })
              }
              className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <span className="text-xs font-medium text-gray-600 w-8">
              {element.y}%
            </span>
          </div>
          {!hideFontSize && (
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-gray-500 w-4">Sz</span>
              <input
                type="range"
                min="10"
                max="80"
                value={element.fontSize || 24}
                onChange={(e) =>
                  onChange({
                    fontSize: Number(e.target.value),
                  })
                }
                className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-xs font-medium text-gray-600 w-8">
                {element.fontSize}px
              </span>
            </div>
          )}
          {showColor && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500 w-12">
                  Color
                </span>
                <input
                  type="color"
                  value={element.color || "#FFFFFF"}
                  onChange={(e) => onChange({ color: e.target.value })}
                  className="w-12 h-10 rounded-lg border border-gray-300 cursor-pointer bg-white shadow-sm"
                />
                <input
                  type="text"
                  value={element.color || "#FFFFFF"}
                  onChange={(e) => onChange({ color: e.target.value })}
                  className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 font-mono shadow-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500 w-12">
                  Font
                </span>
                <select
                  value={element.fontFamily || "sans-serif"}
                  onChange={(e) => onChange({ fontFamily: e.target.value })}
                  className="flex-1 bg-white border border-gray-200 rounded-lg px-2 py-2 text-sm text-gray-900 shadow-sm focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="sans-serif">Sans Serif</option>
                  <option value="serif">Serif</option>
                  <option value="monospace">Monospace</option>
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Impact">Impact</option>
                </select>
                <select
                  value={element.fontWeight || "normal"}
                  onChange={(e) => onChange({ fontWeight: e.target.value })}
                  className="w-24 bg-white border border-gray-200 rounded-lg px-2 py-2 text-sm font-semibold text-gray-700 shadow-sm focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="normal">Norm</option>
                  <option value="bold">Bold</option>
                </select>
              </div>
            </div>
          )}
          {showSize && (
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-gray-500 w-4">W</span>
              <input
                type="range"
                min="40"
                max="300"
                value={element.width || 160}
                onChange={(e) =>
                  onChange({
                    width: Number(e.target.value),
                  })
                }
                className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-xs font-medium text-gray-600 w-8">
                {element.width || 160}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ========== PARTICIPANT PROFILE MODAL ========== */
function ParticipantProfileModal({
  participant,
  onClose,
}: {
  participant: Participant;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
              <UserIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">
                Participant Profile
              </h3>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                Full Registration Records
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400 hover:text-gray-900"
          >
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Status Banner */}
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between ${
              participant.approvalStatus === "approved"
                ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                : participant.approvalStatus === "denied"
                  ? "bg-red-50 border-red-100 text-red-700"
                  : "bg-amber-50 border-amber-100 text-amber-700"
            }`}
          >
            <div className="flex items-center gap-3">
              {participant.approvalStatus === "approved" && (
                <CheckCircleIcon className="w-5 h-5" />
              )}
              {participant.approvalStatus === "denied" && (
                <XCircleIcon className="w-5 h-5" />
              )}
              {participant.approvalStatus === "pending" && (
                <ClockIcon className="w-5 h-5" />
              )}
              <span className="text-sm font-black uppercase tracking-widest">
                Registration {participant.approvalStatus}
              </span>
            </div>
            <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest">
              ID: {participant.id}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Core Info */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">
                Basic Information
              </h4>
              <div className="space-y-4">
                <InfoRow
                  label="Full Name"
                  value={participant.name}
                  icon={UserIcon}
                />
                <InfoRow
                  label="Email Address"
                  value={participant.email}
                  icon={MailIcon}
                />
                <InfoRow
                  label="Mobile Number"
                  value={participant.phone}
                  icon={PhoneIcon}
                />
              </div>
            </div>

            {/* Professional Info */}
            <div className="space-y-6">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">
                Professional Details
              </h4>
              <div className="space-y-4">
                <InfoRow
                  label="Organization"
                  value={participant.organization || "Not Provided"}
                  icon={GlobeIcon}
                />
                <InfoRow
                  label="Designation"
                  value={participant.designation || "Not Provided"}
                  icon={ShieldIcon}
                />
                <InfoRow
                  label="TSSIA Membership"
                  value={participant.tssiaMembershipNumber || "Non-Member"}
                  icon={StarIcon}
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-100" />

          {/* Event Context */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">
              Event Context
            </h4>
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm border border-gray-100">
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    {participant.eventName}
                  </p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                    Registered on{" "}
                    {new Date(participant.registeredAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Custom Form Data (IF ANY) */}
          {participant.customData &&
            Object.keys(participant.customData).length > 0 && (
              <div className="space-y-6">
                <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">
                  Additional Form Data
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(participant.customData).map(
                    ([key, value]) => {
                      const redundantKeys = [
                        "name",
                        "email",
                        "phone",
                        "organization",
                        "designation",
                        "tssiaMembershipNumber",
                        "gstNumber",
                      ];
                      if (redundantKeys.includes(key)) return null;
                      return (
                        <div
                          key={key}
                          className="p-4 bg-gray-50 rounded-xl border border-gray-100"
                        >
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            {key.replace(/_/g, " ")}
                          </p>
                          <p className="text-sm font-bold text-gray-900">
                            {String(value)}
                          </p>
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
            )}

          {participant.gstNumber && (
            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100/50">
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">
                GST Identification Number
              </p>
              <p className="text-sm font-bold text-blue-900 uppercase">
                {participant.gstNumber}
              </p>
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-3.5 bg-white border border-gray-200 text-gray-900 font-bold text-sm uppercase tracking-widest rounded-2xl hover:bg-gray-100 transition-all shadow-sm active:scale-[0.98]"
          >
            Close Profile
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function InfoRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: any;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="p-2 bg-gray-50 rounded-lg text-gray-400 shrink-0">
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1.5">
          {label}
        </p>
        <p className="text-sm font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

/* ========== REPORTS TAB ========== */
function ReportsTab({
  events,
  participants,
  activeTab,
}: {
  events: Event[];
  participants: Participant[];
  activeTab: string;
}) {
  const { fetchParticipants } = useAuth();
  const [filterEventId, setFilterEventId] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterApproval, setFilterApproval] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    fetchParticipants(filterEventId, searchTerm, filterStatus, filterApproval);
    setCurrentPage(1);
  }, [filterEventId, filterStatus, filterApproval, searchTerm, activeTab]);

  const allEventOptions = useMemo(() => {
    const eventMap = new Map<string, { id: string; title: string; isDeleted: boolean }>();
    events.forEach(e => eventMap.set(e.id, { id: e.id, title: e.title, isDeleted: !!e.isDeleted }));
    participants.forEach(p => {
      if (!eventMap.has(p.eventId)) {
        eventMap.set(p.eventId, { id: p.eventId, title: `${p.eventName || 'Unknown'} (Deleted)`, isDeleted: true });
      }
    });
    return Array.from(eventMap.values());
  }, [events, participants]);

  const filtered = participants;

  const totalPages = Math.ceil(filtered.length / pageSize);
  const currentParticipants = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );


  const downloadExcel = () => {
    const customKeys = Array.from(
      new Set(filtered.flatMap((p) => Object.keys(p.customData || {}))),
    );

    const headers = [
      "Name", "Email", "Phone", "Organization", "Designation", "Event", "Status", "Approval", "Registered At", "QR Code", "GST Number", "TSSIA Membership",
      ...customKeys.map((k) => `Custom: ${k}`),
    ];

    const wsData = [
      headers,
      ...filtered.map((p) => [
        p.name, p.email, p.phone, p.organization || "", p.designation || "", p.eventName, p.status, p.approvalStatus, new Date(p.registeredAt).toLocaleString(), p.qrCode, p.gstNumber || "", p.tssiaMembershipNumber || "",
        ...customKeys.map((k) => (p.customData || {})[k] || ""),
      ]),
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws["!cols"] = headers.map((_: any, i: number) => ({
      wch: Math.max(headers[i].length, ...wsData.slice(1).map((r: any[]) => String(r[i] || "").length), 10) + 2,
    }));

    XLSX.utils.book_append_sheet(wb, ws, "Participants");
    XLSX.writeFile(wb, `TSSIA-Report-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const approved = filtered.filter((p) => p.approvalStatus === "approved").length;
  const pending = filtered.filter((p) => p.approvalStatus === "pending").length;
  const denied = filtered.filter((p) => p.approvalStatus === "denied").length;
  const verified = filtered.filter((p) => p.status === "verified").length;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Shown", value: filtered.length, color: "blue" },
          { label: "Approved", value: approved, color: "emerald" },
          { label: "Pending", value: pending, color: "amber" },
          { label: "Verified", value: verified, color: "violet" },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className={`p-2.5 rounded-xl text-sm font-black ${s.color === "blue" ? "bg-blue-50 text-blue-600" : s.color === "emerald" ? "bg-emerald-50 text-emerald-600" : s.color === "amber" ? "bg-amber-50 text-amber-600" : "bg-violet-50 text-violet-600"}`}>
              <UsersIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{s.label}</p>
              <p className="text-2xl font-black text-gray-900 mt-0.5">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-3">
          <select value={filterEventId} onChange={(e) => setFilterEventId(e.target.value)} className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20">
            <option value="all">All Events</option>
            {allEventOptions.map((e) => (
              <option key={e.id} value={e.id}>{e.title}{e.isDeleted && !e.title.includes('(Deleted)') ? ' (Deleted)' : ''}</option>
            ))}
          </select>
          <select value={filterApproval} onChange={(e) => setFilterApproval(e.target.value)} className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20">
            <option value="all">All Approvals</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="denied">Denied</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20">
            <option value="all">All Statuses</option>
            <option value="registered">Registered</option>
            <option value="verified">Verified</option>
            <option value="expired">Expired</option>
          </select>
          <div className="relative flex-1 min-w-[200px]">
            <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search name, email, org…" className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={downloadExcel} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 transition-all active:scale-95 shadow-sm">
            <DownloadIcon className="w-4 h-4" /> Download Excel (.xlsx)
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Participant Details", "Organization", "Event", "Status", "Approval", "Registered"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-[11px] font-black text-gray-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {currentParticipants.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-20 text-gray-400 font-bold">No participants match your filters.</td></tr>
              ) : (
                currentParticipants.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-bold text-gray-900 text-sm">{p.name}</p>
                      <p className="text-xs text-gray-500">{p.email}</p>
                      <p className="text-xs text-gray-400">{p.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-700">{p.organization || "—"}</p>
                      <p className="text-xs text-gray-400">{p.designation || ""}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600 font-medium max-w-[150px] truncate">{p.eventName}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${p.status === "verified" ? "bg-emerald-50 text-emerald-700" : p.status === "registered" ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-600"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${p.approvalStatus === "approved" ? "bg-emerald-50 text-emerald-700" : p.approvalStatus === "pending" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>
                        {p.approvalStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-500 font-medium">{new Date(p.registeredAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
              Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} participants — {denied} denied
            </div>
            
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-all"
                >
                  Previous
                </button>
                <div className="flex items-center gap-1 mx-2">
                  {Array.from({ length: totalPages }).map((_, i) => {
                    const page = i + 1;
                    // Show first, last, and pages around current
                    if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                      return (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`w-8 h-8 rounded-lg text-[10px] font-black transition-all ${currentPage === page ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}
                        >
                          {page}
                        </button>
                      );
                    }
                    if (page === currentPage - 2 || page === currentPage + 2) {
                      return <span key={page} className="text-gray-400 text-xs">...</span>;
                    }
                    return null;
                  })}
                </div>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-all"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
