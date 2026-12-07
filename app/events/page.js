"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";
import SafeImage from "../components/SafeImage";
import { getEventGroupChatApi } from "../services/chatApi";
import { getEventMediaApi } from "../services/eventApi";
import { handleAuthFailure, isAuthFailureResponse, getUser, withLangQuery } from "../services/apiClient";
import { useLanguage } from "../context/LanguageContext";
import EventMediaModal from "../components/EventMediaModal";
import BrandLoader from "../components/BrandLoader";

export default function EventsPage() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const isArabic = lang === "ar";

  // Dynamic state
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);

  // Modal states for simulated actions
  const [activeChatEvent, setActiveChatEvent] = useState(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatGroupData, setChatGroupData] = useState(null);
  const [chatMode, setChatMode] = useState("members"); // "members" or "conversation"
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const [activeGalleryEvent, setActiveGalleryEvent] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // Filters state variables (date, myevent and status)
  const [filterMyEvent, setFilterMyEvent] = useState(""); // "" = All (created + invited), "true" = My Created, "false" = Invitations
  const [filterDate, setFilterDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [galleryLoading, setGalleryLoading] = useState(false);

  const [eventDates, setEventDates] = useState([]);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [calendarSelectedDate, setCalendarSelectedDate] = useState("");
  const [calendarLoading, setCalendarLoading] = useState(false);

  const formatLocalDateKey = (date) => {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const parseEventDateKey = (value) => {
    if (!value || typeof value !== "string") return null;
    const match = value.trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (!match) return null;
    const [, day, month, year] = match;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const normalizeDateForApi = (value) => {
    if (!value || typeof value !== "string") return "";
    const isoMatch = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      return `${day}-${month}-${year}`;
    }

    const shortMatch = value.trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (shortMatch) {
      return value.trim();
    }

    return "";
  };

  const getDateQueryVariants = (value) => {
    const variants = new Set();
    if (!value || typeof value !== "string") return [];

    const trimmed = value.trim();
    if (trimmed) variants.add(trimmed);

    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      variants.add(`${day}-${month}-${year}`);
    }

    const shortMatch = trimmed.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (shortMatch) {
      const [, day, month, year] = shortMatch;
      variants.add(`${year}-${month}-${day}`);
    }

    return [...variants];
  };

  const matchSelectedDate = (evt, selectedDate) => {
    if (!selectedDate) return true;

    const targetDates = new Set(getDateQueryVariants(selectedDate));
    const rawEventDate = evt.rawEvent?.eventDate || "";
    const rawDateString = evt.filterDateStr || "";
    const candidates = [rawEventDate, rawDateString];

    if (rawEventDate && rawEventDate.includes('-')) {
      const parts = rawEventDate.split('-');
      if (parts.length === 3) {
        const [first, second, third] = parts;
        const maybeDay = Number(first);
        const maybeMonth = Number(second);
        const maybeYear = Number(third);
        if (!Number.isNaN(maybeDay) && !Number.isNaN(maybeMonth) && !Number.isNaN(maybeYear)) {
          candidates.push(`${third}-${String(second).padStart(2, '0')}-${String(first).padStart(2, '0')}`);
          candidates.push(`${String(first).padStart(2, '0')}-${String(second).padStart(2, '0')}-${third}`);
        }
      }
    }

    return candidates.some((candidate) => targetDates.has(candidate));
  };

  const eventDateSet = useMemo(() => new Set(eventDates), [eventDates]);

  const getCalendarDaysForMonth = useCallback((monthDate) => {
    const firstDayOfMonth = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
    const startDay = new Date(firstDayOfMonth);
    startDay.setDate(startDay.getDate() - firstDayOfMonth.getDay());

    const days = [];
    for (let i = 0; i < 42; i += 1) {
      const d = new Date(startDay);
      d.setDate(startDay.getDate() + i);
      days.push({
        date: d,
        key: formatLocalDateKey(d),
        isCurrentMonth: d.getMonth() === monthDate.getMonth(),
      });
    }
    return days;
  }, []);

  const calendarDays = useMemo(() => getCalendarDaysForMonth(calendarMonth), [calendarMonth, getCalendarDaysForMonth]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setToken(localStorage.getItem("user_token"));
    }
  }, []);

  const fetchMyEventDates = useCallback(async (activeToken) => {
    if (!activeToken) {
      setEventDates([]);
      setCalendarSelectedDate("");
      return;
    }

    try {
      setCalendarLoading(true);
      const response = await fetch(withLangQuery("https://eventuna.com/api/event/my-event-dates", "GET"), {
        headers: {
          Authorization: `Bearer ${activeToken}`,
        },
      });
      const json = await response.json();

      if (!response.ok || !json?.status || !Array.isArray(json.data)) {
        setEventDates([]);
        setCalendarSelectedDate("");
        return;
      }

      const validDates = json.data
        .map(parseEventDateKey)
        .filter((date) => date instanceof Date && !Number.isNaN(date.getTime()))
        .sort((a, b) => a - b)
        .map((date) => formatLocalDateKey(date));

      const uniqueDates = [...new Set(validDates.filter(Boolean))];
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const nextDate = uniqueDates.find((dateKey) => {
        const date = new Date(`${dateKey}T00:00:00`);
        return date >= today;
      }) || uniqueDates[0] || "";

      setEventDates(uniqueDates);
      if (nextDate) {
        setCalendarSelectedDate(nextDate);
        setCalendarMonth(new Date(`${nextDate}T00:00:00`));
      } else {
        setCalendarSelectedDate("");
      }
    } catch (error) {
      console.error("Failed to fetch future event dates:", error);
      setEventDates([]);
      setCalendarSelectedDate("");
    } finally {
      setCalendarLoading(false);
    }
  }, []);

  const fetchFilteredEvents = async (selectedMyEvent, selectedDate, selectedStatus) => {
    const activeToken = typeof window !== "undefined" ? localStorage.getItem("user_token") : null;
    if (!activeToken) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);

      const queryParams = new URLSearchParams();
      // If "true" or "false" passed, send myevent. If empty ("" or "all"), omit so backend returns BOTH created and invited!
      if (selectedMyEvent === "true" || selectedMyEvent === "false") {
        queryParams.append("myevent", selectedMyEvent);
      }

      // If date selected, send to backend API
      if (selectedDate && selectedDate.trim()) {
        queryParams.append("date", selectedDate.trim());
      }

      // If status selected, send to backend API
      if (selectedStatus && selectedStatus.trim() && selectedStatus.toLowerCase() !== "all") {
        queryParams.append("status", selectedStatus.trim());
      }

      const queryString = queryParams.toString() ? `?${queryParams.toString()}` : "";
      const res = await fetch(withLangQuery(`https://eventuna.com/api/event/events${queryString}`, "GET"), {
        headers: {
          "Authorization": `Bearer ${activeToken}`
        }
      });
      const json = await res.json();

      if (isAuthFailureResponse(res, json)) {
        handleAuthFailure();
        return;
      }
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      if (!json?.status || !Array.isArray(json.data)) {
        setError(json?.message || "Failed to load events");
        return;
      }

      let mapped = json.data.map((evt) => {
        let formattedMonthDay = "";
        let rawDateString = evt.eventDate || "";
        try {
          if (evt.eventDate) {
            const parts = evt.eventDate.split('-');
            if (parts.length === 3) {
              const day = parts[0];
              const monthIndex = parseInt(parts[1]) - 1;
              const year = parts[2];
              const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
              const monthStr = monthNames[monthIndex] || parts[1];
              formattedMonthDay = `${day} ${monthStr}`;
              rawDateString = `${year}-${parts[1].padStart(2, '0')}-${day.padStart(2, '0')}`;
            } else {
              const d = new Date(evt.eventDate);
              if (!isNaN(d.getTime())) {
                formattedMonthDay = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                rawDateString = d.toISOString().split('T')[0];
              } else {
                formattedMonthDay = evt.eventDate;
              }
            }
          }
        } catch (e) {
          formattedMonthDay = evt.eventDate || "";
        }

        let locationStr = "Location TBD";
        if (evt.serviceLocationId) {
          const addrName = evt.serviceLocationId.addressName || "";
          const addr = evt.serviceLocationId.address || "";
          locationStr = addrName && addr ? `${addrName} - ${addr}` : (addr || addrName || "At a participating restaurant");
        } else if (evt.placeId?.preferences) {
          locationStr = evt.placeId.preferences;
        }

        let uiStatus = "Upcoming";
        const rawStatus = (evt.status || "").toLowerCase();
        const currentStatus = (evt.eventCurrentStatus || "").toLowerCase();
        const invStatus = (evt.myInvitationStatus || "").toLowerCase();

        if (rawStatus === "draft") {
          uiStatus = "Draft";
        } else if (rawStatus === "cancelled" || rawStatus === "canceled") {
          uiStatus = "Canceled";
        } else if (rawStatus === "rejected" || invStatus === "rejected" || invStatus === "declined") {
          uiStatus = "Rejected";
        } else if (rawStatus === "expired" || currentStatus === "expired") {
          uiStatus = "Expired";
        } else if (rawStatus === "completed" || currentStatus === "completed") {
          uiStatus = "Completed";
        } else if (rawStatus === "pending" || invStatus === "pending") {
          uiStatus = "Pending";
        } else if (rawStatus === "accepted" || invStatus === "accepted") {
          uiStatus = "Accepted";
        } else if (rawStatus === "ongoingevent" || rawStatus === "ongoing" || rawStatus === "upcoming" || currentStatus === "upcoming") {
          uiStatus = "Upcoming";
        }

        return {
          id: evt._id,
          title: evt.eventTitle || "Untitled Event",
          category: evt.eventType?.eventType || evt.eventCategory?.category || "Celebration",
          location: locationStr,
          img: evt.image || "",
          date: formattedMonthDay,
          filterDateStr: rawDateString,
          time: evt.eventStartTime || "",
          status: uiStatus,
          rawEvent: evt
        };
      });

      if (selectedDate) {
        mapped = mapped.filter((evt) => matchSelectedDate(evt, selectedDate));
      }

      if (selectedStatus && selectedStatus.trim() && selectedStatus.toLowerCase() !== "all") {
        const s = selectedStatus.toLowerCase();
        mapped = mapped.filter((evt) => {
          const evStatus = (evt.status || "").toLowerCase();
          if (s === "upcoming") return ["upcoming", "ongoing", "ongoingevent"].includes(evStatus);
          if (s === "completed") return evStatus === "completed";
          if (s === "accepted") return evStatus === "accepted";
          if (s === "pending") return evStatus === "pending";
          if (s === "cancelled" || s === "canceled") return ["cancelled", "canceled", "rejected", "declined"].includes(evStatus);
          return evStatus === s;
        });
      }

      setEvents(mapped);
    } catch (err) {
      setError(err.message || "Network error loading events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setEventDates([]);
      setCalendarSelectedDate("");
      setCalendarMonth(new Date());
      return;
    }

    // Default: fetch all events (both created and invited)
    fetchFilteredEvents("", "", "");
    fetchMyEventDates(token);
  }, [token, fetchMyEventDates, lang]);

  const handleApplyFilters = () => {
    fetchFilteredEvents(filterMyEvent, filterDate, filterStatus);
  };

  const handleCalendarDateClick = (dayKey) => {
    const chosenDate = calendarSelectedDate === dayKey ? "" : (dayKey || "");
    setCalendarSelectedDate(chosenDate);
    setFilterDate(chosenDate);
    fetchFilteredEvents(filterMyEvent, chosenDate, filterStatus);
  };

  const handleResetFilters = () => {
    setFilterMyEvent("");
    setFilterDate("");
    setFilterStatus("");
    setCalendarSelectedDate("");
    fetchFilteredEvents("", "", "");
  };

  const handleViewEventDetails = (evt) => {
    const rawEvent = evt.rawEvent;
    localStorage.setItem("event-details-back-url", "/events");
    localStorage.setItem("event-details-back-label", "Back to Events");
    router.push(`/event-details?id=${rawEvent._id || evt.id}`);
  };

  const checkEventAccess = (evt) => {
    if (!evt || !evt.rawEvent) return { hasAccess: false, reason: "Event details not found." };

    // Check if user is logged in
    const user = getUser();
    const currentUserId = user?._id || user?.id || "";

    // 1. Is the current user the Event Creator?
    const eventCreatorId = evt.rawEvent.userId?._id || evt.rawEvent.userId || evt.rawEvent.eventcreator?._id || "";
    if (currentUserId && eventCreatorId && String(eventCreatorId) === String(currentUserId)) {
      return { hasAccess: true, isCreator: true };
    }

    // 2. Check if the user is an accepted invitee via myInvitationStatus
    const invStatus = (evt.rawEvent.myInvitationStatus || "").toLowerCase();
    if (invStatus === "accepted") {
      return { hasAccess: true, isCreator: false };
    }

    // 3. Check inside invitedUsers array
    if (Array.isArray(evt.rawEvent.invitedUsers)) {
      const match = evt.rawEvent.invitedUsers.find(
        (u) => String(u.userId?._id || u.userId || u._id) === String(currentUserId)
      );
      if (match) {
        const status = (match.status || "").toLowerCase();
        if (status === "accepted") {
          return { hasAccess: true, isCreator: false };
        }
        if (status === "pending") {
          return { hasAccess: false, reason: "Your invitation is still pending. You can participate once you accept the invitation." };
        }
        if (status === "declined" || status === "rejected") {
          return { hasAccess: false, reason: "You have declined the invitation to this event." };
        }
      }
    }

    // 4. Check contactList (if contact has matching email or mobile)
    if (Array.isArray(evt.rawEvent.contactList)) {
      const match = evt.rawEvent.contactList.find(
        (c) => (currentUserId && String(c._id || c.userId) === String(currentUserId)) ||
          (user?.email && c.email && c.email.toLowerCase() === user.email.toLowerCase()) ||
          (user?.mobile && c.mobile && c.mobile === user.mobile)
      );
      if (match) {
        const status = (match.status || "").toLowerCase();
        if (status === "accepted" || status === "approved") {
          return { hasAccess: true, isCreator: false };
        }
        if (status === "pending" || status === "waiting") {
          return { hasAccess: false, reason: "Your invitation is pending. Please accept the invitation to access the group discussion." };
        }
      }
    }

    // 5. If event is Ongoing, Completed, Upcoming, or Accepted and no pending flag:
    const evStatus = (evt.status || "").toLowerCase();
    const rawEvtStatus = (evt.rawEvent?.status || "").toLowerCase();
    if (["accepted", "ongoing", "approved", "ongoingevent", "completed", "upcoming"].includes(evStatus) ||
      ["ongoingevent", "completed", "ongoing"].includes(rawEvtStatus)) {
      return { hasAccess: true, isCreator: false };
    }

    return { hasAccess: false, reason: "You can only view chat discussions once your invitation has been accepted." };
  };

  // Group Chat Fetch & Simulation Flow
  const handleOpenChat = async (evt, e) => {
    e.stopPropagation();
    const access = checkEventAccess(evt);

    if (!access.hasAccess) {
      setActiveChatEvent({
        ...evt,
        notAcceptedMessage: access.reason || "You can only view chat discussions once your invitation has been accepted."
      });
      setChatLoading(false);
      return;
    }

    setActiveChatEvent(evt);
    setChatLoading(true);
    setChatMode("members");
    setChatGroupData(null);

    try {
      const res = await getEventGroupChatApi(evt.id);
      if (res && res.status && res.data) {
        setChatGroupData(res.data);
      } else if (res && res.message && (res.message.includes("Access denied") || res.message.includes("invited"))) {
        setActiveChatEvent({
          ...evt,
          notAcceptedMessage: res.message
        });
        setChatLoading(false);
        return;
      }
    } catch (err) {
      console.error("Failed to retrieve live group chat:", err);
      if (err.message && (err.message.includes("Access denied") || err.message.includes("403"))) {
        setActiveChatEvent({
          ...evt,
          notAcceptedMessage: "Access denied. You must be the event creator or an accepted invitee."
        });
        setChatLoading(false);
        return;
      }
    } finally {
      setChatLoading(false);
    }

    // Populate simulated chat messages for the channel
    const guests = evt.rawEvent.contactList || [];
    const simulated = [
      {
        id: 1,
        sender: evt.rawEvent.eventcreator?.fullName || "Organizer",
        profilePic: evt.rawEvent.eventcreator?.profilePic,
        text: `Welcome everyone to "${evt.title}" group chat! Let me know if you need directions.`,
        time: "10:15 AM",
        isSelf: false
      },
      ...guests.slice(0, 2).map((g, index) => ({
        id: index + 2,
        sender: g.fullName || "Guest Partner",
        profilePic: g.profilePic,
        text: index === 0 ? "Looking forward to this! Count me in." : "Thanks for inviting! I will be attending.",
        time: "11:20 AM",
        isSelf: false
      }))
    ];
    setChatMessages(simulated);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: "You",
      profilePic: null,
      text: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSelf: true
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setNewMessage("");

    setTimeout(() => {
      const responses = [
        "Awesome!",
        "Thanks for the update!",
        "See you there!",
        "Perfect, sounds good!"
      ];
      const randomMsg = responses[Math.floor(Math.random() * responses.length)];
      const organizerName = activeChatEvent?.rawEvent.eventcreator?.fullName || "Organizer";

      const reply = {
        id: Date.now() + 1,
        sender: organizerName,
        profilePic: activeChatEvent?.rawEvent.eventcreator?.profilePic,
        text: randomMsg,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isSelf: false
      };
      setChatMessages((prev) => [...prev, reply]);
    }, 1200);
  };

  // Gallery Integration
  const handleOpenGallery = (evt, e) => {
    e.stopPropagation();
    const access = checkEventAccess(evt);

    if (!access.hasAccess) {
      setActiveGalleryEvent({
        ...evt,
        photos: [],
        notAcceptedMessage: access.reason || "You can only view event media files once your invitation has been accepted."
      });
      return;
    }

    setActiveGalleryEvent(evt);
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.trim().charAt(0).toUpperCase();
  };

  const getStatusBadge = (status = "") => {
    const s = status.toString().toLowerCase();
    if (s === "accepted" || s === "approved") {
      return <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1 fw-semibold" style={{ fontSize: "11px" }}>{t("events.statusAccepted")}</span>;
    }
    if (s === "pending" || s === "waiting for action" || s === "waiting") {
      return <span className="badge bg-warning-subtle text-warning rounded-pill px-2 py-1 fw-semibold" style={{ fontSize: "11px" }}>{t("events.statusPending")}</span>;
    }
    if (s === "rejected" || s === "cancelled" || s === "canceled" || s === "declined") {
      return <span className="badge bg-danger-subtle text-danger rounded-pill px-2 py-1 fw-semibold" style={{ fontSize: "11px" }}>{t("events.statusCancelled")}</span>;
    }
    if (s === "completed") {
      return <span className="badge bg-secondary-subtle text-secondary rounded-pill px-2 py-1 fw-semibold" style={{ fontSize: "11px" }}>{t("events.statusCompleted")}</span>;
    }
    if (s === "ongoingevent" || s === "ongoing" || s === "upcoming") {
      return <span className="badge bg-primary-subtle text-primary rounded-pill px-2 py-1 fw-semibold" style={{ fontSize: "11px" }}>{t("events.statusUpcoming")}</span>;
    }
    // Fallback display for dynamic status
    return <span className="badge bg-light text-dark border rounded-pill px-2 py-1 fw-semibold" style={{ fontSize: "11px", textTransform: "capitalize" }}>{status || t("nav.events")}</span>;
  };

  const getMemberInvitationStatus = (memberId) => {
    if (!activeChatEvent || !activeChatEvent.rawEvent) return null;
    if (Array.isArray(activeChatEvent.rawEvent.contactList)) {
      const match = activeChatEvent.rawEvent.contactList.find(c => c._id === memberId || c.userId === memberId);
      if (match && match.status) return match.status;
    }
    if (Array.isArray(activeChatEvent.rawEvent.invitedUsers)) {
      const match = activeChatEvent.rawEvent.invitedUsers.find(u => u.userId?._id === memberId || u.userId === memberId || u._id === memberId);
      if (match && match.status) return match.status;
    }
    return null;
  };

  return (
    <>
      <Header />
      <div className="wrapper">
        <div className="explore-events p-80 bg-light">
          <div className="container">
            {!token ? (
              <div className="row justify-content-center">
                <div className="col-lg-6 text-center py-5 bg-white rounded-4 border p-4 shadow-sm my-5">
                  <i className="bi bi-calendar-event text-primary mb-3" style={{ fontSize: "50px" }}></i>
                  <h4 className="fw-bold text-dark mb-2">{t("events.accessTitle")}</h4>
                  <p className="text-muted small mb-4">{t("events.accessSubtitle")}</p>
                  <Link href="/login" className="btn btn-primary rounded-pill px-5 py-2.5 fw-bold shadow">
                    {t("events.loginNow")}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="row">

                {/* Filter Sidebar - Left Column */}
                <div className="col-lg-3 col-md-4 mb-4">
                  <div className="sidebar bg-white p-4 border rounded-3 shadow-sm">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-funnel-fill text-primary"></i>
                        <h5 className="fw-bold text-dark m-0" style={{ fontSize: "16px" }}>{t("events.filterEvents")}</h5>
                      </div>
                      {(filterMyEvent || filterDate || filterStatus || calendarSelectedDate) && (
                        <button className="btn btn-link text-primary p-0 border-0 text-decoration-none small fw-bold" onClick={handleResetFilters}>
                          {t("events.resetAll")}
                        </button>
                      )}
                    </div>
                    <hr className="mt-1 mb-4" />

                    <div className="mb-3">
                      <label className="filter-label mb-2 fw-semibold text-dark small">{t("events.scope")}</label>
                      <select
                        className="form-select form-select-sm py-2"
                        value={filterMyEvent}
                        onChange={(e) => setFilterMyEvent(e.target.value)}
                      >
                        <option value="">{t("events.scopeAll")}</option>
                        <option value="true">{t("events.scopeMine")}</option>
                        <option value="false">{t("events.scopeInvited")}</option>
                      </select>
                    </div>

                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <label className="filter-label fw-semibold text-dark small m-0">{t("events.date")}</label>
                        {filterDate && (
                          <button
                            type="button"
                            className="btn btn-link text-danger p-0 border-0 text-decoration-none small"
                            style={{ fontSize: "12px" }}
                            onClick={() => {
                              setFilterDate("");
                              setCalendarSelectedDate("");
                              fetchFilteredEvents(filterMyEvent, "", filterStatus);
                            }}
                          >
                            {t("events.clearDate")}
                          </button>
                        )}
                      </div>
                      <input
                        type="date"
                        className="form-control form-control-sm py-2"
                        value={filterDate}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFilterDate(val);
                          setCalendarSelectedDate(val);
                        }}
                      />
                    </div>

                    <div className="mb-4">
                      <label className="filter-label mb-2 fw-semibold text-dark small">{t("events.statusLabel")}</label>
                      <select
                        className="form-select form-select-sm py-2"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                      >
                        <option value="">{t("events.allStatuses")}</option>
                        <option value="upcoming">{t("events.statusUpcoming")}</option>
                        <option value="completed">{t("events.statusCompleted")}</option>
                        <option value="accepted">{t("events.statusAcceptedRsvp")}</option>
                        <option value="pending">{t("events.statusPendingRsvp")}</option>
                        <option value="cancelled">{t("events.statusCancelled")}</option>
                      </select>
                    </div>

                    <button className="btn btn-primary w-100 rounded-2 py-2.5 fw-bold shadow-sm" onClick={handleApplyFilters}>
                      <i className="bi bi-search me-1.5"></i> {t("events.applyFilters")}
                    </button>
                  </div>
                </div>

                {/* Events Grid - Right Column */}
                <div className="col-lg-9 col-md-8">
                  <div className="bg-white border rounded-3 shadow-sm p-3 mb-4 mx-auto" style={{ width: "100%", maxWidth: "860px" }}>
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2 px-1">
                      <div className="d-flex flex-wrap align-items-center gap-2">
                        <i className="bi bi-calendar-week text-primary"></i>
                        <h6 className="fw-bold text-dark m-0 text-nowrap">{t("events.upcomingDates")}</h6>
                        {eventDates.length > 0 && (
                          <span className="badge bg-primary-subtle text-primary rounded-pill px-2 py-1 fw-semibold text-nowrap" style={{ fontSize: "11px" }}>
                            {eventDates.length} {eventDates.length === 1 ? t("events.eventScheduled") : t("events.eventsScheduled")}
                          </span>
                        )}
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        {calendarSelectedDate && (
                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm rounded-pill text-nowrap"
                            style={{ fontSize: "11px", lineHeight: 1.2, padding: "4px 10px" }}
                            onClick={() => {
                              setCalendarSelectedDate("");
                              setFilterDate("");
                              fetchFilteredEvents(filterMyEvent, "", filterStatus);
                            }}
                          >
                            <i className="bi bi-x-circle me-1"></i>
                            <span className="d-sm-none">{t("events.clear")}</span>
                            <span className="d-none d-sm-inline">{t("events.clearFilter")} ({calendarSelectedDate})</span>
                          </button>
                        )}
                        {calendarLoading && <span className="small text-muted">{t("events.loading")}</span>}
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-2 px-1 py-1 bg-light rounded-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-light border p-1 px-2.5 text-dark rounded-2"
                        onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
                        aria-label="Previous month"
                      >
                        <i className="fa-solid fa-chevron-left" style={{ fontSize: "12px" }}></i>
                      </button>
                      <div className="d-flex align-items-center gap-2">
                        <strong className="text-dark" style={{ fontSize: "0.95rem" }}>
                          {calendarMonth.toLocaleDateString(isArabic ? "ar-EG" : "en-US", { month: "long", year: "numeric" })}
                        </strong>
                        <button
                          type="button"
                          className="btn btn-link text-primary p-0 text-decoration-none fw-semibold"
                          style={{ fontSize: "11px" }}
                          onClick={() => setCalendarMonth(new Date())}
                        >
                          {t("events.today")}
                        </button>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-light border p-1 px-2.5 text-dark rounded-2"
                        onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
                        aria-label="Next month"
                      >
                        <i className="fa-solid fa-chevron-right" style={{ fontSize: "12px" }}></i>
                      </button>
                    </div>

                    <div className="row g-1 text-center small text-muted fw-semibold mb-1 px-1">
                      {(isArabic
                        ? ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]
                        : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                      ).map((day) => (
                        <div key={day} className="col-12" style={{ width: "14.28%", fontSize: "12px" }}>
                          {day}
                        </div>
                      ))}
                    </div>

                    <div className="row g-1 text-center px-1">
                      {calendarDays.map((day) => {
                        const isSelected = calendarSelectedDate === day.key;
                        const hasEvent = eventDateSet.has(day.key);

                        return (
                          <div key={day.key} className="col-12" style={{ width: "14.28%" }}>
                            <button
                              type="button"
                              onClick={() => day.isCurrentMonth && handleCalendarDateClick(day.key)}
                              disabled={!day.isCurrentMonth}
                              className="btn btn-sm mx-auto d-flex flex-column align-items-center justify-content-center position-relative"
                              style={{
                                height: "38px",
                                width: isSelected ? "46px" : "36px",
                                padding: 0,
                                background: isSelected
                                  ? "#2563eb"
                                  : hasEvent
                                    ? "#eff6ff"
                                    : "transparent",
                                color: isSelected
                                  ? "#ffffff"
                                  : hasEvent
                                    ? "#1d4ed8"
                                    : day.isCurrentMonth
                                      ? "#1f2937"
                                      : "#d1d5db",
                                border: isSelected
                                  ? "1px solid #1d4ed8"
                                  : hasEvent
                                    ? "1px solid #bfdbfe"
                                    : "1px solid transparent",
                                borderRadius: isSelected ? "12px" : "50%",
                                fontWeight: isSelected ? 700 : hasEvent ? 600 : 500,
                                opacity: 1,
                                boxShadow: isSelected ? "0 4px 10px rgba(37, 99, 235, 0.25)" : "none",
                                transition: "all 0.15s ease",
                                cursor: day.isCurrentMonth ? "pointer" : "default",
                              }}
                              title={hasEvent ? `Event scheduled on ${day.key}` : day.key}
                            >
                              <span style={{ fontSize: "13px", lineHeight: "1" }}>{day.date.getDate()}</span>
                              {hasEvent && !isSelected && (
                                <span
                                  style={{
                                    width: "4px",
                                    height: "4px",
                                    borderRadius: "50%",
                                    backgroundColor: "#2563eb",
                                    marginTop: "2px"
                                  }}
                                ></span>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {loading ? (
                    <BrandLoader label={t("events.loadingDirectory")} minHeight="260px" />
                  ) : error ? (
                    <div className="alert alert-danger border-0 rounded-3 p-3 text-center my-3" role="alert">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      {error}
                    </div>
                  ) : events.length === 0 ? (
                    <div className="text-center py-5 border rounded-3 bg-white shadow-sm p-4">
                      <i className="bi bi-calendar-x fs-1 text-muted mb-3 d-block"></i>
                      <h5 className="text-dark fw-bold mb-1">{t("events.noEventsFound")}</h5>
                      <p className="text-muted small">{t("events.noEventsMatch")}</p>
                    </div>
                  ) : (
                    <div className="row g-4 justify-content-start">
                      {events.map((evt) => (
                        <div key={evt.id} className="col-xl-4 col-lg-4 col-md-6 mb-4">
                          <div className="main-card h-100 d-flex flex-column justify-content-between overflow-hidden shadow-sm" style={{ cursor: "pointer" }} onClick={() => handleViewEventDetails(evt)}>

                            {/* Card Media Header */}
                            <div>
                              <div className="event-thumbnail" style={{ height: "180px", overflow: "hidden", position: "relative" }}>
                                <div className="thumbnail-img h-100 w-100">
                                  <SafeImage
                                    src={evt.img}
                                    alt={evt.title}
                                    className="w-100 h-100"
                                    style={{ objectFit: "cover" }}
                                    variant="event"
                                    fallbackLabel={evt.title}
                                    fallbackSubLabel={evt.category}
                                  />
                                </div>
                                <span className="bookmark-icon" title="Bookmark"></span>

                                {/* Floating Premium Chat and Gallery Action Buttons */}
                                {(() => {
                                  const { hasAccess } = checkEventAccess(evt);
                                  const isCompletedEvent = String(evt.status || "").toLowerCase() === "completed";
                                  return (
                                    <>
                                      {hasAccess && (
                                        <span
                                          className="position-absolute d-flex align-items-center justify-content-center bg-white rounded-circle shadow-sm border"
                                          style={{ left: "15px", top: "15px", width: "36px", height: "36px", cursor: "pointer", zIndex: 10 }}
                                          title="Event Chat"
                                          onClick={(e) => handleOpenChat(evt, e)}
                                        >
                                          <i className="bi bi-chat-dots-fill text-primary" style={{ fontSize: "15px" }}></i>
                                        </span>
                                      )}
                                      {hasAccess && isCompletedEvent && (
                                        <span
                                          className="position-absolute d-flex align-items-center justify-content-center bg-white rounded-circle shadow-sm border"
                                          style={{ left: "56px", top: "15px", width: "36px", height: "36px", cursor: "pointer", zIndex: 10 }}
                                          title="Event Gallery"
                                          onClick={(e) => handleOpenGallery(evt, e)}
                                        >
                                          <i className="bi bi-images text-success" style={{ fontSize: "15px" }}></i>
                                        </span>
                                      )}
                                    </>
                                  );
                                })()}
                              </div>

                              {/* Card Text Content */}
                              <div className="event-content p-3.5">
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                  <span className="text-muted small fw-bold text-uppercase" style={{ fontSize: "10px", letterSpacing: "0.5px" }}>
                                    {evt.category}
                                  </span>
                                  {getStatusBadge(evt.status)}
                                </div>
                                <h5 className="event-title fw-bold text-dark m-0 mb-3" style={{ fontSize: "16px", lineHeight: "1.4" }}>
                                  {evt.title}
                                </h5>
                                <div className="featuredeventcardtext card-text align-items-start mb-0">
                                  <i className="fa fa-map text-muted me-2 mt-1"></i>
                                  <span className="featuredeventlocation text-muted small" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                                    {evt.location}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Card Footer */}
                            <div className="event-footer border-top p-3 bg-white mt-auto">
                              <div className="event-timing m-0">
                                <div className="publish-date w-100 d-flex justify-content-between align-items-center">
                                  <span>
                                    <i className="fa-solid fa-calendar-day me-2"></i>
                                    {evt.date}
                                  </span>
                                  <span className="dot">
                                    <i className="fa-solid fa-circle"></i>
                                  </span>
                                  <span>{evt.time}</span>
                                  <span className="publish-time ms-auto">
                                    <i className="fa-solid fa-clock me-2"></i>
                                    {evt.duration}
                                  </span>
                                </div>
                              </div>
                            </div>

                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dynamic Chat / Members Modal */}
      {activeChatEvent && (
        <div className="modal fade show d-block" style={{ background: "rgba(5, 2, 62, 0.6)", backdropFilter: "blur(4px)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" style={{ maxWidth: "500px" }}>
            <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden" style={{ height: "550px" }}>

              {/* Header */}
              <div className="modal-header border-bottom py-3 px-4 d-flex justify-content-between align-items-center bg-primary text-white">
                <div className="d-flex align-items-center gap-2">
                  <div className="rounded-circle bg-white d-flex align-items-center justify-content-center" style={{ width: "35px", height: "35px" }}>
                    <i className="bi bi-chat-fill text-primary"></i>
                  </div>
                  <div>
                    <h6 className="fw-bold m-0 text-white line-clamp-1" style={{ fontSize: "15px", maxWidth: "260px" }}>
                      {activeChatEvent.title}
                    </h6>
                    <span className="small text-white opacity-75" style={{ fontSize: "10px" }}>
                      {chatMode === "members" ? t("events.groupMembers") : t("events.groupChat")}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn text-white border-0 p-0"
                  onClick={() => setActiveChatEvent(null)}
                  style={{ background: "none", fontSize: "18px", color: "#fff", cursor: "pointer", opacity: 0.8 }}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>

              {/* Modal Body */}
              <div className="modal-body p-3 bg-light d-flex flex-column gap-3 overflow-y-auto" style={{ height: "380px" }}>
                {activeChatEvent.notAcceptedMessage ? (
                  <div className="text-center py-5 px-3">
                    <i className="bi bi-lock-fill fs-1 text-warning mb-3 d-block"></i>
                    <h5 className="fw-bold text-dark mb-2">{t("events.invitationPending")}</h5>
                    <p className="text-muted small mb-0">{activeChatEvent.notAcceptedMessage}</p>
                  </div>
                ) : chatLoading ? (
                  <BrandLoader size={52} label={t("events.retrievingMembers")} minHeight="220px" />
                ) : chatMode === "members" ? (
                  /* Render List of Members & Group Chat Button */
                  <div className="d-flex flex-column h-100 justify-content-between">
                    <div>
                      <h6 className="fw-bold text-dark mb-3" style={{ fontSize: "14px" }}>{t("events.membersList")}</h6>

                      <div className="d-flex flex-column gap-2">
                        {chatGroupData && Array.isArray(chatGroupData.members) && chatGroupData.members.length > 0 ? (
                          chatGroupData.members.map((member) => (
                            <div key={member._id} className="d-flex align-items-center justify-content-between p-2 bg-white rounded-3 border">
                              <div className="d-flex align-items-center gap-3 overflow-hidden">
                                <div className="flex-shrink-0">
                                  {member.profilePic ? (
                                    <img
                                      src={member.profilePic}
                                      alt={member.fullName}
                                      className="rounded-circle object-fit-cover"
                                      style={{ width: "40px", height: "40px" }}
                                    />
                                  ) : (
                                    <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold" style={{ width: "40px", height: "40px", fontSize: "14px" }}>
                                      {getInitials(member.fullName)}
                                    </div>
                                  )}
                                </div>
                                <div className="overflow-hidden">
                                  <p className="text-dark fw-bold m-0 small text-truncate">{member.fullName}</p>
                                  <span className="text-muted small text-truncate d-block" style={{ fontSize: "11px" }}>{member.email}</span>
                                </div>
                              </div>
                              <div className="flex-shrink-0">
                                {getMemberInvitationStatus(member._id) === "accepted" && (
                                  <span className="badge bg-success-subtle text-success rounded-pill px-2.5 py-1.5 fw-bold text-uppercase" style={{ fontSize: "9px" }}>{t("events.statusAccepted")}</span>
                                )}
                                {getMemberInvitationStatus(member._id) === "pending" && (
                                  <span className="badge bg-warning-subtle text-warning rounded-pill px-2.5 py-1.5 fw-bold text-uppercase" style={{ fontSize: "9px" }}>{t("events.statusPending")}</span>
                                )}
                                {getMemberInvitationStatus(member._id) === "not_invited" && (
                                  <span className="badge bg-secondary-subtle text-secondary rounded-pill px-2.5 py-1.5 fw-bold text-uppercase" style={{ fontSize: "9px" }}>{t("events.notInvited")}</span>
                                )}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-4 bg-white rounded-3 border">
                            <i className="bi bi-people fs-4 text-muted mb-2 d-block"></i>
                            <p className="text-muted small mb-0">{t("events.noMembers")}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Group Chat Trigger Button */}
                    <button
                      type="button"
                      className="btn btn-primary w-100 rounded-pill py-2.5 fw-bold mt-4 shadow"
                      disabled={!chatGroupData?._id}
                      onClick={() => {
                        if (chatGroupData?._id) {
                          router.push(`/chat?chatId=${chatGroupData._id}&eventName=${encodeURIComponent(activeChatEvent.title)}&eventId=${activeChatEvent.id}`);
                        }
                      }}
                    >
                      <i className="bi bi-chat-text-fill me-2"></i>
                      {t("events.groupChat")}
                    </button>
                  </div>
                ) : (
                  /* Render Messages Conversation Grid */
                  <>
                    <button className="btn btn-sm btn-link text-primary align-self-start p-0 border-0 text-decoration-none fw-bold small mb-2" onClick={() => setChatMode("members")}>
                      <i className="bi bi-arrow-left me-1"></i> {t("events.backToMembers")}
                    </button>
                    <div className="d-flex flex-column gap-3">
                      {chatMessages.map((msg) => (
                        <div key={msg.id} className={`d-flex gap-2.5 ${msg.isSelf ? "justify-content-end flex-row-reverse" : "justify-content-start"}`}>
                          {!msg.isSelf && (
                            <div className="flex-shrink-0">
                              <img
                                src={msg.profilePic || "https://st2.depositphotos.com/1006318/5909/v/450/depositphotos_59094701-stock-illustration-businessman-profile-icon.jpg"}
                                alt={msg.sender}
                                className="rounded-circle object-fit-cover"
                                style={{ width: "32px", height: "32px" }}
                              />
                            </div>
                          )}
                          <div style={{ maxWidth: "75%" }}>
                            {!msg.isSelf && <div className="text-muted fw-semibold mb-0.5 ps-1" style={{ fontSize: "11px" }}>{msg.sender}</div>}
                            <div className={`p-3 rounded-4 shadow-sm border-0 ${msg.isSelf ? "bg-primary text-white" : "bg-white text-dark"}`} style={{ fontSize: "13px", borderRadius: msg.isSelf ? "20px 20px 4px 20px" : "20px 20px 20px 4px" }}>
                              <p className="m-0" style={{ lineHeight: "1.4" }}>{msg.text}</p>
                            </div>
                            <div className={`text-muted mt-1 px-1 small ${msg.isSelf ? "text-end" : ""}`} style={{ fontSize: "10px" }}>{msg.time}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Message Input Footer (Conversation Mode Only) */}
              {chatMode === "conversation" && !chatLoading && (
                <form className="modal-footer p-2 bg-white border-top d-flex gap-2 align-items-center" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    className="form-control rounded-pill px-3 py-2"
                    placeholder={t("events.typeMessage")}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    style={{ fontSize: "13px" }}
                  />
                  <button type="submit" className="btn btn-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: "38px", height: "38px" }}>
                    <i className="bi bi-send-fill" style={{ fontSize: "14px" }}></i>
                  </button>
                </form>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Photo Gallery Modal */}
      {activeGalleryEvent && (
        <EventMediaModal
          activeGalleryEvent={activeGalleryEvent}
          onClose={() => setActiveGalleryEvent(null)}
        />
      )}
      <Footer />
    </>
  );
}
