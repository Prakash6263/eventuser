"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";
import SafeImage from "../components/SafeImage";
import UserSidebarMenu from "../components/UserSidebarMenu";
import BrandLoader from "../components/BrandLoader";
import { authService } from "../services/authService";
import {
  getMyCreatedEventsApi,
  getMyJoinedEventsApi,
  getMyInvitationsApi,
} from "../services/eventApi";
import { getReservationDetailsApi } from "../services/reservationApi";
import { useLanguage } from "../context/LanguageContext";

export default function UserDashboardPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [profile, setProfile] = useState(null);
  const [events, setEvents] = useState([]);
  const [reservationsCount, setReservationsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const localUser = authService.getUser();
        if (localUser) {
          setProfile(localUser);
        }

        const [profRes, createdRes, joinedRes, invitationsRes, resvRes] = await Promise.all([
          authService.getUserProfile().catch(() => null),
          getMyCreatedEventsApi().catch(() => null),
          getMyJoinedEventsApi().catch(() => null),
          getMyInvitationsApi().catch(() => null),
          getReservationDetailsApi().catch(() => null),
        ]);

        if (profRes?.status && profRes?.user) {
          setProfile(profRes.user);
        }

        const mergedMap = new Map();
        const addEvents = (list) => {
          if (!Array.isArray(list)) return;
          list.forEach((evt) => {
            const id = String(evt?._id || evt?.id || "");
            if (!id) return;
            const prev = mergedMap.get(id) || {};
            mergedMap.set(id, { ...prev, ...evt });
          });
        };

        if (createdRes?.status && Array.isArray(createdRes.data)) addEvents(createdRes.data);
        if (joinedRes?.status && Array.isArray(joinedRes.data)) addEvents(joinedRes.data);
        if (invitationsRes?.status && Array.isArray(invitationsRes.data)) addEvents(invitationsRes.data);

        setEvents(Array.from(mergedMap.values()));

        const rawResv = Array.isArray(resvRes?.data) ? resvRes.data : [];
        setReservationsCount(rawResv.length);
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const parseEventDate = (val) => {
    if (!val) return null;
    const str = String(val).trim();
    const dmy = str.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
    if (dmy) {
      const d = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
      return isNaN(d.getTime()) ? null : d;
    }
    const parsed = new Date(str);
    return isNaN(parsed.getTime()) ? null : new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  };

  const todayStart = (() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  })();

  const totalEvents = events.length;
  const inactiveStatuses = new Set(["completed", "cancelled", "canceled", "rejected", "draft", "expired"]);

  const upcomingEvents = events
    .filter((e) => {
      const st = String(e.status || e.eventStatus || "").toLowerCase();
      if (inactiveStatuses.has(st)) return false;
      const d = parseEventDate(e.eventDate || e.date);
      return d ? d >= todayStart : false;
    })
    .sort((a, b) => {
      const da = parseEventDate(a.eventDate || a.date)?.getTime() || 0;
      const db = parseEventDate(b.eventDate || b.date)?.getTime() || 0;
      return da - db;
    });

  const completedEvents = events.filter((e) => {
    const st = String(e.status || e.eventStatus || "").toLowerCase();
    if (st === "completed") return true;
    if (st === "cancelled" || st === "canceled" || st === "rejected" || st === "draft") return false;
    const d = parseEventDate(e.eventDate || e.date);
    return d ? d < todayStart : false;
  });

  const safeText = (val, fallback = "") => {
    if (!val) return fallback;
    if (typeof val === "string") return val.trim() || fallback;
    if (typeof val === "number") return String(val);
    if (typeof val === "object") {
      return (
        safeText(
          val.name || val.category || val.title || val.label || val.fullAddress || val.city,
          fallback
        )
      );
    }
    return fallback;
  };

  const displayEvents = upcomingEvents.slice(0, 6);
  const firstName = safeText(profile?.fullName || profile?.name, "User").split(" ")[0];

  const formatDate = (val) => {
    if (!val) return "Date TBD";
    const str = String(val);
    const parts = str.split("-");
    if (parts.length === 3 && parts[0].length <= 2) {
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const mIdx = parseInt(parts[1], 10) - 1;
      return `${parts[0]} ${monthNames[mIdx] || parts[1]} ${parts[2]}`;
    }
    const d = new Date(val);
    if (isNaN(d.getTime())) return str;
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
  };

  return (
    <>
      <Header />
      <div className="wrapper">
        <div className="hero-banner pb-5 pt-5">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-xl-8 col-lg-8 col-md-10">
                <div className="hero-banner-content">
                  <h2>{t("dash.title", "Dashboard")}</h2>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="event-dt-block p-80">
          <div className="container">
            <div className="row">
              {/* Profile Sidebar */}
              <div className="col-lg-3 d-none d-lg-block">
                <div className="user-profile-sidebar">
                  <div className="user-profile-sidebar-top">
                    <div
                      className="user-profile-img"
                      style={{
                        width: "90px",
                        height: "90px",
                        borderRadius: "50%",
                        overflow: "hidden",
                        margin: "0 auto 12px",
                        border: "3px solid var(--primary, #635bff)",
                        boxShadow: "0 4px 12px rgba(99, 91, 255, 0.15)",
                      }}
                    >
                      <SafeImage
                        alt="Profile avatar"
                        src={profile?.profilePic || "images/05.jpg"}
                        variant="profile"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <h5 className="fw-bold mb-1">{profile?.fullName || "User Profile"}</h5>
                  </div>
                  <UserSidebarMenu />
                </div>
              </div>

              {/* Dashboard Main Content */}
              <div className="col-lg-9">
                <div className="user-profile-wrapper">
                  <div className="welcome-section flex-wrap gap-3">
                    <div>
                      <h2>{t("dash.welcome", "Welcome back")}, {firstName} 👋</h2>
                      <p>{t("home.heroSubtitle", "Discover upcoming events and manage your reservations.")}</p>
                    </div>
                    <Link href="/create-event" className="btn btn-primary">
                      <i className="fa fa-plus me-2"></i>
                      {t("nav.createEvent", "Create Event")}
                    </Link>
                  </div>

                  {/* STATISTICS */}
                  <div className="row g-4">
                    <div className="col-6 col-xl-3">
                      <div className="stat-card">
                        <div className="stat-icon">
                          <i className="fa fa-calendar"></i>
                        </div>
                        <h3>{String(totalEvents).padStart(2, "0")}</h3>
                        <p>{t("dash.totalEvents", "Total Events")}</p>
                      </div>
                    </div>

                    <div className="col-6 col-xl-3">
                      <div className="stat-card">
                        <div className="stat-icon">
                          <i className="fa fa-calendar-check"></i>
                        </div>
                        <h3>{String(upcomingEvents.length).padStart(2, "0")}</h3>
                        <p>{t("dash.upcomingEvents", "Upcoming Events")}</p>
                      </div>
                    </div>

                    <div className="col-6 col-xl-3">
                      <div className="stat-card">
                        <div className="stat-icon">
                          <i className="fa fa-ticket"></i>
                        </div>
                        <h3>{String(reservationsCount).padStart(2, "0")}</h3>
                        <p>{t("dash.reservations", "Reservations")}</p>
                      </div>
                    </div>

                    <div className="col-6 col-xl-3">
                      <div className="stat-card">
                        <div className="stat-icon">
                          <i className="fa fa-check-circle"></i>
                        </div>
                        <h3>{String(completedEvents.length).padStart(2, "0")}</h3>
                        <p>{t("tab.Completed", "Completed Events")}</p>
                      </div>
                    </div>
                  </div>

                  {/* UPCOMING EVENTS */}
                  <div className="section-header">
                    <h4>{t("events.upcoming", "Upcoming Events")}</h4>
                    <Link href="/my-events" className="view-all">
                      {t("dash.viewAll", "View All")}
                      <i className="bi bi-arrow-right ms-1"></i>
                    </Link>
                  </div>

                  {loading ? (
                    <BrandLoader label={t("common.loading", "Loading dashboard events...")} minHeight="260px" />
                  ) : displayEvents.length === 0 ? (
                    <div className="empty-state d-block">
                      <i className="bi bi-calendar-x d-block"></i>
                      <h5>No upcoming events</h5>
                      <p>Create your first event or check back later.</p>
                    </div>
                  ) : (
                    <div className="row g-4">
                      {displayEvents.map((evt) => {
                        const evtId = evt._id || evt.id;
                        const categoryName = safeText(
                          evt.eventType || evt.category || evt.eventCategory,
                          "Event"
                        );
                        const venue = safeText(
                          evt.address?.city || evt.address?.fullAddress || evt.address || evt.location || evt.venue,
                          "Location TBD"
                        );
                        const titleText = safeText(evt.title || evt.eventTitle, "Untitled Event");
                        const rawStatus = safeText(evt.status || evt.eventStatus, "Upcoming");
                        const statusText = rawStatus.toLowerCase() === "ongoingevent" ? "Upcoming" : rawStatus;

                        return (
                          <div
                            key={evtId}
                            className="col-md-6 col-xl-4 event-item"
                            onClick={() => router.push(`/event-details?id=${evtId}`)}
                            style={{ cursor: "pointer" }}
                          >
                            <div className="event-card">
                              <div className="event-image">
                                <SafeImage
                                  src={evt.image || evt.eventImage || evt.coverPhoto}
                                  alt={titleText}
                                  variant="event"
                                  fallbackLabel={titleText}
                                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                                <span className="event-status">
                                  {statusText}
                                </span>
                              </div>
                              <div className="event-body">
                                <div className="event-category">{categoryName}</div>
                                <h5 className="text-truncate">{titleText}</h5>
                                <div className="event-meta">
                                  <i className="bi bi-calendar3"></i>
                                  {formatDate(evt.eventDate || evt.date)}
                                </div>
                                <div className="event-meta text-truncate">
                                  <i className="bi bi-geo-alt"></i>
                                  {venue}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
