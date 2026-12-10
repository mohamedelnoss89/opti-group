'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import BackToTop from '@/components/BackToTop';
import { motion } from 'framer-motion';
import { Download, Smartphone, FileText, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function StoreManagementPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isArabic = locale === 'ar';
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // تسجيل service worker على root (لجعل الموقع PWA قابل للتثبيت)
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const handleInstall = () => {
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.then((choice: any) => {
        if (choice.outcome === 'accepted') {
          alert(isArabic
            ? '✅ تم تثبيت التطبيق بنجاح!\nستجد أيقونة "إدارة المحل" على شاشتك الرئيسية.'
            : '✅ App installed successfully!\nYou will find "Store Mgmt" icon on your home screen.');
        }
        setInstallPrompt(null);
      });
    } else {
      // المتصفح لا يدعم التثبيت التلقائي - اعرض تعليمات يدوية
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      if (isIOS) {
        alert(isArabic
          ? 'لتثبيت التطبيق على iPhone:\n\n1. اضغط زر المشاركة (📤) في Safari\n2. اختر "إضافة إلى الشاشة الرئيسية"\n3. اضغط "إضافة"'
          : 'To install on iPhone:\n\n1. Tap Share button (📤) in Safari\n2. Choose "Add to Home Screen"\n3. Tap "Add"');
      } else {
        alert(isArabic
          ? 'لتثبيت التطبيق:\n\n• على Chrome: اضغط أيقونة التثبيت (⊕) في شريط العنوان\n• أو من القائمة (⋮) اختر "تثبيت التطبيق"\n• أو "إضافة إلى الشاشة الرئيسية"'
          : 'To install:\n\n• On Chrome: tap install icon (⊕) in address bar\n• Or from menu (⋮) choose "Install app"\n• Or "Add to Home screen"');
      }
    }
  };

  const features = isArabic ? [
    { icon: '📦', title: 'إدارة المخزون', desc: 'تتبّع كل صنف، رصيد، حد أدنى، تصنيفات، صور منتجات، وألوان تنبيه فورية.' },
    { icon: '🛒', title: 'تسجيل المبيعات', desc: 'سجّل كل بيع مع حساب الربح تلقائياً، نقدي أو آجل، وتحديث المخزون فوراً.' },
    { icon: '💼', title: 'الحسابات اليومية', desc: 'إيرادات ومصروفات متعددة، تصنيفات، صافي الدرج، وسجل الأيام السابقة.' },
    { icon: '👥', title: 'الموردون والديون', desc: 'بيانات الموردين، فواتير، دفعات، كشف حساب، وإجمالي الديون المستحقة.' },
    { icon: '📥', title: 'المشتريات والوارد', desc: 'سجّل فاتورة شراء كاملة وحدّث المخزون وحساب المورد تلقائياً في خطوة.' },
    { icon: '📊', title: 'التقارير والتحليلات', desc: 'رسوم بيانية، أكثر الأصناف حركة، الراكدة، تصدير CSV و PDF.' },
    { icon: '📜', title: 'سجل حركة المخزون', desc: 'كل حركة موثقة (قبل/بعد، تاريخ، ساعة) مع إمكانية إلغاء أي حركة.' },
    { icon: '🔒', title: 'الحماية والخصوصية', desc: 'قفل PIN، بصمة، وكل البيانات محفوظة محلياً على جهازك فقط.' },
  ] : [
    { icon: '📦', title: 'Inventory Management', desc: 'Track every item, balance, minimum threshold, categories, product images, and instant alert colors.' },
    { icon: '🛒', title: 'Sales Recording', desc: 'Record every sale with automatic profit calculation, cash or credit, and instant inventory updates.' },
    { icon: '💼', title: 'Daily Accounts', desc: 'Multiple revenues and expenses, categories, daily net, and previous days history.' },
    { icon: '👥', title: 'Suppliers & Debts', desc: 'Supplier data, invoices, payments, account statement, and total outstanding debts.' },
    { icon: '📥', title: 'Purchases', desc: 'Record a complete purchase invoice and update inventory and supplier account automatically.' },
    { icon: '📊', title: 'Reports & Analytics', desc: 'Charts, most moving items, idle items, CSV and PDF export.' },
    { icon: '📜', title: 'Movement Log', desc: 'Every movement documented (before/after, date, time) with the ability to cancel any movement.' },
    { icon: '🔒', title: 'Security & Privacy', desc: 'PIN lock, fingerprint, and all data stored locally on your device only.' },
  ];

  const steps = isArabic ? [
    { num: '1', title: 'افتح الرابط من الموبايل', desc: 'افتح هذا الرابط من متصفح الهاتف (Chrome أو Safari).' },
    { num: '2', title: 'اضغط "تثبيت التطبيق"', desc: 'اضغط الزر الأخضر في الأعلى، أو من قائمة المتصفح اختر "إضافة إلى الشاشة الرئيسية".' },
    { num: '3', title: 'استخدم التطبيق', desc: 'ستجد أيقونة التطبيق على شاشتك الرئيسية. يعمل بدون إنترنت بالكامل.' },
  ] : [
    { num: '1', title: 'Open Link from Mobile', desc: 'Open this link from your phone browser (Chrome or Safari).' },
    { num: '2', title: 'Tap "Install App"', desc: 'Tap the green button above, or from browser menu choose "Add to Home Screen".' },
    { num: '3', title: 'Use the App', desc: 'You will find the app icon on your home screen. Works fully offline.' },
  ];

  return (
    <div dir={isArabic ? 'rtl' : 'ltr'} className="min-h-screen flex flex-col">
      <Header onMenuToggle={() => router.push('/')} />

      <main className="flex-1 pt-16">
        {/* Hero */}
        <section
          className="relative py-20 px-4 text-center text-white overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)' }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 50%, rgba(255,255,255,0.1), transparent 70%)' }}
          />
          <div className="max-w-3xl mx-auto relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="text-7xl mb-4">🏪</div>
              <h1 className={`text-4xl sm:text-5xl font-black mb-4 ${isArabic ? 'font-arabic' : ''}`}>
                {isArabic ? 'إدارة وتوجيه المحل' : 'Store Management & Guidance'}
              </h1>
              <p className={`text-lg mb-8 opacity-95 ${isArabic ? 'font-arabic' : ''}`}>
                {isArabic
                  ? 'تطبيق متكامل لإدارة محلك — مخزون، مبيعات، حسابات، موردين، تقارير. يعمل بدون إنترنت.'
                  : 'Comprehensive app for managing your store — inventory, sales, accounts, suppliers, reports. Works offline.'}
              </p>

              {/* Download buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
                <button
                  onClick={handleInstall}
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-bold text-base transition-all hover:scale-105"
                  style={{ background: 'white', color: '#2196F3' }}
                >
                  <Download className="w-5 h-5" />
                  <span className={isArabic ? 'font-arabic' : ''}>
                    {isArabic ? 'تثبيت التطبيق' : 'Install App'}
                  </span>
                </button>
                <a
                  href="/mokhazny-source.zip"
                  download
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-bold text-base transition-all hover:scale-105"
                  style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '2px solid white' }}
                >
                  <Smartphone className="w-5 h-5" />
                  <span className={isArabic ? 'font-arabic' : ''}>
                    {isArabic ? 'تحميل كود Flutter المصدري' : 'Download Flutter Source Code'}
                  </span>
                </a>
              </div>

              <div className="flex flex-wrap gap-3 justify-center">
                {(isArabic
                  ? ['يعمل بدون إنترنت', 'مجاني بالكامل', 'عربي RTL', 'قابل للتثبيت']
                  : ['Works Offline', 'Free', 'Arabic RTL', 'Installable']
                ).map((badge, i) => (
                  <span key={i} className="px-4 py-2 rounded-full text-sm font-semibold" style={{ background: 'rgba(255,255,255,0.15)' }}>
                    ✓ {badge}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 px-4" style={{ background: 'rgba(255,255,255,0.02)' }}>
          <div className="max-w-6xl mx-auto">
            <h2 className={`text-3xl font-black text-center mb-3 ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(232,232,232,0.9)' }}>
              {isArabic ? 'كل ما يحتاجه محلك في تطبيق واحد' : 'Everything Your Store Needs in One App'}
            </h2>
            <p className={`text-center mb-12 ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(192,192,192,0.5)' }}>
              {isArabic ? 'أدوات احترافية لإدارة محلك بسهولة وكفاءة' : 'Professional tools to manage your store easily and efficiently'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {features.map((f, i) => (
                <motion.div
                  key={i}
                  className="rounded-2xl p-6"
                  style={{
                    background: 'rgba(26,31,54,0.4)',
                    border: '1px solid rgba(192,192,192,0.08)',
                  }}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  whileHover={{ y: -4, borderColor: 'rgba(33,150,243,0.3)' }}
                >
                  <div className="text-3xl mb-3">{f.icon}</div>
                  <h3 className={`text-base font-bold mb-2 ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(232,232,232,0.9)' }}>
                    {f.title}
                  </h3>
                  <p className={`text-sm leading-relaxed ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(192,192,192,0.5)' }}>
                    {f.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How to Install */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className={`text-3xl font-black text-center mb-3 ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(232,232,232,0.9)' }}>
              {isArabic ? 'كيفية تثبيت التطبيق على الموبايل' : 'How to Install on Mobile'}
            </h2>
            <p className={`text-center mb-12 ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(192,192,192,0.5)' }}>
              {isArabic ? 'ثلاث خطوات بسيطة — لا يحتاج متجر تطبيقات' : 'Three simple steps — no app store needed'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
              {steps.map((s, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-black text-white flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #2196F3, #1976D2)' }}
                  >
                    {s.num}
                  </div>
                  <div>
                    <h3 className={`text-base font-bold mb-1 ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(232,232,232,0.9)' }}>
                      {s.title}
                    </h3>
                    <p className={`text-sm ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(192,192,192,0.5)' }}>
                      {s.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* APK Card */}
            <div
              className="rounded-2xl p-8 flex flex-col sm:flex-row gap-6 items-center"
              style={{
                background: 'rgba(26,31,54,0.4)',
                border: '2px solid rgba(33,150,243,0.3)',
              }}
            >
              <div className="text-6xl">📱</div>
              <div className="flex-1 text-center sm:text-right">
                <h3 className={`text-xl font-bold mb-2 ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(232,232,232,0.9)' }}>
                  {isArabic ? 'تطبيق أندرويد أصلي (APK)' : 'Native Android App (APK)'}
                </h3>
                <p className={`text-sm mb-2 ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(192,192,192,0.5)' }}>
                  {isArabic
                    ? 'للحصول على APK حقيقي يثبّت على أندرويد مباشرة، حمّل كود Flutter المصدري الكامل وابنِه على جهازك بـ Flutter SDK.'
                    : 'To get a real APK that installs on Android directly, download the full Flutter source code and build it on your machine with Flutter SDK.'}
                </p>
                <p className={`text-xs mb-4 ${isArabic ? 'font-arabic' : ''}`} style={{ color: 'rgba(245,158,11,0.7)' }}>
                  ⚠ {isArabic
                    ? 'ملاحظة: الملف المتاح هو الكود المصدري (zip)، وليس APK جاهز. تحتاج Flutter SDK لبناء APK.'
                    : 'Note: The available file is source code (zip), not a ready APK. You need Flutter SDK to build the APK.'}
                </p>
                <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                  <a
                    href="/mokhazny-source.zip"
                    download
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold no-underline transition-all hover:scale-105"
                    style={{ background: 'rgba(33,150,243,0.1)', border: '1px solid rgba(33,150,243,0.3)', color: '#2196F3' }}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span className={isArabic ? 'font-arabic' : ''}>{isArabic ? 'تحميل الكود المصدري' : 'Download Source Code'}</span>
                  </a>
                  <a
                    href="/APK_BUILD_INSTRUCTIONS.txt"
                    download
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold no-underline transition-all hover:scale-105"
                    style={{ background: 'rgba(33,150,243,0.1)', border: '1px solid rgba(33,150,243,0.3)', color: '#2196F3' }}
                  >
                    <FileText className="w-4 h-4" />
                    <span className={isArabic ? 'font-arabic' : ''}>{isArabic ? 'تعليمات البناء' : 'Build Instructions'}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Back button */}
        <div className="text-center py-12">
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'rgba(192,192,192,0.05)', border: '1px solid rgba(192,192,192,0.1)', color: 'rgba(192,192,192,0.7)' }}
          >
            {isArabic ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span className={isArabic ? 'font-arabic' : ''}>{isArabic ? 'العودة للرئيسية' : 'Back to Home'}</span>
          </button>
        </div>
      </main>

      <BackToTop />
    </div>
  );
}
