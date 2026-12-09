import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Plus,
  Heart,
  ShieldCheck,
  ShieldAlert,
  MessageSquare,
  Sparkles,
  Flag,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  Tag,
  ArrowLeft,
  Send,
  Trash2,
  Upload,
  Check,
  AlertTriangle,
  RotateCcw,
  UserCheck,
  PackageCheck,
  SlidersHorizontal,
  Store,
  Gavel,
  LayoutDashboard,
  X,
  Image as ImageIcon,
  ChevronRight,
  Lock,
  Flame,
  Leaf,
  ClipboardList,
  Building2,
  TrendingDown,
  Handshake,
} from 'lucide-react';

// ============================================================================
// 1. EXACT DATA SCHEMA TYPES (Preserved + Mathura & Bonus Upgrades)
// ============================================================================

type UserRole = 'buyer' | 'seller' | 'moderator';
type ListingStatus = 'available' | 'pending' | 'sold' | 'suspended';
type ListingCategory =
  | 'Books'
  | 'Electronics'
  | 'Calculators'
  | 'Stationery'
  | 'Hostel Essentials'
  | 'Sports';
type ItemCondition = 'Brand New' | 'Like New' | 'Good' | 'Fair';
type PurchaseRequestStatus = 'pending' | 'accepted' | 'rejected';
type ReportStatus = 'open' | 'resolved' | 'removed';

interface User {
  id: string;
  name: string;
  college: string;
  locality: string;
  email: string;
  role: UserRole;
  verified: boolean;
}

interface Listing {
  id: string;
  seller_id: string;
  title: string;
  category: ListingCategory;
  price_paise: number;
  original_price_paise: number;
  deal_of_the_day: boolean;
  college: string;
  locality: string;
  condition: ItemCondition;
  status: ListingStatus;
  description: string;
  created_at: string;
}

interface Photo {
  id: string;
  listing_id: string;
  path: string;
}

interface PurchaseRequest {
  id: string;
  listing_id: string;
  buyer_id: string;
  offered_price_paise: number;
  meetup_spot: string;
  status: PurchaseRequestStatus;
}

interface Message {
  id: string;
  thread_id: string; // listing_id + "_" + buyer_id
  listing_id: string;
  sender_id: string;
  receiver_id: string;
  body: string;
  timestamp: string;
  is_meetup_pin?: boolean;
}

interface Report {
  id: string;
  listing_id: string;
  reporter_id: string;
  reason: string;
  status: ReportStatus;
}

interface ModerationLog {
  id: string;
  moderator_id: string;
  action: string;
  target: string;
  timestamp: string;
}

interface StudentNeedRequest {
  id: string;
  buyer_id: string;
  title: string;
  category: ListingCategory;
  budget_paise: number;
  college: string;
  locality: string;
  urgency_note: string;
  status: 'open' | 'offered';
  offered_by_seller_id?: string;
  offered_listing_id?: string;
  created_at: string;
}

interface MarketplaceDB {
  users: User[];
  listings: Listing[];
  photos: Photo[];
  purchase_requests: PurchaseRequest[];
  messages: Message[];
  reports: Report[];
  wishlist: string[];
  moderation_logs: ModerationLog[];
  student_requests: StudentNeedRequest[];
}

type ActiveView =
  | 'browse'
  | 'requests_board'
  | 'create'
  | 'details'
  | 'dashboard'
  | 'moderation';
type DashboardTab = 'listings' | 'requests' | 'chats' | 'wishlist';

interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

// ============================================================================
// 2. MATHURA COLLEGES, LOCALITIES, MEETUPS & MEDIA PRESETS
// ============================================================================

const STORAGE_KEY = 'campusnest_mathura_db_v2';

const MATHURA_COLLEGES = [
  'GLA University, Mathura',
  'Sanskriti University, Chhata',
  'BSA College, Mathura',
  'Rajiv Academy for Technology & Management',
  'Hindustan College of Science & Technology',
  'GL Bajaj Group of Institutions, Mathura',
  'KD Dental College & Hospital',
] as const;

const OTHER_COLLEGE_VALUE = 'Other';

const MATHURA_LOCALITIES = [
  'Chaumuhan & NH-19',
  'Vrindavan / Chhatikara',
  'Krishna Nagar, Mathura',
  'Dampier Nagar, Mathura',
  'Bhuteshwar & Station Road',
  'Chhata',
  'Goberdhan Road',
  'Farah',
] as const;

const MATHURA_SAFE_MEETUP_SPOTS = [
  'GLA Main Gate Tea Point (NH-19)',
  'Chaumuhan Crossing',
  'Krishna Nagar Market',
  'Chhatikara Highway Stop',
  'BSA College Main Gate Book Stall',
  'Dampier Nagar Central Park Entrance',
  'Sanskriti University Gate Security',
  'Bhuteshwar Station Road Crossing',
];

const CATEGORIES: ListingCategory[] = [
  'Books',
  'Electronics',
  'Calculators',
  'Stationery',
  'Hostel Essentials',
  'Sports',
];

const CONDITIONS: ItemCondition[] = ['Brand New', 'Like New', 'Good', 'Fair'];

const PRESET_CAMPUS_PHOTOS: { label: string; category: ListingCategory; path: string }[] = [
  {
    label: 'Algorithms Textbook & Notes',
    category: 'Books',
    path: '/src/assets/images/campus_algorithms_book_1796811511753.jpg',
  },
  {
    label: 'Scientific Calculator',
    category: 'Calculators',
    path: '/src/assets/images/campus_scientific_calculator_1796811514180.jpg',
  },
  {
    label: 'Wireless Mouse & Cable',
    category: 'Electronics',
    path: '/src/assets/images/campus_wireless_mouse_1796811513520.jpg',
  },
  {
    label: 'Study Lamp & Steel Kettle',
    category: 'Hostel Essentials',
    path: '/src/assets/images/campus_desk_lamp_kettle_1796811514336.jpg',
  },
  {
    label: 'Technical Drafting Kit',
    category: 'Stationery',
    path: '/src/assets/images/campus_drafting_kit_1796811513640.jpg',
  },
  {
    label: 'Graphite Badminton Racket',
    category: 'Sports',
    path: '/src/assets/images/campus_badminton_racket_1796811515377.jpg',
  },
];

const DEMO_ROLE_USERS: Record<UserRole, string> = {
  buyer: 'u_buyer_1',
  seller: 'u_seller_1',
  moderator: 'u_mod_1',
};

const QUICK_REPLY_CHIPS = [
  'Is this still available?',
  'Can we meet at GLA Main Gate?',
  'Final price?',
];

// ============================================================================
// 3. PRELOADED MATHURA MULTI-COLLEGE SEED DATA
// ============================================================================

function makeThreadId(listingId: string, buyerId: string): string {
  return `${listingId}_${buyerId}`;
}

function createSeedDatabase(): MarketplaceDB {
  const users: User[] = [
    {
      id: 'u_buyer_1',
      name: 'Aarav Mehta',
      college: 'GLA University, Mathura',
      locality: 'Chaumuhan & NH-19',
      email: 'aarav.mehta_cs@gla.ac.in',
      role: 'buyer',
      verified: true,
    },
    {
      id: 'u_seller_1',
      name: 'Priya Nair',
      college: 'GLA University, Mathura',
      locality: 'Vrindavan / Chhatikara',
      email: 'priya.nair@gla.ac.in',
      role: 'seller',
      verified: true,
    },
    {
      id: 'u_seller_2',
      name: 'Kabir Deshmukh',
      college: 'GL Bajaj Group of Institutions, Mathura',
      locality: 'Krishna Nagar, Mathura',
      email: 'kabir.d@glbajajmathura.org',
      role: 'seller',
      verified: true,
    },
    {
      id: 'u_seller_3',
      name: 'Sneha Kulkarni',
      college: 'Sanskriti University, Chhata',
      locality: 'Chhata',
      email: 'sneha.k@sanskriti.edu.in',
      role: 'seller',
      verified: false,
    },
    {
      id: 'u_mod_1',
      name: 'Prof. Vikram Joshi',
      college: 'BSA College, Mathura',
      locality: 'Dampier Nagar, Mathura',
      email: 'vikram.joshi@bsacollege.ac.in',
      role: 'moderator',
      verified: true,
    },
  ];

  const listings: Listing[] = [
    {
      id: 'l_1',
      seller_id: 'u_seller_1',
      title: 'CLRS Introduction to Algorithms (4th Ed.) + DP Notes',
      category: 'Books',
      price_paise: 85000,
      original_price_paise: 145000,
      deal_of_the_day: true,
      college: 'GLA University, Mathura',
      locality: 'Chaumuhan & NH-19',
      condition: 'Like New',
      status: 'available',
      description:
        'Hardcover 4th Edition with clean spine and zero torn pages. Includes my spiral-bound Dynamic Programming and Graph Theory revision notebook from B.Tech CS. Great for upcoming placement prep and end-sem exams. Happy to hand over at GLA Main Gate Tea Point.',
      created_at: '2026-12-06T10:15:00.000Z',
    },
    {
      id: 'l_2',
      seller_id: 'u_seller_2',
      title: 'Casio fx-991EX ClassWiz Scientific Calculator',
      category: 'Calculators',
      price_paise: 95000,
      original_price_paise: 149500,
      deal_of_the_day: true,
      college: 'GL Bajaj Group of Institutions, Mathura',
      locality: 'Krishna Nagar, Mathura',
      condition: 'Good',
      status: 'available',
      description:
        'Original non-programmable ClassWiz model approved for AKTU and university end-semester engineering exams. High-resolution natural textbook display, solar + battery powered, includes hard protective slide-on case. Available near Krishna Nagar Market.',
      created_at: '2026-12-06T14:30:00.000Z',
    },
    {
      id: 'l_3',
      seller_id: 'u_seller_1',
      title: 'Logitech MX Master 3S Wireless Mouse + USB-C Cable',
      category: 'Electronics',
      price_paise: 420000,
      original_price_paise: 749500,
      deal_of_the_day: false,
      college: 'GLA University, Mathura',
      locality: 'Vrindavan / Chhatikara',
      condition: 'Like New',
      status: 'pending',
      description:
        'Quiet-click graphite ergonomic wireless mouse used gently for one semester. MagSpeed scroll wheel works flawlessly, holds multi-week charge, and comes with Logi Bolt USB receiver plus original braided USB-C charging cable. Meetup at Chhatikara Highway Stop.',
      created_at: '2026-12-07T09:00:00.000Z',
    },
    {
      id: 'l_4',
      seller_id: 'u_seller_2',
      title: 'LED Study Desk Lamp & Brushed Steel Electric Kettle',
      category: 'Hostel Essentials',
      price_paise: 115000,
      original_price_paise: 210000,
      deal_of_the_day: false,
      college: 'Hindustan College of Science & Technology',
      locality: 'Farah',
      condition: 'Good',
      status: 'available',
      description:
        'Moving out of hostel and bundling my warm-glow adjustable LED study lamp with a 1.2L stainless steel gooseneck kettle. Both appliances are clean, hostel-wattage safe, and work without issues. Pickup near Farah NH-19 or Bhuteshwar Crossing.',
      created_at: '2026-12-07T16:45:00.000Z',
    },
    {
      id: 'l_5',
      seller_id: 'u_seller_3',
      title: 'Staedtler Technical Drafting Kit & A3 Engineering Grid Pad',
      category: 'Stationery',
      price_paise: 68000,
      original_price_paise: 120000,
      deal_of_the_day: false,
      college: 'Sanskriti University, Chhata',
      locality: 'Chhata',
      condition: 'Brand New',
      status: 'available',
      description:
        'Unused engineering graphics & architecture studio kit: precision metallic bow compass, aluminum triangular scale ruler (1:100 to 1:500), 4 fineliner technical pens (0.1 to 0.7mm), spare lead tube, and fresh A3 1mm grid pad.',
      created_at: '2026-12-08T11:20:00.000Z',
    },
    {
      id: 'l_6',
      seller_id: 'u_seller_1',
      title: 'Yonex Astrox Graphite Badminton Racket + Cover & Shuttle',
      category: 'Sports',
      price_paise: 165000,
      original_price_paise: 265000,
      deal_of_the_day: false,
      college: 'Rajiv Academy for Technology & Management',
      locality: 'Goberdhan Road',
      condition: 'Good',
      status: 'sold',
      description:
        'Lightweight dark emerald isometric graphite frame with fresh black overgrip applied last month. Zero frame cracks, 24 lbs string tension, includes original padded full-length Yonex Astrox cover and a feather practice shuttle.',
      created_at: '2026-12-04T18:10:00.000Z',
    },
  ];

  const photos: Photo[] = [
    { id: 'p_1', listing_id: 'l_1', path: PRESET_CAMPUS_PHOTOS[0].path },
    { id: 'p_2', listing_id: 'l_2', path: PRESET_CAMPUS_PHOTOS[1].path },
    { id: 'p_3', listing_id: 'l_3', path: PRESET_CAMPUS_PHOTOS[2].path },
    { id: 'p_4', listing_id: 'l_4', path: PRESET_CAMPUS_PHOTOS[3].path },
    { id: 'p_5', listing_id: 'l_5', path: PRESET_CAMPUS_PHOTOS[4].path },
    { id: 'p_6', listing_id: 'l_6', path: PRESET_CAMPUS_PHOTOS[5].path },
  ];

  const purchase_requests: PurchaseRequest[] = [
    {
      id: 'pr_1',
      listing_id: 'l_3',
      buyer_id: 'u_buyer_1',
      offered_price_paise: 400000,
      meetup_spot: 'GLA Main Gate Tea Point (NH-19)',
      status: 'accepted',
    },
    {
      id: 'pr_2',
      listing_id: 'l_1',
      buyer_id: 'u_buyer_1',
      offered_price_paise: 80000,
      meetup_spot: 'Chaumuhan Crossing',
      status: 'pending',
    },
  ];

  const messages: Message[] = [
    {
      id: 'm_1',
      thread_id: makeThreadId('l_3', 'u_buyer_1'),
      listing_id: 'l_3',
      sender_id: 'u_buyer_1',
      receiver_id: 'u_seller_1',
      body: 'Hi Priya! Is the Logi Bolt USB receiver included with the MX Master 3S? Can we meet at GLA Main Gate Tea Point around 4:30 PM?',
      timestamp: '2026-12-08T15:12:00.000Z',
    },
    {
      id: 'm_2',
      thread_id: makeThreadId('l_3', 'u_buyer_1'),
      listing_id: 'l_3',
      sender_id: 'u_seller_1',
      receiver_id: 'u_buyer_1',
      body: 'Hey Aarav, yes! Both the Logi Bolt receiver and original braided USB-C cable are included. 4:30 PM at GLA Main Gate Tea Point works great.',
      timestamp: '2026-12-08T15:19:00.000Z',
    },
    {
      id: 'm_3',
      thread_id: makeThreadId('l_1', 'u_buyer_1'),
      listing_id: 'l_1',
      sender_id: 'u_buyer_1',
      receiver_id: 'u_seller_1',
      body: 'Hi Priya, interested in CLRS + DP notes! Would you do ₹800 if I pick up at Chaumuhan Crossing today?',
      timestamp: '2026-12-08T17:05:00.000Z',
    },
  ];

  const reports: Report[] = [
    {
      id: 'r_1',
      listing_id: 'l_5',
      reporter_id: 'u_buyer_1',
      reason: 'Seller campus ID verification is still pending — please verify student status before Chhata meetup.',
      status: 'open',
    },
  ];

  const moderation_logs: ModerationLog[] = [
    {
      id: 'ml_1',
      moderator_id: 'u_mod_1',
      action: 'Verified Campus Account',
      target: 'Priya Nair (GLA University, Mathura)',
      timestamp: '2026-12-05T09:30:00.000Z',
    },
  ];

  const student_requests: StudentNeedRequest[] = [
    {
      id: 'sr_1',
      buyer_id: 'u_buyer_1',
      title: 'Need Casio fx-991EX before Tuesday Maths exam',
      category: 'Calculators',
      budget_paise: 70000,
      college: 'GLA University, Mathura',
      locality: 'Chaumuhan & NH-19',
      urgency_note: 'Need non-programmable model in working condition by Monday evening.',
      status: 'open',
      created_at: '2026-12-08T09:20:00.000Z',
    },
    {
      id: 'sr_2',
      buyer_id: 'u_buyer_1',
      title: 'Looking for 1st Year Engineering Drawing Board & T-Square',
      category: 'Stationery',
      budget_paise: 55000,
      college: 'BSA College, Mathura',
      locality: 'Dampier Nagar, Mathura',
      urgency_note: 'Can pick up near Dampier Nagar or Bhuteshwar Station Road.',
      status: 'open',
      created_at: '2026-12-08T12:40:00.000Z',
    },
    {
      id: 'sr_3',
      buyer_id: 'u_seller_2',
      title: 'Need Second-hand Cycle or Badminton Racket for Hostel',
      category: 'Sports',
      budget_paise: 150000,
      college: 'GL Bajaj Group of Institutions, Mathura',
      locality: 'Krishna Nagar, Mathura',
      urgency_note: 'Evening courts start next week, flexible on condition.',
      status: 'open',
      created_at: '2026-12-08T16:15:00.000Z',
    },
  ];

  return {
    users,
    listings,
    photos,
    purchase_requests,
    messages,
    reports,
    wishlist: ['l_1', 'l_2'],
    moderation_logs,
    student_requests,
  };
}

