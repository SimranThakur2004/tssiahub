import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const file = path.join(__dirname, 'src/pages/AdminDashboard.tsx');
let content = fs.readFileSync(file, 'utf8');

const lines = content.split('\n');

const newLayoutChunk = `
  return (
    <div className="flex h-screen bg-[#F8F9FC] font-sans text-gray-900 selection:bg-blue-500/20 overflow-hidden">
      
      {/* Modern Static Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 z-50">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm">
              <ShieldIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-black text-gray-900 tracking-tight leading-none uppercase">Admin</h1>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-1">Control Panel</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto no-scrollbar">
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] px-3 mb-4 mt-2">Core Protocol</div>
          {[
            { id: 'events', label: 'Events Hub', icon: CalendarIcon },
            { id: 'participants', label: 'Participant Registry', icon: UsersIcon },
            { id: 'verifiers', label: 'Verifier Control', icon: ShieldCheckIcon },
            { id: 'tickets', label: 'Identity Designer', icon: TicketIcon },
            { id: 'ticketmgmt', label: 'Credential Issuance', icon: DownloadIcon },
            { id: 'reports', label: 'Audit & Analytics', icon: BarChart3Icon },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 \${
                activeTab === tab.id 
                ? 'bg-blue-50 text-blue-600 font-bold shadow-sm' 
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-medium'
              }\`}
            >
              <tab.icon className={\`w-4 h-4 \${activeTab === tab.id ? 'opacity-100' : 'opacity-70'}\`} />
              <span className="text-sm tracking-wide">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="px-4 py-3 mb-2 rounded-xl bg-gray-50 border border-gray-100">
            <div className="flex flex-col">
              <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Admin Session</span>
              <span className="text-xs font-bold text-gray-900 truncate">{user?.id || 'SYS-01'}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 hover:text-red-700 font-bold rounded-xl transition-all group"
          >
            <LogOutIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm tracking-wide">Secure Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 overflow-y-auto w-full relative">
        <div className="max-w-[1600px] w-full mx-auto p-8 lg:p-12">
          
          {/* Top Action Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight capitalize">
                {activeTab === 'ticketmgmt' ? 'Credential Issuance' : activeTab}
              </h2>
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mt-1">
                Manage your organizational resources
              </p>
            </div>

            <div className="flex items-center gap-4">
              {activeTab === 'events' && (
                <button
                  onClick={() => { setEditingEvent(null); setShowEventModal(true); }}
                  className="px-6 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl flex items-center gap-2 hover:bg-blue-700 hover:shadow-md transition-all active:scale-95"
                >
                  <PlusIcon className="w-4 h-4" />
                  <span>Create Event</span>
                </button>
              )}
              {activeTab === 'participants' && (
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="px-6 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl flex items-center gap-2 hover:bg-blue-700 hover:shadow-md transition-all active:scale-95"
                >
                  <UserPlusIcon className="w-4 h-4" />
                  <span>Register Participant</span>
                </button>
              )}
            </div>
          </div>

          {/* Dynamic Overview Cards (Always visible, contextual to data) */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
            {[
              { label: 'Active Events', value: stats.totalEvents, icon: CalendarIcon, color: 'text-blue-500', bg: 'bg-blue-50' },
              { label: 'Total Registrations', value: stats.registeredUsers, icon: UsersIcon, color: 'text-purple-500', bg: 'bg-purple-50' },
              { label: 'Field Verifiers', value: stats.activeVerifiers, icon: ShieldCheckIcon, color: 'text-emerald-500', bg: 'bg-emerald-50' },
              { label: 'System Analytics', value: 'Nominal', icon: BarChart3Icon, color: 'text-amber-500', bg: 'bg-amber-50' },
            ].map((stat, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-start gap-4 hover:border-blue-200 transition-colors">
                <div className={\`p-3 rounded-xl \${stat.bg} \${stat.color}\`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] items-center text-gray-500 font-bold uppercase tracking-widest">{stat.label}</p>
                  <span className="text-2xl font-black tracking-tighter text-gray-900 mt-1 block">{stat.value}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Scrollable Content Area */}
          <div className="relative min-h-[500px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'events' && (
                  <EventsTab
                    events={events}
                    onAddEvent={() => {
                      setEditingEvent(null);
                      setShowEventModal(true);
                    }}
                    onEditEvent={(event) => {
                      setEditingEvent(event);
                      setShowEventModal(true);
                    }}
                    onDeleteEvent={deleteEvent}
                  />
                )}

                {activeTab === 'participants' && (
                  <ParticipantsTab
                    events={events}
                    participants={filteredParticipants}
                    selectedEventFilter={selectedEventFilter}
                    setSelectedEventFilter={setSelectedEventFilter}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    approveRegistration={approveRegistration}
                    denyRegistration={denyRegistration}
                    onAddUser={() => setShowAddUserModal(true)}
                  />
                )}

                {activeTab === 'verifiers' && (
                  <VerifierManagementTab
                    events={events}
                    verifierAccounts={verifierAccounts}
                    addVerifierAccount={addVerifierAccount}
                    updateVerifierAccount={updateVerifierAccount}
                    removeVerifierAccount={removeVerifierAccount}
                  />
                )}

                {activeTab === 'tickets' && (
                  <TicketDesigner
                    events={events}
                    participants={participants}
                    ticketTemplates={ticketTemplates}
                    saveTicketTemplate={saveTicketTemplate}
                    deleteTicketTemplate={deleteTicketTemplate}
                  />
                )}

                {activeTab === 'ticketmgmt' && (
                  <TicketManagementTab events={events} participants={participants} />
                )}

                {activeTab === 'reports' && (
                  <ReportsTab events={events} participants={participants} scanLogs={scanLogs} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </main>
    </div>
  );
`;

lines.splice(201, 263, newLayoutChunk.trim()); // Replacing lines 202 through 464 (0-indexed 201->463... actually let's calculate carefully)
fs.writeFileSync(file, lines.join('\n'));
console.log('Script completed');
