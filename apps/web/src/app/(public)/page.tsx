'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Calendar,
  MapPin,
  Search,
  ArrowRight,
  ShieldCheck,
  Zap,
  Ticket,
  ChevronLeft,
  ChevronRight,
  Building2,
  CheckCircle2,
  Plus,
  Minus,
  MessageSquare,
  QrCode,
  CreditCard,
  Lock,
  ArrowUpRight,
  Sparkles,
  Users,
  Smartphone,
  Star,
  Check,
  Clock,
  FileCheck,
  Layers,
  BarChart3,
  Armchair,
  ArrowLeftRight,
  HeartHandshake,
  FileText,
  Music,
  Mic2,
  Trophy,
  Palette,
  Heart,
  Store,
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { apiClient } from '@/lib/api-client';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EventCard } from '@/components/event/event-card';
import {
  HeroGlassVisualMockup,
  CountdownSpotlightSection,
  VisualCityCardsSection,
  OrganizerSpotlightSection,
  CommunityFeedSection,
  QuickTicketLookupSection,
  PricingGlassSection,
  AffiliateRecruitmentSection,
} from '@/components/home/landing-glass-sections';
import {
  ScrollProgressBar,
  ParallaxAuroraBackdrop,
  ScrollReveal,
  BackToTopGlassButton,
} from '@/components/home/scroll-effects';

interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  bannerUrl: string;
  location: string;
  startDate: string;
  endDate: string;
  isDateTba?: boolean;
  organizer: {
    name: string;
    slug?: string;
    avatarUrl?: string;
  };
  ticketCategories?: {
    price: number;
  }[];
}

// Kategori jumbotron
const categories = [
  'Semua Event',
  'Konser & Festival Musik',
  'Workshop, Seminar & Konferensi',
  'Sport',
  'Pertunjukan Seni & Budaya',
  'Event Komunitas & Gathering',
  'Event Religi & Sosial',
  'Pameran',
];

const cities = [
  'Semua Kota',
  'Jakarta',
  'Bandung',
  'Surabaya',
  'Yogyakarta',
  'Bali',
  'Medan',
  'Semarang',
];


// Partner & Organizer ticker items
const trustedPartners = [
  'Soundrenaline Waves',
  'Jakarta Music Fest',
  'Indo Culinary Expo',
  'Indo Creative Summit',
  'Borobudur Marathon',
  'Java Jazz Festival',
  'Nusantara Arts Fest',
  'Nusantara Coffee Week',
];

// Category Bento Cards (Liquid Glass)
const categoryBentoCards = [
  {
    id: 'Konser & Festival Musik',
    title: 'Konser & Festival Musik',
    subtitle: 'Live music, tur artis, & festival skala besar',
    icon: Music,
    accent: 'from-teal-500/20 to-cyan-500/10 text-[#08ADAE]',
  },
  {
    id: 'Workshop, Seminar & Konferensi',
    title: 'Seminar & Workshop',
    subtitle: 'Kelas praktis, konferensi bisnis, & sertifikasi',
    icon: Mic2,
    accent: 'from-sky-500/20 to-blue-500/10 text-sky-600',
  },
  {
    id: 'Sport',
    title: 'Olahraga & Lari',
    subtitle: 'Fun run, marathon, & turnamen komunitas',
    icon: Trophy,
    accent: 'from-amber-500/20 to-orange-500/10 text-amber-600',
  },
  {
    id: 'Pertunjukan Seni & Budaya',
    title: 'Seni, Teater & Budaya',
    subtitle: 'Pementasan orkestra, galeri, & pertunjukan lokal',
    icon: Palette,
    accent: 'from-violet-500/20 to-purple-500/10 text-violet-600',
  },
  {
    id: 'Event Religi & Sosial',
    title: 'Kajian & Event Religi',
    subtitle: 'Kajian akbar, sholawat, & kegiatan amal',
    icon: Heart,
    accent: 'from-emerald-500/20 to-teal-500/10 text-emerald-600',
  },
  {
    id: 'Pameran',
    title: 'Pameran & Expo',
    subtitle: 'Bazaar kuliner, pameran kreatif, & trade expo',
    icon: Store,
    accent: 'from-rose-500/20 to-pink-500/10 text-rose-600',
  },
];

