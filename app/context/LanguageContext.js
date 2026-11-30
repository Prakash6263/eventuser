"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

const TRANSLATIONS = {
  en: {
    // Navigation & Footer
    "nav.home": "Home",
    "nav.about": "About Us",
    "nav.myEvents": "My Events",
    "nav.myReservations": "My Reservations",
    "nav.upcoming": "Upcoming",
    "nav.myProfile": "My Profile",
    "nav.contact": "Contact Us",
    "nav.createEvent": "Create Event",
    "nav.logout": "Logout",
    "nav.login": "Login",
    "footer.rights": "All rights reserved.",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms & Conditions",

    // Common Actions
    "common.back": "Back",
    "common.next": "Next",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.close": "Close",
    "common.loading": "Loading...",
    "common.submit": "Submit",
    "common.search": "Search",
    "common.viewDetails": "View Details",

    // Events & Create Event
    "events.upcoming": "Upcoming Events",
    "events.myEvents": "My Events",
    "events.createTitle": "Create Event",
    "events.noEvents": "No events found.",
    "events.dateTime": "Date & Time",
    "events.venue": "Venue / Location",
    "events.guests": "Guests",
    "events.notes": "Notes",

    // Notifications & Ratings
    "notif.title": "Notifications",
    "notif.rateEvent": "Rate Event",
    "notif.rated": "Rated",

    // Reservations & Payment
    "res.title": "My Reservations",
    "res.reserveTable": "Reserve Table",
    "res.payNow": "Pay Now",
    "res.paid": "Paid",
    "res.unpaid": "Unpaid",

    // Chat & Profile
    "chat.typeMessage": "Type your message to the group...",
    "chat.members": "Members",
    "profile.title": "My Profile",
    "profile.changePassword": "Change Password",
  },
  ar: {
    // Navigation & Footer
    "nav.home": "الرئيسية",
    "nav.about": "من نحن",
    "nav.myEvents": "فعالياتي",
    "nav.myReservations": "حجوزاتي",
    "nav.upcoming": "القادمة",
    "nav.myProfile": "ملفي الشخصي",
    "nav.contact": "تواصل معنا",
    "nav.createEvent": "إنشاء فعالية",
    "nav.logout": "تسجيل الخروج",
    "nav.login": "تسجيل الدخول",
    "footer.rights": "جميع الحقوق محفوظة.",
    "footer.privacy": "سياسة الخصوصية",
    "footer.terms": "الشروط والأحكام",

    // Common Actions
    "common.back": "رجوع",
    "common.next": "التالي",
    "common.save": "حفظ",
    "common.cancel": "إلغاء",
    "common.close": "إغلاق",
    "common.loading": "جاري التحميل...",
    "common.submit": "إرسال",
    "common.search": "بحث",
    "common.viewDetails": "عرض التفاصيل",

    // Events & Create Event
    "events.upcoming": "الفعاليات القادمة",
    "events.myEvents": "فعالياتي",
    "events.createTitle": "إنشاء فعالية",
    "events.noEvents": "لم يتم العثور على فعاليات.",
    "events.dateTime": "التاريخ والوقت",
    "events.venue": "المكان / الموقع",
    "events.guests": "الضيوف",
    "events.notes": "ملاحظات",

    // Notifications & Ratings
    "notif.title": "الإشعارات",
    "notif.rateEvent": "تقييم الفعالية",
    "notif.rated": "تم التقييم",

    // Reservations & Payment
    "res.title": "حجوزاتي",
    "res.reserveTable": "حجز طاولة",
    "res.payNow": "ادفع الآن",
    "res.paid": "مدفوع",
    "res.unpaid": "غير مدفوع",

    // Chat & Profile
    "chat.typeMessage": "اكتب رسالتك للمجموعة...",
    "chat.members": "الأعضاء",
    "profile.title": "ملفي الشخصي",
    "profile.changePassword": "تغيير كلمة المرور",
  },
};

const LanguageContext = createContext({
  lang: "en",
  isArabic: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (key, fallback) => fallback || key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("eventuna_lang");
      if (saved === "ar" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
        document.documentElement.dir = saved === "ar" ? "rtl" : "ltr";
      }
    } catch {}
  }, []);

  const setLang = useCallback((nextLang) => {
    const normalized = nextLang === "ar" ? "ar" : "en";
    setLangState(normalized);
    try {
      localStorage.setItem("eventuna_lang", normalized);
      document.documentElement.lang = normalized;
      document.documentElement.dir = normalized === "ar" ? "rtl" : "ltr";
      window.dispatchEvent(new CustomEvent("eventuna-lang-change", { detail: normalized }));
    } catch {}
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "ar" ? "en" : "ar");
  }, [lang, setLang]);

  const t = useCallback(
    (key, fallback) => {
      const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
      return dict[key] || TRANSLATIONS.en[key] || fallback || key;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, isArabic: lang === "ar", setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
