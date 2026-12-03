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
    "profile.myAccount": "My Account",
    "profile.userProfile": "User Profile",
    "profile.changePassword": "Change Password",
    "profile.settings": "Settings",

    // Tabs & Filters
    "tab.All": "All",
    "tab.Pending": "Pending",
    "tab.Accepted": "Accepted",
    "tab.Rejected": "Rejected",
    "tab.Draft": "Draft",
    "tab.Upcoming": "Upcoming",
    "tab.Completed": "Completed",
    "tab.Expired": "Expired",
    "tab.Canceled": "Canceled",
    "events.noneMatching": "No events found matching this status.",
    "events.filterEvents": "Filter Events",
    "events.resetAll": "Reset All",
    "events.scope": "Event Scope",
    "events.scopeAll": "All Events (All)",
    "events.scopeMine": "Organized by Me",
    "events.scopeInvited": "Invitations (Joined)",
    "events.date": "Date",
    "events.clearDate": "Clear Date",

    // Auth
    "auth.email": "Email",
    "auth.mobileNumber": "Mobile Number",
    "auth.verifyNow": "Verify Account Now",
    "auth.welcomeBack": "Welcome back",
    "auth.signInTitle": "Sign in to Eventuna",
    "auth.signInSubtitle": "Access your events, invitations, and reservations.",
    "auth.password": "Password",
    "auth.enterEmailOrPhone": "Enter email or mobile number",
    "auth.enterPassword": "Enter your password",
    "auth.forgotPassword": "Forgot password?",
    "auth.signInBtn": "Sign In",
    "auth.signingIn": "Signing in...",
    "auth.noAccount": "Don't have an account?",
    "auth.createAccount": "Create account",
    "auth.signUpTitle": "Create your account",
    "auth.signUpSubtitle": "Join Eventuna to organize and attend unforgettable events.",
    "auth.fullName": "Full Name",
    "auth.enterFullName": "Enter your full name",
    "auth.confirmPassword": "Confirm Password",
    "auth.gender": "Gender",
    "auth.male": "Male",
    "auth.female": "Female",
    "auth.dob": "Date of Birth",
    "auth.signUpBtn": "Sign Up",
    "auth.creatingAccount": "Creating account...",
    "auth.haveAccount": "Already have an account?",

    // Dashboard & Home
    "home.heroBadge": "Smart Event Planning",
    "home.heroTitle": "Plan, Invite & Celebrate Effortlessly",
    "home.heroSubtitle": "Discover venues, manage guest lists, book catering & services, and share memories in one place.",
    "home.getStarted": "Get Started",
    "home.exploreEvents": "Explore Events",
    "dash.title": "Dashboard",
    "dash.welcome": "Welcome back",
    "dash.totalEvents": "Total Events",
    "dash.upcomingEvents": "Upcoming Events",
    "dash.invitations": "Invitations",
    "dash.reservations": "Reservations",
    "dash.quickActions": "Quick Actions",
    "dash.viewAll": "View All",

    // Event Details, Invitations, QR & Services
    "details.backToEvents": "Back to My Events",
    "details.eventDetails": "Event Details",
    "details.invitationDesc": "Invitation Description",
    "details.acceptInvite": "Accept Invitation",
    "details.declineInvite": "Decline Invitation",
    "details.confirmAttendance": "Confirm Attendance",
    "details.thankYouMsg": "Optional Thank You Message",
    "details.suggestions": "Optional Suggestions",
    "details.bringAlong": "Can bring along guests",
    "details.guestList": "Guest List",
    "details.invited": "invited",
    "details.noGuests": "No guests invited yet.",
    "details.specialNotes": "Special Instructions & Notes",
    "details.additionalServices": "Additional Services Requested",
    "details.bookAdditionalServices": "Book Additional Services",
    "details.browseProviders": "Browse Service Providers",
    "details.groupChat": "Event Group Chat",
    "details.openGroupChat": "Open Group Chat",
    "details.liveChannel": "Live Channel",
    "details.guestCheckIn": "Guest Check-In",
    "details.yourQr": "Your Attendance QR Code",
    "details.scanGuestQr": "Scan Guest QR",
    "details.checkedIn": "Checked In",
    "details.checkedInDesc": "Your attendance has been verified for this event.",
    "details.checkInBtn": "Check In",
    "details.remindBtn": "Remind",
    "details.completeEvent": "Complete Event",
    "details.eventCompleted": "Event Completed",
    "details.rateVendor": "Rate Vendor",
    "details.ratingSubmitted": "Rating Submitted",
    "details.reviewsTitle": "Event Reviews & Ratings",
    "details.noReviews": "No reviews yet. Be the first to rate this event!",
    "details.invoice": "Invoice",
    "details.venueInfo": "Venue Information",
    "details.dateAndTime": "Date & Time",
    "details.organizer": "Organizer",

    // Merchant & E-Commerce Cart
    "merchant.menuPackages": "Menu & Packages",
    "merchant.searchDishes": "Search dishes or packages...",
    "merchant.all": "All",
    "merchant.add": "Add",
    "merchant.yourOrder": "Your Order",
    "merchant.subtotal": "Subtotal",
    "merchant.proceedCheckout": "Proceed to Checkout",
    "merchant.bookService": "BOOK SERVICE",
    "merchant.contactMerchant": "Contact Merchant",
    "merchant.writeReview": "Write a Review",
    "merchant.availableCoupons": "Available Coupon Code",
    "merchant.copy": "Copy",
    "merchant.copied": "Copied!",
    "merchant.merchantDetails": "Merchant details",
    "merchant.locationSchedule": "Location & Operating Schedule",
    "merchant.about": "About",
    "merchant.noProviders": "No providers found for this service.",

    // Reservations & Notifications
    "res.noReservations": "No reservations found.",
    "res.reservationDetails": "Reservation Details",
    "res.guestsCount": "Guests",
    "notif.noNotifications": "No notifications yet.",
    "notif.markAllRead": "Mark all as read",

    // Gallery
    "gallery.title": "Media Gallery",
    "gallery.addMedia": "+ Add Photo/Video",
    "gallery.noMedia": "No photos or videos uploaded yet.",
    "gallery.likes": "Likes",
    "gallery.comments": "Comments",
    "gallery.writeComment": "Write a comment...",

    // Create Event Extra
    "create.continue": "Continue",
    "create.publishEvent": "Send Invitations & Create Event",
    "create.saveDraft": "Save as Draft",
    "create.addServicesTitle": "Need any additional services?",
    "create.addServicesSubtitle": "Select additional services from the list (optional) — we will guide you through vendor booking.",
    "create.noServices": "No additional services available",
    "details.eventDate": "Event Date",
    "details.eventTime": "Event Time",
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
    "profile.myAccount": "حسابي",
    "profile.userProfile": "الملف الشخصي",
    "profile.changePassword": "تغيير كلمة المرور",
    "profile.settings": "الإعدادات",

    // Tabs & Filters
    "tab.All": "الكل",
    "tab.Pending": "قيد الانتظار",
    "tab.Accepted": "مقبول",
    "tab.Rejected": "مرفوض",
    "tab.Draft": "مسودة",
    "tab.Upcoming": "قادم",
    "tab.Completed": "مكتمل",
    "tab.Expired": "منتهي",
    "tab.Canceled": "ملغي",
    "events.noneMatching": "لم يتم العثور على فعاليات مطابقة لهذه الحالة.",
    "events.filterEvents": "تصفية الفعاليات",
    "events.resetAll": "إعادة تعيين الكل",
    "events.scope": "نطاق الفعاليات",
    "events.scopeAll": "جميع الفعاليات",
    "events.scopeMine": "التي أنشأتها",
    "events.scopeInvited": "الدعوات (المنضم إليها)",
    "events.date": "التاريخ",
    "events.clearDate": "مسح التاريخ",

    // Auth
    "auth.email": "البريد الإلكتروني",
    "auth.mobileNumber": "رقم الجوال",
    "auth.verifyNow": "تفعيل الحساب الآن",
    "auth.welcomeBack": "مرحباً بعودتك",
    "auth.signInTitle": "تسجيل الدخول إلى إيفنتونا",
    "auth.signInSubtitle": "تابع فعالياتك ودعواتك وحجوزاتك بسهولة.",
    "auth.password": "كلمة المرور",
    "auth.enterEmailOrPhone": "أدخل البريد الإلكتروني أو رقم الجوال",
    "auth.enterPassword": "أدخل كلمة المرور",
    "auth.forgotPassword": "نسيت كلمة المرور؟",
    "auth.signInBtn": "تسجيل الدخول",
    "auth.signingIn": "جاري تسجيل الدخول...",
    "auth.noAccount": "ليس لديك حساب؟",
    "auth.createAccount": "إنشاء حساب",
    "auth.signUpTitle": "إنشاء حساب جديد",
    "auth.signUpSubtitle": "انضم إلى إيفنتونا لتنظيم وحضور فعاليات مميزة.",
    "auth.fullName": "الاسم الكامل",
    "auth.enterFullName": "أدخل الاسم الكامل",
    "auth.confirmPassword": "تأكيد كلمة المرور",
    "auth.gender": "الجنس",
    "auth.male": "ذكر",
    "auth.female": "أنثى",
    "auth.dob": "تاريخ الميلاد",
    "auth.signUpBtn": "تسجيل",
    "auth.creatingAccount": "جاري إنشاء الحساب...",
    "auth.haveAccount": "لديك حساب بالفعل؟",

    // Dashboard & Home
    "home.heroBadge": "تخطيط فعاليات ذكي",
    "home.heroTitle": "نظّم وادعُ واحتفل بكل سهولة",
    "home.heroSubtitle": "اكتشف الأماكن وأدر قوائم الضيوف واحجز الضيافة والخدمات وشارك اللحظات في مكان واحد.",
    "home.getStarted": "ابدأ الآن",
    "home.exploreEvents": "استكشف الفعاليات",
    "dash.title": "لوحة التحكم",
    "dash.welcome": "مرحباً بعودتك",
    "dash.totalEvents": "إجمالي الفعاليات",
    "dash.upcomingEvents": "الفعاليات القادمة",
    "dash.invitations": "الدعوات",
    "dash.reservations": "الحجوزات",
    "dash.quickActions": "إجراءات سريعة",
    "dash.viewAll": "عرض الكل",

    // Event Details, Invitations, QR & Services
    "details.backToEvents": "العودة إلى فعالياتي",
    "details.eventDetails": "تفاصيل الفعالية",
    "details.invitationDesc": "وصف الدعوة",
    "details.acceptInvite": "قبول الدعوة",
    "details.declineInvite": "رفض الدعوة",
    "details.confirmAttendance": "تأكيد الحضور",
    "details.thankYouMsg": "رسالة شكر اختيارية",
    "details.suggestions": "مقترحات اختيارية",
    "details.bringAlong": "إمكانية اصطحاب مرافقين",
    "details.guestList": "قائمة الضيوف",
    "details.invited": "مدعو",
    "details.noGuests": "لم تتم دعوة ضيوف بعد.",
    "details.specialNotes": "تعليمات وملاحظات خاصة",
    "details.additionalServices": "الخدمات الإضافية المطلوبة",
    "details.bookAdditionalServices": "حجز خدمات إضافية",
    "details.browseProviders": "تصفح مقدمي الخدمات",
    "details.groupChat": "محادثة الفعالية الجماعية",
    "details.openGroupChat": "فتح المحادثة الجماعية",
    "details.liveChannel": "قناة مباشرة",
    "details.guestCheckIn": "تسجيل حضور الضيوف",
    "details.yourQr": "رمز QR الخاص بحضورك",
    "details.scanGuestQr": "مسح رمز QR للضيف",
    "details.checkedIn": "تم تسجيل الحضور",
    "details.checkedInDesc": "تم التحقق من حضورك لهذه الفعالية.",
    "details.checkInBtn": "تسجيل حضور",
    "details.remindBtn": "تذكير",
    "details.completeEvent": "إنهاء الفعالية",
    "details.eventCompleted": "اكتملت الفعالية",
    "details.rateVendor": "تقييم المورد",
    "details.ratingSubmitted": "تم إرسال التقييم",
    "details.reviewsTitle": "تقييمات ومراجعات الفعالية",
    "details.noReviews": "لا توجد تقييمات بعد. كن أول من يقيّم هذه الفعالية!",
    "details.invoice": "الفاتورة",
    "details.venueInfo": "معلومات المكان",
    "details.dateAndTime": "التاريخ والوقت",
    "details.organizer": "المنظم",

    // Merchant & E-Commerce Cart
    "merchant.menuPackages": "القائمة والباقات",
    "merchant.searchDishes": "ابحث عن الأطباق أو الباقات...",
    "merchant.all": "الكل",
    "merchant.add": "إضافة",
    "merchant.yourOrder": "طلبك",
    "merchant.subtotal": "المجموع الفرعي",
    "merchant.proceedCheckout": "المتابعة للدفع",
    "merchant.bookService": "حجز الخدمة",
    "merchant.contactMerchant": "تواصل مع المورد",
    "merchant.writeReview": "أضف تقييماً",
    "merchant.availableCoupons": "كوبونات الخصم المتاحة",
    "merchant.copy": "نسخ",
    "merchant.copied": "تم النسخ!",
    "merchant.merchantDetails": "تفاصيل المورد",
    "merchant.locationSchedule": "الموقع وساعات العمل",
    "merchant.about": "نبذة",
    "merchant.noProviders": "لم يتم العثور على موردين لهذه الخدمة.",

    // Reservations & Notifications
    "res.noReservations": "لا توجد حجوزات.",
    "res.reservationDetails": "تفاصيل الحجز",
    "res.guestsCount": "الضيوف",
    "notif.noNotifications": "لا توجد إشعارات بعد.",
    "notif.markAllRead": "تحديد الكل كمقروء",

    // Gallery
    "gallery.title": "معرض الوسائط",
    "gallery.addMedia": "+ إضافة صورة/فيديو",
    "gallery.noMedia": "لم يتم رفع صور أو فيديوهات بعد.",
    "gallery.likes": "إعجاب",
    "gallery.comments": "تعليقات",
    "gallery.writeComment": "اكتب تعليقاً...",

    // Create Event Extra
    "create.continue": "متابعة",
    "create.publishEvent": "إرسال الدعوات وإنشاء الفعالية",
    "create.saveDraft": "حفظ كمسودة",
    "create.addServicesTitle": "هل تحتاج إلى خدمات إضافية؟",
    "create.addServicesSubtitle": "اختر الخدمات الإضافية من القائمة (اختياري) وسنرشدك لحجز الموردين.",
    "create.noServices": "لا توجد خدمات إضافية متاحة",
    "details.eventDate": "تاريخ الفعالية",
    "details.eventTime": "وقت الفعالية",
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

