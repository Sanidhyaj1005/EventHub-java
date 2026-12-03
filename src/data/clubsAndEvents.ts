import { CampusClub, ClubDomain, EventItem } from '../types';

export const GU_CAMPUS_ADDRESS =
  'Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, Uttar Pradesh 203201';

// ==========================================
// 1. ALL 25 GALGOTIAS UNIVERSITY CLUBS
// ==========================================
export const CLUB_DOMAINS: Array<{ id: ClubDomain; label: string; subtitle: string }> = [
  {
    id: 'Management & Business',
    label: 'Management & Business',
    subtitle: 'Operations, entrepreneurship, marketing, sponsorships & careers',
  },
  {
    id: 'Tech & Gaming',
    label: 'Tech & Gaming',
    subtitle: 'Coding, robotics, cybersecurity, esports & quizzing',
  },
  {
    id: 'Literature & Arts',
    label: 'Literature & Arts',
    subtitle: 'Debates, poetry, books, theatre, fine arts & music',
  },
  {
    id: 'Media & Design',
    label: 'Media & Design',
    subtitle: 'UI/UX design, photography, journalism & campus media',
  },
  {
    id: 'Social Impact',
    label: 'Social Impact',
    subtitle: 'Sustainability, mental well-being & community volunteering',
  },
  {
    id: 'Fashion & Dance',
    label: 'Fashion & Dance',
    subtitle: 'Runway choreography, styling & competitive dance crews',
  },
];

export const GALGOTIAS_CLUBS: CampusClub[] = [
  // Management, Business & Career (5)
  {
    id: 'club-got',
    name: 'GOT',
    fullName: 'GOT (Galgotias Operational Team)',
    domain: 'Management & Business',
    tagline: 'Campus operations, logistics & flagship event execution',
    accentGradient: 'from-[#153E35] to-[#24594C]',
  },
  {
    id: 'club-entrex',
    name: 'Entrex',
    fullName: 'Entrex (Entrepreneurship Cell)',
    domain: 'Management & Business',
    tagline: 'Student founders, venture pitches & startup incubation',
    accentGradient: 'from-[#B54723] to-[#D46A43]',
  },
  {
    id: 'club-marketing',
    name: 'Marketing Club',
    fullName: 'Marketing Club',
    domain: 'Management & Business',
    tagline: 'Brand strategy, ad campaigns & consumer storytelling',
    accentGradient: 'from-[#9A3B1C] to-[#C85A32]',
  },
  {
    id: 'club-sponsorship',
    name: 'Sponsorship Club',
    fullName: 'Sponsorship Club',
    domain: 'Management & Business',
    tagline: 'Corporate partnerships, alumni outreach & fest alliances',
    accentGradient: 'from-[#1D4E42] to-[#327362]',
  },
  {
    id: 'club-gcc',
    name: 'GCC',
    fullName: 'GCC (Galgotias Career Connect)',
    domain: 'Management & Business',
    tagline: 'Career mentorship, placement readiness & industry panels',
    accentGradient: 'from-[#2A3B4C] to-[#44607B]',
  },

  // Technology, Innovation & Gaming (5)
  {
    id: 'club-technojam',
    name: 'TechnoJam',
    fullName: 'TechnoJam (Coding & Development)',
    domain: 'Tech & Gaming',
    tagline: 'Hackathons, open-source engineering & competitive coding',
    accentGradient: 'from-[#12372F] to-[#236355]',
  },
  {
    id: 'club-robotics',
    name: 'Robotics Club',
    fullName: 'Robotics Club',
    domain: 'Tech & Gaming',
    tagline: 'Autonomous bots, drones, embedded hardware & robo battles',
    accentGradient: 'from-[#28364A] to-[#B54723]',
  },
  {
    id: 'club-cybercell',
    name: 'Cyber Cell',
    fullName: 'Cyber Cell',
    domain: 'Tech & Gaming',
    tagline: 'Ethical hacking, Capture The Flag & digital privacy defense',
    accentGradient: 'from-[#172836] to-[#2B4E68]',
  },
  {
    id: 'club-frag',
    name: 'FRAG',
    fullName: 'FRAG (Esports & Gaming)',
    domain: 'Tech & Gaming',
    tagline: 'Inter-college LAN tournaments, esports leagues & shoutcasting',
    accentGradient: 'from-[#7A2E19] to-[#B54723]',
  },
  {
    id: 'club-noesis',
    name: 'Noesis',
    fullName: 'Noesis (Quiz & Intellectual Society)',
    domain: 'Tech & Gaming',
    tagline: 'General trivia, business quizzing & cryptic campus hunts',
    accentGradient: 'from-[#1F4A40] to-[#3A6D60]',
  },

  // Literature, Theatre & Performing Arts (5)
  {
    id: 'club-lingofreaks',
    name: 'Lingo Freaks',
    fullName: 'Lingo Freaks (Literary & Debate Club)',
    domain: 'Literature & Arts',
    tagline: 'Parliamentary debates, spoken word poetry & shayari evenings',
    accentGradient: 'from-[#6B3220] to-[#B54723]',
  },
  {
    id: 'club-allbooked',
    name: 'All Booked',
    fullName: 'All Booked (Book Society)',
    domain: 'Literature & Arts',
    tagline: 'Reading circles, author dialogues & literary reviews',
    accentGradient: 'from-[#4A3B2C] to-[#7D6349]',
  },
  {
    id: 'club-actorshub',
    name: 'Actors Hub',
    fullName: 'Actors Hub (Theatre & Dramatics)',
    domain: 'Literature & Arts',
    tagline: 'Stage plays, nukkad natak, improv & dramatic storytelling',
    accentGradient: 'from-[#5C241C] to-[#9E3F2E]',
  },
  {
    id: 'club-artistico',
    name: 'Artistico',
    fullName: 'Artistico (Fine Arts Club)',
    domain: 'Literature & Arts',
    tagline: 'Live sketching, campus murals, clay crafts & gallery exhibits',
    accentGradient: 'from-[#9A4922] to-[#C87D44]',
  },
  {
    id: 'club-noteveda',
    name: 'Noteveda',
    fullName: 'Noteveda (Music Society)',
    domain: 'Literature & Arts',
    tagline: 'Acoustic jams, battle of the bands & classical fusion nights',
    accentGradient: 'from-[#1C3B34] to-[#B54723]',
  },

  // Design, Photography & Campus Media (5)
  {
    id: 'club-graphex',
    name: 'Graphex',
    fullName: 'Graphex (Design & UI/UX Club)',
    domain: 'Media & Design',
    tagline: 'Product design sprints, visual systems & motion graphics',
    accentGradient: 'from-[#2E463F] to-[#567D71]',
  },
  {
    id: 'club-camcircle',
    name: 'Cam Circle',
    fullName: 'Cam Circle (Photography Club)',
    domain: 'Media & Design',
    tagline: 'Editorial photo walks, event coverage & visual storytelling',
    accentGradient: 'from-[#2D2A27] to-[#5C544D]',
  },
  {
    id: 'club-op',
    name: 'OP',
    fullName: 'OP (Online Promotions)',
    domain: 'Media & Design',
    tagline: 'Digital campaigns, fest countdowns & student engagement',
    accentGradient: 'from-[#8E3A1E] to-[#B54723]',
  },
  {
    id: 'club-gpost',
    name: 'G-POST',
    fullName: 'G-POST (Campus Journalism & Media)',
    domain: 'Media & Design',
    tagline: 'Student reporting, campus dispatches & documentary features',
    accentGradient: 'from-[#1C313A] to-[#3B5F6F]',
  },
  {
    id: 'club-gci',
    name: 'GCI',
    fullName: 'GCI (Galgotias Campus Influencers)',
    domain: 'Media & Design',
    tagline: 'Short-form video production, reels & campus culture chronicles',
    accentGradient: 'from-[#7B3526] to-[#B8593E]',
  },

  // Social Impact & Well-Being (3)
  {
    id: 'club-gss',
    name: 'GSS',
    fullName: 'GSS (Galgotias Sustainable Society)',
    domain: 'Social Impact',
    tagline: 'Green tech drives, zero-waste expos & campus climate action',
    accentGradient: 'from-[#153E35] to-[#2F7D65]',
  },
  {
    id: 'club-kafila',
    name: 'Kafila',
    fullName: 'Kafila (Mental Health & Empathy Society)',
    domain: 'Social Impact',
    tagline: 'Peer listening circles, mindfulness workshops & student support',
    accentGradient: 'from-[#3D5A53] to-[#6B8E85]',
  },
  {
    id: 'club-gv',
    name: 'GV',
    fullName: 'GV (Galgotias Volunteers)',
    domain: 'Social Impact',
    tagline: 'Community outreach, education drives & civic service initiatives',
    accentGradient: 'from-[#285346] to-[#4A8070]',
  },

  // Fashion & Dance (2)
  {
    id: 'club-scintillation',
    name: 'Scintillation',
    fullName: 'Scintillation (Fashion Society)',
    domain: 'Fashion & Dance',
    tagline: 'Editorial couture, ramp choreography & themed runway shows',
    accentGradient: 'from-[#3D232A] to-[#B54723]',
  },
  {
    id: 'club-gdc',
    name: 'GDC',
    fullName: 'GDC (Galgotias Dance Crew)',
    domain: 'Fashion & Dance',
    tagline: 'Street hip-hop, contemporary choreography & inter-college crew battles',
    accentGradient: 'from-[#1C1917] to-[#B54723]',
  },
];

