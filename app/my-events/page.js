"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";
import SafeImage from "../components/SafeImage";
import UserSidebarMenu from "../components/UserSidebarMenu";
import BrandLoader from "../components/BrandLoader";
import { getMyCreatedEventsApi, getMyJoinedEventsApi, getMyInvitationsApi } from "../services/eventApi";
import { authService } from "../services/authService";
import { useLanguage } from "../context/LanguageContext";

export default function MyEventsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("All");
  const [moreOpen, setMoreOpen] = useState(false);
  const moreMenuRef = useRef(null);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        // Fetch user profile
        let currentUserId = "";
        let currentUserName = "";
        const profRes = await authService.getUserProfile();
        if (profRes && profRes.status && profRes.user) {
          setProfile(profRes.user);
          currentUserId = String(profRes.user._id || profRes.user.id || "");
          currentUserName = profRes.user.fullName || profRes.user.name || "";
        } else {
          const localUser = authService.getUser();
          if (localUser) {
            setProfile(localUser);
            currentUserId = String(localUser._id || localUser.id || "");
            currentUserName = localUser.fullName || localUser.name || "";
          }
        }

        // Fetch created events, joined events, and invitations in parallel
        const [createdRes, joinedRes, invitationsRes] = await Promise.all([
          getMyCreatedEventsApi().catch(() => null),
          getMyJoinedEventsApi().catch(() => null),
          getMyInvitationsApi().catch(() => null),
        ]);

        const mergedMap = new Map();

        const addEventsToMap = (list, sourceType) => {
          if (!Array.isArray(list)) return;
          list.forEach((evt) => {
            const id = String(evt._id || evt.id || "");
            if (!id) return;
            const existing = mergedMap.get(id);
            const enriched = {
              ...evt,
              _isCreatedByMe: existing?._isCreatedByMe || sourceType === "created",
            };
            if (sourceType === "joined" && !enriched.myInvitationStatus) {
              enriched.myInvitationStatus = "accepted";
            }
            if (!enriched.myInvitationStatus && currentUserId && Array.isArray(evt.invitedUsers)) {
              const myEntry = evt.invitedUsers.find((inv) => {
                const uId = inv?.userId?._id || inv?.userId;
                return uId && String(uId) === currentUserId;
              });
              if (myEntry?.status) {
                enriched.myInvitationStatus = myEntry.status;
              }
            }
            mergedMap.set(id, { ...(existing || {}), ...enriched });
          });
        };

        if (createdRes?.status && Array.isArray(createdRes.data)) {
          addEventsToMap(createdRes.data, "created");
        }
        if (joinedRes?.status && Array.isArray(joinedRes.data)) {
          addEventsToMap(joinedRes.data, "joined");
        }
        if (invitationsRes?.status && Array.isArray(invitationsRes.data)) {
          addEventsToMap(invitationsRes.data, "invitation");
        }

        const combinedList = Array.from(mergedMap.values());
        if (combinedList.length > 0 || createdRes?.status || joinedRes?.status || invitationsRes?.status) {
          // Map backend events to UI structure
          const mapped = combinedList.map((evt) => {
            // Date parsing & formatting
            let formattedDate = "";
            try {
              if (evt.eventDate) {
                const parts = evt.eventDate.split('-');
                if (parts.length === 3) {
                  // Format: DD-MM-YYYY (e.g. 05-08-2026)
                  const day = parts[0];
                  const monthIndex = parseInt(parts[1]) - 1;
                  const year = parts[2];

                  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                  const monthStr = monthNames[monthIndex] || parts[1];
                  const timePart = evt.eventStartTime || "";
                  formattedDate = `${day} ${monthStr} ${year} | ${timePart}`;
                } else {
                  const d = new Date(evt.eventDate);
                  if (!isNaN(d.getTime())) {
                    const options = { month: "short", day: "numeric", year: "numeric" };
                    const datePart = d.toLocaleDateString("en-US", options);
                    const timePart = evt.eventStartTime || "";
                    formattedDate = `${datePart} | ${timePart}`;
                  } else {
                    formattedDate = `${evt.eventDate || ""} | ${evt.eventStartTime || ""}`;
                  }
                }
              }
            } catch (e) {
              formattedDate = `${evt.eventDate || ""} | ${evt.eventStartTime || ""}`;
            }

            // Location formatting
            let locationStr = "Location TBD";
            if (evt.serviceLocationId) {
              const addrName = evt.serviceLocationId.addressName || "";
              const addr = evt.serviceLocationId.address || "";
              locationStr = addrName && addr ? `${addrName} - ${addr}` : (addr || addrName || "At a participating restaurant");
            } else if (evt.placeId?.preferences) {
              locationStr = evt.placeId.preferences;
            }

            // Status mapping to "Pending" | "Accepted" | "Rejected" | "Draft" | "Upcoming" | "Completed" | "Expired" | "Canceled"
            let uiStatus = "Upcoming";
            let badgeClass = "bg-info text-dark";
            const rawStatus = (evt.status || "").toLowerCase();
            const currentStatus = (evt.eventCurrentStatus || "").toLowerCase();
            const invStatus = (evt.myInvitationStatus || "").toLowerCase();

            if (rawStatus === "draft") {
              uiStatus = "Draft";
              badgeClass = "bg-secondary";
            } else if (rawStatus === "cancelled" || rawStatus === "canceled") {
              uiStatus = "Canceled";
              badgeClass = "bg-danger";
            } else if (rawStatus === "expired" || currentStatus === "expired") {
              uiStatus = "Expired";
              badgeClass = "bg-dark";
            } else if (rawStatus === "completed" || currentStatus === "completed") {
              uiStatus = "Completed";
              badgeClass = "bg-secondary";
            } else if (!evt._isCreatedByMe && (invStatus === "accepted" || rawStatus === "accepted")) {
              uiStatus = "Accepted";
              badgeClass = "bg-success";
            } else if (!evt._isCreatedByMe && (invStatus === "rejected" || invStatus === "declined" || rawStatus === "rejected")) {
              uiStatus = "Rejected";
              badgeClass = "bg-danger";
            } else if (!evt._isCreatedByMe && invStatus === "pending") {
              uiStatus = "Pending";
              badgeClass = "bg-warning text-dark";
            } else if (rawStatus === "rejected" || invStatus === "rejected" || invStatus === "declined") {
              uiStatus = "Rejected";
              badgeClass = "bg-danger";
            } else if (rawStatus === "accepted" || invStatus === "accepted") {
              uiStatus = "Accepted";
              badgeClass = "bg-success";
            } else if (rawStatus === "pending" || invStatus === "pending") {
              uiStatus = "Pending";
              badgeClass = "bg-warning text-dark";
            } else if (rawStatus === "ongoingevent" || rawStatus === "ongoing" || rawStatus === "upcoming" || currentStatus === "upcoming") {
              uiStatus = "Upcoming";
              badgeClass = "bg-info text-dark";
            }

            let resolvedImg = evt.image || "";
            if (resolvedImg && !resolvedImg.startsWith("http") && !resolvedImg.startsWith("/")) {
              resolvedImg = `https://eventuna.com/api/event/${resolvedImg}`;
            }

            const resolvedOrganizer =
              evt.eventcreator?.fullName ||
              evt.eventcreator?.name ||
              evt.eventCreator?.fullName ||
              evt.eventCreator?.name ||
              evt.userId?.fullName ||
              evt.userId?.name ||
              evt.creator?.fullName ||
              evt.creator?.name ||
              evt.organizerName ||
              (evt.sourceType === "created" ? (currentUserName || "You") : "Event Organizer");

            return {
              id: evt._id,
              title: evt.eventTitle || "Untitled Event",
              date: formattedDate,
              location: locationStr,
              organizer: resolvedOrganizer,
              status: uiStatus,
              badgeClass: badgeClass,
              img: resolvedImg,
              rawEvent: evt,
            };
          });
          setEvents(mapped);
        } else {
          setError(createdRes?.message || joinedRes?.message || "Failed to load events.");
        }
      } catch (err) {
        console.error("Failed loading data:", err);
        setError(err.message || "An error occurred while fetching events.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const handleViewDetails = (rawEvent) => {
    const targetId = rawEvent?._id || rawEvent?.id || rawEvent?.eventId || rawEvent?.rawEvent?._id || rawEvent?.rawEvent?.id;
    if (!targetId) return;
    localStorage.setItem("event-details-back-url", "/my-events");
    localStorage.setItem("event-details-back-label", "Back to My Events");
    router.push(`/event-details?id=${targetId}`);
  };

  const filteredEvents =
    activeTab === "All" ? events : events.filter((evt) => evt.status === activeTab);

  return (
    <>
      <Header />
      <div className="wrapper">
        <div className="hero-banner py-4 py-md-5">
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-xl-8 col-lg-8 col-md-10">
                <div className="hero-banner-content text-center">
                  <h2 className="fw-bold mb-0">{t("profile.myAccount")}</h2>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="event-dt-block py-4 py-md-5">
          <div className="container">
            <div className="row">
              {/* Sidebar Navigation (Desktop only) */}
              <div className="col-lg-3 mb-4 mb-lg-0 d-none d-lg-block">
                <div className="user-profile-sidebar border p-3 p-md-4 bg-white rounded-3 shadow-sm mb-4">
                  <div className="user-profile-sidebar-top text-center mb-4">
                    <div className="user-profile-img position-relative d-inline-block mb-3">
                      <SafeImage
                        alt="Profile avatar"
                        src={profile?.profilePic || "https://st2.depositphotos.com/1006318/5909/v/450/depositphotos_59094701-stock-illustration-businessman-profile-icon.jpg"}
                        variant="profile"
                        className="rounded-circle border"
                        width="100"
                        height="100"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                    <h5 className="fw-bold">{profile?.fullName || t("common.loading")}</h5>
                  </div>
                  <UserSidebarMenu />
                </div>
              </div>

              {/* My Events Cards Timeline */}
              <div className="col-lg-9">
                <div className="user-profile-wrapper border p-3 p-md-4 bg-white rounded-3 shadow-sm">
                  {/* Sticky Filter Header on Scroll */}
                  <div className="sticky-filter-header bg-white pb-3 mb-4 border-bottom">
                    <div className="d-flex flex-column gap-3">
                      <div className="d-flex align-items-center justify-content-between">
                        <h4 className="user-profile-card-title fw-bold m-0 text-nowrap" style={{ fontSize: "19px" }}>
                          {t("events.myEvents")}
                        </h4>
                        <span className="text-muted small">{filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}</span>
                      </div>
                      {/* Status Tabs Filter + 3-Dot Overflow Dropdown */}
                      <div className="d-flex align-items-center justify-content-between w-100" style={{ gap: "8px" }}>
                        <div
                          className="d-flex align-items-center flex-nowrap overflow-x-auto py-1 no-scrollbar"
                          style={{
                            gap: "8px",
                            minWidth: 0,
                            WebkitOverflowScrolling: "touch",
                            scrollbarWidth: "none",
                          }}
                        >
                          {["All", "Pending", "Accepted", "Upcoming", "Completed"].map((tab) => (
                            <button
                              key={tab}
                              type="button"
                              className={`btn btn-sm rounded-pill fw-semibold flex-shrink-0 transition shadow-xs ${
                                activeTab === tab
                                  ? "btn-primary text-white"
                                  : "btn-outline-secondary text-secondary bg-light-subtle"
                              }`}
                              style={{ fontSize: "12.5px", whiteSpace: "nowrap", padding: "6px 14px" }}
                              onClick={() => {
                                setActiveTab(tab);
                                setMoreOpen(false);
                              }}
                            >
                              {t(`tab.${tab}`, tab)}
                            </button>
                          ))}
                        </div>

                        {/* 3-Dot Overflow Menu */}
                        <div ref={moreMenuRef} className="position-relative flex-shrink-0">
                          {(() => {
                            const overflowTabs = ["Rejected", "Draft", "Expired", "Canceled"];
                            const isOverflowActive = overflowTabs.includes(activeTab);
                            return (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setMoreOpen((prev) => !prev)}
                                  className={`btn btn-sm rounded-pill fw-semibold d-inline-flex align-items-center shadow-xs ${
                                    isOverflowActive
                                      ? "btn-primary text-white"
                                      : "btn-outline-secondary text-secondary bg-light-subtle"
                                  }`}
                                  style={{ fontSize: "12.5px", padding: "6px 12px", gap: "6px", whiteSpace: "nowrap" }}
                                  aria-expanded={moreOpen}
                                  title="More status filters"
                                >
                                  <i className="bi bi-three-dots"></i>
                                  {isOverflowActive && <span>{t(`tab.${activeTab}`, activeTab)}</span>}
                                </button>

                                {moreOpen && (
                                  <div
                                    className="position-absolute end-0 mt-2 bg-white border rounded-3 shadow-lg py-1"
                                    style={{ minWidth: "160px", zIndex: 1030, borderColor: "#e2e8f0" }}
                                  >
                                    {overflowTabs.map((tab) => (
                                      <button
                                        key={tab}
                                        type="button"
                                        onClick={() => {
                                          setActiveTab(tab);
                                          setMoreOpen(false);
                                        }}
                                        className={`dropdown-item d-flex align-items-center justify-content-between px-3 py-2 small fw-semibold ${
                                          activeTab === tab ? "text-primary bg-primary-subtle" : "text-dark"
                                        }`}
                                      >
                                        <span>{t(`tab.${tab}`, tab)}</span>
                                        {activeTab === tab && <i className="bi bi-check2"></i>}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="user-profile-form">
                    {loading ? (
                      <BrandLoader label={t("common.loading")} minHeight="260px" />
                    ) : error ? (
                      <div className="alert alert-danger text-center my-3" role="alert">
                        <i className="fa-solid fa-triangle-exclamation me-2"></i>
                        {error}
                      </div>
                    ) : filteredEvents.length === 0 ? (
                      <div className="text-center py-5">
                        <i className="fa-solid fa-calendar-xmark fs-2 text-muted mb-2"></i>
                        <p className="text-muted mb-0">{t("events.noneMatching")}</p>
                      </div>
                    ) : (
                      <div className="row g-4">
                        {filteredEvents.map((evt) => (
                          <div key={evt.id} className="col-12 col-md-6 col-lg-4">
                            <div
                              className="event-card border rounded-3 overflow-hidden shadow-sm bg-white h-100 d-flex flex-column hover-shadow transition"
                              style={{ cursor: "pointer" }}
                              onClick={() => handleViewDetails(evt)}
                            >
                              <SafeImage
                                src={evt.img}
                                className="event-img w-100 object-fit-cover"
                                alt={evt.title}
                                height="150"
                                variant="event"
                                fallbackLabel={evt.title}
                                fallbackSubLabel={evt.status}
                              />
                              <div className="p-3 d-flex flex-column flex-grow-1">
                                <h5 className="fw-bold text-dark text-truncate mb-2">{evt.title}</h5>
                                <p className="small text-muted mb-1">
                                  <i className="fa fa-calendar me-2"></i>
                                  {evt.date}
                                </p>
                                <p className="small text-muted mb-1 text-truncate">
                                  <i className="fa fa-map-marker me-2"></i>
                                  {evt.location}
                                </p>
                                <p className="small text-muted mb-3 text-truncate">
                                  <i className="fa fa-user-circle me-2"></i>
                                  {evt.organizer}
                                </p>
                                <div className="mt-auto d-flex justify-content-between align-items-center">
                                  <span className={`badge ${evt.badgeClass} px-2 py-1`}>
                                    {evt.status}
                                  </span>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-primary rounded-pill px-3 fw-semibold"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleViewDetails(evt);
                                    }}
                                    style={{ fontSize: "12px", background: "#4f46e5", border: "none" }}
                                  >
                                    Detail
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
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
