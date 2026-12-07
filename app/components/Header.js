"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { authService } from "../services/authService";
import { useLanguage } from "../context/LanguageContext";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, toggleLang, t } = useLanguage();
  const [offcanvasOpen, setOffcanvasOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    setIsLoggedIn(authService.isLoggedIn());
    setUserInfo(authService.getUser());
  }, [pathname]);

  const toggleOffcanvas = () => {
    setOffcanvasOpen(!offcanvasOpen);
  };

  const handleLogout = async () => {
    const res = await authService.logout();
    setIsLoggedIn(false);
    setUserInfo(null);
    router.push("/login");
  };

  const handleCreateEventClick = (e) => {
    e.preventDefault();
    if (authService.isLoggedIn()) {
      router.push("/create-event");
    } else {
      router.push("/login");
    }
  };

  const isActive = (path) => pathname === path;

  return (
    <header className="header">
      <div className="header-inner">
        <nav
          className="navbar navbar-expand-lg bg-barren barren-head navbar fixed-top justify-content-sm-start pt-0 pb-0"
          style={offcanvasOpen ? { zIndex: 1060 } : undefined}
        >
          <div className="container">
            <button
              className="navbar-toggler border-0 shadow-none p-1 text-dark"
              type="button"
              onClick={toggleOffcanvas}
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon d-flex align-items-center justify-content-center">
                <i className="fa-solid fa-bars text-dark" style={{ fontSize: "19px" }}></i>
              </span>
            </button>
            <Link className="navbar-brand order-1 order-lg-0 ml-lg-0 ml-2 me-auto" href="/">
              <div className="res-main-logo">
                <img src="/images/logo.png" alt="Logo" />
              </div>
              <div className="main-logo" id="logo">
                <img src="/images/logo.png" alt="Logo" />
                <img className="logo-inverse" src="/images/logo.png" alt="Logo" />
              </div>
            </Link>
            
            {/* Offcanvas Navbar */}
            <div
              className={`offcanvas offcanvas-start ${offcanvasOpen ? "show" : ""}`}
              tabIndex="-1"
              id="offcanvasNavbar"
              aria-labelledby="offcanvasNavbarLabel"
              style={{
                visibility: offcanvasOpen ? "visible" : "hidden",
                zIndex: 1065,
                maxHeight: "100dvh",
              }}
            >
              <div className="offcanvas-header">
                <div className="offcanvas-logo" id="offcanvasNavbarLabel">
                  <img src="/images/logo.png" alt="Logo" />
                </div>
                <button
                  type="button"
                  className="close-btn"
                  onClick={toggleOffcanvas}
                  aria-label="Close"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
              <div className="offcanvas-body">
                <ul className="navbar-nav justify-content-end flex-grow-1 pe_5">
                  <li className="nav-item">
                    <Link
                      className={`nav-link ${isActive("/") ? "active" : ""}`}
                      href="/"
                      onClick={() => setOffcanvasOpen(false)}
                    >
                      <i className="fa-solid fa-house me-2 d-lg-none text-primary"></i> {t("nav.home")}
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className={`nav-link ${isActive("/about") ? "active" : ""}`}
                      href="https://eventuna.com/about"
                      onClick={() => setOffcanvasOpen(false)}
                    >
                      <i className="fa-solid fa-circle-info me-2 d-lg-none text-primary"></i> {t("nav.about")}
                    </Link>
                  </li>
                  {isLoggedIn && (
                    <>
                      <li className="nav-item d-lg-none">
                        <Link
                          className={`nav-link ${isActive("/my-events") ? "active" : ""}`}
                          href="/my-events"
                          onClick={() => setOffcanvasOpen(false)}
                        >
                          <i className="fa-solid fa-calendar-check me-2 text-primary"></i> {t("nav.myEvents")}
                        </Link>
                      </li>
                      <li className="nav-item d-lg-none">
                        <Link
                          className={`nav-link ${isActive("/my-reservations") ? "active" : ""}`}
                          href="/my-reservations"
                          onClick={() => setOffcanvasOpen(false)}
                        >
                          <i className="fa-solid fa-utensils me-2 text-primary"></i> {t("nav.myReservations")}
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link
                          className={`nav-link ${isActive("/events") ? "active" : ""}`}
                          href="/events"
                          onClick={() => setOffcanvasOpen(false)}
                        >
                          <i className="fa-solid fa-calendar-days me-2 d-lg-none text-primary"></i> {t("nav.upcoming")}
                        </Link>
                      </li>
                      <li className="nav-item d-lg-none">
                        <Link
                          className={`nav-link ${isActive("/user-profile") ? "active" : ""}`}
                          href="/user-profile"
                          onClick={() => setOffcanvasOpen(false)}
                        >
                          <i className="fa-solid fa-user me-2 text-primary"></i> {t("nav.myProfile")}
                        </Link>
                      </li>
                    </>
                  )}

                  <li className="nav-item">
                    <Link
                      className={`nav-link ${isActive("/contact") ? "active" : ""}`}
                      href="#"
                      onClick={() => setOffcanvasOpen(false)}
                    >
                      <i className="fa-solid fa-envelope me-2 d-lg-none text-primary"></i> {t("nav.contact")}
                    </Link>
                  </li>
                  <li className="nav-item d-lg-none mt-2 pt-2 border-top">
                    <button
                      type="button"
                      onClick={() => {
                        toggleLang();
                        setOffcanvasOpen(false);
                      }}
                      className="nav-link btn btn-link text-start w-100 d-flex align-items-center justify-content-between text-decoration-none"
                    >
                      <span>
                        <i className="fa-solid fa-globe me-2 text-primary"></i>
                        {lang === "ar" ? "Language: العربية" : "Language: English"}
                      </span>
                      <span className="badge rounded-pill bg-primary-subtle text-primary px-2 py-1" style={{ fontSize: "11px" }}>
                        {lang === "ar" ? "EN" : "عربي"}
                      </span>
                    </button>
                  </li>
                </ul>
              </div>
              <div className="offcanvas-footer pb-4">
                <div className="offcanvas-social">
                  <h5>Follow Us</h5>
                  <ul className="social-links">
                    <li>
                      <a href="#" className="social-link">
                        <i className="fab fa-facebook-square"></i>
                      </a>
                    </li>
                    <li>
                      <a href="#" className="social-link">
                        <i className="fab fa-instagram"></i>
                      </a>
                    </li>
                    <li>
                      <a href="#" className="social-link">
                        <i className="fab fa-twitter"></i>
                      </a>
                    </li>
                    <li>
                      <a href="#" className="social-link">
                        <i className="fab fa-linkedin-in"></i>
                      </a>
                    </li>
                    <li>
                      <a href="#" className="social-link">
                        <i className="fab fa-youtube"></i>
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {offcanvasOpen && (
              <div
                className="offcanvas-backdrop fade show"
                onClick={toggleOffcanvas}
                style={{ zIndex: 1055 }}
              ></div>
            )}

            <div className="right-header order-2 flex-shrink-0">
              <ul className="align-self-stretch d-flex align-items-center m-0 p-0 list-unstyled" style={{ gap: "8px" }}>
                <li className="d-none d-lg-block">
                  <button
                    type="button"
                    onClick={toggleLang}
                    className="btn btn-sm btn-light border rounded-pill px-3 py-1 fw-semibold d-inline-flex align-items-center"
                    style={{ fontSize: "12.5px", borderColor: "#cbd5e1", color: "#1e293b", gap: "5px", height: "36px" }}
                    title={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
                  >
                    <i className="fa-solid fa-globe text-primary" style={{ fontSize: "12px" }}></i>
                    <span>{lang === "ar" ? "EN" : "عربي"}</span>
                  </button>
                </li>
                {isLoggedIn && (
                <li>
                  <a href="/create-event" className="create-btn btn-hover" onClick={handleCreateEventClick}>
                    <i className="fa-solid fa-plus me-1"></i>
                    <span>{t("nav.createEvent")}</span>
                  </a>
                </li>
                )}
                {isLoggedIn ? (
                  <li className="d-flex align-items-center">
                    <button
                      onClick={handleLogout}
                      className="logout-btn"
                      title={t("nav.logout")}
                    >
                      <i className="fa-solid fa-right-from-bracket me-1"></i>
                      <span>{t("nav.logout")}</span>
                    </button>
                  </li>
                ) : (
                  <li>
                    <Link href="/login" className="create-btn btn-hover">
                      <i className="fa-solid fa-user me-1"></i>
                      <span>{t("nav.login")}</span>
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </nav>
        <div className={`overlay ${offcanvasOpen ? "active" : ""}`} onClick={toggleOffcanvas}></div>
      </div>
    </header>
  );
}