// ==========================================
// 2. DISCOVER CATEGORY PILLS & MATCHING HELPERS
// ==========================================
export const DISCOVER_CATEGORIES = [
  'All',
  'Technology',
  'Business',
  'Marketing',
  'Management',
  'Literature',
  'Social Impact',
  'Cultural & Arts',
  'Fashion',
  'Inter-Club Flagship',
] as const;

export const matchesDiscoverCategory = (eventCategory: string, selectedFilter: string): boolean => {
  if (selectedFilter === 'All') return true;
  const cat = eventCategory.toLowerCase();
  const filter = selectedFilter.toLowerCase();
  if (cat === filter) return true;

  if (filter === 'technology') {
    return cat.includes('tech') || cat.includes('gaming') || cat.includes('cyber') || cat.includes('robot') || cat.includes('ai');
  }
  if (filter === 'cultural & arts') {
    return cat.includes('music') || cat.includes('arts') || cat.includes('dance') || cat.includes('cultural') || cat.includes('design');
  }
  if (filter === 'business') {
    return cat.includes('business') || cat.includes('startup') || cat.includes('entrepreneur');
  }
  if (filter === 'management') {
    return cat.includes('management') || cat.includes('career') || cat.includes('operations');
  }
  if (filter === 'inter-club flagship') {
    return cat.includes('inter-club') || cat.includes('flagship');
  }
  return cat.includes(filter);
};