function loadDatabase(): MarketplaceDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<MarketplaceDB>;
    if (!parsed.users || !parsed.listings || !parsed.photos) {
      const seed = createSeedDatabase();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return {
      users: parsed.users,
      listings: parsed.listings,
      photos: parsed.photos,
      purchase_requests: parsed.purchase_requests || [],
      messages: parsed.messages || [],
      reports: parsed.reports || [],
      wishlist: parsed.wishlist || [],
      moderation_logs: parsed.moderation_logs || [],
      student_requests: parsed.student_requests || createSeedDatabase().student_requests,
    };
  } catch {
    return createSeedDatabase();
  }
}

// ============================================================================
// 4. FORMATTING, PRICE FAIRNESS, ECO-IMPACT & AI HELPER
// ============================================================================

function formatINR(pricePaise: number): string {
  const rupees = pricePaise / 100;
  return `₹${rupees.toLocaleString('en-IN', {
    minimumFractionDigits: rupees % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function getDiscountPercent(pricePaise: number, originalPaise: number): number {
  if (!originalPaise || originalPaise <= pricePaise) return 0;
  return Math.round(((originalPaise - pricePaise) / originalPaise) * 100);
}

function getPriceFairnessMeta(listing: Listing): {
  label: string;
  savingsPct: number;
  tone: 'great' | 'fair' | 'high';
} {
  const pct = getDiscountPercent(listing.price_paise, listing.original_price_paise);
  if (pct >= 35) {
    return {
      label: `Great Student Deal · ${pct}% below MRP`,
      savingsPct: pct,
      tone: 'great',
    };
  }
  if (pct >= 15) {
    return {
      label: `Fair Campus Price · ${pct}% below MRP`,
      savingsPct: pct,
      tone: 'fair',
    };
  }
  return {
    label: pct > 0 ? `Near Retail · ${pct}% below MRP` : 'Standard Peer Price',
    savingsPct: pct,
    tone: 'high',
  };
}

function estimateEcoKg(category: ListingCategory): number {
  switch (category) {
    case 'Books':
      return 1.8;
    case 'Hostel Essentials':
      return 3.4;
    case 'Electronics':
      return 2.1;
    case 'Sports':
      return 2.5;
    case 'Stationery':
      return 1.2;
    case 'Calculators':
      return 0.6;
  }
}

interface AISuggestionResult {
  description: string;
  minINR: number;
  maxINR: number;
  recommendedINR: number;
  estimatedMRPINR: number;
  checklist: string[];
  rationale: string;
}

function generateSmartCampusListingSuggestion(
  rawTitle: string,
  category: ListingCategory,
  condition: ItemCondition,
  college: string,
  locality: string
): AISuggestionResult {
  const title = rawTitle.trim();
  const lower = title.toLowerCase();

  const conditionFactor: Record<ItemCondition, number> = {
    'Brand New': 0.85,
    'Like New': 0.68,
    Good: 0.56,
    Fair: 0.42,
  };
  const factor = conditionFactor[condition];

  let baseMRP = 1200;
  let description = '';
  let checklist: string[] = [];
  let rationale = '';

  const meetupHint =
    locality === 'Chaumuhan & NH-19'
      ? 'GLA Main Gate Tea Point (NH-19) or Chaumuhan Crossing'
      : locality === 'Krishna Nagar, Mathura'
      ? 'Krishna Nagar Market'
      : locality === 'Vrindavan / Chhatikara'
      ? 'Chhatikara Highway Stop'
      : `${locality} near ${college}`;

  if (category === 'Books' || /book|clrs|cormen|edition|notes|manual|textbook|guide/.test(lower)) {
    baseMRP = /clrs|algorithm|os|database|handbook|set|bundle/.test(lower) ? 1450 : 880;
    const itemLabel = title || 'Course Textbook & Study Notes';
    description = `${itemLabel} in ${condition.toLowerCase()} condition (${college}). Clean spine, legible pages with minimal markings, and ideal for semester coursework or placement revision. Available for quick in-person inspection and handover at ${meetupHint}.`;
    checklist = [
      'Confirm edition number & university syllabus compatibility',
      'Check spine integrity and verify zero missing pages',
      'Mention if handwritten notes or solved PYQs are included',
      'Meet in daylight near campus gate or library atrium',
    ];
    rationale = 'Mathura campus textbooks typically trade at 45%–70% of print MRP depending on edition.';
  } else if (
    category === 'Calculators' ||
    /casio|fx-|ti-84|calculator|classwiz|scientific/.test(lower)
  ) {
    baseMRP = /ti-84|graphing|991cw|991ex/.test(lower) ? 1495 : 1150;
    const itemLabel = title || 'Scientific Engineering Calculator';
    description = `${itemLabel} in ${condition.toLowerCase()} working condition. Non-programmable and permitted for university & AKTU end-semester examinations. Sharp LCD contrast, responsive keypad, and solar/battery power tested. Handover possible at ${meetupHint}.`;
    checklist = [
      'Verify crisp LCD display with zero dead segments',
      'Test SHIFT, ALPHA, and matrix/integration mode keys',
      'Confirm non-programmable exam compliance',
      'Include protective hard slide cover during meetup',
    ];
    rationale = 'Exam-approved Casio calculators hold strong campus demand around ₹750–₹1,050.';
  } else if (
    category === 'Electronics' ||
    /mouse|keyboard|headphone|earbud|monitor|usb|ssd|laptop|stand|ipad|charger|hub/.test(lower)
  ) {
    baseMRP = /monitor|ipad|tablet|sony|bose|mx master|mechanical/.test(lower)
      ? 6800
      : /mouse|keyboard|earbud|ssd|hub/.test(lower)
      ? 2800
      : 1600;
    const itemLabel = title || 'Student Tech Accessory';
    description = `${itemLabel} in ${condition.toLowerCase()} condition, gently used for coding & lab work at ${college}. Fully tested for battery health, ports, and wireless/wired stability. Buyer is welcome to test functionality live during meetup at ${meetupHint}.`;
    checklist = [
      'Charge battery above 80% before buyer inspection',
      'Pack original receiver, USB-C cable, or power adapter',
      'Unpair Bluetooth from personal devices prior to handover',
      'Allow 5-minute live hardware test at safe meetup spot',
    ];
    rationale = 'Local Mathura student tech trades 35%–55% below online MRP with live testing.';
  } else if (
    category === 'Hostel Essentials' ||
    /lamp|kettle|fan|iron|mattress|chair|desk|extension|cooler|organizer/.test(lower)
  ) {
    baseMRP = /chair|cooler|mattress|table/.test(lower) ? 3500 : 1950;
    const itemLabel = title || 'Hostel Room Essential';
    description = `${itemLabel} in ${condition.toLowerCase()} condition, ideal for Mathura hostel & PG rooms. Clean, sanitized, and safe for standard hostel sockets. Ready for immediate local pickup at ${meetupHint}.`;
    checklist = [
      'Clean surfaces and wipe power cord/plug pins',
      'Confirm compatibility with standard hostel 6A sockets',
      'Check for any loose hinges, cracks, or heating coils',
      'Coordinate ground-floor gate pickup for bulky items',
    ];
    rationale = 'Hostel essentials sell fastest at 40%–60% off retail since peers save courier delays.';
  } else if (
    category === 'Stationery' ||
    /drafting|staedtler|compass|scale|drawing|board|pen|grid|sketch/.test(lower)
  ) {
    baseMRP = /board|t-square|rotring|staedtler|kit/.test(lower) ? 1200 : 580;
    const itemLabel = title || 'Engineering & Studio Stationery Kit';
    description = `${itemLabel} in ${condition.toLowerCase()} condition. Precision instruments stored in protective sleeve—ready for Engineering Graphics or Architecture Studio at ${college}. Pickup near ${meetupHint}.`;
    checklist = [
      'Check compass hinges, needle tips, and lead tightness',
      'Verify scale markings are crisp and un-scratched',
      'Test fineliner/marker ink flow before listing',
      'Include protective pouch or A3 folder if available',
    ];
    rationale = 'Complete drafting sets save freshers 35%–50% over bookstore prices.';
  } else {
    baseMRP = /cycle|bicycle|racket|yonex|cricket|bat|football|dumbbell/.test(lower)
      ? /cycle|bicycle/.test(lower)
        ? 6500
        : 2500
      : 1450;
    const itemLabel = title || 'Campus Sports Gear';
    description = `${itemLabel} in ${condition.toLowerCase()} condition, well-maintained and ready for evening campus courts. Clean grip, solid structural integrity, and zero hidden wear. Meet at ${meetupHint} for quick inspection.`;
    checklist = [
      'Inspect frame/shaft for hairline stress marks',
      'Check grip tackiness and string/surface tension',
      'Include carry cover or shuttle extras if available',
      'Meet in daylight at campus gate or sports complex',
    ];
    rationale = 'Campus sports gear priced 35%+ below MRP sells rapidly before inter-college fests.';
  }

  const recommendedRaw = Math.round((baseMRP * factor) / 10) * 10;
  const recommendedINR = Math.max(150, recommendedRaw);
  const minINR = Math.max(100, Math.round((recommendedINR * 0.85) / 10) * 10);
  const maxINR = Math.round((recommendedINR * 1.15) / 10) * 10;

  return {
    description,
    minINR,
    maxINR,
    recommendedINR,
    estimatedMRPINR: baseMRP,
    checklist,
    rationale,
  };
}

// ============================================================================
// 5. REUSABLE UI PRIMITIVES
// ============================================================================

function ProductPhoto({
  src,
  alt,
  category,
  className = 'w-full h-full object-cover',
}: {
  src?: string;
  alt: string;
  category: ListingCategory;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="w-full h-full bg-[#DCEBDD]/45 flex flex-col items-center justify-center p-4 text-center select-none">
        <ImageIcon className="w-8 h-8 text-[#075B42]/60 mb-2" />
        <span className="text-xs font-medium text-[#064B38]">{category}</span>
        <span className="text-[11px] text-[#202A27]/65 line-clamp-1 mt-0.5">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function StatusTag({ status }: { status: ListingStatus }) {
  const config: Record<
    ListingStatus,
    { label: string; classes: string; icon: React.ReactNode }
  > = {
    available: {
      label: 'AVAILABLE',
      classes: 'bg-[#DCEBDD] text-[#064B38] border border-[#075B42]/20',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
    pending: {
      label: 'PENDING',
      classes: 'bg-[#F5C84C]/35 text-[#5C4100] border border-[#F5C84C]/70',
      icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
    },
    sold: {
      label: 'SOLD',
      classes: 'bg-[#202A27]/10 text-[#202A27]/80 border border-[#202A27]/15',
      icon: <PackageCheck className="w-3.5 h-3.5 shrink-0" />,
    },
    suspended: {
      label: 'SUSPENDED',
      classes: 'bg-red-50 text-red-800 border border-red-200',
      icon: <ShieldAlert className="w-3.5 h-3.5 shrink-0" />,
    },
  };

  const item = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-wide whitespace-nowrap shrink-0 ${item.classes}`}
    >
      {item.icon}
      <span>{item.label}</span>
    </span>
  );
}

function RequestStatusTag({ status }: { status: PurchaseRequestStatus }) {
  if (status === 'accepted') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#DCEBDD] text-[#064B38] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Accepted
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-red-50 text-red-700 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5" />
        Declined
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#F5C84C]/35 text-[#5C4100] whitespace-nowrap">
      <Clock className="w-3.5 h-3.5" />
      Pending Review
    </span>
  );
}

