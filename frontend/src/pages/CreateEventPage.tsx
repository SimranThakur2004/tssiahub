import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  XIcon,
  SettingsIcon,
  LayoutTemplateIcon,
  FormInputIcon,
  FileTextIcon,
  PlusIcon,
  TrashIcon,
  GripVerticalIcon,
  AlertTriangleIcon,
  InfoIcon,
  ClockIcon,
  MapPinIcon,
  StarIcon,
  ShieldIcon,
  CalendarIcon,
  PhoneIcon,
  MailIcon,
  BellIcon,
  HeartIcon,
  ZapIcon,
  BookOpenIcon,
  GlobeIcon,
  CheckCircleIcon,
} from 'lucide-react';
import { useAuth, Event, CustomField, LandingPageConfig, SuccessPageConfig, SuccessPageNote } from '../context/AuthContext';

const AVAILABLE_ICONS = [
  { name: 'AlertTriangle', icon: AlertTriangleIcon },
  { name: 'Info', icon: InfoIcon },
  { name: 'Clock', icon: ClockIcon },
  { name: 'MapPin', icon: MapPinIcon },
  { name: 'Star', icon: StarIcon },
  { name: 'Shield', icon: ShieldIcon },
  { name: 'Calendar', icon: CalendarIcon },
  { name: 'Phone', icon: PhoneIcon },
  { name: 'Mail', icon: MailIcon },
  { name: 'Bell', icon: BellIcon },
  { name: 'Heart', icon: HeartIcon },
  { name: 'Zap', icon: ZapIcon },
  { name: 'BookOpen', icon: BookOpenIcon },
  { name: 'Globe', icon: GlobeIcon },
  { name: 'CheckCircle', icon: CheckCircleIcon },
];