export const getEventClubBadgeText = (event: {
  clubName?: string;
  collaboratingClubs?: string[];
  isInterClub?: boolean;
  organizerName?: string;
  verification?: { clubDepartment?: string };
}): string => {
  if (event.collaboratingClubs && event.collaboratingClubs.length > 1) {
    const shortNames = event.collaboratingClubs.map(c =>
      c.replace(/\s*\(.*?\)\s*/g, '').replace(/\s+Club$/i, '')
    );
    const preview =
      shortNames.length > 3
        ? `${shortNames.slice(0, 3).join(' × ')} +${shortNames.length - 3}`
        : shortNames.join(' × ');
    return `Inter-Club: ${preview}`;
  }
  const primary = event.clubName || event.verification?.clubDepartment || event.organizerName || 'Campus Club';
  return `Organized by ${primary}`;
};

export const eventMatchesClubFilter = (
  event: {
    clubName?: string;
    collaboratingClubs?: string[];
    isInterClub?: boolean;
    organizerName?: string;
    verification?: { clubDepartment?: string };
  },
  selectedClub: string
): boolean => {
  if (!selectedClub || selectedClub === 'All') return true;
  if (selectedClub === 'Inter-Club Collaborations') {
    return Boolean(event.isInterClub || (event.collaboratingClubs && event.collaboratingClubs.length > 1));
  }
  const target = selectedClub.toLowerCase();
  const baseTarget = target.replace(/\s*\(.*?\)\s*/g, '').trim();

  if (event.clubName && event.clubName.toLowerCase().includes(baseTarget)) return true;
  if (
    event.collaboratingClubs &&
    event.collaboratingClubs.some(c => c.toLowerCase().includes(baseTarget))
  ) {
    return true;
  }
  if (
    event.verification?.clubDepartment &&
    event.verification.clubDepartment.toLowerCase().includes(baseTarget)
  ) {
    return true;
  }
  if (event.organizerName && event.organizerName.toLowerCase().includes(baseTarget)) return true;
  return false;
};

// ==========================================
// 3. VIBRANT EDITORIAL PHOTOGRAPHY PRESETS (UNSPLASH)
// ==========================================
export const EDITORIAL_PHOTO_PRESETS = [
  {
    label: 'Coding Hackathon',
    url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=85',
    gradient: 'from-[#12372F] via-[#1C4D42] to-[#B54723]',
  },
  {
    label: 'Auditorium Summit',
    url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85',
    gradient: 'from-[#153E35] via-[#264E44] to-[#9A3B1C]',
  },
  {
    label: 'Live Concert Stage',
    url: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=85',
    gradient: 'from-[#291B18] via-[#7A2E19] to-[#B54723]',
  },
  {
    label: 'Robotics & Hardware',
    url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=85',
    gradient: 'from-[#1D2D3E] via-[#2C4761] to-[#B54723]',
  },
  {
    label: 'Fashion Runway',
    url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85',
    gradient: 'from-[#2E1B24] via-[#68303B] to-[#B54723]',
  },
  {
    label: 'Art & Design Studio',
    url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=85',
    gradient: 'from-[#1D4037] via-[#3A685B] to-[#C87D44]',
  },
];

