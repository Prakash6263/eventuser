"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authService } from "../services/authService";
import { useLanguage } from "../context/LanguageContext";

export default function UserSidebarMenu() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const items = [
    { href: "/dashboard", label: "Dashboard", icon: "bi-speedometer2" },
    { href: "/my-events", label: t("nav.myEvents"), icon: "bi-grid-fill" },
    { href: "/user-profile", label: t("profile.title"), icon: "bi-person-fill" },
    {
      href: "/my-reservations",
      label: t("nav.myReservations"),
      icon: "bi-calendar-event-fill",
      match: (p) => p === "/my-reservations" || p === "/reservation-details",
    },
    { href: "/notifications", label: t("notif.title"), icon: "bi-bell-fill" },
    { href: "/user-profile?tab=password", label: t("profile.changePassword"), icon: "bi-key-fill" },
  ];

  return (
    <ul className="user-profile-sidebar-list list-unstyled m-0">
      {items.map((item) => {
        const isActive = item.match ? item.match(pathname) : pathname === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className={isActive ? "active" : ""}
              style={isActive ? { color: "#fff" } : undefined}
            >
              <i
                className={`bi ${item.icon} me-2 ${isActive ? "" : "text-primary"}`}
                style={isActive ? { color: "#fff" } : undefined}
              ></i>{" "}
              {item.label}
            </Link>
          </li>
        );
      })}
      <li>
        <Link href="/login" onClick={() => authService.logout && authService.logout()}>
          <i className="bi bi-box-arrow-right me-2 text-danger"></i> {t("nav.logout")}
        </Link>
      </li>
    </ul>
  );
}