export function CreateEventPage({ eventId, onBack }: { eventId?: string; onBack: () => void }) {
  const { events, addEvent, updateEvent } = useAuth();
  const event = eventId ? events.find(e => e.id === eventId) || null : null;
  
  const onSave = (data: Omit<Event, "id" | "participantCount">) => {
    if (event) {
      updateEvent(event.id, data);
    } else {
      addEvent(data);
    }
    onBack();
  };
  const onClose = onBack;
  const [activeTab, setActiveTab] = useState<
    "basic" | "landing" | "form" | "success"
  >("basic");
  const defaultFields: CustomField[] = [
    {
      id: "name",
      label: "Name",
      type: "text",
      required: true,
      enabled: true,
      order: 1,
    },
    {
      id: "email",
      label: "Email Address",
      type: "email",
      required: true,
      enabled: true,
      order: 2,
    },
    {
      id: "phone",
      label: "Mobile Number",
      type: "tel",
      required: true,
      enabled: true,
      order: 3,
    },
    {
      id: "designation",
      label: "Designation",
      type: "text",
      required: true,
      enabled: true,
      order: 4,
    },
    {
      id: "organization",
      label: "Organization/Company",
      type: "text",
      required: true,
      enabled: true,
      order: 5,
    },
    {
      id: "gstNumber",
      label: "Organization GST Number",
      type: "text",
      required: false,
      enabled: true,
      order: 6,
    },
    {
      id: "tssiaMembershipNumber",
      label: "TSSIA Membership Number",
      type: "text",
      required: false,
      enabled: true,
      order: 7,
    },
  ];

  const [formData, setFormData] = useState({
    title: event?.title || "",
    date: event?.date || "",
    address: event?.address || "",
    description: event?.description || "",
    imageUrl: event?.imageUrl || "",
    eventFor: event?.eventFor || "all",
    startTime: event?.startTime || "",
    endDate: event?.endDate || "",
    endTime: event?.endTime || "",
  });
  const [customFields, setCustomFields] = useState<CustomField[]>(
    event?.customFields || defaultFields,
  );
  const [landingConfig, setLandingConfig] = useState<LandingPageConfig>(
    event?.landingPageConfig || {
      showImage: true,
      showCountdown: true,
      showVenue: true,
      showSchedule: true,
      showMemberBlock: true,
      customSections: [],
    },
  );
  const [successConfig, setSuccessConfig] = useState<SuccessPageConfig>(
    event?.successPageConfig || {
      eventBrief: "",
      adminQuote: "",
      customNotes: [],
    },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.date) newErrors.date = "Date is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave({
        ...formData,
        customFields,
        landingPageConfig: landingConfig,
        ticketConfig: event?.ticketConfig || {
          enabled: true,
          prefix: "TSSIA",
          template: "standard",
          showQR: true,
          showLogo: true,
        },
        successPageConfig: successConfig,
      } as any);
    } else {
      setActiveTab("basic");
      setTimeout(() => {
        const firstErrorField = document.querySelector('.border-red-500') as HTMLElement;
        if (firstErrorField) {
          firstErrorField.focus();
          firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 50);
    }
  };
  const addCustomField = () => {
    const newField: CustomField = {
      id: `field_${Date.now()}`,
      label: "New Field",
      type: "text",
      required: false,
      enabled: true,
      order: customFields.length + 1,
    };
    setCustomFields([...customFields, newField]);
  };
  const updateField = (id: string, updates: Partial<CustomField>) => {
    setCustomFields(
      customFields.map((f) =>
        f.id === id
          ? {
              ...f,
              ...updates,
            }
          : f,
      ),
    );
  };
  const removeField = (id: string) => {
    setCustomFields(customFields.filter((f) => f.id !== id));
  };
  const addNote = () => {
    const newNote: SuccessPageNote = {
      id: `note-${Date.now()}`,
      icon: "Info",
      title: "New Note",
      content: "",
      type: "info",
    };
    setSuccessConfig({
      ...successConfig,
      customNotes: [...successConfig.customNotes, newNote],
    });
  };
  const updateNote = (id: string, updates: Partial<SuccessPageNote>) => {
    setSuccessConfig({
      ...successConfig,
      customNotes: successConfig.customNotes.map((n) =>
        n.id === id
          ? {
              ...n,
              ...updates,
            }
          : n,
      ),
    });
  };
  const removeNote = (id: string) => {
    setSuccessConfig({
      ...successConfig,
      customNotes: successConfig.customNotes.filter((n) => n.id !== id),
    });
  };
  return (
    <div className="w-full h-full flex flex-col items-center justify-start">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-white border border-gray-200 rounded-2xl w-full shadow-sm flex flex-col min-h-[80vh] overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100 shrink-0">
          <h2 className="text-xl font-bold text-gray-900">
            {event ? "Edit Event" : "Create New Event"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-gray-100 shrink-0 overflow-x-auto custom-scrollbar">
          <button
            onClick={() => setActiveTab("basic")}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${activeTab === "basic" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50"}`}
          >
            <SettingsIcon className="w-4 h-4" /> Basic Details
          </button>
          <button
            onClick={() => setActiveTab("landing")}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${activeTab === "landing" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50"}`}
          >
            <LayoutTemplateIcon className="w-4 h-4" /> Landing Page
          </button>
          <button
            onClick={() => setActiveTab("form")}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${activeTab === "form" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50"}`}
          >
            <FormInputIcon className="w-4 h-4" /> Registration Form
          </button>
          <button
            onClick={() => setActiveTab("success")}
            className={`flex items-center gap-2 px-6 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${activeTab === "success" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50"}`}
          >
            <FileTextIcon className="w-4 h-4" /> Success Page
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {activeTab === "basic" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Event Title
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        title: e.target.value,
                      })
                    }
                    className={`w-full bg-gray-50 border ${errors.title ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all`}
                    placeholder="Enter event title"
                  />
                  {errors.title && (
                    <p className="mt-1.5 text-xs font-bold text-red-500">
                      {errors.title}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Event For
                  </label>
                  <select
                    value={formData.eventFor}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        eventFor: e.target.value as "all" | "members",
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                  >
                    <option value="all">All Participants</option>
                    <option value="members">TSSIA Members Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Image/Poster URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        imageUrl: e.target.value,
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        date: e.target.value,
                      })
                    }
                    className={`w-full bg-gray-50 border ${errors.date ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all`}
                  />
                  {errors.date && (
                    <p className="mt-1.5 text-xs font-bold text-red-500">
                      {errors.date}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Start Time (Optional)
                  </label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        startTime: e.target.value,
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        endDate: e.target.value,
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    End Time (Optional)
                  </label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        endTime: e.target.value,
                      })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        address: e.target.value,
                      })
                    }
                    className={`w-full bg-gray-50 border ${errors.address ? "border-red-500 ring-4 ring-red-500/10" : "border-gray-200"} rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all`}
                    placeholder="Enter event address"
                  />
                  {errors.address && (
                    <p className="mt-1.5 text-xs font-bold text-red-500">
                      {errors.address}
                    </p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all resize-none"
                    placeholder="Enter event description"
                  />
                </div>
              </div>
              <div className="pt-6 mt-4 border-t border-gray-100 flex justify-end">
                <button type="button" onClick={() => setActiveTab("landing")} className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-sm">Next: Landing Page &rarr;</button>
              </div>
            </div>
          )}

          {activeTab === "landing" && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
                <p className="text-sm font-medium text-blue-800">
                  Customize how the event landing page looks to visitors.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-5">
                  <h3 className="text-lg font-bold text-gray-900 border-b border-gray-200 pb-3">
                    Hero Section
                  </h3>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Custom Hero Title (Optional)
                    </label>
                    <input
                      type="text"
                      value={landingConfig.heroTitle || ""}
                      onChange={(e) =>
                        setLandingConfig({
                          ...landingConfig,
                          heroTitle: e.target.value,
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                      placeholder="Overrides event title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Theme Color
                    </label>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {[
                        { id: "blue", hex: "#3b82f6" },
                        { id: "indigo", hex: "#6366f1" },
                        { id: "violet", hex: "#8b5cf6" },
                        { id: "fuchsia", hex: "#d946ef" },
                        { id: "emerald", hex: "#10b981" },
                        { id: "rose", hex: "#f43f5e" },
                        { id: "amber", hex: "#f59e0b" },
                        { id: "slate", hex: "#64748b" },
                      ].map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() =>
                            setLandingConfig({
                              ...landingConfig,
                              themeColor: theme.id,
                            })
                          }
                          className={`w-8 h-8 rounded-full shadow-sm ring-offset-2 transition-all hover:scale-110 ${(landingConfig.themeColor || "blue") === theme.id ? "ring-2 ring-gray-400 scale-110" : "ring-1 ring-black/5 hover:ring-black/20"}`}
                          style={{ backgroundColor: theme.hex }}
                          title={`Theme: ${theme.id}`}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Hero Subtitle
                    </label>
                    <input
                      type="text"
                      value={landingConfig.heroSubtitle || ""}
                      onChange={(e) =>
                        setLandingConfig({
                          ...landingConfig,
                          heroSubtitle: e.target.value,
                        })
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                      placeholder="Catchy subtitle"
                    />
                  </div>
                </div>
                <div className="space-y-5">
                  <h3 className="text-lg font-bold text-gray-900 border-b border-gray-200 pb-3">
                    Visibility Toggles
                  </h3>
                  <label className="flex items-center gap-3 cursor-pointer bg-gray-50 p-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={landingConfig.showImage}
                      onChange={(e) =>
                        setLandingConfig({
                          ...landingConfig,
                          showImage: e.target.checked,
                        })
                      }
                      className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white"
                    />
                    <span className="text-gray-700 font-bold text-sm">
                      Show Hero Image Background
                    </span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer bg-gray-50 p-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={landingConfig.showSchedule}
                      onChange={(e) =>
                        setLandingConfig({
                          ...landingConfig,
                          showSchedule: e.target.checked,
                        })
                      }
                      className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white"
                    />
                    <span className="text-gray-700 font-bold text-sm">
                      Show Date & Time Block
                    </span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer bg-gray-50 p-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={landingConfig.showVenue}
                      onChange={(e) =>
                        setLandingConfig({
                          ...landingConfig,
                          showVenue: e.target.checked,
                        })
                      }
                      className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white"
                    />
                    <span className="text-gray-700 font-bold text-sm">
                      Show Venue Block
                    </span>
                  </label>
                </div>

                {/* About Event */}
                <div className="pt-6 border-t border-gray-100">
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    About This Event{" "}
                    <span className="text-xs text-gray-400 font-medium ml-1">
                      (Customizable)
                    </span>
                  </label>
                  <textarea
                    value={landingConfig.aboutEvent || ""}
                    onChange={(e) =>
                      setLandingConfig({
                        ...landingConfig,
                        aboutEvent: e.target.value,
                      })
                    }
                    rows={4}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all resize-none"
                    placeholder="Enter details for the 'About This Event' section..."
                  />
                </div>
              </div>

              {/* ── Notice Block ── */}
              <div className="border-t border-gray-100 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">
                      Notice Block{" "}
                      <span className="text-xs text-gray-400 font-medium ml-1">
                        (Optional)
                      </span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Show an announcement/notice on the landing page
                    </p>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={landingConfig.noticeBlock?.enabled ?? false}
                      onChange={(e) =>
                        setLandingConfig({
                          ...landingConfig,
                          noticeBlock: {
                            enabled: e.target.checked,
                            title: landingConfig.noticeBlock?.title || "",
                            content: landingConfig.noticeBlock?.content || "",
                            imageUrl: landingConfig.noticeBlock?.imageUrl || "",
                            type: landingConfig.noticeBlock?.type || "info",
                          },
                        })
                      }
                      className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white"
                    />
                    <span className="text-sm font-bold text-gray-700">
                      Enable
                    </span>
                  </label>
                </div>

                {landingConfig.noticeBlock?.enabled && (
                  <div className="space-y-4 p-5 bg-gray-50 border border-gray-200 rounded-xl">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1.5">
                          Notice Title
                        </label>
                        <input
                          type="text"
                          value={landingConfig.noticeBlock?.title || ""}
                          onChange={(e) =>
                            setLandingConfig({
                              ...landingConfig,
                              noticeBlock: {
                                ...landingConfig.noticeBlock!,
                                title: e.target.value,
                              },
                            })
                          }
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                          placeholder="e.g. Important Announcement"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5">
                          Type
                        </label>
                        <select
                          value={landingConfig.noticeBlock?.type || "info"}
                          onChange={(e) =>
                            setLandingConfig({
                              ...landingConfig,
                              noticeBlock: {
                                ...landingConfig.noticeBlock!,
                                type: e.target.value as any,
                              },
                            })
                          }
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                        >
                          <option value="info">ℹ️ Info</option>
                          <option value="warning">⚠️ Warning</option>
                          <option value="success">✅ Success</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1.5">
                        Notice Content
                      </label>
                      <textarea
                        value={landingConfig.noticeBlock?.content || ""}
                        onChange={(e) =>
                          setLandingConfig({
                            ...landingConfig,
                            noticeBlock: {
                              ...landingConfig.noticeBlock!,
                              content: e.target.value,
                            },
                          })
                        }
                        rows={3}
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm resize-none"
                        placeholder="Write the notice content here..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1.5">
                        Notice Image{" "}
                        <span className="text-gray-400 font-normal">
                          (Optional)
                        </span>
                      </label>
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={landingConfig.noticeBlock?.imageUrl || ""}
                          onChange={(e) =>
                            setLandingConfig({
                              ...landingConfig,
                              noticeBlock: {
                                ...landingConfig.noticeBlock!,
                                imageUrl: e.target.value,
                              },
                            })
                          }
                          className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 font-medium focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm"
                          placeholder="Image URL..."
                        />
                        <label className="shrink-0 flex items-center justify-center w-11 h-11 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer shadow-sm transition-all">
                          <PlusIcon className="w-5 h-5 text-gray-400" />
                          <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (re) => {
                                  setLandingConfig({
                                    ...landingConfig,
                                    noticeBlock: {
                                      ...landingConfig.noticeBlock!,
                                      imageUrl: re.target?.result as string,
                                    },
                                  });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                      {landingConfig.noticeBlock?.imageUrl && (
                        <div className="relative mt-3 h-24 w-full group overflow-hidden rounded-xl border border-gray-200">
                          <img
                            src={landingConfig.noticeBlock.imageUrl}
                            alt="Notice preview"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setLandingConfig({
                                ...landingConfig,
                                noticeBlock: {
                                  ...landingConfig.noticeBlock!,
                                  imageUrl: "",
                                },
                              })
                            }
                            className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur rounded-lg shadow-sm text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* ── Custom Blocks Management ── */}
              <div className="border-t border-gray-100 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">
                      Custom Content Blocks
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Add additional sections with text and images to the
                      landing page
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newBlock = {
                        id: `custom_${Date.now()}`,
                        title: "New Section",
                        content: "",
                        enabled: true,
                        imageUrl: "",
                      };
                      setLandingConfig({
                        ...landingConfig,
                        customSections: [
                          ...(landingConfig.customSections || []),
                          newBlock,
                        ],
                      });
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-bold hover:bg-blue-100 transition-colors text-sm shadow-sm"
                  >
                    <PlusIcon className="w-4 h-4" /> Add Block
                  </button>
                </div>

                <div className="space-y-4">
                  {(landingConfig.customSections || []).map((section, idx) => (
                    <div
                      key={section.id}
                      className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-4 relative group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                          Block #{idx + 1}
                        </span>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={section.enabled}
                              onChange={(e) => {
                                const updated = [
                                  ...landingConfig.customSections,
                                ];
                                updated[idx] = {
                                  ...updated[idx],
                                  enabled: e.target.checked,
                                };
                                setLandingConfig({
                                  ...landingConfig,
                                  customSections: updated,
                                });
                              }}
                              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white"
                            />
                            <span className="text-xs font-bold text-gray-600">
                              Visible
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const updated =
                                landingConfig.customSections.filter(
                                  (_, i) => i !== idx,
                                );
                              setLandingConfig({
                                ...landingConfig,
                                customSections: updated,
                              });
                            }}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1.5">
                              Section Title
                            </label>
                            <input
                              type="text"
                              value={section.title}
                              onChange={(e) => {
                                const updated = [
                                  ...landingConfig.customSections,
                                ];
                                updated[idx] = {
                                  ...updated[idx],
                                  title: e.target.value,
                                };
                                setLandingConfig({
                                  ...landingConfig,
                                  customSections: updated,
                                });
                              }}
                              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 shadow-sm"
                              placeholder="e.g. Workshop Details"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1.5">
                              Image{" "}
                              <span className="text-gray-400 font-normal">
                                (Optional)
                              </span>
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={section.imageUrl || ""}
                                onChange={(e) => {
                                  const updated = [
                                    ...landingConfig.customSections,
                                  ];
                                  updated[idx] = {
                                    ...updated[idx],
                                    imageUrl: e.target.value,
                                  };
                                  setLandingConfig({
                                    ...landingConfig,
                                    customSections: updated,
                                  });
                                }}
                                className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 shadow-sm"
                                placeholder="Image URL..."
                              />
                              <label className="shrink-0 flex items-center justify-center w-11 h-11 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer shadow-sm">
                                <PlusIcon className="w-5 h-5 text-gray-400" />
                                <input
                                  type="file"
                                  className="hidden"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onload = (re) => {
                                        const updated = [
                                          ...landingConfig.customSections,
                                        ];
                                        updated[idx] = {
                                          ...updated[idx],
                                          imageUrl: re.target?.result as string,
                                        };
                                        setLandingConfig({
                                          ...landingConfig,
                                          customSections: updated,
                                        });
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-600 mb-1.5">
                            Section Content
                          </label>
                          <textarea
                            value={section.content}
                            onChange={(e) => {
                              const updated = [...landingConfig.customSections];
                              updated[idx] = {
                                ...updated[idx],
                                content: e.target.value,
                              };
                              setLandingConfig({
                                ...landingConfig,
                                customSections: updated,
                              });
                            }}
                            rows={5}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500 shadow-sm resize-none"
                            placeholder="Tell us more about this part of the event..."
                          />
                        </div>
                      </div>

                      {section.imageUrl && (
                        <div className="relative h-32 w-full group overflow-hidden rounded-xl border border-gray-200">
                          <img
                            src={section.imageUrl}
                            alt="Preview"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...landingConfig.customSections];
                              updated[idx] = { ...updated[idx], imageUrl: "" };
                              setLandingConfig({
                                ...landingConfig,
                                customSections: updated,
                              });
                            }}
                            className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur rounded-lg shadow-sm text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}

                  {landingConfig.customSections.length === 0 && (
                    <div className="text-center py-8 bg-gray-50/50 border border-gray-200 border-dashed rounded-2xl">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        No custom sections yet
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="pt-6 mt-4 border-t border-gray-100 flex justify-between">
                <button type="button" onClick={() => setActiveTab("basic")} className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors">&larr; Previous</button>
                <button type="button" onClick={() => setActiveTab("form")} className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-sm">Next: Registration Form &rarr;</button>
              </div>
            </div>
          )}

          {activeTab === "form" && (
            <div className="space-y-5">
              <div className="flex justify-between items-center mb-5 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <p className="text-sm font-medium text-gray-600 max-w-xl">
                  Build the registration form for this event by adding,
                  reordering, and customizing required custom fields.
                </p>
                <button
                  type="button"
                  onClick={addCustomField}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-bold hover:bg-blue-100 transition-colors text-sm shadow-sm whitespace-nowrap"
                >
                  <PlusIcon className="w-4 h-4" /> Add Field
                </button>
              </div>
              <div className="space-y-4">
                {customFields
                  .sort((a, b) => a.order - b.order)
                  .map((field) => (
                    <div
                      key={field.id}
                      className="bg-white border border-gray-200 rounded-xl p-5 flex items-start gap-4 shadow-sm hover:border-gray-300 transition-colors group"
                    >
                      <div className="mt-2.5 text-gray-400 cursor-grab hover:text-gray-600 active:cursor-grabbing">
                        <GripVerticalIcon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-5">
                        <div className="md:col-span-4">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                            Field Label
                          </label>
                          <input
                            type="text"
                            value={field.label}
                            onChange={(e) =>
                              updateField(field.id, {
                                label: e.target.value,
                              })
                            }
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                            Field Type
                          </label>
                          <select
                            value={field.type}
                            onChange={(e) =>
                              updateField(field.id, {
                                type: e.target.value as any,
                              })
                            }
                            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                          >
                            <option value="text">Short Text</option>
                            <option value="email">Email</option>
                            <option value="tel">Phone</option>
                            <option value="textarea">Long Text</option>
                            <option value="select">Dropdown</option>
                            <option value="checkbox">Checkbox</option>
                          </select>
                        </div>
                        <div className="md:col-span-4 flex items-center gap-5 mt-6 border border-gray-200 bg-gray-50 rounded-xl px-4 py-2.5 shrink-0 justify-center">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={field.required}
                              onChange={(e) =>
                                updateField(field.id, {
                                  required: e.target.checked,
                                })
                              }
                              className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white"
                            />
                            <span className="text-sm font-bold text-gray-700">
                              Required
                            </span>
                          </label>
                          <div className="w-px h-6 bg-gray-200" />
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={field.enabled}
                              onChange={(e) =>
                                updateField(field.id, {
                                  enabled: e.target.checked,
                                })
                              }
                              className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-white"
                            />
                            <span className="text-sm font-bold text-gray-700">
                              Enabled
                            </span>
                          </label>
                        </div>
                        <div className="md:col-span-1 flex items-center justify-end mt-6">
                          <button
                            type="button"
                            onClick={() => removeField(field.id)}
                            className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl border border-transparent hover:border-red-100 transition-colors opacity-100 md:opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-sm md:shadow-none hover:shadow-sm"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                        {field.type === "select" && (
                          <div className="md:col-span-12">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5 mt-1">
                              Options (comma separated)
                            </label>
                            <input
                              type="text"
                              value={field.options?.join(", ") || ""}
                              onChange={(e) =>
                                updateField(field.id, {
                                  options: e.target.value
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                })
                              }
                              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                              placeholder="Option 1, Option 2, Option 3"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
              <div className="pt-6 mt-4 border-t border-gray-100 flex justify-between">
                <button type="button" onClick={() => setActiveTab("landing")} className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors">&larr; Previous</button>
                <button type="button" onClick={() => setActiveTab("success")} className="px-6 py-2.5 bg-gray-100 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-sm">Next: Success Page &rarr;</button>
              </div>
            </div>
          )}

          {activeTab === "success" && (
            <div className="space-y-6">
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                <p className="text-sm font-medium text-emerald-800">
                  Customize the registration success page that participants see
                  after registering.
                </p>
              </div>

              {/* Event Brief */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Event Brief / Description
                </label>
                <textarea
                  value={successConfig.eventBrief}
                  onChange={(e) =>
                    setSuccessConfig({
                      ...successConfig,
                      eventBrief: e.target.value,
                    })
                  }
                  rows={4}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all resize-none"
                  placeholder="Write a brief about the event that participants will see after registering..."
                />
              </div>

              {/* Admin Quote */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Admin Quote / Welcome Message
                </label>
                <textarea
                  value={successConfig.adminQuote || ""}
                  onChange={(e) =>
                    setSuccessConfig({
                      ...successConfig,
                      adminQuote: e.target.value,
                    })
                  }
                  rows={3}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 font-medium text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all resize-none"
                  placeholder="Add a personal welcome message or quote from the admin..."
                />
                <p className="mt-2 text-xs font-bold text-gray-400">
                  This will appear as a styled blockquote on the success page.
                </p>
              </div>

              {/* Custom Notes */}
              <div>
                <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-2">
                  <h3 className="text-lg font-bold text-gray-900">
                    Custom Notes & Warnings
                  </h3>
                  <button
                    type="button"
                    onClick={addNote}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-bold hover:bg-blue-100 transition-colors text-sm shadow-sm"
                  >
                    <PlusIcon className="w-4 h-4" /> Add Note
                  </button>
                </div>
                <div className="space-y-4 pt-2">
                  {successConfig.customNotes.map((note) => (
                    <div
                      key={note.id}
                      className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4 shadow-sm hover:border-gray-300 transition-colors"
                    >
                      <div className="flex flex-wrap items-center gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                            Icon
                          </label>
                          <select
                            value={note.icon}
                            onChange={(e) =>
                              updateNote(note.id, {
                                icon: e.target.value,
                              })
                            }
                            className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm w-40"
                          >
                            {AVAILABLE_ICONS.map((ic) => (
                              <option key={ic.name} value={ic.name}>
                                {ic.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                            Type
                          </label>
                          <select
                            value={note.type}
                            onChange={(e) =>
                              updateNote(note.id, {
                                type: e.target.value as any,
                              })
                            }
                            className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm w-36"
                          >
                            <option value="info">Info</option>
                            <option value="warning">Warning</option>
                            <option value="success">Success</option>
                          </select>
                        </div>
                        <div className="flex-1 min-w-[20px]" />
                        <button
                          type="button"
                          onClick={() => removeNote(note.id)}
                          className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl border border-transparent hover:border-red-100 transition-colors mt-[22px] shadow-sm hover:shadow-md"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-1">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                            Title
                          </label>
                          <input
                            type="text"
                            value={note.title}
                            onChange={(e) =>
                              updateNote(note.id, {
                                title: e.target.value,
                              })
                            }
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all"
                            placeholder="Note title"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                            Content
                          </label>
                          <textarea
                            value={note.content}
                            onChange={(e) =>
                              updateNote(note.id, {
                                content: e.target.value,
                              })
                            }
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-sm transition-all resize-none"
                            rows={1}
                            placeholder="Note content..."
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  {successConfig.customNotes.length === 0 && (
                    <div className="text-center py-10 bg-gray-50 border border-gray-200 border-dashed rounded-2xl">
                      <p className="text-gray-500 text-sm font-medium">
                        No custom notes added yet. Click "Add Note" to create
                        one.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="pt-6 mt-4 border-t border-gray-100 flex justify-start">
                <button type="button" onClick={() => setActiveTab("form")} className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors">&larr; Previous</button>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-100 shrink-0 flex gap-4 bg-gray-50 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 active:scale-95 transition-all shadow-md"
          >
            {event ? "Save Changes" : "Create Event"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}