// Flagship TAQtix Ecosystem Features (Liquid Glass Showcase)
const ecosystemFeatures = [
  {
    title: 'Pilih Nomor Kursi Interaktif',
    desc: 'Untuk konser indoor, teater, dan konferensi internasional, penonton dapat memilih nomor kursi favorit secara langsung layaknya bioskop.',
    icon: Armchair,
    badge: 'Seating Layout',
  },
  {
    title: 'Komunitas & Profil EO Sosial',
    desc: 'Ikuti penyelenggara acara favorit Anda, pantau pengumuman lineup terbaru, teaser, dan jadwal rilis tiket langsung dari profil EO.',
    icon: Users,
    badge: 'Community Hub',
  },
  {
    title: 'Transfer Tiket Resmi & Aman',
    desc: 'Berhalangan hadir? Pindahtangankan e-ticket ke rekan secara resmi — QR lama otomatis hangus dan QR baru terverifikasi diterbitkan.',
    icon: ArrowLeftRight,
    badge: 'Anti-Calo',
  },
  {
    title: 'Program Partner & Afiliasi',
    desc: 'Kolaborasi bersama influencer dan komunitas melalui link referral unik dengan pelacakan klik, konversi, dan komisi otomatis.',
    icon: HeartHandshake,
    badge: 'Growth Engine',
  },
  {
    title: 'E-Ticket & Invoice PDF Resmi',
    desc: 'Unduh e-ticket ber-QR vektor tajam sekaligus invoice resmi dalam format PDF langsung dari halaman tiket Anda.',
    icon: FileText,
    badge: 'Siap Cetak',
  },
  {
    title: 'Checkout Kilat Tanpa Ribet',
    desc: 'Mendukung pembelian cepat tanpa wajib registrasi (Guest Checkout) untuk event yang mengaktifkannya, cukup isi nama, email & WA.',
    icon: Zap,
    badge: 'Fast Checkout',
  },
];

// Supported Payment Channels
const paymentMethods = [
  'QRIS Semua Bank & E-Wallet',
  'BCA Virtual Account',
  'Mandiri Virtual Account',
  'BNI Virtual Account',
  'BRI Virtual Account',
  'Permata VA',
  'GoPay',
  'OVO',
  'DANA',
  'ShopeePay',
];

// 4-Step How It Works Guide
const howItWorksSteps = [
  {
    step: '01',
    title: 'Temukan Event Pilihan',
    desc: 'Jelajahi konser musik, festival, seminar, turnamen olahraga, dan seni. Filter berdasarkan kota atau kategori acara favorit Anda.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Pilih Kategori & Tiket',
    desc: 'Tersedia pilihan Early Bird, Presale hingga VIP. Kuota tiket diamankan secara otomatis saat Anda masuk ke proses checkout.',
    icon: Ticket,
  },
  {
    step: '03',
    title: 'Bayar Instan & Aman',
    desc: 'Selesaikan pembayaran menggunakan QRIS instan dari semua e-wallet dan m-banking, atau Virtual Account bank utama.',
    icon: CreditCard,
  },
  {
    step: '04',
    title: 'E-Ticket Masuk WhatsApp',
    desc: 'E-Ticket resmi ber-QR Code unik langsung terkirim ke WhatsApp Anda dan tersimpan di akun. Cukup tunjukkan saat gate check-in.',
    icon: Smartphone,
  },
];

// Security & Platform Reliability Pillars
const securityPillars = [
  {
    title: 'Kriptografi QR Code Anti-Pemalsuan',
    desc: 'Setiap e-ticket dibekali tanda tangan digital terenkripsi yang divalidasi langsung oleh sistem. Menjamin 100% keaslian dan mencegah tiket ganda.',
    icon: ShieldCheck,
    tag: 'Keamanan 100%',
  },
  {
    title: 'Virtual Waiting Room Anti-Crash',
    desc: 'Sistem antrean pintar berbasis cloud menjaga kestabilan sistem saat terjadi lonjakan traffic tiket war ribuan pengguna secara bersamaan.',
    icon: Zap,
    tag: 'High Concurrency',
  },
  {
    title: 'WhatsApp Dispatcher Real-Time',
    desc: 'Tiket dan invoice resmi dikirimkan langsung ke nomor WhatsApp pembeli dalam hitungan detik, bebas dari risiko tersasar ke folder spam email.',
    icon: MessageSquare,
    tag: 'Kirim Instan',
  },
  {
    title: 'Scanner Gate Kru Super Cepat',
    desc: 'Aplikasi scanner resmi kru pintu masuk mampu memvalidasi tiket dalam <0.3 detik per pengunjung, meminimalisir antrean panjang di venue.',
    icon: QrCode,
    tag: 'Check-in <0.3s',
  },
];

// Organizer Solutions
const organizerBenefits = [
  {
    title: 'Dashboard Penjualan Real-Time',
    desc: 'Pantau grafik penjualan tiket, omset, sisa kuota per kategori, dan data pembeli detik demi detik secara transparan.',
    icon: BarChart3,
  },
  {
    title: 'Manajemen Tiket Multi-Kategori',
    desc: 'Atur jadwal rilis Early Bird, Presale 1, Presale 2, VIP, custom field formulir pembeli, hingga batasan maksimal per pemesanan.',
    icon: Layers,
  },
  {
    title: 'Aplikasi Crew Scanner Siap Pakai',
    desc: 'Kru lapangan cukup login dengan akun scanner untuk memindai tiket penonton secara online maupun sinkronisasi offline.',
    icon: QrCode,
  },
  {
    title: 'Pencairan Dana Terjadwal & Pasti',
    desc: 'Laporan keuangan terintegrasi dengan pencairan dana penjualan tiket yang transparan, aman, dan tepat waktu ke rekening EO.',
    icon: CheckCircle2,
  },
];