// ==========================================
// 4. RICH MULTI-EVENT CATALOG (12 APPROVED + 3 PENDING = 15 EVENTS)
// ==========================================
export const GALGOTIAS_EVENTS: EventItem[] = [
  // ---------- APPROVED EVENTS (1–12) ----------
  {
    id: 'evt-gu-1',
    organizerId: 'user-org-1',
    organizerName: 'TechnoJam (Rahul Sharma)',
    organizerEmail: 'rahul.sharma@galgotiasuniversity.edu.in',
    clubId: 'club-technojam',
    clubName: 'TechnoJam',
    title: 'Hack the Campus 2026',
    description:
      'Galgotias University’s 24-hour flagship coding marathon hosted by TechnoJam. Build AI developer tools, FinTech workflows, and smart-campus utilities with live GitHub reviews and industry mentors.',
    category: 'Technology',
    date: '2026-12-06',
    time: '09:00',
    venue: 'Apple iOS Development Centre, C-Block',
    address: `Apple iOS Development Centre, C-Block, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#12372F] via-[#1C4D42] to-[#B54723]',
    status: 'Approved',
    createdAt: '2026-10-01T09:00:00Z',
    featured: true,
    capacity: 350,
    ticketTiers: [
      {
        id: 'tkt-gu-1-1',
        eventId: 'evt-gu-1',
        name: 'GU Hacker Pass',
        price: 0,
        quantity: 350,
        sold: 148,
        description: 'Complimentary 24-hour workspace, high-speed Wi-Fi, swag & demo slot.',
      },
    ],
    verification: {
      organizerFullName: 'Rahul Sharma',
      clubDepartment: 'TechnoJam (Coding & Development)',
      officialEmail: 'rahul.sharma@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98765 12340',
      departmentAddress: 'Room C-208, SCSE Innovation Lab, C-Block, Galgotias University',
      facultyCoordinatorName: 'Prof. Rajeshwar Singh (Faculty Advisor, TechnoJam)',
      nocReferenceId: 'GU-NOC-2026-101',
      supportingDocName: 'TechnoJam_HackTheCampus_2026_Lab_NOC.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-01T09:00:00Z',
    },
  },

  {
    id: 'evt-gu-2',
    organizerId: 'user-org-3',
    organizerName: 'Entrex (Amit Kumar)',
    organizerEmail: 'amit.kumar@galgotiasuniversity.edu.in',
    clubId: 'club-entrex',
    clubName: 'Entrex',
    title: 'Startup Showdown & ₹1,000 Business Challenge',
    description:
      'Turn ₹1,000 seed capital into measurable campus revenue within 48 hours and pitch your unit economics live to NCR angel mentors and GICRISE founders inside A-Block Main Auditorium.',
    category: 'Business',
    date: '2026-12-09',
    time: '10:30',
    venue: 'A-Block Main Auditorium',
    address: `A-Block Main Auditorium, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#B54723] via-[#9A3B1C] to-[#153E35]',
    status: 'Approved',
    createdAt: '2026-10-03T10:15:00Z',
    featured: true,
    capacity: 500,
    ticketTiers: [
      {
        id: 'tkt-gu-2-1',
        eventId: 'evt-gu-2',
        name: 'Founder Challenger Pass',
        price: 199,
        quantity: 350,
        sold: 132,
        description: 'Official competition entry, mentor clinic & investor Q&A seating.',
      },
      {
        id: 'tkt-gu-2-2',
        eventId: 'evt-gu-2',
        name: 'Startup Team Table (4 Members)',
        price: 499,
        quantity: 150,
        sold: 41,
        description: 'Dedicated showcase booth in A-Block foyer plus pitch deck review.',
      },
    ],
    verification: {
      organizerFullName: 'Amit Kumar',
      clubDepartment: 'Entrex (Entrepreneurship Cell)',
      officialEmail: 'amit.kumar@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98111 22334',
      departmentAddress: 'GICRISE E-Cell Room, 2nd Floor, A-Block, Galgotias University',
      facultyCoordinatorName: 'Dr. Prashant Johri (Faculty Mentor, Entrex)',
      nocReferenceId: 'GU-NOC-2026-105',
      supportingDocName: 'Entrex_StartupShowdown_Auditorium_Permit.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-03T10:15:00Z',
    },
  },

  {
    id: 'evt-gu-3',
    organizerId: 'user-org-2',
    organizerName: 'Lingo Freaks (Priya Singh)',
    organizerEmail: 'priya.singh@galgotiasuniversity.edu.in',
    clubId: 'club-lingofreaks',
    clubName: 'Lingo Freaks',
    title: 'Alfaaz — Open Mic Poetry & Shayari Night',
    description:
      'An intimate twilight literary showcase under warm string lights at the C-Block Open Amphitheatre featuring original Urdu shayari, Hindi kavita, spoken-word slams, and live acoustic interludes.',
    category: 'Literature',
    date: '2026-12-11',
    time: '17:30',
    venue: 'C-Block Open Amphitheatre',
    address: `C-Block Open Amphitheatre, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#6B3220] via-[#9A3B1C] to-[#2B1F1B]',
    status: 'Approved',
    createdAt: '2026-10-05T11:30:00Z',
    featured: true,
    capacity: 300,
    ticketTiers: [
      {
        id: 'tkt-gu-3-1',
        eventId: 'evt-gu-3',
        name: 'Listener & Performer Entry',
        price: 0,
        quantity: 300,
        sold: 164,
        description: 'Free student registration for both audience seating and open-mic slots.',
      },
    ],
    verification: {
      organizerFullName: 'Priya Singh',
      clubDepartment: 'Lingo Freaks (Literary & Debate Club)',
      officialEmail: 'priya.singh@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98765 98760',
      departmentAddress: 'Student Council Cultural Desk, Ground Floor, A-Block, GU',
      facultyCoordinatorName: 'Dr. Kavita Tiwari (Faculty Advisor, Lingo Freaks)',
      nocReferenceId: 'GU-NOC-2026-112',
      supportingDocName: 'LingoFreaks_Alfaaz_Amphitheatre_NOC.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-05T11:30:00Z',
    },
  },

  {
    id: 'evt-gu-4',
    organizerId: 'user-org-3',
    organizerName: 'Marketing Club (Amit Kumar)',
    organizerEmail: 'amit.kumar@galgotiasuniversity.edu.in',
    clubId: 'club-marketing',
    clubName: 'Marketing Club',
    title: 'Brand Wars & Ad-Mad Showdown',
    description:
      'High-energy marketing strategy face-off where student teams rebrand iconic products, script 60-second viral ads on the spot, and defend media budgets before agency brand directors.',
    category: 'Marketing',
    date: '2026-12-13',
    time: '11:00',
    venue: 'Seminar Hall 1, B-Block',
    address: `Seminar Hall 1, B-Block, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#9A3B1C] via-[#B54723] to-[#2B2523]',
    status: 'Approved',
    createdAt: '2026-10-06T12:00:00Z',
    featured: false,
    capacity: 250,
    ticketTiers: [
      {
        id: 'tkt-gu-4-1',
        eventId: 'evt-gu-4',
        name: 'Competitor Pass',
        price: 99,
        quantity: 250,
        sold: 89,
        description: 'Full access to Brand Wars rounds, case kit & e-certificate.',
      },
    ],
    verification: {
      organizerFullName: 'Amit Kumar',
      clubDepartment: 'Marketing Club',
      officialEmail: 'amit.kumar@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98111 22334',
      departmentAddress: 'School of Business Lounge, B-Block, Galgotias University',
      facultyCoordinatorName: 'Prof. Sandeep Aggarwal (School of Business)',
      nocReferenceId: 'GU-NOC-2026-118',
      supportingDocName: 'MarketingClub_BrandWars_SeminarHall_NOC.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-06T12:00:00Z',
    },
  },

  {
    id: 'evt-gu-5',
    organizerId: 'user-org-1',
    organizerName: 'Robotics Club (Rahul Sharma)',
    organizerEmail: 'rahul.sharma@galgotiasuniversity.edu.in',
    clubId: 'club-robotics',
    clubName: 'Robotics Club',
    title: 'Robo Race & Bot Battle Arena',
    description:
      'Custom-built line followers, all-terrain RC racers, and 8kg combat bots collide inside a steel-caged arena at the University Sports Complex with live telemetry leaderboards.',
    category: 'Technology',
    date: '2026-12-15',
    time: '10:00',
    venue: 'University Sports Complex',
    address: `University Sports Complex, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#1D2D3E] via-[#2C4761] to-[#B54723]',
    status: 'Approved',
    createdAt: '2026-10-08T09:45:00Z',
    featured: true,
    capacity: 600,
    ticketTiers: [
      {
        id: 'tkt-gu-5-1',
        eventId: 'evt-gu-5',
        name: 'Arena Pit & Team Entry',
        price: 249,
        quantity: 400,
        sold: 112,
        description: 'Bot safety check, pit charging bay, and spectator arena pass.',
      },
      {
        id: 'tkt-gu-5-2',
        eventId: 'evt-gu-5',
        name: 'Spectator Gallery Pass',
        price: 99,
        quantity: 200,
        sold: 76,
        description: 'Courtside arena gallery seating for all Robo Race finals.',
      },
    ],
    verification: {
      organizerFullName: 'Rahul Sharma',
      clubDepartment: 'Robotics Club',
      officialEmail: 'rahul.sharma@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98765 12340',
      departmentAddress: 'Mechatronics & Robotics Lab, D-Block, Galgotias University',
      facultyCoordinatorName: 'Dr. Manish Kumar (Faculty Coordinator, Robotics Club)',
      nocReferenceId: 'GU-NOC-2026-124',
      supportingDocName: 'RoboticsClub_BotBattle_Safety_NOC.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-08T09:45:00Z',
    },
  },

  {
    id: 'evt-gu-6',
    organizerId: 'user-org-4',
    organizerName: 'FRAG (Ananya Verma)',
    organizerEmail: 'ananya.verma@galgotiasuniversity.edu.in',
    clubId: 'club-frag',
    clubName: 'FRAG',
    title: 'Campus Esports League (FRAG Arena)',
    description:
      'Inter-university LAN championship across Valorant, BGMI, and EA FC 26 with live shoutcasting, dual-screen spectator projection, and a ₹50,000 campus prize pool.',
    category: 'Gaming & Tech',
    date: '2026-12-17',
    time: '11:30',
    venue: 'Knowledge Centre, AIDS Block',
    address: `Knowledge Centre, AIDS Block, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#1C1A29] via-[#59231B] to-[#B54723]',
    status: 'Approved',
    createdAt: '2026-10-09T14:20:00Z',
    featured: false,
    capacity: 320,
    ticketTiers: [
      {
        id: 'tkt-gu-6-1',
        eventId: 'evt-gu-6',
        name: 'Player LAN Slot',
        price: 149,
        quantity: 240,
        sold: 134,
        description: 'Official tournament bracket registration & LAN rig allocation.',
      },
      {
        id: 'tkt-gu-6-2',
        eventId: 'evt-gu-6',
        name: 'Watch-Party Pass',
        price: 49,
        quantity: 80,
        sold: 38,
        description: 'Live finals arena seating with refreshments.',
      },
    ],
    verification: {
      organizerFullName: 'Ananya Verma',
      clubDepartment: 'FRAG (Esports & Gaming)',
      officialEmail: 'ananya.verma@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98222 44110',
      departmentAddress: 'Student Innovation Lounge, AIDS Block, Galgotias University',
      facultyCoordinatorName: 'Prof. Arvind Kumar (Club Mentor, FRAG)',
      nocReferenceId: 'GU-NOC-2026-130',
      supportingDocName: 'FRAG_EsportsLeague_AIDSBlock_NOC.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-09T14:20:00Z',
    },
  },

  {
    id: 'evt-gu-7',
    organizerId: 'user-org-2',
    organizerName: 'Noteveda (Priya Singh)',
    organizerEmail: 'priya.singh@galgotiasuniversity.edu.in',
    clubId: 'club-noteveda',
    clubName: 'Noteveda',
    title: 'Unplugged: Acoustic Night & Battle of the Bands',
    description:
      'Eight college rock, indie, and Sufi fusion bands take over the Main Open-Air Amphitheatre for an electrifying sunset acoustic session followed by the flagship Battle of the Bands finale.',
    category: 'Music & Arts',
    date: '2026-12-19',
    time: '18:00',
    venue: 'Main Open-Air Amphitheatre',
    address: `Main Open-Air Amphitheatre, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#1C3B34] via-[#6D2E1D] to-[#B54723]',
    status: 'Approved',
    createdAt: '2026-10-10T16:00:00Z',
    featured: true,
    capacity: 1200,
    ticketTiers: [
      {
        id: 'tkt-gu-7-1',
        eventId: 'evt-gu-7',
        name: 'Student Concert Pass',
        price: 199,
        quantity: 950,
        sold: 286,
        description: 'Open-air amphitheatre entry for acoustic sets and band finals.',
      },
      {
        id: 'tkt-gu-7-2',
        eventId: 'evt-gu-7',
        name: 'Front Pit VIP',
        price: 399,
        quantity: 250,
        sold: 74,
        description: 'Front-stage pit access + Noteveda limited wristband.',
      },
    ],
    verification: {
      organizerFullName: 'Priya Singh',
      clubDepartment: 'Noteveda (Music Society)',
      officialEmail: 'priya.singh@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98765 98760',
      departmentAddress: 'Music Rehearsal Studio, Cultural Wing, Galgotias University',
      facultyCoordinatorName: 'Dr. Meenakshi Sharma (Faculty Advisor, Noteveda)',
      nocReferenceId: 'GU-NOC-2026-137',
      supportingDocName: 'Noteveda_Unplugged_SoundStage_Permit.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-10T16:00:00Z',
    },
  },

  {
    id: 'evt-gu-8',
    organizerId: 'user-org-2',
    organizerName: 'Scintillation (Priya Singh)',
    organizerEmail: 'priya.singh@galgotiasuniversity.edu.in',
    clubId: 'club-scintillation',
    clubName: 'Scintillation',
    title: 'Campus Runway 2026',
    description:
      'Galgotias University’s signature high-fashion editorial showcase by Scintillation featuring sustainable handloom couture, avant-garde streetwear collections, and live designer critiques.',
    category: 'Fashion',
    date: '2026-12-21',
    time: '17:00',
    venue: 'A-Block Main Auditorium',
    address: `A-Block Main Auditorium, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#3D232A] via-[#7A2E22] to-[#B54723]',
    status: 'Approved',
    createdAt: '2026-10-12T10:00:00Z',
    featured: true,
    capacity: 550,
    ticketTiers: [
      {
        id: 'tkt-gu-8-1',
        eventId: 'evt-gu-8',
        name: 'Runway Audience Pass',
        price: 299,
        quantity: 450,
        sold: 178,
        description: 'Reserved auditorium seating for all 6 themed couture rounds.',
      },
      {
        id: 'tkt-gu-8-2',
        eventId: 'evt-gu-8',
        name: 'Front-Row Editorial Pass',
        price: 549,
        quantity: 100,
        sold: 46,
        description: 'Front-row ramp seating + backstage lookbook photo op.',
      },
    ],
    verification: {
      organizerFullName: 'Priya Singh',
      clubDepartment: 'Scintillation (Fashion Society)',
      officialEmail: 'priya.singh@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98765 98760',
      departmentAddress: 'Cultural Council Wing, A-Block, Galgotias University',
      facultyCoordinatorName: 'Prof. Ritu Verma (Faculty Mentor, Scintillation)',
      nocReferenceId: 'GU-NOC-2026-142',
      supportingDocName: 'Scintillation_CampusRunway2026_NOC.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-12T10:00:00Z',
    },
  },

  {
    id: 'evt-gu-9',
    organizerId: 'user-org-2',
    organizerName: 'GDC — Galgotias Dance Crew (Priya Singh)',
    organizerEmail: 'priya.singh@galgotiasuniversity.edu.in',
    clubId: 'club-gdc',
    clubName: 'GDC',
    title: 'Battle of the Crews',
    description:
      'High-voltage inter-college street hip-hop, popping, b-boying, and contemporary crew showdown hosted by GDC under floodlights at the Main Open-Air Amphitheatre.',
    category: 'Cultural & Dance',
    date: '2026-12-23',
    time: '16:30',
    venue: 'Main Open-Air Amphitheatre',
    address: `Main Open-Air Amphitheatre, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#1C1917] via-[#6B2D1B] to-[#B54723]',
    status: 'Approved',
    createdAt: '2026-10-14T11:20:00Z',
    featured: false,
    capacity: 900,
    ticketTiers: [
      {
        id: 'tkt-gu-9-1',
        eventId: 'evt-gu-9',
        name: 'Crew & Spectator Pass',
        price: 149,
        quantity: 900,
        sold: 235,
        description: 'Amphitheatre entry for solo cyphers, duet battles & crew finals.',
      },
    ],
    verification: {
      organizerFullName: 'Priya Singh',
      clubDepartment: 'GDC (Galgotias Dance Crew)',
      officialEmail: 'priya.singh@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98765 98760',
      departmentAddress: 'Dance Practice Studio, Basement, A-Block, Galgotias University',
      facultyCoordinatorName: 'Dr. Meenakshi Sharma (Faculty Advisor, GDC)',
      nocReferenceId: 'GU-NOC-2026-149',
      supportingDocName: 'GDC_BattleOfTheCrews_StageClearance.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-14T11:20:00Z',
    },
  },

  {
    id: 'evt-gu-10',
    organizerId: 'user-org-3',
    organizerName: 'Entrex × Marketing × Sponsorship × TechnoJam × Graphex (Amit Kumar)',
    organizerEmail: 'amit.kumar@galgotiasuniversity.edu.in',
    clubId: 'club-entrex',
    clubName: 'Entrex',
    collaboratingClubs: ['Entrex', 'Marketing Club', 'Sponsorship Club', 'TechnoJam', 'Graphex'],
    isInterClub: true,
    title: 'Campus Shark Tank (Inter-Club Flagship)',
    description:
      'Five flagship campus clubs unite for Galgotias University’s marquee startup showcase. Student founders pitch live prototypes built with TechnoJam & Graphex, market plans with Marketing Club, and sponsor decks to real seed investors.',
    category: 'Inter-Club Flagship',
    date: '2026-12-26',
    time: '10:00',
    venue: 'A-Block Main Auditorium',
    address: `A-Block Main Auditorium, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#153E35] via-[#26584C] to-[#B54723]',
    status: 'Approved',
    createdAt: '2026-10-15T09:00:00Z',
    featured: true,
    capacity: 750,
    ticketTiers: [
      {
        id: 'tkt-gu-10-1',
        eventId: 'evt-gu-10',
        name: 'Pitch & Summit Pass',
        price: 299,
        quantity: 600,
        sold: 214,
        description: 'Full auditorium access, live shark Q&A, and inter-club networking mixer.',
      },
      {
        id: 'tkt-gu-10-2',
        eventId: 'evt-gu-10',
        name: 'Founder Pitch Pod',
        price: 599,
        quantity: 150,
        sold: 52,
        description: 'Guaranteed stage pitch review + prototype booth powered by TechnoJam & Graphex.',
      },
    ],
    verification: {
      organizerFullName: 'Amit Kumar',
      clubDepartment: 'Entrex × Marketing × Sponsorship × TechnoJam × Graphex',
      officialEmail: 'amit.kumar@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98111 22334',
      departmentAddress: 'GICRISE Innovation Wing, A-Block, Galgotias University',
      facultyCoordinatorName: 'Dr. Prashant Johri (Dean Innovation & Inter-Club Convener)',
      nocReferenceId: 'GU-NOC-2026-160',
      supportingDocName: 'InterClub_CampusSharkTank_Joint_NOC.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-15T09:00:00Z',
    },
  },

  {
    id: 'evt-gu-11',
    organizerId: 'user-org-1',
    organizerName: 'GOT × Noesis × Cyber Cell × Actors Hub × Cam Circle (Rahul Sharma)',
    organizerEmail: 'rahul.sharma@galgotiasuniversity.edu.in',
    clubId: 'club-got',
    clubName: 'GOT',
    collaboratingClubs: ['GOT', 'Noesis', 'Cyber Cell', 'Actors Hub', 'Cam Circle'],
    isInterClub: true,
    title: 'The Great Campus Heist (Inter-Club Mystery)',
    description:
      'A campus-wide live-action mystery thrill combining Noesis riddles, Cyber Cell QR cipher locks, Actors Hub live suspects, Cam Circle clue reels, and GOT checkpoint operations across Galgotias University.',
    category: 'Inter-Club Flagship',
    date: '2026-12-28',
    time: '13:00',
    venue: 'Across Campus Checkpoints',
    address: `Central Lawn Start Point & All Blocks, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#1C2A32] via-[#153E35] to-[#B54723]',
    status: 'Approved',
    createdAt: '2026-10-17T13:15:00Z',
    featured: true,
    capacity: 480,
    ticketTiers: [
      {
        id: 'tkt-gu-11-1',
        eventId: 'evt-gu-11',
        name: 'Detective Squad Pass',
        price: 149,
        quantity: 480,
        sold: 196,
        description: 'Official heist dossier, cipher kit, checkpoint wristband & clue map.',
      },
    ],
    verification: {
      organizerFullName: 'Rahul Sharma',
      clubDepartment: 'GOT × Noesis × Cyber Cell × Actors Hub × Cam Circle',
      officialEmail: 'rahul.sharma@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98765 12340',
      departmentAddress: 'GOT Operations HQ, Ground Floor, C-Block, Galgotias University',
      facultyCoordinatorName: 'Dr. Sanjay Pratap Singh (Chief Campus Coordinator)',
      nocReferenceId: 'GU-NOC-2026-168',
      supportingDocName: 'InterClub_GreatCampusHeist_Security_NOC.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-17T13:15:00Z',
    },
  },

  {
    id: 'evt-gu-12',
    organizerId: 'user-org-4',
    organizerName: 'GSS × Robotics × TechnoJam × Artistico (Ananya Verma)',
    organizerEmail: 'ananya.verma@galgotiasuniversity.edu.in',
    clubId: 'club-gss',
    clubName: 'GSS',
    collaboratingClubs: ['GSS', 'Robotics Club', 'TechnoJam', 'Artistico'],
    isInterClub: true,
    title: 'Greenovation Challenge',
    description:
      'Inter-disciplinary sustainability sprint uniting GSS, Robotics Club, TechnoJam, and Artistico to build solar IoT sensors, smart campus recycling bins, and upcycled sculptural installations.',
    category: 'Social Impact',
    date: '2026-12-30',
    time: '10:00',
    venue: 'GICRISE Incubation Center',
    address: `GICRISE Incubation Center, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#153E35] via-[#266956] to-[#6B8E55]',
    status: 'Approved',
    createdAt: '2026-10-19T11:00:00Z',
    featured: false,
    capacity: 300,
    ticketTiers: [
      {
        id: 'tkt-gu-12-1',
        eventId: 'evt-gu-12',
        name: 'Eco-Innovator Free Pass',
        price: 0,
        quantity: 300,
        sold: 108,
        description: 'Complimentary maker kit access, hardware bench & sustainability certificate.',
      },
    ],
    verification: {
      organizerFullName: 'Ananya Verma',
      clubDepartment: 'GSS × Robotics × TechnoJam × Artistico',
      officialEmail: 'ananya.verma@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98222 44110',
      departmentAddress: 'Sustainability Hub, GICRISE Wing, Galgotias University',
      facultyCoordinatorName: 'Dr. Vikram Singh (Faculty Advisor, GSS)',
      nocReferenceId: 'GU-NOC-2026-175',
      supportingDocName: 'GSS_GreenovationChallenge_GICRISE_NOC.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-10-19T11:00:00Z',
    },
  },

  // ---------- PENDING APPROVAL EVENTS (13–15) ----------
  {
    id: 'evt-gu-13',
    organizerId: 'user-org-1',
    organizerName: 'Cyber Cell (Rahul Sharma)',
    organizerEmail: 'rahul.sharma@galgotiasuniversity.edu.in',
    clubId: 'club-cybercell',
    clubName: 'Cyber Cell',
    title: 'Cyber CTF & Privacy Escape Room',
    description:
      'Hands-on Jeopardy-style Capture The Flag tournament paired with a timed physical-digital privacy escape room testing OSINT, cryptography, network forensics, and web exploitation skills.',
    category: 'Technology',
    date: '2027-01-08',
    time: '10:00',
    venue: 'Cyber Security Lab 304, C-Block',
    address: `Cyber Security Lab 304, C-Block, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#172836] via-[#2B4E68] to-[#153E35]',
    status: 'Pending',
    createdAt: '2026-11-24T10:30:00Z',
    featured: false,
    capacity: 200,
    ticketTiers: [
      {
        id: 'tkt-gu-13-1',
        eventId: 'evt-gu-13',
        name: 'CTF Squad Pass (2 Members)',
        price: 99,
        quantity: 200,
        sold: 0,
        description: 'Access to live CTF server, escape room slot & Cyber Cell certificate.',
      },
    ],
    verification: {
      organizerFullName: 'Rahul Sharma',
      clubDepartment: 'Cyber Cell',
      officialEmail: 'rahul.sharma@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98765 12340',
      departmentAddress: 'Cyber Security Lab, 3rd Floor, C-Block, Galgotias University',
      facultyCoordinatorName: 'Dr. R.K. Sharma',
      nocReferenceId: 'GU-NOC-2026-211',
      supportingDocName: 'CyberCell_CTF_EscapeRoom_Dean_NOC_211.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-11-24T10:30:00Z',
    },
  },

  {
    id: 'evt-gu-14',
    organizerId: 'user-org-4',
    organizerName: 'Graphex (Ananya Verma)',
    organizerEmail: 'ananya.verma@galgotiasuniversity.edu.in',
    clubId: 'club-graphex',
    clubName: 'Graphex',
    title: 'Design-a-thon & UI/UX Sprint',
    description:
      'Six-hour Figma & design-system sprint hosted by Graphex challenging student designers to research, wireframe, and prototype accessible campus utility apps judged by senior product designers.',
    category: 'Cultural & Arts',
    date: '2027-01-12',
    time: '09:30',
    venue: 'Design & Media Studio, B-Block',
    address: `Design & Media Studio, B-Block, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#2E463F] via-[#567D71] to-[#B54723]',
    status: 'Pending',
    createdAt: '2026-11-25T14:15:00Z',
    featured: false,
    capacity: 180,
    ticketTiers: [
      {
        id: 'tkt-gu-14-1',
        eventId: 'evt-gu-14',
        name: 'Designer Sprint Pass',
        price: 0,
        quantity: 180,
        sold: 0,
        description: 'Free campus entry with Figma prompt pack, critique & studio access.',
      },
    ],
    verification: {
      organizerFullName: 'Ananya Verma',
      clubDepartment: 'Graphex (Design & UI/UX Club)',
      officialEmail: 'ananya.verma@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98222 44110',
      departmentAddress: 'Creative Media Room 210, B-Block, Galgotias University',
      facultyCoordinatorName: 'Prof. Anjali Mehta',
      nocReferenceId: 'GU-NOC-2026-218',
      supportingDocName: 'Graphex_Designathon_Studio_NOC_218.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-11-25T14:15:00Z',
    },
  },

  {
    id: 'evt-gu-15',
    organizerId: 'user-org-5',
    organizerName: 'GSS (Dr. Neha Verma)',
    organizerEmail: 'neha.verma@galgotiasuniversity.edu.in',
    clubId: 'club-gss',
    clubName: 'GSS',
    title: 'Waste to Wonder — Eco-Innovation Expo',
    description:
      'Zero-waste campus exhibition by Galgotias Sustainable Society showcasing student prototypes crafted from e-waste, biodegradable packaging, and circular campus energy concepts.',
    category: 'Social Impact',
    date: '2027-01-16',
    time: '10:30',
    venue: 'Central Exhibition Lawn & Seminar Hall 2',
    address: `Central Exhibition Lawn, B-Block, ${GU_CAMPUS_ADDRESS}`,
    bannerUrl:
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=85',
    fallbackGradient: 'from-[#153E35] via-[#2F7D65] to-[#B54723]',
    status: 'Pending',
    createdAt: '2026-11-26T11:45:00Z',
    featured: false,
    capacity: 400,
    ticketTiers: [
      {
        id: 'tkt-gu-15-1',
        eventId: 'evt-gu-15',
        name: 'Exhibitor & Visitor Pass',
        price: 0,
        quantity: 400,
        sold: 0,
        description: 'Open campus exhibition entry with workshop kits and eco-pledge badge.',
      },
    ],
    verification: {
      organizerFullName: 'Dr. Neha Verma',
      clubDepartment: 'GSS (Galgotias Sustainable Society)',
      officialEmail: 'neha.verma@galgotiasuniversity.edu.in',
      phoneNumber: '+91 98333 44556',
      departmentAddress: 'Environmental Studies Cell, B-Block, Galgotias University',
      facultyCoordinatorName: 'Dr. Vikram Singh',
      nocReferenceId: 'GU-NOC-2026-224',
      supportingDocName: 'GSS_WasteToWonder_EcoExpo_NOC_224.pdf',
      supportingDocType: 'pdf',
      legalDeclarationAccepted: true,
      submittedAt: '2026-11-26T11:45:00Z',
    },
  },
];