// ============================================================================
// 6. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const [db, setDb] = useState<MarketplaceDB>(() => loadDatabase());
  const [activeRole, setActiveRole] = useState<UserRole>('buyer');
  const [activeView, setActiveView] = useState<ActiveView>('browse');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('listings');

  // 1-on-1 WhatsApp-style Thread State (thread_id = listing_id + "_" + buyer_id)
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [chatDraft, setChatDraft] = useState('');

  // Deal of the Day Live Countdown (seconds remaining)
  const [dealSecondsLeft, setDealSecondsLeft] = useState<number>(5 * 3600 + 42 * 60 + 18);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Browse filters (including Mathura College & Locality!)
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'All' | ListingCategory>('All');
  const [filterCollege, setFilterCollege] = useState<string>('All Colleges');
  const [filterLocality, setFilterLocality] = useState<string>('All Localities');
  const [filterCondition, setFilterCondition] = useState<'All' | ItemCondition>('All');
  const [filterStatus, setFilterStatus] = useState<
    'all_active' | 'available' | 'pending' | 'sold'
  >('all_active');
  const [maxPriceINR, setMaxPriceINR] = useState<number>(10000);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  // Create Listing form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ListingCategory>('Books');
  const [newPriceINR, setNewPriceINR] = useState('');
  const [newOriginalPriceINR, setNewOriginalPriceINR] = useState('');
  const [newDealEligible, setNewDealEligible] = useState(false);
  const [newCollegeSelect, setNewCollegeSelect] = useState<string>(MATHURA_COLLEGES[0]);
  const [newCustomCollege, setNewCustomCollege] = useState('');
  const [newLocality, setNewLocality] = useState<string>(MATHURA_LOCALITIES[0]);
  const [newCondition, setNewCondition] = useState<ItemCondition>('Like New');
  const [newDescription, setNewDescription] = useState('');
  const [newPhotoPath, setNewPhotoPath] = useState(PRESET_CAMPUS_PHOTOS[0].path);
  const [aiSuggestion, setAiSuggestion] = useState<AISuggestionResult | null>(null);
  const [checkedChecklist, setCheckedChecklist] = useState<Record<number, boolean>>({});

  // Listing Details interaction state
  const [offerPriceINR, setOfferPriceINR] = useState('');
  const [meetupSpot, setMeetupSpot] = useState(MATHURA_SAFE_MEETUP_SPOTS[0]);
  const [offerNote, setOfferNote] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading condition or photos');
  const [reportDetails, setReportDetails] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Student Request Board ("Post What You Need") form & offer modal
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategory, setReqCategory] = useState<ListingCategory>('Calculators');
  const [reqBudgetINR, setReqBudgetINR] = useState('');
  const [reqCollegeSelect, setReqCollegeSelect] = useState<string>(MATHURA_COLLEGES[0]);
  const [reqCustomCollege, setReqCustomCollege] = useState('');
  const [reqLocality, setReqLocality] = useState<string>(MATHURA_LOCALITIES[0]);
  const [reqUrgencyNote, setReqUrgencyNote] = useState('');
  const [offerTargetRequest, setOfferTargetRequest] = useState<StudentNeedRequest | null>(null);
  const [offerSelectedListingId, setOfferSelectedListingId] = useState<string>('');
  const [offerMatchNote, setOfferMatchNote] = useState('');

  // Persist DB to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [db]);

  // Live 1-second countdown timer for Deal of the Day
  useEffect(() => {
    const timer = window.setInterval(() => {
      setDealSecondsLeft((prev) => (prev > 1 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const countdownFormatted = useMemo(() => {
    const hrs = Math.floor(dealSecondsLeft / 3600);
    const mins = Math.floor((dealSecondsLeft % 3600) / 60);
    const secs = dealSecondsLeft % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(hrs)}h : ${pad(mins)}m : ${pad(secs)}s`;
  }, [dealSecondsLeft]);

  const activeUser = useMemo(() => {
    const targetId = DEMO_ROLE_USERS[activeRole];
    return db.users.find((u) => u.id === targetId) || db.users[0];
  }, [db.users, activeRole]);

  const showToast = (message: string, tone: ToastItem['tone'] = 'success') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const getUser = (userId: string) => db.users.find((u) => u.id === userId);
  const getPhotoForListing = (listingId: string) =>
    db.photos.find((p) => p.listing_id === listingId)?.path;

  // Derived metrics
  const openReportsCount = useMemo(
    () => db.reports.filter((r) => r.status === 'open').length,
    [db.reports]
  );

  const incomingPendingRequestsCount = useMemo(() => {
    const myIds = new Set(
      db.listings.filter((l) => l.seller_id === activeUser.id).map((l) => l.id)
    );
    return db.purchase_requests.filter(
      (pr) => myIds.has(pr.listing_id) && pr.status === 'pending'
    ).length;
  }, [db.listings, db.purchase_requests, activeUser.id]);

  // Campus Eco-Impact & Student Savings Meter
  const ecoMetrics = useMemo(() => {
    const activeAndSold = db.listings.filter((l) => l.status !== 'suspended');
    const totalSavedPaise = activeAndSold.reduce((acc, item) => {
      const diff = Math.max(0, item.original_price_paise - item.price_paise);
      return acc + diff;
    }, 0);
    const totalKgReused = activeAndSold.reduce(
      (acc, item) => acc + estimateEcoKg(item.category),
      0
    );
    const uniqueColleges = new Set(activeAndSold.map((l) => l.college)).size;
    return {
      totalSavedINR: Math.round(totalSavedPaise / 100),
      totalKgReused: totalKgReused.toFixed(1),
      uniqueColleges,
    };
  }, [db.listings]);

  // Available colleges across Mathura presets + custom listing colleges
  const filterCollegeOptions = useMemo(() => {
    const set = new Set<string>(MATHURA_COLLEGES);
    db.listings.forEach((l) => {
      if (l.college) set.add(l.college);
    });
    return Array.from(set);
  }, [db.listings]);

  // Deal of the Day featured items
  const dealListings = useMemo(() => {
    return db.listings
      .filter(
        (l) =>
          l.status !== 'suspended' &&
          l.status !== 'sold' &&
          l.deal_of_the_day &&
          getDiscountPercent(l.price_paise, l.original_price_paise) >= 30
      )
      .slice(0, 2);
  }, [db.listings]);

  // Role switching handler (keeps active chat drawer/thread open so examiner sees live 1-on-1 updates!)
  const handleSwitchRole = (role: UserRole) => {
    setActiveRole(role);
    const user = db.users.find((u) => u.id === DEMO_ROLE_USERS[role]);
    if (role === 'moderator') {
      setChatDrawerOpen(false);
      setActiveView('moderation');
    } else if (role === 'seller' && activeView === 'moderation') {
      setActiveView('dashboard');
      setDashboardTab('listings');
    } else if (role === 'buyer' && activeView === 'moderation') {
      setActiveView('browse');
    }
    showToast(
      `Switched to ${
        role === 'buyer' ? 'Student Buyer' : role === 'seller' ? 'Student Seller' : 'Campus Moderator'
      } · ${user?.name || ''}`,
      'info'
    );
  };

  const handleResetDemoData = () => {
    const fresh = createSeedDatabase();
    setDb(fresh);
    setSearchQuery('');
    setFilterCategory('All');
    setFilterCollege('All Colleges');
    setFilterLocality('All Localities');
    setFilterCondition('All');
    setFilterStatus('all_active');
    setMaxPriceINR(10000);
    setWishlistOnly(false);
    setSelectedListingId(null);
    setActiveThreadId(null);
    setChatDrawerOpen(false);
    setActiveView('browse');
    setActiveRole('buyer');
    showToast('Mathura CampusNest demo records restored.', 'info');
  };

  const openListingDetails = (listing: Listing) => {
    setSelectedListingId(listing.id);
    setOfferPriceINR(String(Math.round(listing.price_paise / 100)));
    setOfferNote('');
    setConfirmDeleteId(null);
    setActiveView('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleWishlist = (listingId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const exists = db.wishlist.includes(listingId);
    setDb((prev) => ({
      ...prev,
      wishlist: exists
        ? prev.wishlist.filter((id) => id !== listingId)
        : [...prev.wishlist, listingId],
    }));
    showToast(exists ? 'Removed from saved wishlist.' : 'Saved to your campus wishlist.');
  };

  // Filtered browse listings (always hides suspended listings from Browse)
  const filteredListings = useMemo(() => {
    return db.listings
      .filter((item) => item.status !== 'suspended')
      .filter((item) => {
        if (wishlistOnly && !db.wishlist.includes(item.id)) return false;
        if (filterCategory !== 'All' && item.category !== filterCategory) return false;
        if (filterCollege !== 'All Colleges' && item.college !== filterCollege) return false;
        if (filterLocality !== 'All Localities' && item.locality !== filterLocality) return false;
        if (filterCondition !== 'All' && item.condition !== filterCondition) return false;
        if (filterStatus !== 'all_active' && item.status !== filterStatus) return false;
        if (item.price_paise > maxPriceINR * 100) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const seller = getUser(item.seller_id);
          const match =
            item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.college.toLowerCase().includes(q) ||
            item.locality.toLowerCase().includes(q) ||
            (seller?.name.toLowerCase().includes(q) ?? false);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [
    db.listings,
    db.wishlist,
    db.users,
    wishlistOnly,
    filterCategory,
    filterCollege,
    filterLocality,
    filterCondition,
    filterStatus,
    maxPriceINR,
    searchQuery,
  ]);

  // ============================================================================
  // 7. 1-ON-1 CHAT THREADING HELPERS (thread_id = listing_id + "_" + buyer_id)
  // ============================================================================

  const openOneOnOneChatWithSeller = (listing: Listing, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    // If activeUser is the seller of this listing, jump to any existing buyer thread for this listing or open dashboard chats
    if (activeUser.id === listing.seller_id) {
      const existingSellerThread = db.messages.find((m) => m.listing_id === listing.id);
      if (existingSellerThread) {
        setActiveThreadId(existingSellerThread.thread_id);
        setChatDrawerOpen(true);
        return;
      }
      setDashboardTab('chats');
      setActiveView('dashboard');
      showToast('No buyer messages on this listing yet — check Dashboard Chats.', 'info');
      return;
    }

    const threadId = makeThreadId(listing.id, activeUser.id);
    setActiveThreadId(threadId);
    setChatDrawerOpen(true);
  };

  // Group all conversations involving the active user by thread_id
  const chatThreads = useMemo(() => {
    const map = new Map<
      string,
      {
        threadId: string;
        listingId: string;
        buyerId: string;
        sellerId: string;
        peerId: string;
        lastMessage: Message;
        count: number;
      }
    >();

    db.messages.forEach((msg) => {
      if (msg.sender_id !== activeUser.id && msg.receiver_id !== activeUser.id) {
        return;
      }
      const listing = db.listings.find((l) => l.id === msg.listing_id);
      if (!listing) return;
      const buyerId =
        msg.sender_id === listing.seller_id ? msg.receiver_id : msg.sender_id;
      const tId = msg.thread_id || makeThreadId(msg.listing_id, buyerId);
      const peerId = msg.sender_id === activeUser.id ? msg.receiver_id : msg.sender_id;

      const existing = map.get(tId);
      if (
        !existing ||
        new Date(msg.timestamp).getTime() >= new Date(existing.lastMessage.timestamp).getTime()
      ) {
        map.set(tId, {
          threadId: tId,
          listingId: msg.listing_id,
          buyerId,
          sellerId: listing.seller_id,
          peerId,
          lastMessage: msg,
          count: (existing?.count || 0) + 1,
        });
      } else {
        existing.count += 1;
      }
    });

    return Array.from(map.values()).sort(
      (a, b) =>
        new Date(b.lastMessage.timestamp).getTime() -
        new Date(a.lastMessage.timestamp).getTime()
    );
  }, [db.messages, db.listings, activeUser.id]);

  // Parse activeThreadId into { listing, buyerId, sellerId } even before the first message is sent!
  const activeThreadContext = useMemo(() => {
    if (!activeThreadId) return null;
    const sepIdx = activeThreadId.indexOf('_');
    // Note: listing ids like 'l_1' contain '_', so match by listing prefix!
    const matchedListing = db.listings.find((l) =>
      activeThreadId.startsWith(`${l.id}_`)
    );
    if (!matchedListing) {
      if (sepIdx === -1) return null;
      return null;
    }
    const buyerId = activeThreadId.slice(matchedListing.id.length + 1);
    const sellerId = matchedListing.seller_id;
    const buyer = getUser(buyerId);
    const seller = getUser(sellerId);
    const messages = db.messages
      .filter((m) => (m.thread_id || makeThreadId(m.listing_id, buyerId)) === activeThreadId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const latestRequest = db.purchase_requests.find(
      (pr) => pr.listing_id === matchedListing.id && pr.buyer_id === buyerId
    );

    return {
      threadId: activeThreadId,
      listing: matchedListing,
      buyerId,
      sellerId,
      buyer,
      seller,
      messages,
      latestRequest,
    };
  }, [activeThreadId, db.listings, db.messages, db.users, db.purchase_requests]);

  // Auto-select first thread when entering Dashboard -> Chats
  useEffect(() => {
    if (
      activeView === 'dashboard' &&
      dashboardTab === 'chats' &&
      !activeThreadId &&
      chatThreads.length > 0
    ) {
      setActiveThreadId(chatThreads[0].threadId);
    }
  }, [activeView, dashboardTab, activeThreadId, chatThreads]);

  const sendMessageInThread = (text: string, isMeetupPin = false) => {
    if (!activeThreadContext || !text.trim()) return;
    const { threadId, listing, buyerId, sellerId } = activeThreadContext;
    const receiverId = activeUser.id === sellerId ? buyerId : sellerId;

    const msg: Message = {
      id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      thread_id: threadId,
      listing_id: listing.id,
      sender_id: activeUser.id,
      receiver_id: receiverId,
      body: text.trim(),
      timestamp: new Date().toISOString(),
      is_meetup_pin: isMeetupPin,
    };

    setDb((prev) => ({
      ...prev,
      messages: [...prev.messages, msg],
    }));
    setChatDraft('');
  };

  const handleAcceptDealFromChat = () => {
    if (!activeThreadContext) return;
    const { listing, buyerId, threadId } = activeThreadContext;

    setDb((prev) => {
      const updatedListings = prev.listings.map((l) =>
        l.id === listing.id ? { ...l, status: 'pending' as ListingStatus } : l
      );

      const hasReq = prev.purchase_requests.some(
        (pr) => pr.listing_id === listing.id && pr.buyer_id === buyerId
      );
      const updatedRequests = hasReq
        ? prev.purchase_requests.map((pr) =>
            pr.listing_id === listing.id && pr.buyer_id === buyerId
              ? { ...pr, status: 'accepted' as PurchaseRequestStatus }
              : pr
          )
        : [
            {
              id: `pr_${Date.now()}`,
              listing_id: listing.id,
              buyer_id: buyerId,
              offered_price_paise: listing.price_paise,
              meetup_spot: `${listing.locality} (${MATHURA_SAFE_MEETUP_SPOTS[0]})`,
              status: 'accepted' as PurchaseRequestStatus,
            },
            ...prev.purchase_requests,
          ];

      const confirmMsg: Message = {
        id: `m_${Date.now()}`,
        thread_id: threadId,
        listing_id: listing.id,
        sender_id: activeUser.id,
        receiver_id: buyerId,
        body: `Deal accepted! I've marked "${listing.title}" as PENDING for you at ${formatINR(
          listing.price_paise
        )}. Let's finalize our safe Mathura meetup time.`,
        timestamp: new Date().toISOString(),
      };

      return {
        ...prev,
        listings: updatedListings,
        purchase_requests: updatedRequests,
        messages: [...prev.messages, confirmMsg],
      };
    });

    showToast('Deal accepted! Listing marked PENDING & buyer notified in chat.');
  };

  // ============================================================================
  // 8. CREATE LISTING & AI HELPER HANDLERS
  // ============================================================================

  const resolvedCreateCollege =
    newCollegeSelect === OTHER_COLLEGE_VALUE
      ? newCustomCollege.trim() || 'Other Mathura College'
      : newCollegeSelect;

  const computedDiscountPct = useMemo(() => {
    const p = Number(newPriceINR);
    const orig = Number(newOriginalPriceINR);
    if (!p || !orig || orig <= p) return 0;
    return Math.round(((orig - p) / orig) * 100);
  }, [newPriceINR, newOriginalPriceINR]);

  const handleRunAIHelper = () => {
    const result = generateSmartCampusListingSuggestion(
      newTitle,
      newCategory,
      newCondition,
      resolvedCreateCollege,
      newLocality
    );
    setAiSuggestion(result);
    setNewDescription(result.description);
    if (!newPriceINR.trim()) {
      setNewPriceINR(String(result.recommendedINR));
    }
    if (!newOriginalPriceINR.trim()) {
      setNewOriginalPriceINR(String(result.estimatedMRPINR));
    }
    const defaultChecks: Record<number, boolean> = {};
    result.checklist.forEach((_, idx) => {
      defaultChecks[idx] = true;
    });
    setCheckedChecklist(defaultChecks);
    showToast('AI Listing Helper generated Mathura meetup description, MRP check & fair ₹ price.');
  };

  const handlePhotoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Please choose an image smaller than 2 MB.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewPhotoPath(reader.result);
        showToast('Custom photo uploaded and attached to your draft.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    const numericINR = Number(newPriceINR);
    const numericOrigINR = Number(newOriginalPriceINR) || Math.round(numericINR * 1.35);
    if (!newTitle.trim() || !newDescription.trim() || Number.isNaN(numericINR) || numericINR <= 0) {
      showToast('Please enter a valid title, description, and price in ₹.', 'warning');
      return;
    }
    if (newCollegeSelect === OTHER_COLLEGE_VALUE && !newCustomCollege.trim()) {
      showToast('Please enter your college name.', 'warning');
      return;
    }

    const pricePaise = Math.round(numericINR * 100);
    const origPaise = Math.max(pricePaise, Math.round(numericOrigINR * 100));
    const isDealValid =
      newDealEligible && getDiscountPercent(pricePaise, origPaise) >= 30;

    const listingId = `l_${Date.now()}`;
    const photoId = `p_${Date.now()}`;
    const newListing: Listing = {
      id: listingId,
      seller_id: activeUser.id,
      title: newTitle.trim(),
      category: newCategory,
      price_paise: pricePaise,
      original_price_paise: origPaise,
      deal_of_the_day: isDealValid,
      college: resolvedCreateCollege,
      locality: newLocality,
      condition: newCondition,
      status: 'available',
      description: newDescription.trim(),
      created_at: new Date().toISOString(),
    };
    const newPhoto: Photo = {
      id: photoId,
      listing_id: listingId,
      path: newPhotoPath,
    };

    setDb((prev) => ({
      ...prev,
      listings: [newListing, ...prev.listings],
      photos: [newPhoto, ...prev.photos],
    }));

    setNewTitle('');
    setNewPriceINR('');
    setNewOriginalPriceINR('');
    setNewDealEligible(false);
    setNewDescription('');
    setAiSuggestion(null);
    setSelectedListingId(listingId);
    setOfferPriceINR(String(Math.round(newListing.price_paise / 100)));
    setActiveView('details');
    showToast('Listing published to Mathura CampusNest!');
  };

  // ============================================================================
  // 9. LISTING DETAILS, PURCHASE REQUEST, REPORT, MODERATION & REQUEST BOARD
  // ============================================================================

  const handleUpdateListingStatus = (listingId: string, status: ListingStatus) => {
    setDb((prev) => ({
      ...prev,
      listings: prev.listings.map((l) => (l.id === listingId ? { ...l, status } : l)),
    }));
    showToast(`Listing status updated to ${status.toUpperCase()}.`);
  };

  const handleToggleDealOfDay = (listing: Listing) => {
    const pct = getDiscountPercent(listing.price_paise, listing.original_price_paise);
    if (!listing.deal_of_the_day && pct < 30) {
      showToast('Deal of the Day requires at least 30% off Original MRP.', 'warning');
      return;
    }
    setDb((prev) => ({
      ...prev,
      listings: prev.listings.map((l) =>
        l.id === listing.id ? { ...l, deal_of_the_day: !l.deal_of_the_day } : l
      ),
    }));
    showToast(
      listing.deal_of_the_day
        ? 'Removed from Deal of the Day spotlight.'
        : 'Featured in Deal of the Day spotlight!'
    );
  };

  const handleDeleteListing = (listingId: string) => {
    setDb((prev) => ({
      ...prev,
      listings: prev.listings.filter((l) => l.id !== listingId),
      photos: prev.photos.filter((p) => p.listing_id !== listingId),
      purchase_requests: prev.purchase_requests.filter((pr) => pr.listing_id !== listingId),
      messages: prev.messages.filter((m) => m.listing_id !== listingId),
      reports: prev.reports.filter((r) => r.listing_id !== listingId),
      wishlist: prev.wishlist.filter((id) => id !== listingId),
    }));
    setConfirmDeleteId(null);
    if (selectedListingId === listingId) {
      setSelectedListingId(null);
      setActiveView('browse');
    }
    showToast('Listing removed permanently.', 'info');
  };

  const handleSendPurchaseRequest = (e: React.FormEvent, listing: Listing) => {
    e.preventDefault();
    const offeredINR = Number(offerPriceINR);
    if (Number.isNaN(offeredINR) || offeredINR <= 0) {
      showToast('Please enter a valid offer amount in ₹.', 'warning');
      return;
    }

    const requestId = `pr_${Date.now()}`;
    const newRequest: PurchaseRequest = {
      id: requestId,
      listing_id: listing.id,
      buyer_id: activeUser.id,
      offered_price_paise: Math.round(offeredINR * 100),
      meetup_spot: meetupSpot,
      status: 'pending',
    };

    const threadId = makeThreadId(listing.id, activeUser.id);
    const openingText =
      offerNote.trim() ||
      `Hi! I sent a private purchase request of ${formatINR(
        newRequest.offered_price_paise
      )} for "${listing.title}" — can we meet at ${meetupSpot}?`;

    const newMessage: Message = {
      id: `m_${Date.now()}`,
      thread_id: threadId,
      listing_id: listing.id,
      sender_id: activeUser.id,
      receiver_id: listing.seller_id,
      body: openingText,
      timestamp: new Date().toISOString(),
    };

    setDb((prev) => ({
      ...prev,
      purchase_requests: [newRequest, ...prev.purchase_requests],
      messages: [...prev.messages, newMessage],
    }));

    setActiveThreadId(threadId);
    setChatDrawerOpen(true);
    showToast('Private purchase request sent! 1-on-1 chat opened with seller.');
  };

  const handleRespondToRequest = (
    request: PurchaseRequest,
    decision: 'accepted' | 'rejected'
  ) => {
    const listing = db.listings.find((l) => l.id === request.listing_id);
    const threadId = makeThreadId(request.listing_id, request.buyer_id);

    setDb((prev) => {
      const updatedRequests = prev.purchase_requests.map((pr) =>
        pr.id === request.id ? { ...pr, status: decision } : pr
      );
      const updatedListings =
        decision === 'accepted'
          ? prev.listings.map((l) =>
              l.id === request.listing_id ? { ...l, status: 'pending' as ListingStatus } : l
            )
          : prev.listings;

      const autoMsg: Message = {
        id: `m_${Date.now()}`,
        thread_id: threadId,
        listing_id: request.listing_id,
        sender_id: activeUser.id,
        receiver_id: request.buyer_id,
        body:
          decision === 'accepted'
            ? `Accepted your offer of ${formatINR(
                request.offered_price_paise
              )} for "${listing?.title || 'item'}". Listing is now reserved (PENDING) for meetup at ${request.meetup_spot}.`
            : `Thanks for your interest in "${listing?.title || 'item'}", I've declined this offer for now.`,
        timestamp: new Date().toISOString(),
      };

      return {
        ...prev,
        purchase_requests: updatedRequests,
        listings: updatedListings,
        messages: [...prev.messages, autoMsg],
      };
    });

    showToast(
      decision === 'accepted'
        ? 'Offer accepted! Listing automatically marked PENDING.'
        : 'Offer declined.',
      decision === 'accepted' ? 'success' : 'info'
    );
  };

  const handleSubmitReport = (e: React.FormEvent, listing: Listing) => {
    e.preventDefault();
    const fullReason = reportDetails.trim()
      ? `${reportReason}: ${reportDetails.trim()}`
      : reportReason;

    const newReport: Report = {
      id: `r_${Date.now()}`,
      listing_id: listing.id,
      reporter_id: activeUser.id,
      reason: fullReason,
      status: 'open',
    };

    setDb((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
    }));

    setShowReportModal(false);
    setReportDetails('');
    showToast('Listing reported to Campus Moderation queue.', 'warning');
  };

  // Moderation handlers
  const handleModerationAction = (report: Report, action: 'dismiss' | 'suspend') => {
    const listing = db.listings.find((l) => l.id === report.listing_id);
    const logEntry: ModerationLog = {
      id: `ml_${Date.now()}`,
      moderator_id: activeUser.id,
      action: action === 'dismiss' ? 'Dismissed Report' : 'Suspended Listing',
      target: listing ? `${listing.title} (${listing.college})` : report.listing_id,
      timestamp: new Date().toISOString(),
    };

    setDb((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === report.id
          ? { ...r, status: action === 'dismiss' ? 'resolved' : 'removed' }
          : r
      ),
      listings:
        action === 'suspend'
          ? prev.listings.map((l) =>
              l.id === report.listing_id ? { ...l, status: 'suspended' } : l
            )
          : prev.listings,
      moderation_logs: [logEntry, ...prev.moderation_logs],
    }));

    showToast(
      action === 'dismiss'
        ? 'Report dismissed and marked resolved.'
        : 'Listing suspended and hidden from Student Buyers.',
      action === 'dismiss' ? 'info' : 'warning'
    );
  };

  const handleModeratorToggleListingStatus = (listing: Listing) => {
    const nextStatus: ListingStatus =
      listing.status === 'suspended' ? 'available' : 'suspended';
    const logEntry: ModerationLog = {
      id: `ml_${Date.now()}`,
      moderator_id: activeUser.id,
      action: nextStatus === 'suspended' ? 'Suspended Listing' : 'Restored Listing',
      target: `${listing.title} (${listing.college})`,
      timestamp: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      listings: prev.listings.map((l) =>
        l.id === listing.id ? { ...l, status: nextStatus } : l
      ),
      moderation_logs: [logEntry, ...prev.moderation_logs],
    }));
    showToast(
      nextStatus === 'suspended'
        ? `"${listing.title}" suspended.`
        : `"${listing.title}" restored to Available.`
    );
  };

  const handleToggleUserVerification = (user: User) => {
    const nextVerified = !user.verified;
    const logEntry: ModerationLog = {
      id: `ml_${Date.now()}`,
      moderator_id: activeUser.id,
      action: nextVerified ? 'Verified Campus Account' : 'Revoked Verification',
      target: `${user.name} (${user.college})`,
      timestamp: new Date().toISOString(),
    };
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === user.id ? { ...u, verified: nextVerified } : u
      ),
      moderation_logs: [logEntry, ...prev.moderation_logs],
    }));
    showToast(
      nextVerified
        ? `${user.name} is now Verified.`
        : `Verification revoked for ${user.name}.`
    );
  };

  // Student Request Board ("Post What You Need") handlers
  const handlePostStudentNeed = (e: React.FormEvent) => {
    e.preventDefault();
    const budgetINR = Number(reqBudgetINR);
    if (!reqTitle.trim() || Number.isNaN(budgetINR) || budgetINR <= 0) {
      showToast('Please enter what you need and a valid budget in ₹.', 'warning');
      return;
    }
    const college =
      reqCollegeSelect === OTHER_COLLEGE_VALUE
        ? reqCustomCollege.trim() || 'Other Mathura College'
        : reqCollegeSelect;

    const newReq: StudentNeedRequest = {
      id: `sr_${Date.now()}`,
      buyer_id: activeUser.id,
      title: reqTitle.trim(),
      category: reqCategory,
      budget_paise: Math.round(budgetINR * 100),
      college,
      locality: reqLocality,
      urgency_note:
        reqUrgencyNote.trim() || `Looking for quick campus pickup near ${reqLocality}.`,
      status: 'open',
      created_at: new Date().toISOString(),
    };

    setDb((prev) => ({
      ...prev,
      student_requests: [newReq, ...prev.student_requests],
    }));
    setReqTitle('');
    setReqBudgetINR('');
    setReqUrgencyNote('');
    showToast('Urgent student request posted to the Mathura Request Board!');
  };

  const handleOpenOfferModal = (needReq: StudentNeedRequest) => {
    const matchingOrOwn = db.listings.filter(
      (l) => l.status === 'available' && l.seller_id === activeUser.id
    );
    const fallbackAny = db.listings.filter((l) => l.status === 'available');
    const pool = matchingOrOwn.length > 0 ? matchingOrOwn : fallbackAny;
    setOfferTargetRequest(needReq);
    setOfferSelectedListingId(pool[0]?.id || '');
    setOfferMatchNote(
      `Hi! I saw your request "${needReq.title}" on CampusNest and have this item ready near ${needReq.locality}.`
    );
  };

  const handleSubmitOfferForNeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTargetRequest || !offerSelectedListingId) {
      showToast('Please select an available listing to offer.', 'warning');
      return;
    }
    const listing = db.listings.find((l) => l.id === offerSelectedListingId);
    if (!listing) return;

    const buyerId = offerTargetRequest.buyer_id;
    const threadId = makeThreadId(listing.id, buyerId);
    const msg: Message = {
      id: `m_${Date.now()}`,
      thread_id: threadId,
      listing_id: listing.id,
      sender_id: activeUser.id,
      receiver_id: buyerId,
      body:
        offerMatchNote.trim() ||
        `I have "${listing.title}" for ${formatINR(listing.price_paise)} — fits your request!`,
      timestamp: new Date().toISOString(),
    };

    setDb((prev) => ({
      ...prev,
      student_requests: prev.student_requests.map((sr) =>
        sr.id === offerTargetRequest.id
          ? {
              ...sr,
              status: 'offered',
              offered_by_seller_id: activeUser.id,
              offered_listing_id: listing.id,
            }
          : sr
      ),
      messages: [...prev.messages, msg],
    }));

    setOfferTargetRequest(null);
    setActiveThreadId(threadId);
    setChatDrawerOpen(true);
    showToast('Offer sent! 1-on-1 chat opened with the student buyer.');
  };

  // Derived view lists
  const selectedListing = useMemo(
    () => db.listings.find((l) => l.id === selectedListingId) || null,
    [db.listings, selectedListingId]
  );

  const myListings = useMemo(
    () =>
      db.listings
        .filter((l) => l.seller_id === activeUser.id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [db.listings, activeUser.id]
  );

  const incomingRequests = useMemo(() => {
    const myListingIds = new Set(myListings.map((l) => l.id));
    return db.purchase_requests.filter((pr) => myListingIds.has(pr.listing_id));
  }, [db.purchase_requests, myListings]);

  const outgoingRequests = useMemo(
    () => db.purchase_requests.filter((pr) => pr.buyer_id === activeUser.id),
    [db.purchase_requests, activeUser.id]
  );

  const wishlistListings = useMemo(
    () =>
      db.listings.filter(
        (l) => db.wishlist.includes(l.id) && l.status !== 'suspended'
      ),
    [db.listings, db.wishlist]
  );

  // Reusable 1-on-1 Chat Thread UI (used inside both Slide-Over Drawer & Dashboard Messenger)
  const renderConversationPane = (compact = false) => {
    if (!activeThreadContext) {
      return (
        <div className="m-auto p-8 text-center text-sm text-[#202A27]/60">
          Select a 1-on-1 conversation to read and reply live.
        </div>
      );
    }

    const { listing, buyer, seller, messages, latestRequest } = activeThreadContext;
    const isCurrentUserSeller = activeUser.id === listing.seller_id;
    const suggestedMeetup =
      MATHURA_SAFE_MEETUP_SPOTS.find((s) =>
        s.toLowerCase().includes(listing.locality.split(' ')[0].toLowerCase())
      ) || MATHURA_SAFE_MEETUP_SPOTS[0];

    return (
      <div className="flex flex-col h-full">
        {/* Chat Thread Header */}
        <div className="p-4 bg-white border-b border-[#DCEBDD] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display text-sm font-bold text-[#202A27]">
                  {buyer?.name || 'Buyer'} ↔ {seller?.name || 'Seller'}
                </span>
                <StatusTag status={listing.status} />
              </div>
              <div className="text-xs text-[#202A27]/70 truncate mt-0.5">
                {listing.title} ·{' '}
                <span className="font-mono-num font-bold text-[#075B42]">
                  {formatINR(listing.price_paise)}
                </span>{' '}
                · {listing.locality}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isCurrentUserSeller && listing.status === 'available' && (
                <button
                  type="button"
                  onClick={handleAcceptDealFromChat}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5C84C] hover:bg-[#ecc042] text-[#202A27] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Handshake className="w-3.5 h-3.5" />
                  <span>Accept Deal &amp; Mark Pending</span>
                </button>
              )}
              {!compact && (
                <button
                  type="button"
                  onClick={() => openListingDetails(listing)}
                  className="px-3 py-1.5 rounded-lg border border-[#DCEBDD] text-xs font-semibold text-[#075B42] hover:bg-[#FFF9ED] whitespace-nowrap cursor-pointer"
                >
                  View Item
                </button>
              )}
            </div>
          </div>

          {latestRequest && (
            <div className="px-3 py-1.5 rounded-lg bg-[#FFF9ED] border border-[#DCEBDD] flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span>
                Offer:{' '}
                <strong className="font-mono-num text-[#075B42]">
                  {formatINR(latestRequest.offered_price_paise)}
                </strong>{' '}
                · Meetup: {latestRequest.meetup_spot}
              </span>
              <RequestStatusTag status={latestRequest.status} />
            </div>
          )}
        </div>

        {/* WhatsApp-Style Message Stream: Buyer Bubbles Right, Seller Bubbles Left */}
        <div
          className={`flex-1 p-4 space-y-3 overflow-y-auto bg-[#FFF9ED]/45 ${
            compact ? 'min-h-[260px] max-h-[380px]' : 'min-h-[320px] max-h-[400px]'
          }`}
        >
          {messages.length === 0 ? (
            <div className="text-center py-8 px-4 space-y-2">
              <MessageSquare className="w-7 h-7 text-[#075B42]/45 mx-auto" />
              <p className="text-xs font-semibold text-[#202A27]">
                Start your 1-on-1 conversation for this listing
              </p>
              <p className="text-[11px] text-[#202A27]/60">
                Tap a quick-reply chip below or type a message to coordinate a safe Mathura campus
                meetup.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isBuyerBubble = msg.sender_id !== listing.seller_id;
              const senderUser = getUser(msg.sender_id);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isBuyerBubble ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[84%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.is_meetup_pin
                        ? 'bg-[#DCEBDD] text-[#064B38] border border-[#075B42]/30 font-medium'
                        : isBuyerBubble
                        ? 'bg-[#075B42] text-white rounded-br-sm'
                        : 'bg-white text-[#202A27] border border-[#DCEBDD] rounded-bl-sm'
                    }`}
                  >
                    {msg.is_meetup_pin && (
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#075B42] mb-1">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Safe Mathura Meetup Pin</span>
                      </div>
                    )}
                    <span>{msg.body}</span>
                  </div>
                  <span className="text-[11px] text-[#202A27]/55 mt-1 px-1">
                    {senderUser?.name.split(' ')[0] || 'Student'} (
                    {isBuyerBubble ? 'Buyer' : 'Seller'}) · {formatTime(msg.timestamp)}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Quick-Reply Chips + Share Safe Meetup Pin */}
        <div className="px-3.5 pt-2.5 pb-2 bg-white border-t border-[#DCEBDD] flex flex-wrap items-center gap-1.5">
          {QUICK_REPLY_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => sendMessageInThread(chip)}
              className="px-2.5 py-1 rounded-md bg-[#FFF9ED] hover:bg-[#DCEBDD]/50 border border-[#DCEBDD] text-[11px] font-semibold text-[#064B38] transition-colors whitespace-nowrap cursor-pointer"
            >
              {chip}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              sendMessageInThread(
                `Meetup Pin: ${suggestedMeetup} (${listing.locality}) — Daylight campus landmark`,
                true
              )
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#DCEBDD]/60 hover:bg-[#DCEBDD] border border-[#075B42]/25 text-[11px] font-bold text-[#075B42] transition-colors whitespace-nowrap cursor-pointer"
          >
            <MapPin className="w-3 h-3" />
            <span>Share Safe Meetup Pin</span>
          </button>
        </div>

        {/* Message Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessageInThread(chatDraft);
          }}
          className="p-3 bg-white border-t border-[#DCEBDD] flex items-center gap-2"
        >
          <input
            type="text"
            value={chatDraft}
            onChange={(e) => setChatDraft(e.target.value)}
            placeholder={`Message as ${activeUser.name.split(' ')[0]} (${
              isCurrentUserSeller ? 'Seller' : 'Buyer'
            })...`}
            className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/50 text-sm focus:outline-none focus:border-[#075B42]"
          />
          <button
            type="submit"
            disabled={!chatDraft.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#075B42] hover:bg-[#064B38] disabled:opacity-45 text-white text-sm font-semibold transition-colors shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    );
  };

  // ============================================================================
  // 10. MAIN RENDER
  // ============================================================================

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9ED] text-[#202A27]">
      {/* =================================================================== */}
      {/* TOP BAR (Strict 3-Zone Header Contract)                             */}
      <div className="sticky top-0 z-50">
      <header className="bg-white/95 backdrop-blur border-b border-[#DCEBDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('browse')}
            className="font-display text-xl font-extrabold tracking-tight text-[#075B42] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#075B42] rounded"
          >
            CampusNest
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveView('browse')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'browse' || activeView === 'details'
                  ? 'border-[#075B42] text-[#075B42] font-semibold'
                  : 'border-transparent text-[#202A27]/75 hover:text-[#075B42]'
              }`}
            >
              Browse
            </button>
            <button
              type="button"
              onClick={() => setActiveView('requests_board')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'requests_board'
                  ? 'border-[#075B42] text-[#075B42] font-semibold'
                  : 'border-transparent text-[#202A27]/75 hover:text-[#075B42]'
              }`}
            >
              Request Board ({db.student_requests.filter((r) => r.status === 'open').length})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('create')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'create'
                  ? 'border-[#075B42] text-[#075B42] font-semibold'
                  : 'border-transparent text-[#202A27]/75 hover:text-[#075B42]'
              }`}
            >
              Sell Item
            </button>
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'dashboard'
                  ? 'border-[#075B42] text-[#075B42] font-semibold'
                  : 'border-transparent text-[#202A27]/75 hover:text-[#075B42]'
              }`}
            >
              Dashboard
              {incomingPendingRequestsCount > 0 ? ` (${incomingPendingRequestsCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('moderation')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'moderation'
                  ? 'border-[#075B42] text-[#075B42] font-semibold'
                  : 'border-transparent text-[#202A27]/75 hover:text-[#075B42]'
              }`}
            >
              Moderation{openReportsCount > 0 ? ` (${openReportsCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('create')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#075B42] hover:bg-[#064B38] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Listing</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-[#DCEBDD] bg-white px-4 py-2 flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: 'browse', label: 'Browse' },
              { id: 'requests_board', label: 'Requests' },
              { id: 'create', label: 'Sell' },
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'moderation', label: `Mod (${openReportsCount})` },
            ] as const
          ).map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveView(nav.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${
                activeView === nav.id
                  ? 'bg-[#075B42] text-white'
                  : 'text-[#202A27]/75 hover:bg-[#DCEBDD]/40'
              }`}
            >
              {nav.label}
            </button>
          ))}
        </div>
      </header>

      {/* =================================================================== */}
      {/* DEMO ROLE SWITCHER BAR                                              */}
      {/* =================================================================== */}
      <section
        aria-label="Demo Role Switcher"
        className="bg-[#DCEBDD]/45 border-b border-[#DCEBDD]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-[#064B38] whitespace-nowrap">
              Demo Role Switcher:
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-white rounded-lg border border-[#DCEBDD]">
              {(
                [
                  { id: 'buyer', label: 'Student Buyer', icon: Store },
                  { id: 'seller', label: 'Student Seller', icon: Tag },
                  { id: 'moderator', label: 'Campus Moderator', icon: Gavel },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = activeRole === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSwitchRole(id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#075B42] text-white'
                        : 'text-[#202A27]/80 hover:bg-[#FFF9ED]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-[#202A27]">
              <ShieldCheck className="w-4 h-4 text-[#075B42] shrink-0" />
              <span className="font-semibold">{activeUser.name}</span>
              <span className="text-[#202A27]/65 hidden lg:inline">
                · {activeUser.college} ({activeUser.locality})
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetDemoData}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#DCEBDD] bg-white hover:bg-[#FFF9ED] text-[#202A27]/80 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Reset preloaded Mathura demo data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
          </div>
        </div>
      </section>
      </div>

      {/* =================================================================== */}
      {/* MAIN CONTENT AREA                                                   */}
      {/* =================================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ----------------------------------------------------------------- */}
        {/* VIEW 1: BROWSE LISTINGS (MATHURA MARKETPLACE)                     */}
        {/* ----------------------------------------------------------------- */}
        {activeView === 'browse' && (
          <div className="space-y-8">
            {/* Hero + Live Eco-Impact & Student Savings Meter */}
            <section className="rounded-2xl bg-[#075B42] text-white overflow-hidden border border-[#064B38]">
              <div className="grid lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between gap-6">
                  <div className="space-y-3.5">
                    <p className="text-xs font-semibold tracking-wider text-[#F5C84C]">
                      MATHURA MULTI-COLLEGE MARKETPLACE · GLA · SANSKRITI · BSA · GL BAJAJ
                    </p>
                    <h1
                      className="font-display text-3xl sm:text-4xl lg:text-[40px] font-bold leading-[1.12] tracking-tight text-white max-w-2xl"
                      style={{ textWrap: 'balance' }}
                    >
                      Verified student trades across Mathura campuses &amp; NH-19 hostels.
                    </h1>
                    <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
                      Filter by college or Mathura locality, negotiate 1-on-1 in private chat, and
                      meet safely in daylight at GLA Main Gate, Chaumuhan, or Krishna Nagar.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveView('create')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F5C84C] hover:bg-[#ecc042] text-[#202A27] text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Sell with AI Helper</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('requests_board')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#064B38] hover:bg-[#053e2e] text-white text-sm font-semibold border border-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ClipboardList className="w-4 h-4" />
                      <span>Post What You Need</span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Live Campus Eco-Impact & Student Savings Meter */}
                <div className="lg:col-span-5 bg-[#064B38] p-7 sm:p-9 flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-l border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F5C84C]">
                      <Leaf className="w-4 h-4" />
                      <span>Campus Eco-Impact &amp; Student Savings Meter</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="p-4 rounded-xl bg-white/8 border border-white/10">
                      <div className="font-mono-num text-2xl font-bold text-[#F5C84C]">
                        ₹{ecoMetrics.totalSavedINR.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-white/80 mt-1">
                        Total Saved by Mathura Students
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-white/8 border border-white/10">
                      <div className="font-mono-num text-2xl font-bold text-white">
                        {ecoMetrics.totalKgReused} kg
                      </div>
                      <div className="text-xs text-white/80 mt-1">
                        E-Waste &amp; Paper Reused
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs text-white/85">
                    <div className="flex items-center gap-2.5">
                      <Building2 className="w-4 h-4 text-[#F5C84C] shrink-0" />
                      <span>
                        <strong className="font-mono-num">{ecoMetrics.uniqueColleges}</strong>{' '}
                        Mathura colleges actively trading right now
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-[#F5C84C] shrink-0" />
                      <span>
                        Safe Pins: GLA Main Gate · Chaumuhan · Krishna Nagar · Chhatikara
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 🔥 DEAL OF THE DAY SPOTLIGHT BANNER (With Live Countdown) */}
            {dealListings.length > 0 && (
              <section className="rounded-2xl bg-white border-2 border-[#F5C84C] overflow-hidden">
                <div className="bg-[#F5C84C]/30 border-b border-[#F5C84C]/60 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Flame className="w-5 h-5 text-[#075B42]" />
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#202A27]">
                      Deal of the Day — Mathura Student Spotlight
                    </h2>
                    <span className="text-xs font-semibold text-[#064B38] hidden sm:inline">
                      · 30%+ Off Verified Peer Drops
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#075B42] text-white text-xs font-semibold">
                    <Clock className="w-3.5 h-3.5 text-[#F5C84C]" />
                    <span>Ends in</span>
                    <span className="font-mono-num font-bold text-[#F5C84C]">
                      {countdownFormatted}
                    </span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#DCEBDD]">
                  {dealListings.map((deal) => {
                    const seller = getUser(deal.seller_id);
                    const photo = getPhotoForListing(deal.id);
                    const pct = getDiscountPercent(deal.price_paise, deal.original_price_paise);

                    return (
                      <div
                        key={deal.id}
                        className="p-5 flex flex-col sm:flex-row items-stretch gap-4"
                      >
                        <div
                          onClick={() => openListingDetails(deal)}
                          className="sm:w-44 aspect-[4/3] rounded-xl overflow-hidden border border-[#DCEBDD] shrink-0 bg-[#FFF9ED] cursor-pointer"
                        >
                          <ProductPhoto src={photo} alt={deal.title} category={deal.category} />
                        </div>

                        <div className="flex-1 flex flex-col justify-between gap-3 min-w-0">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-[#075B42] text-[#F5C84C] text-[11px] font-bold font-mono-num">
                                {pct}% OFF
                              </span>
                              {seller?.verified && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#075B42]">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  Verified Seller
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => openListingDetails(deal)}
                              className="font-display text-base font-bold text-[#202A27] hover:text-[#075B42] text-left line-clamp-2 cursor-pointer"
                            >
                              {deal.title}
                            </button>

                            <div className="text-xs text-[#202A27]/65 truncate">
                              {deal.college} · {deal.locality}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono-num text-xl font-bold text-[#075B42]">
                                {formatINR(deal.price_paise)}
                              </span>
                              <span className="font-mono-num text-xs text-[#202A27]/50 line-through">
                                {formatINR(deal.original_price_paise)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => openListingDetails(deal)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F5C84C] hover:bg-[#ecc042] text-[#202A27] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>Grab Deal / Make Offer</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Search & Multi-College / Mathura Locality Filters */}
            <section className="bg-white rounded-2xl border border-[#DCEBDD] p-5 space-y-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#202A27]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search GLA books, Casio calculators, Chaumuhan items, sellers..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/50 text-sm text-[#202A27] placeholder:text-[#202A27]/45 focus:outline-none focus:border-[#075B42]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label="Filter by Mathura college"
                    value={filterCollege}
                    onChange={(e) => setFilterCollege(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm text-[#202A27] max-w-[230px] focus:outline-none focus:border-[#075B42]"
                  >
                    <option value="All Colleges">All Mathura Colleges</option>
                    {filterCollegeOptions.map((col) => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by Mathura locality"
                    value={filterLocality}
                    onChange={(e) => setFilterLocality(e.target.value)}
                    className="px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm text-[#202A27] focus:outline-none focus:border-[#075B42]"
                  >
                    <option value="All Localities">All Localities</option>
                    {MATHURA_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by condition"
                    value={filterCondition}
                    onChange={(e) => setFilterCondition(e.target.value as 'All' | ItemCondition)}
                    className="px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm text-[#202A27] focus:outline-none focus:border-[#075B42]"
                  >
                    <option value="All">All Conditions</option>
                    {CONDITIONS.map((cond) => (
                      <option key={cond} value={cond}>
                        {cond}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by status"
                    value={filterStatus}
                    onChange={(e) =>
                      setFilterStatus(
                        e.target.value as 'all_active' | 'available' | 'pending' | 'sold'
                      )
                    }
                    className="px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm text-[#202A27] focus:outline-none focus:border-[#075B42]"
                  >
                    <option value="all_active">All Statuses</option>
                    <option value="available">Available Only</option>
                    <option value="pending">Pending Meetup</option>
                    <option value="sold">Sold Archive</option>
                  </select>

                  <select
                    aria-label="Filter by max price"
                    value={maxPriceINR}
                    onChange={(e) => setMaxPriceINR(Number(e.target.value))}
                    className="px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm text-[#202A27] focus:outline-none focus:border-[#075B42]"
                  >
                    <option value={10000}>Max Price: Any</option>
                    <option value={750}>Under ₹750</option>
                    <option value={1000}>Under ₹1,000</option>
                    <option value={1500}>Under ₹1,500</option>
                    <option value={2500}>Under ₹2,500</option>
                    <option value={5000}>Under ₹5,000</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setWishlistOnly((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      wishlistOnly
                        ? 'bg-[#075B42] text-white border-[#075B42]'
                        : 'bg-white text-[#202A27] border-[#DCEBDD] hover:bg-[#FFF9ED]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${wishlistOnly ? 'fill-current' : ''}`} />
                    <span>Saved ({db.wishlist.length})</span>
                  </button>
                </div>
              </div>

              {/* Category segmented filter bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setFilterCategory('All')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterCategory === 'All'
                      ? 'bg-[#075B42] text-white'
                      : 'bg-[#FFF9ED] text-[#202A27]/80 hover:bg-[#DCEBDD]/50'
                  }`}
                >
                  All Categories
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filterCategory === cat
                        ? 'bg-[#075B42] text-white'
                        : 'bg-[#FFF9ED] text-[#202A27]/80 hover:bg-[#DCEBDD]/50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </section>

            {/* Results Header */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#202A27]">
                  Mathura Campus Listings
                </h2>
                <p className="text-xs text-[#202A27]/65 mt-0.5">
                  Showing <span className="font-mono-num font-semibold">{filteredListings.length}</span>{' '}
                  peer items across Mathura · Suspended listings hidden from buyers
                </p>
              </div>
              {(searchQuery ||
                filterCategory !== 'All' ||
                filterCollege !== 'All Colleges' ||
                filterLocality !== 'All Localities' ||
                filterCondition !== 'All' ||
                filterStatus !== 'all_active' ||
                maxPriceINR < 10000 ||
                wishlistOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterCategory('All');
                    setFilterCollege('All Colleges');
                    setFilterLocality('All Localities');
                    setFilterCondition('All');
                    setFilterStatus('all_active');
                    setMaxPriceINR(10000);
                    setWishlistOnly(false);
                  }}
                  className="text-xs font-semibold text-[#075B42] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {/* Product Grid */}
            {filteredListings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#DCEBDD] p-12 text-center space-y-3">
                <SlidersHorizontal className="w-8 h-8 text-[#075B42]/50 mx-auto" />
                <h3 className="font-display text-lg font-bold text-[#202A27]">
                  No matching campus listings
                </h3>
                <p className="text-sm text-[#202A27]/65 max-w-md mx-auto">
                  Try widening your Mathura locality, college, or max price filter to see available
                  student items.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.map((item) => {
                  const seller = getUser(item.seller_id);
                  const photoPath = getPhotoForListing(item.id);
                  const isSaved = db.wishlist.includes(item.id);
                  const savingsPct = getDiscountPercent(
                    item.price_paise,
                    item.original_price_paise
                  );

                  return (
                    <article
                      key={item.id}
                      onClick={() => openListingDetails(item)}
                      className="group bg-white rounded-2xl border border-[#DCEBDD] overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
                    >
                      {/* 4:3 Image Frame */}
                      <div className="relative aspect-[4/3] bg-[#FFF9ED] overflow-hidden border-b border-[#DCEBDD]">
                        <ProductPhoto
                          src={photoPath}
                          alt={item.title}
                          category={item.category}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        {item.deal_of_the_day && savingsPct >= 30 && (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F5C84C] text-[#202A27] text-[11px] font-bold">
                            <Flame className="w-3 h-3" />
                            <span>Deal · {savingsPct}% Off</span>
                          </span>
                        )}
                        <button
                          type="button"
                          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                          onClick={(e) => toggleWishlist(item.id, e)}
                          className={`absolute top-3 right-3 w-9 h-9 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-[#075B42] text-white border-[#075B42]'
                              : 'bg-white/95 text-[#202A27] border-[#DCEBDD] hover:text-[#075B42]'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#202A27]/60 truncate">
                              {item.category} · {item.condition}
                            </span>
                            <StatusTag status={item.status} />
                          </div>

                          <h3 className="font-display text-base font-bold text-[#202A27] leading-snug line-clamp-2 group-hover:text-[#075B42] transition-colors">
                            {item.title}
                          </h3>

                          <div className="text-xs text-[#202A27]/70 space-y-0.5">
                            <div className="flex items-center gap-1.5 truncate">
                              <Building2 className="w-3.5 h-3.5 text-[#075B42] shrink-0" />
                              <span className="truncate">{item.college}</span>
                            </div>
                            <div className="flex items-center gap-1.5 truncate">
                              <MapPin className="w-3.5 h-3.5 text-[#075B42] shrink-0" />
                              <span className="truncate">{item.locality}</span>
                            </div>
                          </div>

                          <div className="flex items-baseline justify-between gap-2 pt-0.5">
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono-num text-xl font-bold text-[#075B42]">
                                {formatINR(item.price_paise)}
                              </span>
                              {item.original_price_paise > item.price_paise && (
                                <span className="font-mono-num text-xs text-[#202A27]/45 line-through">
                                  {formatINR(item.original_price_paise)}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-[#202A27]/55">
                              {formatShortDate(item.created_at)}
                            </span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#DCEBDD] space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              {seller?.verified ? (
                                <ShieldCheck className="w-4 h-4 text-[#075B42] shrink-0" />
                              ) : (
                                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                              )}
                              <span className="text-xs font-medium text-[#202A27] truncate">
                                {seller?.name || 'Campus Student'}
                              </span>
                              <span className="text-[11px] text-[#202A27]/55 shrink-0">
                                {seller?.verified ? '· Verified' : '· Unverified'}
                              </span>
                            </div>
                            <span className="text-xs font-semibold text-[#075B42] shrink-0">
                              View Details →
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => openOneOnOneChatWithSeller(item, e)}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#FFF9ED] hover:bg-[#DCEBDD]/55 border border-[#DCEBDD] text-xs font-semibold text-[#064B38] transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-[#075B42]" />
                            <span>💬 Chat 1-on-1 with Seller</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* VIEW 2: STUDENT REQUEST BOARD ("POST WHAT YOU NEED")              */}
        {/* ----------------------------------------------------------------- */}
        {activeView === 'requests_board' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202A27]">
                  📋 Student Request Board — &ldquo;Post What You Need&rdquo;
                </h1>
                <p className="text-sm text-[#202A27]/70 mt-1">
                  Need a calculator before Tuesday&apos;s exam or a textbook near Chaumuhan? Post
                  your budget and let verified Mathura sellers offer their item directly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('browse')}
                className="text-xs font-semibold text-[#075B42] hover:underline cursor-pointer"
              >
                ← Back to Marketplace
              </button>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-start">
              {/* Post Urgent Request Form */}
              <form
                onSubmit={handlePostStudentNeed}
                className="lg:col-span-5 bg-white rounded-2xl border border-[#DCEBDD] p-6 space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-bold text-[#202A27]">
                    Post an Urgent Campus Request
                  </h2>
                  <p className="text-xs text-[#202A27]/65">
                    Posting as <strong>{activeUser.name}</strong> ({activeUser.college})
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#202A27]">
                    What do you need?
                  </label>
                  <input
                    type="text"
                    required
                    value={reqTitle}
                    onChange={(e) => setReqTitle(e.target.value)}
                    placeholder="e.g., Need Casio fx-991EX before Tuesday exam"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm focus:outline-none focus:border-[#075B42]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#202A27]">
                      Category
                    </label>
                    <select
                      value={reqCategory}
                      onChange={(e) => setReqCategory(e.target.value as ListingCategory)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#202A27]">
                      Target Budget (₹)
                    </label>
                    <input
                      type="number"
                      min="50"
                      required
                      value={reqBudgetINR}
                      onChange={(e) => setReqBudgetINR(e.target.value)}
                      placeholder="e.g., 700"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm font-mono-num focus:outline-none focus:border-[#075B42]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#202A27]">
                    College
                  </label>
                  <select
                    value={reqCollegeSelect}
                    onChange={(e) => setReqCollegeSelect(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                  >
                    {MATHURA_COLLEGES.map((col) => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                    <option value={OTHER_COLLEGE_VALUE}>Other (Enter College Name)</option>
                  </select>
                  {reqCollegeSelect === OTHER_COLLEGE_VALUE && (
                    <input
                      type="text"
                      required
                      value={reqCustomCollege}
                      onChange={(e) => setReqCustomCollege(e.target.value)}
                      placeholder="Enter your college name..."
                      className="w-full mt-2 px-3.5 py-2 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm focus:outline-none focus:border-[#075B42]"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#202A27]">
                    Mathura Locality
                  </label>
                  <select
                    value={reqLocality}
                    onChange={(e) => setReqLocality(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                  >
                    {MATHURA_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#202A27]">
                    Urgency / Meetup Note
                  </label>
                  <textarea
                    rows={2}
                    value={reqUrgencyNote}
                    onChange={(e) => setReqUrgencyNote(e.target.value)}
                    placeholder="e.g., Can pick up at GLA Main Gate Tea Point today after 4 PM."
                    className="w-full px-3.5 py-2 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm focus:outline-none focus:border-[#075B42]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#075B42] hover:bg-[#064B38] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post Urgent Request</span>
                </button>
              </form>

              {/* Live Request Feed */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#202A27]">
                    Active Student Needs ({db.student_requests.length})
                  </h2>
                  <span className="text-xs text-[#202A27]/60">
                    Sellers can respond with 1 click
                  </span>
                </div>

                {db.student_requests.map((need) => {
                  const requester = getUser(need.buyer_id);
                  const offeredListing = need.offered_listing_id
                    ? db.listings.find((l) => l.id === need.offered_listing_id)
                    : undefined;

                  return (
                    <div
                      key={need.id}
                      className="bg-white rounded-2xl border border-[#DCEBDD] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#202A27]/65">
                            <span>{need.category}</span>
                            <span>·</span>
                            <span>{formatShortDate(need.created_at)}</span>
                            <span>·</span>
                            <span
                              className={`font-semibold ${
                                need.status === 'offered' ? 'text-[#075B42]' : 'text-amber-700'
                              }`}
                            >
                              {need.status === 'offered' ? 'Seller Offered Item' : 'Open Request'}
                            </span>
                          </div>
                          <h3 className="font-display text-base font-bold text-[#202A27]">
                            {need.title}
                          </h3>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-[11px] text-[#202A27]/60">Max Budget</div>
                          <div className="font-mono-num text-lg font-bold text-[#075B42]">
                            {formatINR(need.budget_paise)}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-[#202A27]/80 leading-relaxed">
                        {need.urgency_note}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DCEBDD] text-xs">
                        <div className="flex flex-wrap items-center gap-3 text-[#202A27]/70">
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#075B42]" />
                            {requester?.name || 'Student'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-[#075B42]" />
                            {need.college}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#075B42]" />
                            {need.locality}
                          </span>
                        </div>

                        {offeredListing ? (
                          <button
                            type="button"
                            onClick={() => openListingDetails(offeredListing)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DCEBDD] text-[#064B38] font-semibold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>View Offered Item</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenOfferModal(need)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F5C84C] hover:bg-[#ecc042] text-[#202A27] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Handshake className="w-3.5 h-3.5" />
                            <span>I Have This — Offer Item</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* VIEW 3: CREATE LISTING + AI HELPER + DEAL ELIGIBILITY             */}
        {/* ----------------------------------------------------------------- */}
        {activeView === 'create' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <button
                  type="button"
                  onClick={() => setActiveView('browse')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075B42] hover:underline mb-2 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Marketplace</span>
                </button>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202A27]">
                  Post a Mathura Campus Listing
                </h1>
                <p className="text-sm text-[#202A27]/70 mt-1">
                  Posting as <span className="font-semibold text-[#075B42]">{activeUser.name}</span>{' '}
                  · {activeUser.college}
                </p>
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-start">
              {/* Listing Form */}
              <form
                onSubmit={handleCreateListing}
                className="lg:col-span-7 bg-white rounded-2xl border border-[#DCEBDD] p-6 sm:p-8 space-y-5"
              >
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[#202A27]">
                    Item Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., Operating Systems 10th Ed., Casio fx-991CW, Study Lamp..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm focus:outline-none focus:border-[#075B42]"
                  />
                </div>

                {/* Mathura College + Locality */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#202A27]">
                      College
                    </label>
                    <select
                      value={newCollegeSelect}
                      onChange={(e) => setNewCollegeSelect(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                    >
                      {MATHURA_COLLEGES.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                      <option value={OTHER_COLLEGE_VALUE}>Other (Enter College Name)</option>
                    </select>
                    {newCollegeSelect === OTHER_COLLEGE_VALUE && (
                      <input
                        type="text"
                        required
                        value={newCustomCollege}
                        onChange={(e) => setNewCustomCollege(e.target.value)}
                        placeholder="Enter college name..."
                        className="w-full mt-2 px-3.5 py-2 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm focus:outline-none focus:border-[#075B42]"
                      />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#202A27]">
                      Mathura Locality
                    </label>
                    <select
                      value={newLocality}
                      onChange={(e) => setNewLocality(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                    >
                      {MATHURA_LOCALITIES.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#202A27]">
                      Category
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => {
                        const cat = e.target.value as ListingCategory;
                        setNewCategory(cat);
                        const matchingPreset = PRESET_CAMPUS_PHOTOS.find(
                          (p) => p.category === cat
                        );
                        if (matchingPreset && !newPhotoPath.startsWith('data:')) {
                          setNewPhotoPath(matchingPreset.path);
                        }
                      }}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#202A27]">
                      Condition
                    </label>
                    <select
                      value={newCondition}
                      onChange={(e) => setNewCondition(e.target.value as ItemCondition)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                    >
                      {CONDITIONS.map((cond) => (
                        <option key={cond} value={cond}>
                          {cond}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#202A27]">
                      Asking Price (₹ INR)
                    </label>
                    <input
                      type="number"
                      min="10"
                      step="1"
                      required
                      value={newPriceINR}
                      onChange={(e) => setNewPriceINR(e.target.value)}
                      placeholder="e.g., 850"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm font-mono-num focus:outline-none focus:border-[#075B42]"
                    />
                    {newPriceINR && !Number.isNaN(Number(newPriceINR)) && Number(newPriceINR) > 0 && (
                      <p className="text-[11px] font-mono-num text-[#202A27]/60">
                        Stored as {Math.round(Number(newPriceINR) * 100).toLocaleString('en-IN')}{' '}
                        paise
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#202A27]">
                      Original Retail MRP (₹)
                    </label>
                    <input
                      type="number"
                      min="10"
                      step="1"
                      value={newOriginalPriceINR}
                      onChange={(e) => setNewOriginalPriceINR(e.target.value)}
                      placeholder="e.g., 1450 (for % discount)"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm font-mono-num focus:outline-none focus:border-[#075B42]"
                    />
                    {computedDiscountPct > 0 && (
                      <p className="text-[11px] font-semibold text-[#075B42]">
                        {computedDiscountPct}% off MRP{' '}
                        {computedDiscountPct >= 30 ? '· Eligible for Deal of the Day!' : ''}
                      </p>
                    )}
                  </div>
                </div>

                {/* Deal of the Day Eligibility Toggle */}
                <div className="p-3.5 rounded-xl bg-[#F5C84C]/18 border border-[#F5C84C]/60 flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#202A27]">
                      <Flame className="w-4 h-4 text-[#075B42]" />
                      <span>Feature in Deal of the Day Spotlight</span>
                    </div>
                    <p className="text-[11px] text-[#202A27]/70">
                      Available automatically when your asking price is at least 30% below Original
                      MRP.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={newDealEligible}
                      disabled={computedDiscountPct < 30}
                      onChange={(e) => setNewDealEligible(e.target.checked)}
                      className="rounded accent-[#075B42]"
                    />
                    <span>{computedDiscountPct >= 30 ? 'Enable Deal' : 'Need ≥30% off'}</span>
                  </label>
                </div>

                {/* AI Auto-Fill Action Bar */}
                <div className="p-4 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-sm font-bold text-[#064B38]">
                      Smart Campus Listing Helper
                    </div>
                    <p className="text-xs text-[#202A27]/70">
                      Auto-drafts description with Mathura meetup hint, condition checklist, and
                      fair ₹ price range.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunAIHelper}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F5C84C] hover:bg-[#ecc042] text-[#202A27] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>✨ AI Auto-Fill &amp; Price Check</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[#202A27]">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Describe condition, edition/model, included accessories, and Mathura meetup spot..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm leading-relaxed focus:outline-none focus:border-[#075B42]"
                  />
                </div>

                {/* Photo Upload + Preset Campus Product Photos */}
                <div className="space-y-3 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-sm font-semibold text-[#202A27]">
                      Item Photo (Upload or Quick Campus Preset)
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED] hover:bg-[#DCEBDD]/40 text-xs font-semibold text-[#075B42] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Image File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoFileUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {PRESET_CAMPUS_PHOTOS.map((preset) => {
                      const selected = newPhotoPath === preset.path;
                      return (
                        <button
                          key={preset.path}
                          type="button"
                          onClick={() => setNewPhotoPath(preset.path)}
                          className={`group relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                            selected
                              ? 'border-[#075B42] ring-2 ring-[#075B42]/20'
                              : 'border-[#DCEBDD] opacity-80 hover:opacity-100'
                          }`}
                          title={preset.label}
                        >
                          <img
                            src={preset.path}
                            alt={preset.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          {selected && (
                            <span className="absolute bottom-1 right-1 w-5 h-5 rounded bg-[#075B42] text-white flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#DCEBDD]">
                  <button
                    type="button"
                    onClick={() => setActiveView('browse')}
                    className="px-4 py-2.5 rounded-lg border border-[#DCEBDD] text-sm font-semibold text-[#202A27]/80 hover:bg-[#FFF9ED] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#075B42] hover:bg-[#064B38] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Publish Listing</span>
                  </button>
                </div>
              </form>

              {/* Right Column: AI Output & Live Card Preview */}
              <div className="lg:col-span-5 space-y-6">
                {aiSuggestion ? (
                  <div className="bg-white rounded-2xl border border-[#DCEBDD] p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#075B42]" />
                        <h2 className="font-display text-base font-bold text-[#202A27]">
                          AI Fair-Price &amp; Quality Check
                        </h2>
                      </div>
                      <span className="text-xs font-semibold text-[#064B38]">
                        {newCategory} · {newCondition}
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-[#DCEBDD]/40 border border-[#DCEBDD] space-y-2">
                      <div className="text-xs font-medium text-[#064B38]">
                        Recommended Fair Campus Range (Est. MRP ₹
                        {aiSuggestion.estimatedMRPINR.toLocaleString('en-IN')})
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="font-mono-num text-2xl font-bold text-[#075B42]">
                          ₹{aiSuggestion.minINR.toLocaleString('en-IN')} – ₹
                          {aiSuggestion.maxINR.toLocaleString('en-IN')}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setNewPriceINR(String(aiSuggestion.recommendedINR));
                            setNewOriginalPriceINR(String(aiSuggestion.estimatedMRPINR));
                            showToast(`Applied fair price ₹${aiSuggestion.recommendedINR}.`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#075B42] hover:bg-[#064B38] text-white text-xs font-semibold cursor-pointer"
                        >
                          Use ₹{aiSuggestion.recommendedINR}
                        </button>
                      </div>
                      <p className="text-xs text-[#202A27]/75 leading-relaxed">
                        {aiSuggestion.rationale}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[#202A27]">
                        Pre-Listing Condition Checklist
                      </div>
                      <div className="space-y-2">
                        {aiSuggestion.checklist.map((point, idx) => (
                          <label
                            key={idx}
                            className="flex items-start gap-2.5 text-xs text-[#202A27]/85 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={!!checkedChecklist[idx]}
                              onChange={(e) =>
                                setCheckedChecklist((prev) => ({
                                  ...prev,
                                  [idx]: e.target.checked,
                                }))
                              }
                              className="mt-0.5 rounded border-[#DCEBDD] accent-[#075B42]"
                            />
                            <span>{point}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-[#DCEBDD] p-6 space-y-3">
                    <div className="flex items-center gap-2 text-[#075B42]">
                      <Sparkles className="w-4 h-4" />
                      <h2 className="font-display text-base font-bold text-[#202A27]">
                        AI Listing Helper Ready
                      </h2>
                    </div>
                    <p className="text-xs text-[#202A27]/75 leading-relaxed">
                      Type an item title and click{' '}
                      <span className="font-semibold text-[#075B42]">
                        ✨ AI Auto-Fill &amp; Price Check
                      </span>{' '}
                      to generate a Mathura campus description, inspection checklist, and fair ₹
                      price range.
                    </p>
                  </div>
                )}

                {/* Live Preview Card */}
                <div className="bg-white rounded-2xl border border-[#DCEBDD] overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[#DCEBDD] bg-[#FFF9ED] text-xs font-semibold text-[#064B38]">
                    Live Marketplace Card Preview
                  </div>
                  <div className="aspect-[4/3] bg-[#FFF9ED] border-b border-[#DCEBDD]">
                    <ProductPhoto
                      src={newPhotoPath}
                      alt={newTitle || 'New Campus Listing'}
                      category={newCategory}
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#202A27]/60">
                        {newCategory} · {newCondition}
                      </span>
                      <StatusTag status="available" />
                    </div>
                    <div className="font-display text-base font-bold text-[#202A27] line-clamp-1">
                      {newTitle.trim() || 'Your Item Title Will Appear Here'}
                    </div>
                    <div className="text-xs text-[#202A27]/65 truncate">
                      {resolvedCreateCollege} · {newLocality}
                    </div>
                    <div className="font-mono-num text-lg font-bold text-[#075B42]">
                      {newPriceINR && Number(newPriceINR) > 0
                        ? formatINR(Math.round(Number(newPriceINR) * 100))
                        : '₹0'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* VIEW 4: LISTING DETAILS (WITH FAIRNESS METER & 1-ON-1 CHAT)       */}
        {/* ----------------------------------------------------------------- */}
        {activeView === 'details' && selectedListing && (
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => setActiveView('browse')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#075B42] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Listings</span>
            </button>

            {(() => {
              const seller = getUser(selectedListing.seller_id);
              const photoPath = getPhotoForListing(selectedListing.id);
              const isOwner = selectedListing.seller_id === activeUser.id;
              const isSaved = db.wishlist.includes(selectedListing.id);
              const existingRequest = db.purchase_requests.find(
                (pr) => pr.listing_id === selectedListing.id && pr.buyer_id === activeUser.id
              );
              const fairness = getPriceFairnessMeta(selectedListing);

              return (
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                  {/* Left: Photo + Seller & Safe Mathura Meetup Card */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="bg-white rounded-2xl border border-[#DCEBDD] overflow-hidden aspect-[4/3]">
                      <ProductPhoto
                        src={photoPath}
                        alt={selectedListing.title}
                        category={selectedListing.category}
                      />
                    </div>

                    {/* Seller Verification Card */}
                    <div className="bg-white rounded-2xl border border-[#DCEBDD] p-5 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-[#202A27]/60">
                          Listed by Mathura Campus Member
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-base font-bold text-[#202A27]">
                            {seller?.name || 'Campus Student'}
                          </span>
                          {seller?.verified ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#075B42]">
                              <ShieldCheck className="w-4 h-4" />
                              Verified Student
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                              <AlertTriangle className="w-4 h-4" />
                              Verification Pending
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#202A27]/70">
                          {selectedListing.college} · {selectedListing.locality}
                        </p>
                      </div>
                    </div>

                    {/* Safe Mathura Campus Meetup Reminder */}
                    <div className="bg-[#DCEBDD]/45 rounded-2xl border border-[#DCEBDD] p-5 flex items-start gap-3.5">
                      <MapPin className="w-5 h-5 text-[#075B42] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h3 className="font-display text-sm font-bold text-[#064B38]">
                          Safe Mathura Meetup Landmarks
                        </h3>
                        <p className="text-xs text-[#202A27]/80 leading-relaxed">
                          Meet during daylight hours at busy local spots like{' '}
                          <strong>GLA Main Gate Tea Point</strong>,{' '}
                          <strong>Chaumuhan Crossing</strong>,{' '}
                          <strong>Krishna Nagar Market</strong>, or{' '}
                          <strong>Chhatikara Highway Stop</strong>. Inspect the item before UPI or
                          cash handover.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right: Details + Price Fairness Meter + Chat + Actions */}
                  <div className="lg:col-span-6 space-y-6">
                    <div className="bg-white rounded-2xl border border-[#DCEBDD] p-6 sm:p-7 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#202A27]/60">
                          {selectedListing.category} · {selectedListing.condition} · Posted{' '}
                          {formatShortDate(selectedListing.created_at)}
                        </span>
                        <StatusTag status={selectedListing.status} />
                      </div>

                      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202A27] leading-tight">
                        {selectedListing.title}
                      </h1>

                      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#202A27]/70">
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="w-4 h-4 text-[#075B42]" />
                          {selectedListing.college}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#075B42]" />
                          {selectedListing.locality}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DCEBDD]">
                        <div className="flex items-baseline gap-2.5">
                          <div className="font-mono-num text-3xl font-bold text-[#075B42]">
                            {formatINR(selectedListing.price_paise)}
                          </div>
                          {selectedListing.original_price_paise > selectedListing.price_paise && (
                            <div className="font-mono-num text-sm text-[#202A27]/45 line-through">
                              {formatINR(selectedListing.original_price_paise)}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(selectedListing.id)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-[#075B42] text-white border-[#075B42]'
                              : 'bg-[#FFF9ED] text-[#202A27] border-[#DCEBDD] hover:border-[#075B42]'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                          <span>{isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
                        </button>
                      </div>

                      {/* 🛡️ AI Price Fairness Meter */}
                      <div className="p-4 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064B38]">
                            <TrendingDown className="w-4 h-4 text-[#075B42]" />
                            <span>AI Price Fairness Meter</span>
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                              fairness.tone === 'great'
                                ? 'bg-[#DCEBDD] text-[#064B38]'
                                : fairness.tone === 'fair'
                                ? 'bg-[#F5C84C]/35 text-[#5C4100]'
                                : 'bg-[#202A27]/10 text-[#202A27]'
                            }`}
                          >
                            {fairness.label}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#DCEBDD]/60 overflow-hidden">
                          <div
                            className="h-full bg-[#075B42] rounded-full transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(25, fairness.savingsPct + 35))}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#202A27]/55">
                          Item Details
                        </h2>
                        <p className="text-sm text-[#202A27]/85 leading-relaxed whitespace-pre-line">
                          {selectedListing.description}
                        </p>
                      </div>

                      {/* Prominent 1-on-1 Chat Action Button */}
                      {selectedListing.status !== 'suspended' && (
                        <button
                          type="button"
                          onClick={() => openOneOnOneChatWithSeller(selectedListing)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F5C84C] hover:bg-[#ecc042] text-[#202A27] text-sm font-bold transition-colors cursor-pointer"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>
                            {isOwner
                              ? '💬 Open 1-on-1 Buyer Chat Thread'
                              : '💬 Chat 1-on-1 with Seller'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Owner / Seller Controls */}
                    {isOwner ? (
                      <div className="bg-white rounded-2xl border border-[#DCEBDD] p-6 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-display text-base font-bold text-[#202A27]">
                            Seller Listing Controls
                          </h2>
                          <span className="text-xs text-[#202A27]/60">Owner View</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2.5">
                          {(
                            [
                              { status: 'available', label: 'Available' },
                              { status: 'pending', label: 'Pending' },
                              { status: 'sold', label: 'Mark Sold' },
                            ] as const
                          ).map((btn) => (
                            <button
                              key={btn.status}
                              type="button"
                              onClick={() =>
                                handleUpdateListingStatus(selectedListing.id, btn.status)
                              }
                              className={`px-3 py-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                                selectedListing.status === btn.status
                                  ? 'bg-[#075B42] text-white border-[#075B42]'
                                  : 'bg-[#FFF9ED] text-[#202A27] border-[#DCEBDD] hover:border-[#075B42]'
                              }`}
                            >
                              {btn.label}
                            </button>
                          ))}
                        </div>

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleDealOfDay(selectedListing)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                              selectedListing.deal_of_the_day
                                ? 'bg-[#F5C84C]/35 border-[#F5C84C] text-[#202A27]'
                                : 'bg-[#FFF9ED] border-[#DCEBDD] text-[#075B42]'
                            }`}
                          >
                            <Flame className="w-3.5 h-3.5" />
                            <span>
                              {selectedListing.deal_of_the_day
                                ? 'Featured in Deal of the Day'
                                : 'Feature in Deal of the Day'}
                            </span>
                          </button>

                          {confirmDeleteId === selectedListing.id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-3 py-1.5 rounded-lg border border-[#DCEBDD] text-xs font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteListing(selectedListing.id)}
                                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(selectedListing.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ) : selectedListing.status === 'suspended' ? (
                      <div className="bg-red-50 rounded-2xl border border-red-200 p-6 space-y-2">
                        <div className="flex items-center gap-2 text-red-800 font-bold text-sm">
                          <ShieldAlert className="w-4 h-4" />
                          <span>Listing Suspended by Campus Moderation</span>
                        </div>
                        <p className="text-xs text-red-700">
                          Purchase requests and new chats are disabled while suspended.
                        </p>
                      </div>
                    ) : (
                      /* Buyer Purchase Request + Report Panel */
                      <div className="bg-white rounded-2xl border border-[#DCEBDD] p-6 space-y-5">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-display text-base font-bold text-[#202A27]">
                            Send Private Purchase Request
                          </h2>
                          <button
                            type="button"
                            onClick={() => setShowReportModal(true)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                          >
                            <Flag className="w-3.5 h-3.5" />
                            <span>Report Listing</span>
                          </button>
                        </div>

                        {selectedListing.status === 'sold' ? (
                          <div className="p-4 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-xs text-[#202A27]/75">
                            This item has already been marked <strong>SOLD</strong> by the seller.
                          </div>
                        ) : (
                          <form
                            onSubmit={(e) => handleSendPurchaseRequest(e, selectedListing)}
                            className="space-y-4"
                          >
                            {existingRequest && (
                              <div className="p-3 rounded-lg bg-[#DCEBDD]/45 border border-[#DCEBDD] flex items-center justify-between gap-2 text-xs">
                                <span>
                                  Your previous offer:{' '}
                                  <strong className="font-mono-num">
                                    {formatINR(existingRequest.offered_price_paise)}
                                  </strong>
                                </span>
                                <RequestStatusTag status={existingRequest.status} />
                              </div>
                            )}

                            <div className="grid sm:grid-cols-2 gap-3.5">
                              <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-[#202A27]">
                                  Offered Price (₹ INR)
                                </label>
                                <input
                                  type="number"
                                  min="10"
                                  required
                                  value={offerPriceINR}
                                  onChange={(e) => setOfferPriceINR(e.target.value)}
                                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm font-mono-num focus:outline-none focus:border-[#075B42]"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-[#202A27]">
                                  Safe Mathura Meetup Spot
                                </label>
                                <select
                                  value={meetupSpot}
                                  onChange={(e) => setMeetupSpot(e.target.value)}
                                  className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                                >
                                  {MATHURA_SAFE_MEETUP_SPOTS.map((spot) => (
                                    <option key={spot} value={spot}>
                                      {spot}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-xs font-semibold text-[#202A27]">
                                Opening Message to Seller (Starts 1-on-1 Chat)
                              </label>
                              <textarea
                                rows={2}
                                value={offerNote}
                                onChange={(e) => setOfferNote(e.target.value)}
                                placeholder={`Hi ${seller?.name.split(' ')[0] || 'there'}, can we meet at GLA Main Gate Tea Point today?`}
                                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm focus:outline-none focus:border-[#075B42]"
                              />
                            </div>

                            <button
                              type="submit"
                              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#075B42] hover:bg-[#064B38] text-white text-sm font-semibold transition-colors cursor-pointer"
                            >
                              <Send className="w-4 h-4" />
                              <span>Send Offer &amp; Open 1-on-1 Chat</span>
                            </button>
                          </form>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* VIEW 5: MY LISTINGS & CHATS (STUDENT DASHBOARD)                   */}
        {/* ----------------------------------------------------------------- */}
        {activeView === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202A27]">
                  Student Dashboard
                </h1>
                <p className="text-sm text-[#202A27]/70 mt-1">
                  Manage your listings, purchase requests, and 1-on-1 conversations for{' '}
                  <span className="font-semibold text-[#075B42]">{activeUser.name}</span>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('create')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#075B42] hover:bg-[#064B38] text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Listing</span>
              </button>
            </div>

            {/* Segmented Dashboard Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-xl border border-[#DCEBDD]">
              {(
                [
                  { id: 'listings', label: `My Listings (${myListings.length})`, icon: LayoutDashboard },
                  {
                    id: 'requests',
                    label: `Purchase Requests (${incomingRequests.length + outgoingRequests.length})`,
                    icon: Tag,
                  },
                  { id: 'chats', label: `1-on-1 Chats (${chatThreads.length})`, icon: MessageSquare },
                  { id: 'wishlist', label: `Saved Wishlist (${wishlistListings.length})`, icon: Heart },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDashboardTab(id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    dashboardTab === id
                      ? 'bg-[#075B42] text-white'
                      : 'text-[#202A27]/75 hover:bg-[#FFF9ED]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* TAB A: MY LISTINGS */}
            {dashboardTab === 'listings' && (
              <div className="space-y-4">
                {myListings.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#DCEBDD] p-10 text-center space-y-3">
                    <Store className="w-8 h-8 text-[#075B42]/50 mx-auto" />
                    <h2 className="font-display text-lg font-bold text-[#202A27]">
                      No listings posted by {activeUser.name} yet
                    </h2>
                    <p className="text-sm text-[#202A27]/70 max-w-md mx-auto">
                      Switch to <strong>Student Seller (Priya Nair)</strong> in the Demo Role
                      Switcher above to manage preloaded listings, or post a new item.
                    </p>
                    <div className="pt-2 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleSwitchRole('seller')}
                        className="px-4 py-2 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED] text-xs font-semibold text-[#075B42] hover:bg-[#DCEBDD]/40 cursor-pointer"
                      >
                        Switch to Student Seller
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveView('create')}
                        className="px-4 py-2 rounded-lg bg-[#075B42] text-white text-xs font-semibold cursor-pointer"
                      >
                        Post New Listing
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {myListings.map((item) => {
                      const photo = getPhotoForListing(item.id);
                      const offerCount = db.purchase_requests.filter(
                        (pr) => pr.listing_id === item.id
                      ).length;
                      const discountPct = getDiscountPercent(
                        item.price_paise,
                        item.original_price_paise
                      );

                      return (
                        <div
                          key={item.id}
                          className="bg-white rounded-2xl border border-[#DCEBDD] p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-24 h-18 rounded-xl overflow-hidden border border-[#DCEBDD] shrink-0 bg-[#FFF9ED]">
                              <ProductPhoto
                                src={photo}
                                alt={item.title}
                                category={item.category}
                              />
                            </div>
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <StatusTag status={item.status} />
                                {item.deal_of_the_day && (
                                  <span className="px-2 py-0.5 rounded bg-[#F5C84C]/35 text-[#5C4100] text-[11px] font-bold">
                                    Deal Spotlight ({discountPct}% off)
                                  </span>
                                )}
                                <span className="text-xs text-[#202A27]/60">
                                  {item.college} · {offerCount} offer{offerCount === 1 ? '' : 's'}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => openListingDetails(item)}
                                className="font-display text-base font-bold text-[#202A27] hover:text-[#075B42] text-left truncate block max-w-md cursor-pointer"
                              >
                                {item.title}
                              </button>
                              <div className="font-mono-num text-sm font-bold text-[#075B42]">
                                {formatINR(item.price_paise)}
                              </div>
                            </div>
                          </div>

                          {item.status === 'suspended' ? (
                            <span className="text-xs font-semibold text-red-700">
                              Suspended by Campus Moderator
                            </span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {discountPct >= 30 && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleDealOfDay(item)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                                    item.deal_of_the_day
                                      ? 'bg-[#F5C84C] text-[#202A27] border-[#F5C84C]'
                                      : 'bg-[#FFF9ED] text-[#202A27] border-[#DCEBDD]'
                                  }`}
                                >
                                  {item.deal_of_the_day ? 'Deal Active' : 'Set Deal'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleUpdateListingStatus(item.id, 'available')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                                  item.status === 'available'
                                    ? 'bg-[#075B42] text-white border-[#075B42]'
                                    : 'bg-[#FFF9ED] text-[#202A27] border-[#DCEBDD]'
                                }`}
                              >
                                Available
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateListingStatus(item.id, 'pending')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                                  item.status === 'pending'
                                    ? 'bg-[#F5C84C] text-[#202A27] border-[#F5C84C]'
                                    : 'bg-[#FFF9ED] text-[#202A27] border-[#DCEBDD]'
                                }`}
                              >
                                Pending
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateListingStatus(item.id, 'sold')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                                  item.status === 'sold'
                                    ? 'bg-[#202A27] text-white border-[#202A27]'
                                    : 'bg-[#FFF9ED] text-[#202A27] border-[#DCEBDD]'
                                }`}
                              >
                                Mark Sold
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB B: PRIVATE PURCHASE REQUESTS */}
            {dashboardTab === 'requests' && (
              <div className="grid lg:grid-cols-2 gap-6 items-start">
                {/* Incoming Offers (for Seller) */}
                <div className="bg-white rounded-2xl border border-[#DCEBDD] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[#202A27]">
                      Incoming Offers on Your Items
                    </h2>
                    <span className="font-mono-num text-xs font-semibold text-[#075B42]">
                      {incomingRequests.length} total
                    </span>
                  </div>

                  {incomingRequests.length === 0 ? (
                    <p className="text-sm text-[#202A27]/65 py-6 text-center">
                      No incoming purchase requests for {activeUser.name}.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {incomingRequests.map((req) => {
                        const listing = db.listings.find((l) => l.id === req.listing_id);
                        const buyer = getUser(req.buyer_id);

                        return (
                          <div
                            key={req.id}
                            className="p-4 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] space-y-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-0.5 min-w-0">
                                <div className="text-xs font-semibold text-[#064B38] truncate">
                                  {listing?.title || 'Listing'}
                                </div>
                                <div className="text-xs text-[#202A27]/75">
                                  Offer from <strong>{buyer?.name}</strong> ({buyer?.college})
                                </div>
                              </div>
                              <RequestStatusTag status={req.status} />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-mono-num text-base font-bold text-[#075B42]">
                                {formatINR(req.offered_price_paise)}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#202A27]/70">
                                <MapPin className="w-3.5 h-3.5 text-[#075B42]" />
                                {req.meetup_spot}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DCEBDD]">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveThreadId(makeThreadId(req.listing_id, req.buyer_id));
                                  setDashboardTab('chats');
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075B42] hover:underline cursor-pointer"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>Open 1-on-1 Chat</span>
                              </button>

                              {req.status === 'pending' && (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleRespondToRequest(req, 'rejected')}
                                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRespondToRequest(req, 'accepted')}
                                    className="px-3 py-1.5 rounded-lg bg-[#075B42] hover:bg-[#064B38] text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Accept (Mark Pending)
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Sent Requests (for Buyer) */}
                <div className="bg-white rounded-2xl border border-[#DCEBDD] p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[#202A27]">
                      Your Sent Purchase Requests
                    </h2>
                    <span className="font-mono-num text-xs font-semibold text-[#075B42]">
                      {outgoingRequests.length} total
                    </span>
                  </div>

                  {outgoingRequests.length === 0 ? (
                    <p className="text-sm text-[#202A27]/65 py-6 text-center">
                      You haven&apos;t sent any purchase requests yet. Browse listings to make an
                      offer!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {outgoingRequests.map((req) => {
                        const listing = db.listings.find((l) => l.id === req.listing_id);
                        const seller = listing ? getUser(listing.seller_id) : undefined;

                        return (
                          <div
                            key={req.id}
                            className="p-4 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] space-y-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-0.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => listing && openListingDetails(listing)}
                                  className="text-xs font-bold text-[#064B38] hover:underline truncate block text-left cursor-pointer"
                                >
                                  {listing?.title || 'Listing'}
                                </button>
                                <div className="text-xs text-[#202A27]/75">
                                  Seller: <strong>{seller?.name || 'Student'}</strong>
                                </div>
                              </div>
                              <RequestStatusTag status={req.status} />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-mono-num text-base font-bold text-[#075B42]">
                                Offered {formatINR(req.offered_price_paise)}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#202A27]/70">
                                <MapPin className="w-3.5 h-3.5 text-[#075B42]" />
                                {req.meetup_spot}
                              </span>
                            </div>

                            {listing && (
                              <div className="pt-2 border-t border-[#DCEBDD] flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveThreadId(makeThreadId(listing.id, req.buyer_id));
                                    setDashboardTab('chats');
                                  }}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075B42] hover:underline cursor-pointer"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  <span>Message Seller 1-on-1</span>
                                </button>
                                <span className="text-[11px] text-[#202A27]/60">
                                  Item status: {listing.status.toUpperCase()}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB C: ONE-ON-ONE LIVE CONVERSATIONS */}
            {dashboardTab === 'chats' && (
              <div className="bg-white rounded-2xl border border-[#DCEBDD] overflow-hidden grid md:grid-cols-12 min-h-[520px]">
                {/* Thread List */}
                <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#DCEBDD] flex flex-col">
                  <div className="p-4 border-b border-[#DCEBDD] bg-[#FFF9ED]/70">
                    <h2 className="font-display text-sm font-bold text-[#202A27]">
                      1-on-1 Campus Threads
                    </h2>
                    <p className="text-xs text-[#202A27]/60">
                      Buyer right · Seller left · Switch roles to test live!
                    </p>
                  </div>

                  {chatThreads.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[#202A27]/65 my-auto">
                      No messages yet for {activeUser.name}. Click &ldquo;💬 Chat 1-on-1 with
                      Seller&rdquo; on any listing to start!
                    </div>
                  ) : (
                    <div className="divide-y divide-[#DCEBDD] overflow-y-auto">
                      {chatThreads.map((thread) => {
                        const listing = db.listings.find((l) => l.id === thread.listingId);
                        const peer = getUser(thread.peerId);
                        const photo = getPhotoForListing(thread.listingId);
                        const isSelected = activeThreadId === thread.threadId;

                        return (
                          <button
                            key={thread.threadId}
                            type="button"
                            onClick={() => setActiveThreadId(thread.threadId)}
                            className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                              isSelected ? 'bg-[#DCEBDD]/50' : 'hover:bg-[#FFF9ED]'
                            }`}
                          >
                            <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#DCEBDD] shrink-0 bg-[#FFF9ED]">
                              <ProductPhoto
                                src={photo}
                                alt={listing?.title || 'Item'}
                                category={listing?.category || 'Books'}
                              />
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#202A27] truncate">
                                  {peer?.name || 'Student'}
                                </span>
                                <span className="text-[11px] text-[#202A27]/55 shrink-0">
                                  {formatTime(thread.lastMessage.timestamp)}
                                </span>
                              </div>
                              <div className="text-[11px] font-semibold text-[#075B42] truncate">
                                {listing?.title || 'Listing'}
                              </div>
                              <p className="text-xs text-[#202A27]/65 truncate">
                                {thread.lastMessage.body}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Active Conversation */}
                <div className="md:col-span-8 flex flex-col justify-between bg-[#FFF9ED]/30">
                  {renderConversationPane(false)}
                </div>
              </div>
            )}

            {/* TAB D: SAVED WISHLIST */}
            {dashboardTab === 'wishlist' && (
              <div className="space-y-4">
                {wishlistListings.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#DCEBDD] p-10 text-center space-y-2">
                    <Heart className="w-8 h-8 text-[#075B42]/45 mx-auto" />
                    <h2 className="font-display text-lg font-bold text-[#202A27]">
                      Your campus wishlist is empty
                    </h2>
                    <p className="text-sm text-[#202A27]/65">
                      Tap the heart icon on any marketplace listing to save it here.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlistListings.map((item) => {
                      const photo = getPhotoForListing(item.id);
                      return (
                        <div
                          key={item.id}
                          onClick={() => openListingDetails(item)}
                          className="bg-white rounded-2xl border border-[#DCEBDD] overflow-hidden cursor-pointer hover:-translate-y-0.5 transition-transform"
                        >
                          <div className="aspect-[4/3] bg-[#FFF9ED] border-b border-[#DCEBDD]">
                            <ProductPhoto src={photo} alt={item.title} category={item.category} />
                          </div>
                          <div className="p-4 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs text-[#202A27]/60">{item.category}</span>
                              <StatusTag status={item.status} />
                            </div>
                            <h3 className="font-display text-base font-bold text-[#202A27] line-clamp-1">
                              {item.title}
                            </h3>
                            <div className="text-xs text-[#202A27]/65 truncate">
                              {item.college} · {item.locality}
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <span className="font-mono-num text-lg font-bold text-[#075B42]">
                                {formatINR(item.price_paise)}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => toggleWishlist(item.id, e)}
                                className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* VIEW 6: CAMPUS MODERATOR PANEL                                    */}
        {/* ----------------------------------------------------------------- */}
        {activeView === 'moderation' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#202A27]">
                  Campus Moderation Panel
                </h1>
                <p className="text-sm text-[#202A27]/70 mt-1">
                  Review reported listings, suspend policy violations, verify Mathura student
                  accounts, and audit moderation logs.
                </p>
              </div>
              {activeRole !== 'moderator' && (
                <button
                  type="button"
                  onClick={() => handleSwitchRole('moderator')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F5C84C] text-[#202A27] text-xs font-bold cursor-pointer"
                >
                  <Gavel className="w-4 h-4" />
                  <span>Switch Demo Role to Moderator</span>
                </button>
              )}
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-[#DCEBDD] p-5">
                <div className="text-xs font-medium text-[#202A27]/60">Open Reports</div>
                <div className="font-mono-num text-3xl font-bold text-amber-700 mt-1">
                  {openReportsCount}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-[#DCEBDD] p-5">
                <div className="text-xs font-medium text-[#202A27]/60">Total Campus Listings</div>
                <div className="font-mono-num text-3xl font-bold text-[#075B42] mt-1">
                  {db.listings.length}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-[#DCEBDD] p-5">
                <div className="text-xs font-medium text-[#202A27]/60">Suspended Listings</div>
                <div className="font-mono-num text-3xl font-bold text-red-700 mt-1">
                  {db.listings.filter((l) => l.status === 'suspended').length}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-[#DCEBDD] p-5">
                <div className="text-xs font-medium text-[#202A27]/60">
                  Unverified Accounts
                </div>
                <div className="font-mono-num text-3xl font-bold text-[#202A27] mt-1">
                  {db.users.filter((u) => !u.verified).length}
                </div>
              </div>
            </div>

            {/* Moderation Queue (Reports) */}
            <section className="bg-white rounded-2xl border border-[#DCEBDD] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#202A27]">
                  Reported Listings Queue
                </h2>
                <span className="text-xs font-semibold text-[#075B42]">
                  {db.reports.length} total report{db.reports.length === 1 ? '' : 's'}
                </span>
              </div>

              {db.reports.length === 0 ? (
                <p className="text-sm text-[#202A27]/65 py-4">No reports filed.</p>
              ) : (
                <div className="space-y-3">
                  {db.reports.map((rep) => {
                    const listing = db.listings.find((l) => l.id === rep.listing_id);
                    const reporter = getUser(rep.reporter_id);
                    const seller = listing ? getUser(listing.seller_id) : undefined;
                    const photo = listing ? getPhotoForListing(listing.id) : undefined;

                    return (
                      <div
                        key={rep.id}
                        className="p-4 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="w-20 h-16 rounded-lg overflow-hidden border border-[#DCEBDD] shrink-0 bg-white">
                            <ProductPhoto
                              src={photo}
                              alt={listing?.title || 'Reported Listing'}
                              category={listing?.category || 'Books'}
                            />
                          </div>
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                                  rep.status === 'open'
                                    ? 'bg-[#F5C84C]/50 text-[#5C4100]'
                                    : rep.status === 'removed'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-[#DCEBDD] text-[#064B38]'
                                }`}
                              >
                                Report: {rep.status}
                              </span>
                              {listing && <StatusTag status={listing.status} />}
                            </div>
                            <div className="font-display text-sm font-bold text-[#202A27]">
                              {listing?.title || 'Deleted Listing'}
                            </div>
                            <p className="text-xs text-[#202A27]/80">
                              <strong>Reason:</strong> {rep.reason}
                            </p>
                            <p className="text-[11px] text-[#202A27]/60">
                              Reported by {reporter?.name || 'Student'} · Seller:{' '}
                              {seller?.name || 'Unknown'} ({listing?.college}) ·{' '}
                              {seller?.verified ? 'Verified' : 'Unverified'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {listing && (
                            <button
                              type="button"
                              onClick={() => openListingDetails(listing)}
                              className="px-3 py-2 rounded-lg border border-[#DCEBDD] bg-white text-xs font-semibold text-[#202A27] hover:border-[#075B42] cursor-pointer"
                            >
                              Inspect
                            </button>
                          )}
                          {rep.status === 'open' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleModerationAction(rep, 'dismiss')}
                                className="px-3.5 py-2 rounded-lg border border-[#DCEBDD] bg-white hover:bg-[#DCEBDD]/40 text-xs font-semibold text-[#064B38] cursor-pointer"
                              >
                                Dismiss Report
                              </button>
                              <button
                                type="button"
                                onClick={() => handleModerationAction(rep, 'suspend')}
                                className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                              >
                                Suspend Listing
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Full Listings Table + Student Verification */}
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <section className="lg:col-span-7 bg-white rounded-2xl border border-[#DCEBDD] overflow-hidden">
                <div className="p-5 border-b border-[#DCEBDD] flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#202A27]">
                    All Campus Listings Registry
                  </h2>
                  <span className="text-xs text-[#202A27]/60">Includes suspended items</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FFF9ED] text-[#202A27]/70 border-b border-[#DCEBDD]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Listing &amp; Campus</th>
                        <th className="py-3 px-3 font-semibold">Seller</th>
                        <th className="py-3 px-3 font-semibold">Price</th>
                        <th className="py-3 px-3 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCEBDD]">
                      {db.listings.map((item) => {
                        const seller = getUser(item.seller_id);
                        return (
                          <tr key={item.id} className="hover:bg-[#FFF9ED]/50">
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => openListingDetails(item)}
                                className="font-semibold text-[#202A27] hover:text-[#075B42] text-left line-clamp-1 max-w-[200px] cursor-pointer"
                              >
                                {item.title}
                              </button>
                              <div className="text-[11px] text-[#202A27]/55 truncate max-w-[200px]">
                                {item.college} · {item.locality}
                              </div>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              {seller?.name || 'Student'}
                            </td>
                            <td className="py-3 px-3 font-mono-num font-semibold whitespace-nowrap">
                              {formatINR(item.price_paise)}
                            </td>
                            <td className="py-3 px-3">
                              <StatusTag status={item.status} />
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleModeratorToggleListingStatus(item)}
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                                  item.status === 'suspended'
                                    ? 'bg-[#DCEBDD] text-[#064B38] border-[#075B42]/20'
                                    : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                                }`}
                              >
                                {item.status === 'suspended' ? 'Restore' : 'Suspend'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="lg:col-span-5 bg-white rounded-2xl border border-[#DCEBDD] overflow-hidden">
                <div className="p-5 border-b border-[#DCEBDD] flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#202A27]">
                    Student Verification Approvals
                  </h2>
                  <UserCheck className="w-4 h-4 text-[#075B42]" />
                </div>
                <div className="divide-y divide-[#DCEBDD]">
                  {db.users.map((u) => (
                    <div key={u.id} className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-[#202A27] truncate">
                            {u.name}
                          </span>
                          {u.verified ? (
                            <ShieldCheck className="w-4 h-4 text-[#075B42] shrink-0" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          )}
                        </div>
                        <div className="text-xs text-[#202A27]/65 truncate">
                          {u.college} · {u.locality}
                        </div>
                        <div className="text-[11px] text-[#202A27]/50 truncate">
                          {u.email} · {u.role}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleUserVerification(u)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          u.verified
                            ? 'border border-[#DCEBDD] bg-[#FFF9ED] text-[#202A27]/75 hover:bg-red-50 hover:text-red-700'
                            : 'bg-[#075B42] hover:bg-[#064B38] text-white'
                        }`}
                      >
                        {u.verified ? 'Verified' : 'Verify Student'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Moderation Logs */}
            <section className="bg-white rounded-2xl border border-[#DCEBDD] p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-[#202A27]">
                Moderation Activity Log
              </h2>
              <div className="divide-y divide-[#DCEBDD]">
                {db.moderation_logs.map((log) => {
                  const mod = getUser(log.moderator_id);
                  return (
                    <div
                      key={log.id}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#075B42]">{log.action}</span>
                        <span className="text-[#202A27]/55">·</span>
                        <span className="text-[#202A27]">{log.target}</span>
                      </div>
                      <span className="text-[#202A27]/55">
                        {mod?.name || 'Moderator'} · {formatShortDate(log.timestamp)}{' '}
                        {formatTime(log.timestamp)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* =================================================================== */}
      {/* 1-ON-1 LIVE CHAT SLIDE-OVER DRAWER (Syncs live across Role Switch!) */}
      {/* =================================================================== */}
      {chatDrawerOpen && activeThreadContext && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-x-0 bottom-0 top-[110px] z-40 bg-[#202A27]/35 backdrop-blur-[1px] flex justify-end"
        >
          <div className="w-full max-w-lg bg-white h-full border-l border-[#DCEBDD] flex flex-col shadow-2xl">
            <div className="px-4 py-3 bg-[#075B42] text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#F5C84C]">
                  1-on-1 Campus Chat · Active as {activeUser.name} (
                  {activeUser.id === activeThreadContext.listing.seller_id ? 'Seller' : 'Buyer'})
                </div>
                <div className="text-[11px] text-white/80 truncate">
                  Thread ID: {activeThreadContext.threadId}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close chat drawer"
                onClick={() => setChatDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">
              {renderConversationPane(true)}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* "I HAVE THIS — OFFER ITEM" MODAL (REQUEST BOARD)                    */}
      {/* =================================================================== */}
      {offerTargetRequest && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#202A27]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#DCEBDD] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#202A27]">
                Offer Your Item to Buyer
              </h2>
              <button
                type="button"
                aria-label="Close offer modal"
                onClick={() => setOfferTargetRequest(null)}
                className="p-1.5 rounded-lg hover:bg-[#FFF9ED] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#202A27]/75">
              Responding to <strong>{offerTargetRequest.title}</strong> (Budget{' '}
              <span className="font-mono-num font-bold text-[#075B42]">
                {formatINR(offerTargetRequest.budget_paise)}
              </span>
              ).
            </p>

            <form onSubmit={handleSubmitOfferForNeed} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#202A27]">
                  Select Available Listing to Offer
                </label>
                <select
                  required
                  value={offerSelectedListingId}
                  onChange={(e) => setOfferSelectedListingId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                >
                  {db.listings
                    .filter((l) => l.status === 'available')
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title} ({formatINR(l.price_paise)})
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#202A27]">
                  Message to Requester
                </label>
                <textarea
                  rows={3}
                  value={offerMatchNote}
                  onChange={(e) => setOfferMatchNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm focus:outline-none focus:border-[#075B42]"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOfferTargetRequest(null)}
                  className="px-4 py-2 rounded-lg border border-[#DCEBDD] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#075B42] hover:bg-[#064B38] text-white text-xs font-semibold cursor-pointer"
                >
                  Send Offer &amp; Open 1-on-1 Chat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* REPORT LISTING MODAL                                                */}
      {/* =================================================================== */}
      {showReportModal && selectedListing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#202A27]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#DCEBDD] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-red-700">
                <Flag className="w-4 h-4" />
                <h2 className="font-display text-lg font-bold text-[#202A27]">
                  Report Listing
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close report modal"
                onClick={() => setShowReportModal(false)}
                className="p-1.5 rounded-lg hover:bg-[#FFF9ED] text-[#202A27]/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#202A27]/70">
              Flagging <strong className="text-[#202A27]">{selectedListing.title}</strong> sends
              this listing to the Campus Moderator queue.
            </p>

            <form onSubmit={(e) => handleSubmitReport(e, selectedListing)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#202A27]">
                  Reason for Report
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#DCEBDD] bg-white text-sm focus:outline-none focus:border-[#075B42]"
                >
                  <option value="Misleading condition or photos">
                    Misleading condition or photos
                  </option>
                  <option value="Prohibited or unsafe campus item">
                    Prohibited or unsafe campus item
                  </option>
                  <option value="Suspicious or unverified seller account">
                    Suspicious or unverified seller account
                  </option>
                  <option value="Spam, duplicate, or unfair pricing">
                    Spam, duplicate, or unfair pricing
                  </option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#202A27]">
                  Additional Context (Optional)
                </label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Share specific details for the Campus Moderator..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEBDD] bg-[#FFF9ED]/40 text-sm focus:outline-none focus:border-[#075B42]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCEBDD] text-xs font-semibold text-[#202A27]/80 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TOAST NOTIFICATIONS                                                 */}
      {/* =================================================================== */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`pointer-events-auto rounded-xl px-4 py-3 border shadow-sm flex items-center justify-between gap-3 text-xs font-semibold ${
                toast.tone === 'warning'
                  ? 'bg-[#FFF9ED] text-amber-900 border-[#F5C84C]'
                  : toast.tone === 'info'
                  ? 'bg-white text-[#202A27] border-[#DCEBDD]'
                  : 'bg-[#075B42] text-white border-[#064B38]'
              }`}
            >
              <span>{toast.message}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="opacity-75 hover:opacity-100 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* =================================================================== */}
      {/* CLEAN FOOTER                                                        */}
      {/* =================================================================== */}
      <footer className="border-t border-[#DCEBDD] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#202A27]/65">
          <div className="font-semibold text-[#075B42]">
            CampusNest · Mathura Multi-College Student Marketplace
          </div>
          <div>
            GLA · Sanskriti · BSA · GL Bajaj · Safe Daylight Meetups · LocalStorage persisted
          </div>
        </div>
      </footer>
    </div>
  );
}