// Event Day Checklist
const eventDayChecklist = [
  {
    title: 'Siapkan E-Ticket di WhatsApp atau Akun',
    desc: 'Pastikan pesan WhatsApp dari TAQtix atau menu Tiket Saya sudah siap di HP Anda. Disarankan menyimpan tangkapan layar (screenshot) sebagai cadangan jika sinyal venue padat.',
  },
  {
    title: 'Bawa Identitas Resmi (KTP / SIM / Paspor)',
    desc: 'Petugas keamanan gerbang dapat sewaktu-waktu meminta pencocokan identitas fisik dengan nama pemesan yang tertera pada e-ticket.',
  },
  {
    title: 'Tiba Lebih Awal saat Open Gate',
    desc: 'Gerbang venue umumnya dibuka 1-2 jam sebelum acara utama. Tiba lebih awal membantu Anda melewati pemeriksaan barang dan gate scan dengan santai.',
  },
  {
    title: 'Patuhi Aturan Keamanan Venue',
    desc: 'Hindari membawa senjata tajam, obat terlarang, flare, botol kaca, serta kamera profesional DSLR/Mirrorless tanpa izin media resmi dari pihak EO.',
  },
];

// User Testimonials
const userReviews = [
  {
    name: 'Dimas Arya Pratama',
    role: 'Penonton Konser • Jakarta',
    comment:
      'Pengalaman beli tiket war paling tenang! Masuk antrean waiting room teratur, begitu giliran tinggal scan QRIS langsung e-ticket masuk WhatsApp dalam 5 detik.',
    rating: 5,
    event: 'Jakarta Live Fest 2026',
  },
  {
    name: 'Sarah Amanda',
    role: 'Festival Goer • Bandung',
    comment:
      'Tampilan tiketnya rapi banget dan pas nyampe gate venue tinggal sodorin QR code di WhatsApp, kru langsung scan hitungan detik tanpa hambatan.',
    rating: 5,
    event: 'Wave Fest Sound Bandung',
  },
  {
    name: 'Rian Hidayat',
    role: 'Promotor & Event Organizer • Surabaya',
    comment:
      'Dashboard TAQtix bikin tim kami gampang banget pantau kuota dan sales. Crew scanner di gate juga stabil walaupun ribuan orang masuk bersamaan.',
    rating: 5,
    event: 'East Java Creative Expo',
  },
];

