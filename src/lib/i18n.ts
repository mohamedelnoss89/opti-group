export type Locale = 'ar' | 'en';

export const translations = {
  ar: {
    // Brand
    brandName: 'مجموعة أوبتي',
    brandNameEn: 'OPTI GROUP',
    
    // Nav
    menu: 'القائمة',
    home: 'الرئيسية',
    
    // Sections
    healthSection: 'قسم الصحة',
    outingsSection: 'قسم الخروجات',
    aiSection: 'قسم الـ AI',
    landmarksSection: 'قسم المعالم السياحية المصرية',
    islamicSection: 'قسم الإسلاميات',
    sportsSection: 'قسم الرياضة',
    businessSection: 'قسم المال والتجارة',
    contactUs: 'اتصل بنا',
    
    // Hero
    heroTitle: 'مجموعة أوبتي',
    heroSubtitle: 'تطبيقات ذكية لحياة أفضل',
    heroDescription: 'مجموعة متكاملة من التطبيقات المصممة لتحسين جودة حياتك في الصحة والترفيه والذكاء الاصطناعي والسياحة',
    exploreApps: 'استكشف التطبيقات',
    
    // App statuses
    live: 'متاح الآن',
    comingSoon: 'قريباً',
    visit: 'تحميل',
    
    // Auth
    login: 'تسجيل الدخول',
    signup: 'إنشاء حساب',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    country: 'الدولة',
    selectCountry: 'اختر دولتك',
    loginButton: 'دخول',
    signupButton: 'إنشاء حساب',
    logout: 'تسجيل الخروج',
    noAccount: 'ليس لديك حساب؟',
    hasAccount: 'لديك حساب بالفعل؟',
    signupLink: 'إنشاء حساب جديد',
    loginLink: 'تسجيل الدخول',
    googleLogin: 'تسجيل الدخول بحساب جوجل',
    googleSignup: 'التسجيل بحساب جوجل',
    orContinueWith: 'أو المتابعة بواسطة',
    countryRequired: 'يرجى اختيار الدولة',
    
    // Contact
    contactTitle: 'اتصل بنا',
    contactDescription: 'نسعد بتواصلكم معنا. أرسلوا لنا رسالتكم وسنرد عليكم في أقرب وقت.',
    emailLabel: 'البريد الإلكتروني',
    phoneLabel: 'الهاتف',
    followUs: 'تابعنا',
    contactName: 'الاسم',
    contactEmail: 'البريد الإلكتروني',
    contactSubject: 'الموضوع',
    contactMessage: 'الرسالة',
    contactSend: 'إرسال الرسالة',
    contactSending: 'جاري الإرسال...',
    contactSuccess: 'تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.',
    contactError: 'حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.',
    contactNamePlaceholder: 'أدخل اسمك',
    contactEmailPlaceholder: 'أدخل بريدك الإلكتروني',
    contactSubjectPlaceholder: 'ما موضوع رسالتك؟',
    contactMessagePlaceholder: 'اكتب رسالتك هنا...',
    contactNameRequired: 'الاسم مطلوب',
    contactEmailRequired: 'البريد الإلكتروني مطلوب',
    contactMessageRequired: 'الرسالة مطلوبة',
    contactEmailInvalid: 'البريد الإلكتروني غير صحيح',
    contactOrEmail: 'أو تواصل عبر البريد الإلكتروني',
    contactCopyEmail: 'نسخ البريد',
    contactCopied: 'تم النسخ!',
    
    // General
    apps: 'تطبيقات',
    category: 'تصنيف',
    loading: 'جاري التحميل...',
    
    // Footer
    footerText: '© 2026 مجموعة أوبتي. جميع الحقوق محفوظة.',
    
    // Legal pages
    privacyPolicy: 'سياسة الخصوصية',
    aboutUs: 'من نحن',
    termsOfService: 'شروط الاستخدام',
    
    // Errors
    invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    emailRequired: 'البريد الإلكتروني مطلوب',
    passwordRequired: 'كلمة المرور مطلوبة',
    passwordMismatch: 'كلمتا المرور غير متطابقتين',
    signupSuccess: 'تم إنشاء الحساب بنجاح!',
    loginSuccess: 'تم تسجيل الدخول بنجاح!',
    
    // Section descriptions
    healthDesc: 'تطبيقات الصحة واللياقة البدنية',
    outingsDesc: 'تطبيقات الخروجات والترفيه',
    aiDesc: 'تطبيقات الذكاء الاصطناعي',
    landmarksDesc: 'تطبيقات المعالم السياحية المصرية',
    islamicDesc: 'تطبيقات إسلامية للصلاة والقرآن والأذكار',
    sportsDesc: 'تطبيقات رياضية للمباريات والدوريات والملاعب',
    businessDesc: 'تطبيقات إدارة المحلات والمشاريع التجارية',
    
    // Cookie consent
    cookieTitle: 'نستخدم ملفات تعريف الارتباط',
    cookieDescription: 'نستخدم ملفات تعريف الارتباط لتحسين تجربتك وعرض إعلانات مخصصة. بالاستمرار في استخدام الموقع، فإنك توافق على استخدام ملفات تعريف الارتباط.',
    cookieAccept: 'قبول',
    cookieDecline: 'رفض',
    
    // FAQ
    faqTitle: 'الأسئلة الشائعة',
    faqSubtitle: 'إجابات على أكثر الأسئلة شيوعاً',
    faqQ1: 'ما هي مجموعة أوبتي؟',
    faqA1: 'مجموعة أوبتي هي شركة تقنية متخصصة في تطوير تطبيقات ذكية تهدف لتحسين جودة حياتك. نقدم مجموعة متكاملة من التطبيقات في مجالات الصحة والخروجات والذكاء الاصطناعي والسياحة، مصممة خصيصاً لتلبية احتياجاتك اليومية.',
    faqQ2: 'هل التطبيقات مجانية؟',
    faqA2: 'نعم، جميع تطبيقاتنا الأساسية مجانية للاستخدام. نقدم ميزات أساسية مجانية بالكامل مع خيارات اشتراك مميز للحصول على ميزات إضافية ومحتوى حصري.',
    faqQ3: 'كيف أسجل حساباً جديداً؟',
    faqA3: 'يمكنك إنشاء حساب بسهولة عن طريق النقر على زر "إنشاء حساب" في أعلى الصفحة. يمكنك التسجيل باستخدام بريدك الإلكتروني أو حساب جوجل. التسجيل سريع ويستغرق أقل من دقيقة.',
    faqQ4: 'ما التطبيقات المتاحة حالياً؟',
    faqA4: 'حالياً تطبيق أوبتي سايز (OptiSize) متاح وهو مركز شامل لصحة العين. نعمل على إطلاق المزيد من التطبيقات قريباً.',
    faqQ5: 'هل بياناتي آمنة؟',
    faqA5: 'بالتأكيد! نأخذ خصوصية بياناتك على محمل الجد. نستخدم أحدث تقنيات التشفير وحماية البيانات، ولا نشارك معلوماتك الشخصية مع أي طرف ثالث.',
    faqQ6: 'كيف يمكنني التواصل معكم؟',
    faqA6: 'يمكنك التواصل معنا عبر نموذج الاتصال في صفحة "اتصل بنا"، أو عبر البريد الإلكتروني، أو من خلال حساباتنا على وسائل التواصل الاجتماعي.',
    
    // Newsletter
    newsletterTitle: 'اشترك في نشرتنا البريدية',
    newsletterDescription: 'احصل على آخر الأخبار والتحديثات والعروض الحصرية مباشرة في بريدك الإلكتروني. لا تفوت أي جديد!',
    newsletterPlaceholder: 'أدخل بريدك الإلكتروني',
    newsletterButton: 'اشتراك',
    newsletterSending: 'جاري الاشتراك...',
    newsletterSuccess: 'تم الاشتراك بنجاح! شكراً لك.',
    newsletterAlready: 'هذا البريد الإلكتروني مشترك بالفعل.',
    newsletterError: 'حدث خطأ أثناء الاشتراك. يرجى المحاولة مرة أخرى.',
    
    // Testimonials
    testimonialsTitle: 'ماذا يقول مستخدمونا',
    testimonialsSubtitle: 'آراء حقيقية من مستخدمين يثقون في تطبيقاتنا',
    
    // Blog
    blogTitle: 'المدونة',
    blogSubtitle: 'آخر الأخبار والمقالات من مجموعة أوبتي',
    blogReadMore: 'اقرأ المزيد',
    blogBackToBlog: 'العودة إلى المدونة',
    blogMinRead: 'دقيقة قراءة',
    blogAll: 'الكل',
    blogHealth: 'الصحة',
    blogAI: 'الذكاء الاصطناعي',
    blogTourism: 'السياحة',
    blogUpdates: 'التحديثات',
    blog: 'المدونة',
    
    // Notifications
    notificationsTitle: 'الإشعارات',
    notificationsEmpty: 'لا توجد إشعارات حالياً',
    notificationsMarkRead: 'تم القراءة',
    
    // Profile & Favorites
    profileTitle: 'الملف الشخصي',
    profileFavorites: 'التطبيقات المفضلة',
    profileNoFavorites: 'لا توجد تطبيقات مفضلة بعد',
    profileNoFavoritesDesc: 'ابدأ بإضافة تطبيقاتك المفضلة بالنقر على أيقونة القلب',
    favoriteAdded: 'تمت الإضافة إلى المفضلة',
    favoriteRemoved: 'تمت الإزالة من المفضلة',
    profileAccountInfo: 'معلومات الحساب',
    profileRemoveFavorite: 'إزالة من المفضلة',
    favoriteLoginPrompt: 'سجّل دخولك لإضافة تطبيقات إلى المفضلة',
    
    // Status Page
    statusPage: 'حالة الخدمات',
    statusAllOperational: 'جميع الأنظمة تعمل',
    statusPartialOutage: 'انقطاع جزئي',
    statusMajorOutage: 'انقطاع كامل',
    statusMaintenance: 'صيانة مجدولة',
    statusOperational: 'يعمل',
    statusDegraded: 'أداء متدني',
    statusDown: 'متوقف',
    statusUnderMaintenance: 'صيانة',
    statusUptime: 'وقت التشغيل',
    statusLast90Days: 'آخر ٩٠ يوماً',
    statusIncidents: 'الحوادث الحالية',
    statusNoIncidents: 'لا توجد حوادث حالياً',
    statusScheduledMaintenance: 'صيانة مجدولة',
    statusNoMaintenance: 'لا توجد صيانة مجدولة',
    statusHistory: 'سجل الحالات',
    
    // RSS
    blogRss: 'خلاصة RSS',
  },
  en: {
    // Brand
    brandName: 'Opti Group',
    brandNameEn: 'OPTI GROUP',
    
    // Nav
    menu: 'Menu',
    home: 'Home',
    
    // Sections
    healthSection: 'Health Section',
    outingsSection: 'Outings Section',
    aiSection: 'AI Section',
    landmarksSection: 'Egyptian Landmarks Section',
    islamicSection: 'Islamic Section',
    sportsSection: 'Sports Section',
    businessSection: 'Business & Commerce Section',
    contactUs: 'Contact Us',
    
    // Hero
    heroTitle: 'Opti Group',
    heroSubtitle: 'Smart Apps for a Better Life',
    heroDescription: 'A comprehensive suite of applications designed to improve your quality of life in health, entertainment, AI, and tourism',
    exploreApps: 'Explore Apps',
    
    // App statuses
    live: 'Live Now',
    comingSoon: 'Coming Soon',
    visit: 'Download',
    
    // Auth
    login: 'Login',
    signup: 'Sign Up',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    country: 'Country',
    selectCountry: 'Select your country',
    loginButton: 'Login',
    signupButton: 'Sign Up',
    logout: 'Logout',
    noAccount: "Don't have an account?",
    hasAccount: 'Already have an account?',
    signupLink: 'Create new account',
    loginLink: 'Login',
    googleLogin: 'Sign in with Google',
    googleSignup: 'Sign up with Google',
    orContinueWith: 'Or continue with',
    countryRequired: 'Please select a country',
    
    // Contact
    contactTitle: 'Contact Us',
    contactDescription: 'We would love to hear from you. Send us your message and we will respond as soon as possible.',
    emailLabel: 'Email',
    phoneLabel: 'Phone',
    followUs: 'Follow Us',
    contactName: 'Name',
    contactEmail: 'Email',
    contactSubject: 'Subject',
    contactMessage: 'Message',
    contactSend: 'Send Message',
    contactSending: 'Sending...',
    contactSuccess: 'Your message has been sent successfully! We will get back to you soon.',
    contactError: 'An error occurred while sending your message. Please try again.',
    contactNamePlaceholder: 'Enter your name',
    contactEmailPlaceholder: 'Enter your email',
    contactSubjectPlaceholder: 'What is your message about?',
    contactMessagePlaceholder: 'Write your message here...',
    contactNameRequired: 'Name is required',
    contactEmailRequired: 'Email is required',
    contactMessageRequired: 'Message is required',
    contactEmailInvalid: 'Invalid email address',
    contactOrEmail: 'Or contact via email',
    contactCopyEmail: 'Copy Email',
    contactCopied: 'Copied!',
    
    // General
    apps: 'Apps',
    category: 'Category',
    loading: 'Loading...',
    
    // Footer
    footerText: '© 2026 Opti Group. All rights reserved.',
    
    // Legal pages
    privacyPolicy: 'Privacy Policy',
    aboutUs: 'About Us',
    termsOfService: 'Terms of Service',
    
    // Errors
    invalidCredentials: 'Invalid email or password',
    emailRequired: 'Email is required',
    passwordRequired: 'Password is required',
    passwordMismatch: 'Passwords do not match',
    signupSuccess: 'Account created successfully!',
    loginSuccess: 'Logged in successfully!',
    
    // Section descriptions
    healthDesc: 'Health & Fitness Apps',
    outingsDesc: 'Outings & Entertainment Apps',
    aiDesc: 'AI-Powered Apps',
    landmarksDesc: 'Egyptian Landmarks & Tourism Apps',
    islamicDesc: 'Islamic Apps for Prayer, Quran & Azkar',
    sportsDesc: 'Sports Apps for Scores, Leagues & Facilities',
    businessDesc: 'Store Management & Business Apps',
    
    // Cookie consent
    cookieTitle: 'We use cookies',
    cookieDescription: 'We use cookies to improve your experience and display personalized ads. By continuing to use the site, you agree to our use of cookies.',
    cookieAccept: 'Accept',
    cookieDecline: 'Decline',
    
    // FAQ
    faqTitle: 'Frequently Asked Questions',
    faqSubtitle: 'Answers to the most common questions',
    faqQ1: 'What is Opti Group?',
    faqA1: 'Opti Group is a technology company specializing in developing smart applications aimed at improving your quality of life. We offer a comprehensive suite of apps in health, outings, artificial intelligence, and tourism.',
    faqQ2: 'Are the apps free?',
    faqA2: 'Yes, all our core applications are free to use. We offer fully free basic features with premium subscription options for additional features and exclusive content.',
    faqQ3: 'How do I create a new account?',
    faqA3: 'You can easily create an account by clicking the "Sign Up" button at the top of the page. You can register using your email or Google account. Registration is quick and takes less than a minute.',
    faqQ4: 'What apps are currently available?',
    faqA4: 'Currently, OptiSize is available — a comprehensive eye health center. We are working on launching more apps soon.',
    faqQ5: 'Is my data safe?',
    faqA5: 'Absolutely! We take your data privacy very seriously. We use the latest encryption and data protection technologies, and we never share your personal information with any third party.',
    faqQ6: 'How can I contact you?',
    faqA6: 'You can reach us through the contact form on our "Contact Us" page, via email, or through our social media accounts.',
    
    // Newsletter
    newsletterTitle: 'Subscribe to Our Newsletter',
    newsletterDescription: 'Get the latest news, updates, and exclusive offers delivered directly to your inbox. Never miss out!',
    newsletterPlaceholder: 'Enter your email address',
    newsletterButton: 'Subscribe',
    newsletterSending: 'Subscribing...',
    newsletterSuccess: 'Successfully subscribed! Thank you.',
    newsletterAlready: 'This email is already subscribed.',
    newsletterError: 'An error occurred during subscription. Please try again.',
    
    // Testimonials
    testimonialsTitle: 'What Our Users Say',
    testimonialsSubtitle: 'Real reviews from users who trust our apps',
    
    // Blog
    blogTitle: 'Blog',
    blogSubtitle: 'Latest news and articles from Opti Group',
    blogReadMore: 'Read More',
    blogBackToBlog: 'Back to Blog',
    blogMinRead: 'min read',
    blogAll: 'All',
    blogHealth: 'Health',
    blogAI: 'AI',
    blogTourism: 'Tourism',
    blogUpdates: 'Updates',
    blog: 'Blog',
    
    // Notifications
    notificationsTitle: 'Notifications',
    notificationsEmpty: 'No notifications yet',
    notificationsMarkRead: 'Mark as read',
    
    // Profile & Favorites
    profileTitle: 'My Profile',
    profileFavorites: 'Favorite Apps',
    profileNoFavorites: 'No favorite apps yet',
    profileNoFavoritesDesc: 'Start adding your favorite apps by clicking the heart icon',
    favoriteAdded: 'Added to favorites',
    favoriteRemoved: 'Removed from favorites',
    profileAccountInfo: 'Account Information',
    profileRemoveFavorite: 'Remove from favorites',
    favoriteLoginPrompt: 'Sign in to add apps to your favorites',
    
    // Status Page
    statusPage: 'Service Status',
    statusAllOperational: 'All Systems Operational',
    statusPartialOutage: 'Partial Outage',
    statusMajorOutage: 'Major Outage',
    statusMaintenance: 'Scheduled Maintenance',
    statusOperational: 'Operational',
    statusDegraded: 'Degraded Performance',
    statusDown: 'Down',
    statusUnderMaintenance: 'Maintenance',
    statusUptime: 'Uptime',
    statusLast90Days: 'Last 90 Days',
    statusIncidents: 'Current Incidents',
    statusNoIncidents: 'No ongoing incidents',
    statusScheduledMaintenance: 'Scheduled Maintenance',
    statusNoMaintenance: 'No scheduled maintenance',
    statusHistory: 'Status History',
    
    // RSS
    blogRss: 'RSS Feed',
  },
} as const;

export type TranslationKey = keyof typeof translations.ar;
