"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "../context/LanguageContext";

export default function Footer() {
  const pathname = usePathname() || "/";
  const { lang, t } = useLanguage();
  const isArabic = lang === "ar";

  const mobileTabs = [
    {
      href: "/",
      label: t("nav.home", isArabic ? "الرئيسية" : "Home"),
      icon: "bi-house-fill",
      active: pathname === "/" || pathname === "/dashboard",
    },
    {
      href: "/events",
      label: isArabic ? "الفعاليات" : "Events",
      icon: "bi-calendar2-event-fill",
      active: pathname === "/events" || pathname === "/my-events" || pathname.startsWith("/event-details"),
    },
    {
      href: "/my-reservations",
      label: isArabic ? "الحجوزات" : "Reservations",
      icon: "bi-calendar-check-fill",
      active: pathname === "/my-reservations" || pathname.startsWith("/reservation-details"),
    },
    {
      href: "/user-profile",
      label: isArabic ? "الحساب" : "Account",
      icon: "bi-person-circle",
      active: pathname === "/user-profile" || pathname === "/notifications",
    },
  ];

  return (
    <>
      {/* Desktop Footer */}
      <footer
        className="footer mt-auto d-none d-lg-block"
        style={{ borderTop: "1px solid #1a253c", background: "#080743" }}
      >
        <div className="container py-4">
          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 text-center">
            <p className="mb-0 text-white-50" style={{ fontSize: "14px" }}>
              © 2026, <strong>Eventuna</strong>. {t("footer.rights")}
            </p>
            <nav className="d-flex flex-wrap justify-content-center gap-4" aria-label="Legal links">
              <Link href="https://eventuna.com/about" style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", textDecoration: "none" }}>{t("nav.about")}</Link>
              <Link href="https://eventuna.com/privacy" style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", textDecoration: "none" }}>{t("footer.privacy")}</Link>
              <Link href="https://eventuna.com/terms" style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", textDecoration: "none" }}>{t("footer.terms")}</Link>
            </nav>
          </div>
        </div>
      </footer>

      {/* Mobile iOS-style Bottom Navigation Bar */}
      <nav
        className="d-flex d-lg-none align-items-center justify-content-around bg-white border-top"
        aria-label="Mobile Navigation"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1030,
          height: "64px",
          borderColor: "#e9eaf0",
          boxShadow: "0 -4px 18px rgba(15, 23, 42, 0.06)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
        {mobileTabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="text-decoration-none d-flex flex-column align-items-center justify-content-center flex-fill h-100"
            style={{
              color: tab.active ? "#3e56f0" : "#64748b",
              gap: "3px",
              fontSize: "11px",
              fontWeight: tab.active ? 700 : 500,
              transition: "color 0.15s ease",
            }}
          >
            <i className={`bi ${tab.icon}`} style={{ fontSize: "19px", lineHeight: 1 }} />
            <span>{tab.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