// FAQ items
const faqs = [
  {
    q: 'Bagaimana cara menerima tiket setelah pembayaran berhasil?',
    a: 'E-ticket resmi ber-QR Code unik akan langsung dikirimkan ke nomor WhatsApp Anda secara otomatis dalam hitungan detik. Tiket juga selalu tersimpan di akun Anda pada menu "Tiket Saya".',
  },
  {
    q: 'Apakah ada jaminan terhindar dari double-booking tiket?',
    a: 'Ya, 100%. TAQtix menerapkan sistem Concurrency Locking real-time. Begitu tiket dipilih dan masuk proses checkout, slot kursi langsung dikunci untuk Anda sehingga tidak bisa dibeli oleh pengguna lain.',
  },
  {
    q: 'Metode pembayaran apa saja yang tersedia?',
    a: 'Mendukung QRIS instan (GoPay, OVO, Dana, ShopeePay, BCA Mobile, dll.), Virtual Account seluruh bank utama (BCA, Mandiri, BNI, BRI, Permata), serta transfer bank dengan verifikasi otomatis tanpa perlu upload struk.',
  },
  {
    q: 'Bagaimana proses validasi tiket di lokasi acara (venue)?',
    a: 'Cukup tunjukkan barcode atau QR code langsung dari pesan WhatsApp Anda ke kru di pintu masuk. Scanner kru kami memproses validasi tiket dalam <0.4 detik tanpa hambatan antrean.',
  },
  {
    q: 'Bagaimana jika saya ingin menyelenggarakan acara sendiri di TAQtix?',
    a: 'Klik "Bikin Event (EO)" di menu atas atau bawah situs. Anda dapat mendaftar gratis, mengatur kategori tiket, membuat link afiliasi penjualan, serta mengunduh scanner kru resmi.',
  },
];

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams?.get('category');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || 'Semua Event');
  const [selectedCity, setSelectedCity] = useState('Semua Kota');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [recentOrder, setRecentOrder] = useState<{ orderId: string; timestamp: number } | null>(null);

  // Check recent order in localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('taqtix_recent_order');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Date.now() - parsed.timestamp < 3 * 24 * 60 * 60 * 1000) {
          setRecentOrder(parsed);
        }
      }
    } catch {}
  }, []);

  // Sync category param from URL if changed
  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);



  const { data: eventsResponse, isLoading } = useQuery({
    queryKey: ['public-events'],
    queryFn: async () => {
      const res = await apiClient.get('/events');
      return res.data;
    },
  });

  const { data: bannersResponse } = useQuery({
    queryKey: ['public-banners'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/banners');
        return res.data;
      } catch {
        return { data: [] };
      }
    },
  });

  const { data: highlightsResponse } = useQuery({
    queryKey: ['public-organizer-highlights'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/organizers/public/highlights');
        return res.data?.data || { organizers: [], posts: [] };
      } catch {
        return { organizers: [], posts: [] };
      }
    },
  });

  const events: Event[] = eventsResponse?.data || [];
  const banners: { id: string; title: string; imageUrl: string; linkUrl?: string | null }[] =
    Array.isArray(bannersResponse?.data) ? bannersResponse.data : [];
  const highlightOrganizers = highlightsResponse?.organizers || [];
  const highlightPosts = highlightsResponse?.posts || [];

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setBannerIdx((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  // Filter based on Search and Category (Requirement 13)
  const filteredEvents = events.filter((e) => {
    const q = search.toLowerCase();
    const title = (e.title || '').toLowerCase();
    const location = (e.location || '').toLowerCase();
    const description = (e.description || '').toLowerCase();

    const matchesSearch =
      title.includes(q) || location.includes(q) || description.includes(q);

    if (!matchesSearch) return false;

    if (selectedCategory === 'Semua Event' || selectedCategory === 'Semua') return true;
    if (selectedCategory === 'Konser & Festival Musik' || selectedCategory === 'Konser') {
      return (
        e.title.toLowerCase().includes('concert') ||
        e.title.toLowerCase().includes('konser') ||
        e.title.toLowerCase().includes('musik') ||
        e.title.toLowerCase().includes('music') ||
        e.title.toLowerCase().includes('festival') ||
        e.title.toLowerCase().includes('fest')
      );
    }
    if (selectedCategory === 'Workshop, Seminar & Konferensi' || selectedCategory === 'Workshop') {
      return (
        e.title.toLowerCase().includes('workshop') ||
        e.title.toLowerCase().includes('seminar') ||
        e.title.toLowerCase().includes('konferensi') ||
        e.title.toLowerCase().includes('kelas') ||
        e.title.toLowerCase().includes('pelatihan')
      );
    }
    if (selectedCategory === 'Sport') {
      return (
        e.title.toLowerCase().includes('sport') ||
        e.title.toLowerCase().includes('lari') ||
        e.title.toLowerCase().includes('marathon') ||
        e.title.toLowerCase().includes('olahraga')
      );
    }
    if (selectedCategory === 'Pertunjukan Seni & Budaya' || selectedCategory === 'Art & Culture') {
      return (
        e.title.toLowerCase().includes('art') ||
        e.title.toLowerCase().includes('culture') ||
        e.title.toLowerCase().includes('budaya') ||
        e.title.toLowerCase().includes('seni') ||
        e.title.toLowerCase().includes('teater') ||
        e.title.toLowerCase().includes('tari')
      );
    }
    if (selectedCategory === 'Event Komunitas & Gathering') {
      return (
        e.title.toLowerCase().includes('komunitas') ||
        e.title.toLowerCase().includes('gathering') ||
        e.title.toLowerCase().includes('meetup') ||
        e.title.toLowerCase().includes('community')
      );
    }
    if (selectedCategory === 'Event Religi & Sosial' || selectedCategory === 'Kajian') {
      return (
        e.title.toLowerCase().includes('religi') ||
        e.title.toLowerCase().includes('kajian') ||
        e.title.toLowerCase().includes('sosial') ||
        e.title.toLowerCase().includes('amal')
      );
    }
    if (selectedCategory === 'Pameran' || selectedCategory === 'Bazaar & Culinary') {
      return (
        e.title.toLowerCase().includes('pameran') ||
        e.title.toLowerCase().includes('expo') ||
        e.title.toLowerCase().includes('bazaar') ||
        e.title.toLowerCase().includes('culinary') ||
        e.title.toLowerCase().includes('exhibition')
      );
    }
    return true;
  });

  // Events filtered by City for the Slider
  const cityEvents = events.filter((e) => {
    if (selectedCity === 'Semua Kota') return true;
    return e.location.toLowerCase().includes(selectedCity.toLowerCase());
  });


  return (
    <div className="space-y-16 pb-20 relative">
      {/* Global Liquid Glass Scroll Effects */}
      <ScrollProgressBar />
      <ParallaxAuroraBackdrop />
      <BackToTopGlassButton />

      {/* ========================================================================= */}
      {/* 1. HERO SECTION (HEADLINE, SEARCH & DISCOVERY)                            */}
      {/* ========================================================================= */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto pt-2 sm:pt-6 space-y-6">
          {recentOrder && (
            <Link
              href="/tickets"
              className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#08ADAE]/10 border border-[#08ADAE]/30 text-[#08ADAE] hover:bg-[#08ADAE]/20 transition flex items-center gap-2 shadow-xs group"
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>Kamu memiliki transaksi tiket di perangkat ini</span>
              <span className="underline group-hover:translate-x-0.5 transition-transform flex items-center">
                Lihat Semua Tiket
                <ArrowRight className="w-3 h-3 ml-0.5 inline" />
              </span>
            </Link>
          )}

          {/* Liquid Glass Badge */}
          <div className="liquid-glass-pill px-4 py-1.5 rounded-full inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-[#08ADAE] ring-4 ring-[#08ADAE]/20" />
            <span>Temukan event seru di sekitarmu</span>
          </div>

          {/* Main Headline (Solid Colors) */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[1.12]">
            Temukan Acara Favorit.{' '}
            <span className="text-[#08ADAE]">Beli Tiket Resmi</span> Tanpa Ribet.
          </h1>

          {/* Subtitle */}
          <p className="text-slate-600 text-base sm:text-lg max-w-2xl leading-relaxed">
            Cari konser, festival, workshop, olahraga, pertunjukan seni, dan berbagai pengalaman menarik lainnya. Temukan event favoritmu dan pesan tiketnya dengan mudah di TAQtix.
          </p>

          {/* Liquid Glass Unified Search Dock */}
          <div className="w-full max-w-3xl mt-2 p-2 liquid-glass-pill rounded-2xl sm:rounded-full shadow-lg flex flex-col sm:flex-row items-center gap-2 transition-all hover:shadow-xl">
            <div className="flex items-center gap-3 px-4 py-2 w-full sm:w-auto flex-1">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Cari konser, festival, workshop, olahraga, seni..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
            </div>

            <div className="h-5 w-px bg-slate-200/80 hidden sm:block" />

            <div className="flex items-center gap-2 px-3 py-2 w-full sm:w-44 border-t sm:border-t-0 border-slate-100">
              <MapPin className="h-4 w-4 text-[#08ADAE] shrink-0" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                const el = document.getElementById('discovery-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#08ADAE] hover:bg-[#07999A] text-white text-xs font-bold transition flex items-center justify-center gap-2 shrink-0 cursor-pointer shadow-[0_4px_14px_rgba(8,173,174,0.35),inset_0_1px_1px_rgba(255,255,255,0.4)] active:scale-95"
            >
              <span>Cari Event</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Quick Category Pills with Liquid Glass Feel */}
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer',
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'liquid-glass-card text-slate-700 hover:text-slate-900 hover:bg-white/90'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* INTERACTIVE GLASS MOCKUP (E-TICKET QR + MINI SEAT MAP) */}
        <HeroGlassVisualMockup />

        {/* ORGANIZER & PARTNER LIQUID GLASS STRIP */}
        <div className="mt-12 py-5 px-6 rounded-2xl liquid-glass border border-white/80">
          <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3.5">
            Dipercaya oleh Penyelenggara Event & Festival Terkemuka
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 text-xs sm:text-sm font-bold text-slate-600">
            {trustedPartners.map((p, i) => (
              <span key={i} className="hover:text-[#08ADAE] transition-colors cursor-default">
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 1B. BANNER PROMOSI GLASSMORPHISM SLIDER (ADMIN BANNERS)                   */}
      {/* ========================================================================= */}
      {banners.length > 0 && banners[bannerIdx] && (
        <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="liquid-glass-featured rounded-3xl p-2 sm:p-3 relative group">
            <div className="relative rounded-2xl overflow-hidden aspect-[16/7] sm:aspect-[21/7] bg-slate-900">
              {banners[bannerIdx].linkUrl ? (
                <a
                  href={banners[bannerIdx].linkUrl!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full h-full"
                >
                  <img
                    src={banners[bannerIdx].imageUrl}
                    alt={banners[bannerIdx].title}
                    className="w-full h-full object-cover"
                  />
                </a>
              ) : (
                <img
                  src={banners[bannerIdx].imageUrl}
                  alt={banners[bannerIdx].title}
                  className="w-full h-full object-cover"
                />
              )}

              {banners[bannerIdx].title && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent px-6 pb-5 pt-12 pointer-events-none">
                  <p className="text-white font-bold text-sm sm:text-lg tracking-tight line-clamp-1">
                    {banners[bannerIdx].title}
                  </p>
                </div>
              )}

              {banners.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setBannerIdx((prev) => (prev - 1 + banners.length) % banners.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full liquid-glass-pill text-slate-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    aria-label="Banner sebelumnya"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBannerIdx((prev) => (prev + 1) % banners.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full liquid-glass-pill text-slate-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    aria-label="Banner berikutnya"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 right-4 liquid-glass-dark px-2.5 py-1.5 rounded-full flex items-center gap-1.5">
                    {banners.map((b, i) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBannerIdx(i)}
                        className={cn(
                          'h-1.5 rounded-full transition-all cursor-pointer',
                          i === bannerIdx ? 'w-5 bg-[#08ADAE]' : 'w-1.5 bg-white/50 hover:bg-white/80'
                        )}
                        aria-label={`Banner ${i + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 1C. JELAJAHI BERDASARKAN KATEGORI (LIQUID GLASS BENTO GRID)               */}
      {/* ========================================================================= */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#08ADAE]" />
              Kategori Pilihan
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Jelajahi Sesuai Minat Anda
            </h2>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#08ADAE] hover:underline"
          >
            <span>Lihat Semua Katalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {categoryBentoCards.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  document.getElementById('discovery-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={cn(
                  'liquid-glass-card rounded-2xl p-5 text-left flex items-center gap-4 cursor-pointer group',
                  isSelected && 'ring-2 ring-[#08ADAE]/60 bg-white/90'
                )}
              >
                <div
                  className={cn(
                    'w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center shrink-0 border border-white/80 shadow-xs group-hover:scale-105 transition-transform',
                    cat.accent
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#08ADAE] transition-colors truncate">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{cat.subtitle}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#08ADAE] group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 1D. EVENT TERDEKAT DENGAN COUNTDOWN TIMER REAL-TIME                       */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
        <CountdownSpotlightSection events={events} />
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 2. CARA MUDAH MENDAPATKAN TIKET (4-STEP HOW IT WORKS)                     */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#08ADAE]" />
            Alur Pemesanan Cepat
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Cara Mudah Mendapatkan Tiket di TAQtix
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Proses pemesanan tiket resmi tanpa ribet, terverifikasi otomatis, dan langsung masuk ke WhatsApp Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {howItWorksSteps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="liquid-glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between group hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="h-11 w-11 rounded-xl bg-[#08ADAE]/10 border border-[#08ADAE]/20 flex items-center justify-center text-[#08ADAE] group-hover:bg-[#08ADAE] group-hover:text-white transition-colors duration-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-2xl font-black text-slate-200 group-hover:text-[#08ADAE]/40 transition-colors font-mono">
                    {item.step}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </ScrollReveal>


      {/* ========================================================================= */}
      {/* 3. SLIDER EVENT PER KOTA / OFFICIAL EVENTS                                */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#08ADAE]" />
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Official Event
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Event resmi yang bisa dibeli tiketnya langsung lewat TAQtix.
            </p>
          </div>

          {/* City Selector Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={cn(
                  'px-4 py-2 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer',
                  selectedCity === city
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'liquid-glass-card text-slate-700 hover:bg-white/90 hover:text-slate-900'
                )}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Event Slider */}
        {cityEvents.length === 0 ? (
          <div className="p-8 text-center liquid-glass rounded-2xl text-xs sm:text-sm text-slate-500">
            Belum ada jadwal event di kota <span className="font-semibold text-slate-700">{selectedCity}</span>. Coba pilih kota lain atau &quot;Semua Kota&quot;.
          </div>
        ) : (
          <div className="flex gap-5 overflow-x-auto pb-4 pt-1 scrollbar-none snap-x">
            {cityEvents.map((evt) => {
              const minPrice = evt.ticketCategories?.[0]?.price ?? 100000;
              return (
                <div key={evt.id} className="w-72 sm:w-80 shrink-0 snap-start">
                  <EventCard
                    id={evt.id}
                    slug={evt.slug}
                    title={evt.title}
                    description={evt.description}
                    bannerUrl={evt.bannerUrl}
                    location={evt.location}
                    startDate={evt.startDate}
                    endDate={evt.endDate}
                    isDateTba={evt.isDateTba}
                    organizer={evt.organizer}
                    minPrice={minPrice}
                    isOfficial={true}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 3B. JELAJAHI KOTA POPULER (VISUAL CITY CARDS)                             */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
        <VisualCityCardsSection events={events} onSelectCity={setSelectedCity} />
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 4. STAT COUNTER STRIP (LIQUID GLASS CAPSULE)                               */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="liquid-glass rounded-2xl py-6 px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center shadow-sm">
          <div className="space-y-1">
            <p className="text-3xl font-black text-slate-900">10k+</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tiket Terjual</p>
          </div>
          <div className="space-y-1 border-l border-slate-200/80">
            <p className="text-3xl font-black text-[#08ADAE]">50+</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Event Sukses</p>
          </div>
          <div className="space-y-1 border-l border-slate-200/80">
            <p className="text-3xl font-black text-slate-900">2.5k+</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Partner Afiliasi</p>
          </div>
          <div className="space-y-1 border-l border-slate-200/80">
            <p className="text-3xl font-black text-emerald-600">99.9%</p>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Sistem Uptime</p>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 5. DISCOVERY & EVENT GRID (SEARCH + PILLS + FROSTED CARDS)                */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section id="discovery-section" className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#08ADAE] mb-1">
              <Ticket className="w-3.5 h-3.5" />
              Katalog Acara
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Semua Event Unggulan
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-600 liquid-glass-pill px-3.5 py-1.5 rounded-full shadow-xs">
            Menampilkan {filteredEvents.length} Event
          </span>
        </div>

        {/* Events Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-white border border-slate-200 overflow-hidden shadow-xs rounded-3xl p-3.5 space-y-3">
                <Skeleton className="aspect-[16/9] w-full rounded-2xl bg-slate-200/60" />
                <div className="p-2 space-y-3">
                  <Skeleton className="h-5 w-3/4 bg-slate-200/60" />
                  <Skeleton className="h-4 w-1/2 bg-slate-200/60" />
                  <Skeleton className="h-4 w-2/3 bg-slate-200/60" />
                </div>
              </Card>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-16 liquid-glass rounded-2xl shadow-xs">
            <Ticket className="mx-auto h-10 w-10 text-slate-300 mb-3" />
            <h3 className="text-base font-bold text-slate-800">Tidak ada event ditemukan</h3>
            <p className="text-slate-500 text-xs mt-1">
              Coba cari dengan kata kunci lain atau ubah pilihan filter kategori/kota.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => {
              const minPrice = event.ticketCategories?.[0]?.price ?? 100000;
              return (
                <EventCard
                  key={event.id}
                  id={event.id}
                  slug={event.slug}
                  title={event.title}
                  description={event.description}
                  bannerUrl={event.bannerUrl}
                  location={event.location}
                  startDate={event.startDate}
                  endDate={event.endDate}
                  isDateTba={event.isDateTba}
                  organizer={event.organizer}
                  minPrice={minPrice}
                  isOfficial={true}
                />
              );
            })}
          </div>
        )}
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 5B. WIDGET CEK TIKET CEPAT + ORGANIZER PILIHAN + KABAR KOMUNITAS          */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
        <QuickTicketLookupSection />
      </ScrollReveal>
      <ScrollReveal className="relative z-10" delay={60}>
        <OrganizerSpotlightSection organizers={highlightOrganizers} />
      </ScrollReveal>
      <ScrollReveal className="relative z-10" delay={80}>
        <CommunityFeedSection posts={highlightPosts} />
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 6. EKOSISTEM FITUR UNGGULAN TAQTIX (LIQUID GLASS SHOWCASE)                */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#08ADAE]" />
            Ekosistem Lengkap
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Lebih Dari Sekadar Pembelian Tiket
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Dirancang dengan fitur modern untuk pengalaman penonton yang nyaman dan pertumbuhan maksimal bagi Event Organizer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ecosystemFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="liquid-glass-featured rounded-3xl p-6 space-y-4 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl liquid-glass-teal flex items-center justify-center text-[#08ADAE]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 liquid-glass-pill px-2.5 py-1 rounded-full">
                    {feat.badge}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">{feat.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 7. KEAMANAN & KEANDALAN TEKNOLOGI (SECURITY & RELIABILITY PILLARS)        */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#08ADAE]" />
            Keamanan Tingkat Enterprise
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Standar Keamanan & Keandalan TAQtix
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Dibangun dengan infrastruktur modern untuk memastikan transaksi Anda 100% aman, bebas calo, dan bebas dari server crash.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {securityPillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="liquid-glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between group hover:shadow-lg transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-11 w-11 rounded-xl bg-[#08ADAE]/10 border border-[#08ADAE]/20 flex items-center justify-center text-[#08ADAE]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-[#08ADAE] bg-[#08ADAE]/10 px-2.5 py-1 rounded-full border border-[#08ADAE]/20">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 8. SOLUSI PENYELENGGARA ACARA (EVENT ORGANIZER & PROMOTER HUB)             */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl liquid-glass p-8 sm:p-12 border border-slate-200/80 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#08ADAE]" />
                Solusi Event Organizer
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Kelola Penjualan Tiket Event Anda dengan Skalabilitas Tinggi
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Platform ticketing terintegrasi untuk promotor musik, festival, workshop, dan seminar. Mulai dari manajemen kategori tiket, integrasi QRIS/VA otomatis, hingga scanner kru gate lapangan.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={process.env.NEXT_PUBLIC_EO_URL || 'http://localhost:3003/register'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-[#08ADAE] hover:bg-[#07999A] transition shadow-[0_4px_14px_rgba(8,173,174,0.35)] cursor-pointer active:scale-95"
                >
                  <span>Mulai Bikin Event</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 transition cursor-pointer shadow-2xs"
                >
                  <span>Konsultasi Kemitraan</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {organizerBenefits.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl liquid-glass-card border border-white/90 shadow-2xs space-y-2.5"
                  >
                    <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#08ADAE]" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 8B. METODE PEMBAYARAN TERINTEGRASI (FROSTED GLASS TRUST BAR)              */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="liquid-glass-featured rounded-3xl p-7 sm:p-10 space-y-6 text-center">
          <div className="space-y-2 max-w-2xl mx-auto">
            <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#08ADAE]" />
              Pembayaran Instan &amp; Otomatis
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Didukung Berbagai Metode Pembayaran Resmi
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Verifikasi pembayaran otomatis 24/7 melalui payment gateway terenkripsi. E-ticket terbit seketika begitu pembayaran berhasil.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {paymentMethods.map((method) => (
              <span
                key={method}
                className="liquid-glass-pill px-4 py-2 rounded-full text-xs font-bold text-slate-700 hover:text-[#08ADAE] hover:border-[#08ADAE]/40 transition-colors"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 8C. TRANSPARANSI PAKET EO & REKRUTMEN PARTNER AFILIASI                    */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
        <PricingGlassSection />
      </ScrollReveal>
      <ScrollReveal className="relative z-10" delay={60}>
        <AffiliateRecruitmentSection />
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 9. PANDUAN & CHECKLIST HARI-H (EVENT DAY CHECKLIST)                        */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#08ADAE]" />
            Panduan Menonton Acara
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Checklist Hari-H Menghadiri Acara
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Pastikan pengalaman Anda menyaksikan acara impian berjalan lancar dan nyaman dengan tips berikut.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {eventDayChecklist.map((item, idx) => (
            <div
              key={idx}
              className="liquid-glass-card rounded-2xl p-6 space-y-3 relative overflow-hidden flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#08ADAE]">
                  <Check className="w-4 h-4" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Tips #{idx + 1}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 10. TESTIMONI & ULASAN PENGGUNA (SOCIAL PROOF)                             */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-[#F0B829]" />
            Testimoni Nyata
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Pengalaman Mereka Bersama TAQtix
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Dengarkan apa kata para penonton dan penyelenggara event yang telah merasakan kemudahan sistem TAQtix.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {userReviews.map((rev, idx) => (
            <div
              key={idx}
              className="liquid-glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-[#F0B829]">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/60">
                <h4 className="text-xs font-bold text-slate-900">{rev.name}</h4>
                <p className="text-[11px] text-slate-500">{rev.role}</p>
                <span className="text-[10px] font-semibold text-[#08ADAE] mt-0.5 block">
                  Event: {rev.event}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 11. FAQS ACCORDION (FROSTED LIQUID GLASS ROWS)                            */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="liquid-glass-pill px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700 inline-block">
            Pusat Bantuan
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Informasi lengkap seputar pemesanan dan verifikasi tiket di TAQtix.
          </p>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="liquid-glass-card rounded-2xl overflow-hidden shadow-xs transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left cursor-pointer hover:bg-white/90 transition-colors"
                >
                  <span className="text-sm sm:text-base font-semibold text-slate-900 pr-4">
                    {faq.q}
                  </span>
                  <div
                    className={cn(
                      'p-1.5 rounded-full transition-colors shrink-0',
                      isOpen ? 'bg-[#08ADAE] text-white' : 'bg-slate-100 text-slate-600'
                    )}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-200/70 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
      </ScrollReveal>

      {/* ========================================================================= */}
      {/* 12. CALL TO ACTION (SMOKED LIQUID GLASS CONTAINER)                        */}
      {/* ========================================================================= */}
      <ScrollReveal className="relative z-10">
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl liquid-glass-dark text-white p-8 sm:p-14 text-center border border-white/15 shadow-2xl relative overflow-hidden">
          {/* Subtle Top Specular Glass Reflection */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-white/25" />

          <div className="max-w-2xl mx-auto space-y-5 relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-[#08ADAE] border border-white/15 backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5" />
              Sistem Ticketing Resmi
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
              Siap Menghadiri Acara Impian Anda?
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Jelajahi konser musik, festival, workshop, olahraga, pertunjukan seni, dan pameran terbaik sekarang. Atau daftarkan acaramu sendiri sebagai Event Organizer.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href="#discovery-section"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-slate-900 bg-white hover:bg-slate-100 transition shadow-lg active:scale-95"
              >
                <span>Cari & Beli Tiket</span>
                <ArrowRight className="w-4 h-4 text-[#08ADAE]" />
              </a>
              <a
                href={process.env.NEXT_PUBLIC_EO_URL || 'http://localhost:3003/register'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-[#08ADAE] hover:bg-[#07999A] transition shadow-[0_4px_14px_rgba(8,173,174,0.4),inset_0_1px_1px_rgba(255,255,255,0.4)] active:scale-95"
              >
                <span>Daftar Sebagai EO</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={null}>
      <MarketplaceContent />
    </Suspense>
  );
}
