"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { authService } from "../services/authService";
import CountryCodePicker from "../components/CountryCodePicker";
import { useLanguage } from "../context/LanguageContext";

export default function SignupPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match!");
      return;
    }

    setLoading(true);

    try {
      const formattedCode = countryCode.startsWith("+") ? countryCode : `+${countryCode}`;
      const cleanMobile = mobile.trim().replace(/^0+/, "");

      const res = await authService.signup({
        fullName,
        email,
        mobile: cleanMobile,
        countryCode: formattedCode,
        password,
        register_id: "34444",
      });

      if (res && res.status) {
        setSuccessMsg(res.message || "OTP sent successfully!");
        const targetUserId = res.userId || "";
        setTimeout(() => {
          router.push(
            `/verification?userId=${encodeURIComponent(targetUserId)}&email=${encodeURIComponent(email)}&mobile=${encodeURIComponent(cleanMobile)}&countryCode=${encodeURIComponent(formattedCode)}`
          );
        }, 1200);
      } else {
        setErrorMsg(res?.message || "Registration failed. Please try again.");
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header />
      <main className="flex-grow-1 d-flex align-items-center justify-content-center py-5" style={{ marginTop: "75px" }}>
        <div className="container px-3">
          <div className="row justify-content-center">
            <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5">
              <div
                className="registration border p-4 p-md-5 rounded-4 bg-white shadow-sm"
                style={{ borderRadius: "16px" }}
              >
                {/* Brand Logo */}
                <div className="text-center mb-3">
                  <Link href="/">
                    <img
                      src="/images/logo.png"
                      alt="EVENTUNA"
                      style={{ maxHeight: "50px", width: "auto", objectFit: "contain" }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = "none";
                      }}
                    />
                  </Link>
                </div>

                {/* Heading */}
                <h2 className="registration-title text-center mt-0 mb-1" style={{ fontSize: "24px", color: "#0c1b33" }}>
                  {t("auth.signUpBtn", "Sign Up")}
                </h2>
                <p className="text-center text-muted mb-4" style={{ fontSize: "14px" }}>
                  {t("auth.signUpTitle", "Create your Eventuna account")}
                </p>

                {/* Alerts */}
                {errorMsg && (
                  <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3" role="alert">
                    <i className="fa-solid fa-circle-exclamation me-2"></i>
                    {errorMsg}
                  </div>
                )}
                {successMsg && (
                  <div className="alert alert-success py-2 px-3 small rounded-3 mb-3" role="alert">
                    <i className="fa-solid fa-circle-check me-2"></i>
                    {successMsg}
                  </div>
                )}

                {/* Signup Form */}
                <form onSubmit={handleSignup}>
                  {/* Full Name */}
                  <div className="form-group mb-3">
                    <label className="form-label text-secondary small fw-medium mb-1">{t("auth.fullName", "Full Name")}*</label>
                    <input
                      type="text"
                      className="form-control rounded-3 h_50"
                      placeholder={t("auth.enterFullName", "Enter your full name")}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="form-group mb-3">
                    <label className="form-label text-secondary small fw-medium mb-1">{t("auth.email", "Email Address")}*</label>
                    <input
                      type="email"
                      className="form-control rounded-3 h_50"
                      placeholder={t("auth.email", "Enter your email")}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  {/* Mobile Number with Country Code */}
                  <div className="form-group mb-3">
                    <label className="form-label text-secondary small fw-medium mb-1">{t("auth.mobileNumber", "Mobile Number")}*</label>
                    <div
                      dir="ltr"
                      className="d-flex align-items-center bg-white rounded-3"
                      style={{
                        height: "50px",
                        border: "1px solid #dee2e6",
                        paddingLeft: "8px",
                        paddingRight: "12px",
                        gap: "8px",
                      }}
                    >
                      <CountryCodePicker
                        compact
                        value={countryCode}
                        onChange={(val) => setCountryCode(val)}
                      />
                      <input
                        type="tel"
                        inputMode="numeric"
                        className="border-0 bg-transparent flex-grow-1 h-100"
                        placeholder={t("auth.mobileNumber", "Enter mobile number")}
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ""))}
                        style={{ outline: "none", fontSize: "14px", color: "#171925", minWidth: 0 }}
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="form-group mb-3">
                    <label className="form-label text-secondary small fw-medium mb-1">{t("auth.password", "Password")}*</label>
                    <div className="position-relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control rounded-3 h_50 pe-5"
                        placeholder={t("auth.enterPassword", "Enter password")}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <span
                        className="position-absolute top-50 end-0 translate-middle-y me-3 text-muted"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ cursor: "pointer", zIndex: 10 }}
                      >
                        <i className={`fa-solid ${showPassword ? "fa-eye" : "fa-eye-slash"}`}></i>
                      </span>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="form-group mb-4">
                    <label className="form-label text-secondary small fw-medium mb-1">{t("auth.confirmPassword", "Confirm Password")}*</label>
                    <div className="position-relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        className="form-control rounded-3 h_50 pe-5"
                        placeholder={t("auth.confirmPassword", "Re-enter password")}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                      <span
                        className="position-absolute top-50 end-0 translate-middle-y me-3 text-muted"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        style={{ cursor: "pointer", zIndex: 10 }}
                      >
                        <i className={`fa-solid ${showConfirmPassword ? "fa-eye" : "fa-eye-slash"}`}></i>
                      </span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn w-100 rounded-3 text-white fw-semibold border-0 transition-all py-2.5"
                    style={{
                      backgroundColor: "#3e56f0",
                      height: "48px",
                      fontSize: "16px",
                      opacity: loading ? 0.75 : 1,
                    }}
                  >
                    {loading ? (
                      <span>
                        <i className="fa-solid fa-spinner fa-spin me-2"></i>{t("auth.creatingAccount", "Creating Account...")}
                      </span>
                    ) : (
                      t("auth.signUpBtn", "Sign Up")
                    )}
                  </button>
                </form>

                {/* Footer link */}
                <div className="text-center mt-4 pt-2 border-top">
                  <span className="text-muted small">{t("auth.haveAccount", "Already have an account?")} </span>
                  <Link href="/login" className="signup-link text-decoration-none fw-semibold">
                    {t("auth.signInBtn", "Sign In")}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
