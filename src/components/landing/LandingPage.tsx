import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { EventHubLogo } from '../common/EventHubLogo';
import { EditorialImage } from '../common/EditorialImage';
import {
  CLUB_DOMAINS,
  GALGOTIAS_CLUBS,
  DISCOVER_CATEGORIES,
  matchesDiscoverCategory,
  getEventClubBadgeText,
  eventMatchesClubFilter,
} from '../../data/clubsAndEvents';
import {
  ArrowRight,
  ShieldCheck,
  QrCode,
  BellRing,
  Calendar,
  MapPin,
  Users,
  Menu,
  X,
  Quote,
  CheckCircle2,
  Ticket,
  Sparkles,
  Filter,
  RotateCcw,
} from 'lucide-react';

const HERO_CAMPUS_FEST_IMG =
  'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1400&q=85';
const STUDENTS_PORTAL_IMG =
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85';
const ORGANIZERS_STUDIO_IMG =
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=85';
const VERIFIED_AUDITORIUM_IMG =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85';
const LIVE_CONCERT_PASSES_IMG =
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=85';
const CAMPUS_HACKATHON_IMG =
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=85';

interface LandingPageProps {
  onOpenLogin: () => void;
  onOpenRegister?: () => void;
}

const TESTIMONIALS = [
  {
    name: 'Himanshu Sharma',
    role: 'Final-Year Computer Science Student',
    org: 'Campus Tech & Cultural Attendee',
    quote:
      'Before EventHub, I missed two hackathons because flyers were buried in group chats. Now I browse admin-verified campus events in one feed and keep every QR pass ready on my phone.',
  },
  {
    name: 'Priya Singh',
    role: 'Lead Event Coordinator',
    org: 'CultureBeats Campus Society',
    quote:
      'Submitting venue permits, configuring early-bird and student ticket tiers, and notifying 200+ registered students about an auditorium change took minutes instead of spreadsheets.',
  },
  {
    name: 'Rahul Verma',
    role: 'Technical Secretary',
    org: 'Robotics & Innovation Club',
    quote:
      'Our club registration turnouts grew cleanly once students saw verified badges and instant digital passes. Gate check-in on fest day ran without a single duplicate ticket.',
  },
];

const FEATURE_CARDS = [
  {
    title: 'Verified & Authentic Events',
    description:
      'Every event is reviewed and approved by an Admin for venue validity and safety before going live.',
    image: VERIFIED_AUDITORIUM_IMG,
    imageAlt: 'University auditorium filled with students attending an officially approved campus summit',
    icon: ShieldCheck,
    iconBg: 'bg-[#153E35] text-white',
  },
  {
    title: 'Effortless Registration & Passes',
    description:
      'Book free or paid passes in clicks and access instant QR tickets from your dashboard.',
    image: LIVE_CONCERT_PASSES_IMG,
    imageAlt: 'Live college music festival stage and student audience at Galgotias Unifest',
    icon: QrCode,
    iconBg: 'bg-[#B54723] text-white',
  },
  {
    title: 'Real-Time Schedule Updates',
    description:
      'Receive instant notifications on venue changes, deadlines, and organizer announcements.',
    image: CAMPUS_HACKATHON_IMG,
    imageAlt: 'University students collaborating with laptops during a campus coding hackathon',
    icon: BellRing,
    iconBg: 'bg-[#153E35] text-white',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenLogin,
  onOpenRegister,
}) => {
  const { events } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [eventsModalOpen, setEventsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedModalClub, setSelectedModalClub] = useState<string>('All');
  const [activeClubDomain, setActiveClubDomain] = useState<string>('All');
  const [selectedLandingClub, setSelectedLandingClub] = useState<string>('All');

  const approvedEvents = useMemo(
    () =>
      events
        .filter(e => e.status === 'Approved')
        .sort((a, b) => a.date.localeCompare(b.date)),
    [events]
  );

  const visibleClubsInDomain = useMemo(() => {
    if (activeClubDomain === 'All') return GALGOTIAS_CLUBS;
    return GALGOTIAS_CLUBS.filter(c => c.domain === activeClubDomain);
  }, [activeClubDomain]);

  const landingClubFilteredEvents = useMemo(() => {
    return approvedEvents.filter(evt => eventMatchesClubFilter(evt, selectedLandingClub));
  }, [approvedEvents, selectedLandingClub]);

  const filteredModalEvents = useMemo(() => {
    return approvedEvents.filter(
      evt =>
        matchesDiscoverCategory(evt.category, selectedCategory) &&
        eventMatchesClubFilter(evt, selectedModalClub)
    );
  }, [approvedEvents, selectedCategory, selectedModalClub]);

  const nextUpcomingEvent = approvedEvents[0];

  useEffect(() => {
    if (!eventsModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEventsModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [eventsModalOpen]);

  const handleOpenGetStarted = () => {
    setMobileMenuOpen(false);
    (onOpenRegister || onOpenLogin)();
  };

  const handleOpenLogin = () => {
    setMobileMenuOpen(false);
    onOpenLogin();
  };

  const formatEventDate = (dateStr: string) => {
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div
      id="home"
      className="min-h-screen bg-[#FAF7F2] text-[#1C1917] font-sans selection:bg-[#B54723] selection:text-white overflow-x-hidden"
    >
      {/* 1. TOP NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#EAE5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Left: Original EventHub Logo + Wordmark + Tagline */}
          <a
            href="#home"
            className="flex items-center gap-3 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B54723] rounded-xl"
          >
            <EventHubLogo size="sm" />
            <div className="flex flex-col">
              <span className="font-['Fraunces',serif] font-bold text-xl tracking-tight text-[#1C1917] leading-none whitespace-nowrap">
                EventHub
              </span>
              <span className="text-[11px] font-medium text-[#57534E] mt-1 hidden sm:block whitespace-nowrap">
                One Platform. Every Campus Event.
              </span>
            </div>
          </a>

          {/* Center Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#57534E]"
          >
            <a
              href="#home"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#B54723]"
            >
              Home
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#B54723]"
            >
              How It Works
            </a>
            <a
              href="#campus-clubs"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#B54723]"
            >
              Campus Clubs
            </a>
            <a
              href="#for-students"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#B54723]"
            >
              For Students
            </a>
            <a
              href="#for-organizers"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#B54723]"
            >
              For Organizers
            </a>
            <a
              href="#about"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#B54723]"
            >
              About
            </a>
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={handleOpenLogin}
              className="text-sm font-semibold text-[#1C1917] hover:text-[#B54723] transition-colors cursor-pointer whitespace-nowrap shrink-0 px-2 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B54723] rounded-lg"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={handleOpenGetStarted}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B54723] hover:bg-[#9A3B1C] text-white text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 shadow-[0_6px_18px_-6px_rgba(181,71,35,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B54723]"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2.5 rounded-xl border border-[#EAE5DF] bg-white text-[#1C1917] hover:bg-[#F5EFE8] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#EAE5DF] bg-[#FAF7F2] px-4 py-5 space-y-4">
            <nav className="flex flex-col space-y-2 text-sm font-medium text-[#57534E]">
              {[
                { label: 'Home', href: '#home' },
                { label: 'How It Works', href: '#how-it-works' },
                { label: 'Campus Clubs', href: '#campus-clubs' },
                { label: 'For Students', href: '#for-students' },
                { label: 'For Organizers', href: '#for-organizers' },
                { label: 'About', href: '#about' },
              ].map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-xl hover:bg-white hover:text-[#1C1917] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 border-t border-[#EAE5DF] flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleOpenLogin}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-[#EAE5DF] bg-white text-sm font-semibold text-[#1C1917] cursor-pointer"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={handleOpenGetStarted}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#B54723] hover:bg-[#9A3B1C] text-white text-sm font-semibold cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 2. SPLIT HERO SECTION (2-Column) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Left Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-7">
              <div className="space-y-5">
                <h1 className="font-['Fraunces',serif] font-bold text-[#1C1917] text-[clamp(2.35rem,4.3vw,3.75rem)] leading-[1.12] tracking-tight [text-wrap:balance]">
                  Discover &amp; Manage{' '}
                  <span className="relative inline-block">
                    <span className="relative z-10">Every Campus Event.</span>
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-1 sm:bottom-1.5 h-3 bg-[#B54723]/22 rounded-full -z-0"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[3px] bg-[#B54723] rounded-full"
                    />
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-xl">
                  EventHub brings college fests, workshops, hackathons, and club activities into one verified platform—so students never miss out and organizers manage registrations effortlessly.
                </p>
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={handleOpenLogin}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#B54723] hover:bg-[#9A3B1C] text-white text-sm sm:text-base font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shadow-[0_10px_24px_-8px_rgba(181,71,35,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B54723]"
                >
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setEventsModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white hover:bg-[#F5EFE8] text-[#1C1917] border border-[#EAE5DF] hover:border-[#153E35]/40 text-sm sm:text-base font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#153E35]"
                >
                  <span>Explore Events</span>
                  <ArrowRight className="w-4 h-4 text-[#153E35]" />
                </button>
              </div>

              {/* Three Trust Indicators */}
              <div className="pt-4 border-t border-[#EAE5DF] flex flex-wrap items-center gap-x-6 gap-y-3 text-xs sm:text-sm font-medium text-[#57534E]">
                <div className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#153E35] shrink-0" />
                  <span>Admin-Verified Events</span>
                </div>
                <span aria-hidden="true" className="hidden sm:inline text-[#D6CEC5]">
                  •
                </span>
                <div className="inline-flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-[#B54723] shrink-0" />
                  <span>Instant QR Passes</span>
                </div>
                <span aria-hidden="true" className="hidden sm:inline text-[#D6CEC5]">
                  •
                </span>
                <div className="inline-flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-[#153E35] shrink-0" />
                  <span>Centralized Updates</span>
                </div>
              </div>
            </div>

            {/* Right Column: Large Rounded Visual Card with Floating Verified Events Badge */}
            <div className="lg:col-span-6 flex">
              <div className="relative w-full min-h-[360px] sm:min-h-[430px] lg:min-h-[490px] rounded-[24px] overflow-hidden border border-[#EAE5DF] bg-white shadow-[0_24px_54px_-24px_rgba(28,25,23,0.18)]">
                <EditorialImage
                  src={HERO_CAMPUS_FEST_IMG}
                  alt="Vibrant Galgotias University campus festival and student gathering"
                  fallbackTitle="Galgotias University Campus Festival"
                  fallbackGradient="from-[#153E35] via-[#265448] to-[#B54723]"
                  containerClassName="absolute inset-0 w-full h-full"
                  className="w-full h-full object-cover"
                />

                {/* Subtle bottom contrast scrim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/55 via-[#1C1917]/10 to-transparent pointer-events-none"
                />

                {/* Clean Floating Badge Showing Upcoming Verified Events */}
                <button
                  type="button"
                  onClick={() => setEventsModalOpen(true)}
                  className="absolute bottom-5 left-5 right-5 sm:right-auto sm:max-w-[360px] bg-white/96 backdrop-blur-md border border-[#EAE5DF] rounded-[20px] p-4 shadow-[0_14px_34px_-10px_rgba(28,25,23,0.22)] text-left flex items-center gap-4 hover:bg-white transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#153E35] text-white flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#153E35]">
                      <span className="tabular-nums">
                        {approvedEvents.length} Upcoming Verified Events
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#1C1917] truncate mt-0.5">
                      {nextUpcomingEvent
                        ? nextUpcomingEvent.title
                        : 'Explore Live Campus Schedule'}
                    </p>
                    <p className="text-xs text-[#57534E] truncate mt-0.5">
                      {nextUpcomingEvent
                        ? `${formatEventDate(nextUpcomingEvent.date)} · ${nextUpcomingEvent.venue}`
                        : 'Admin-reviewed venues & instant passes'}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#B54723] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. "WHAT IS EVENTHUB?" (ECOSYSTEM OVERVIEW) */}
        <section
          id="how-it-works"
          className="py-20 lg:py-24 border-t border-[#EAE5DF] bg-white/55"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
              <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#B54723]">
                ECOSYSTEM OVERVIEW
              </p>
              <h2 className="font-['Fraunces',serif] font-bold text-3xl sm:text-4xl text-[#1C1917] tracking-tight [text-wrap:balance]">
                What is EventHub?
              </h2>
              <p className="text-base text-[#57534E] leading-relaxed">
                Connecting students, verified event organizers, and administrators in one transparent ecosystem.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Card 1: For Students */}
              <article
                id="for-students"
                className="bg-white rounded-[24px] border border-[#EAE5DF] overflow-hidden flex flex-col transition-all duration-200 hover:border-[#153E35]/35 hover:shadow-[0_18px_40px_-24px_rgba(28,25,23,0.16)]"
              >
                <div className="aspect-[16/9] w-full overflow-hidden">
                  <EditorialImage
                    src={STUDENTS_PORTAL_IMG}
                    alt="University students exploring campus activities and digital event schedules"
                    fallbackTitle="Student Event Discovery"
                    fallbackGradient="from-[#153E35] via-[#24594C] to-[#8C3B20]"
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </div>
                <div className="p-7 sm:p-8 flex flex-col flex-1 justify-between space-y-6">
                  <div className="space-y-3">
                    <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#153E35]">
                      FOR STUDENTS (ATTENDEES)
                    </p>
                    <h3 className="font-['Fraunces',serif] text-2xl font-bold text-[#1C1917] leading-snug">
                      Every verified fest, talk, and workshop in one place
                    </h3>
                    <p className="text-[15px] text-[#57534E] leading-relaxed">
                      Browse verified college events, register in seconds, and track your digital tickets and live schedule updates.
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#EAE5DF]/80">
                    <button
                      type="button"
                      onClick={handleOpenLogin}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#B54723] hover:text-[#9A3B1C] transition-colors cursor-pointer group"
                    >
                      <span>Explore Student Portal</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </article>

              {/* Card 2: For Organizers & Clubs */}
              <article
                id="for-organizers"
                className="bg-white rounded-[24px] border border-[#EAE5DF] overflow-hidden flex flex-col transition-all duration-200 hover:border-[#153E35]/35 hover:shadow-[0_18px_40px_-24px_rgba(28,25,23,0.16)]"
              >
                <div className="aspect-[16/9] w-full overflow-hidden">
                  <EditorialImage
                    src={ORGANIZERS_STUDIO_IMG}
                    alt="Campus club organizers collaborating on laptops to plan university events"
                    fallbackTitle="Organizer Event Studio"
                    fallbackGradient="from-[#2E1E1A] via-[#7A321B] to-[#B54723]"
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                  />
                </div>
                <div className="p-7 sm:p-8 flex flex-col flex-1 justify-between space-y-6">
                  <div className="space-y-3">
                    <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#B54723]">
                      FOR ORGANIZERS &amp; CLUBS
                    </p>
                    <h3 className="font-['Fraunces',serif] text-2xl font-bold text-[#1C1917] leading-snug">
                      Run campus events without spreadsheet chaos
                    </h3>
                    <p className="text-[15px] text-[#57534E] leading-relaxed">
                      Submit events with venue and permit verification, manage ticket tiers, and communicate directly with registered attendees.
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#EAE5DF]/80">
                    <button
                      type="button"
                      onClick={handleOpenLogin}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[#153E35] hover:text-[#B54723] transition-colors cursor-pointer group"
                    >
                      <span>Open Organizer Studio</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 3B. "EXPLORE CAMPUS CLUBS" — ALL 25 GALGOTIAS UNIVERSITY CLUBS + LIVE FILTERED EVENTS */}
        <section
          id="campus-clubs"
          className="py-20 lg:py-24 border-t border-[#EAE5DF] bg-[#FAF7F2]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Section Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#B54723]">
                  GALGOTIAS UNIVERSITY DIRECTORY · 25 ACTIVE CLUBS
                </p>
                <h2 className="font-['Fraunces',serif] font-bold text-3xl sm:text-4xl text-[#1C1917] tracking-tight [text-wrap:balance]">
                  Explore Campus Clubs
                </h2>
                <p className="text-base text-[#57534E] leading-relaxed">
                  From coding hackathons and robotics arenas to acoustic nights, fashion runways, and inter-club flagships—select any society to filter upcoming verified events live.
                </p>
              </div>

              <div className="flex items-center gap-3 self-start lg:self-end">
                <button
                  type="button"
                  onClick={() => {
                    setActiveClubDomain('All');
                    setSelectedLandingClub(
                      selectedLandingClub === 'Inter-Club Collaborations'
                        ? 'All'
                        : 'Inter-Club Collaborations'
                    );
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    selectedLandingClub === 'Inter-Club Collaborations'
                      ? 'bg-[#B54723] text-white border-[#B54723] shadow-sm'
                      : 'bg-white text-[#1C1917] border-[#EAE5DF] hover:border-[#B54723]/50'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Inter-Club Collaborations</span>
                </button>
              </div>
            </div>

            {/* Domain Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => {
                  setActiveClubDomain('All');
                  setSelectedLandingClub('All');
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  activeClubDomain === 'All' && selectedLandingClub === 'All'
                    ? 'bg-[#153E35] text-white border-[#153E35]'
                    : 'bg-white text-[#57534E] border-[#EAE5DF] hover:text-[#1C1917] hover:border-[#153E35]/40'
                }`}
              >
                All 25 Clubs
              </button>
              {CLUB_DOMAINS.map(domain => {
                const isActive = activeClubDomain === domain.id;
                const domainCount = GALGOTIAS_CLUBS.filter(c => c.domain === domain.id).length;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    onClick={() => {
                      setActiveClubDomain(domain.id);
                      setSelectedLandingClub('All');
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-[#153E35] text-white border-[#153E35]'
                        : 'bg-white text-[#57534E] border-[#EAE5DF] hover:text-[#1C1917] hover:border-[#153E35]/40'
                    }`}
                  >
                    {domain.label} ({domainCount})
                  </button>
                );
              })}
            </div>

            {/* 25 Clubs Interactive Directory Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {visibleClubsInDomain.map(club => {
                const isSelected = selectedLandingClub === club.name;
                const liveCount = approvedEvents.filter(evt =>
                  eventMatchesClubFilter(evt, club.name)
                ).length;

                return (
                  <button
                    key={club.id}
                    type="button"
                    onClick={() =>
                      setSelectedLandingClub(prev => (prev === club.name ? 'All' : club.name))
                    }
                    className={`text-left p-4 rounded-[20px] border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-2.5 ${
                      isSelected
                        ? 'bg-[#153E35] text-white border-[#153E35] shadow-[0_12px_28px_-12px_rgba(21,62,53,0.55)] -translate-y-0.5'
                        : 'bg-white text-[#1C1917] border-[#EAE5DF] hover:border-[#B54723]/45 hover:shadow-xs'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-bold leading-tight ${
                            isSelected ? 'text-white' : 'text-[#1C1917]'
                          }`}
                        >
                          {club.name}
                        </span>
                        {liveCount > 0 && (
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              isSelected
                                ? 'bg-[#B54723] text-white'
                                : 'bg-[#FAF7F2] text-[#B54723] border border-[#EAE5DF]'
                            }`}
                          >
                            {liveCount} live
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-[11px] leading-snug line-clamp-2 ${
                          isSelected ? 'text-[#DCE8E5]' : 'text-[#57534E]'
                        }`}
                      >
                        {club.fullName !== club.name ? club.fullName : club.tagline}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider ${
                        isSelected ? 'text-[#F5DDD3]' : 'text-[#153E35]'
                      }`}
                    >
                      {club.domain}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Filtered Upcoming Events Preview */}
            <div className="pt-4 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EAE5DF]">
                <div>
                  <h3 className="font-['Fraunces',serif] text-2xl font-bold text-[#1C1917]">
                    {selectedLandingClub === 'All'
                      ? `Featured Verified Campus Events (${approvedEvents.length} Live)`
                      : selectedLandingClub === 'Inter-Club Collaborations'
                      ? `Inter-Club Flagship Collaborations (${landingClubFilteredEvents.length})`
                      : `Events by ${selectedLandingClub} (${landingClubFilteredEvents.length})`}
                  </h3>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    {selectedLandingClub === 'All'
                      ? 'Showing upcoming admin-approved events across Galgotias University.'
                      : 'Filtered live from our shared campus event catalog.'}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  {selectedLandingClub !== 'All' && (
                    <button
                      type="button"
                      onClick={() => setSelectedLandingClub('All')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#EAE5DF] hover:border-[#153E35] text-xs font-semibold text-[#1C1917] cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#B54723]" />
                      <span>Show All {approvedEvents.length} Events</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedModalClub(selectedLandingClub);
                      setSelectedCategory('All');
                      setEventsModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#153E35] hover:bg-[#0F2E27] text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <span>Explore Full Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {landingClubFilteredEvents.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-[#EAE5DF] p-10 text-center space-y-3">
                  <Calendar className="w-8 h-8 text-[#B54723] mx-auto" />
                  <h4 className="font-['Fraunces',serif] text-xl font-bold text-[#1C1917]">
                    New {selectedLandingClub} events are being reviewed
                  </h4>
                  <p className="text-sm text-[#57534E] max-w-md mx-auto">
                    Events submitted by {selectedLandingClub} appear here as soon as our Campus Admin approves their venue NOC &amp; schedule.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedLandingClub('All')}
                      className="px-5 py-2.5 rounded-full bg-white border border-[#EAE5DF] hover:border-[#153E35] text-xs font-semibold text-[#1C1917] cursor-pointer"
                    >
                      View All {approvedEvents.length} Live Events
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenLogin}
                      className="px-5 py-2.5 rounded-full bg-[#B54723] hover:bg-[#9A3B1C] text-white text-xs font-semibold cursor-pointer"
                    >
                      Sign In as Organizer →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(selectedLandingClub === 'All'
                    ? landingClubFilteredEvents.slice(0, 6)
                    : landingClubFilteredEvents
                  ).map(evt => {
                    const lowestPrice = evt.ticketTiers.length
                      ? Math.min(...evt.ticketTiers.map(t => t.price))
                      : 0;
                    const clubBadge = getEventClubBadgeText(evt);

                    return (
                      <article
                        key={evt.id}
                        className="bg-white rounded-[22px] border border-[#EAE5DF] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[#B54723]/40 hover:shadow-[0_16px_34px_-22px_rgba(28,25,23,0.2)]"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          <EditorialImage
                            src={evt.bannerUrl}
                            alt={evt.title}
                            fallbackTitle={evt.title}
                            fallbackGradient={evt.fallbackGradient}
                            className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                          />
                          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                            <span className="px-2.5 py-1 rounded-full bg-[#1C1917]/75 backdrop-blur-xs text-white text-[10px] font-bold uppercase tracking-wider">
                              {evt.category}
                            </span>
                            {evt.isInterClub && (
                              <span className="px-2.5 py-1 rounded-full bg-[#B54723] text-white text-[10px] font-bold uppercase tracking-wider">
                                Inter-Club
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="p-5 flex flex-col justify-between flex-1 space-y-4">
                          <div className="space-y-2.5">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#EAE5DF] text-[11px] font-semibold text-[#153E35] max-w-full">
                              <Users className="w-3 h-3 text-[#B54723] shrink-0" />
                              <span className="truncate">{clubBadge}</span>
                            </div>

                            <h4 className="font-['Fraunces',serif] text-lg font-bold text-[#1C1917] leading-snug">
                              {evt.title}
                            </h4>

                            <div className="space-y-1 text-xs text-[#57534E]">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-[#153E35] shrink-0" />
                                <span className="font-mono">
                                  {formatEventDate(evt.date)} · {evt.time}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin className="w-3.5 h-3.5 text-[#B54723] shrink-0" />
                                <span className="truncate">{evt.venue}</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-3.5 border-t border-[#EAE5DF] flex items-center justify-between gap-3">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-[#57534E] block font-semibold">
                                Pass Entry
                              </span>
                              <span className="text-sm font-bold font-mono text-[#1C1917]">
                                {lowestPrice === 0 ? 'Free' : `₹${lowestPrice}`}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={handleOpenLogin}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B54723] hover:bg-[#9A3B1C] text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <span>Register</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. "WHY USE EVENTHUB?" (3-COLUMN FEATURE GRID) */}
        <section id="about" className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#B54723]">
              WHY CHOOSE US
            </p>
            <h2 className="font-['Fraunces',serif] font-bold text-3xl sm:text-4xl text-[#1C1917] tracking-tight [text-wrap:balance]">
              Why Use EventHub?
            </h2>
            <p className="text-base text-[#57534E] leading-relaxed">
              Built for university communities that expect clarity, safety, and zero last-minute confusion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {FEATURE_CARDS.map(feature => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="bg-white rounded-[22px] border border-[#EAE5DF] overflow-hidden flex flex-col transition-all duration-200 hover:border-[#B54723]/35 hover:shadow-[0_16px_36px_-22px_rgba(28,25,23,0.16)]"
                >
                  <div className="relative">
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <EditorialImage
                        src={feature.image}
                        alt={feature.imageAlt}
                        fallbackTitle={feature.title}
                        fallbackGradient="from-[#153E35] via-[#265448] to-[#B54723]"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {/* Floating Icon Badge */}
                    <div
                      className={`absolute -bottom-6 left-6 w-12 h-12 rounded-2xl ${feature.iconBg} flex items-center justify-center shadow-md ring-4 ring-white`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="pt-10 pb-7 px-6 space-y-2.5 flex-1">
                    <h3 className="font-['Fraunces',serif] text-xl font-bold text-[#1C1917] leading-snug">
                      {feature.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. CAMPUS TESTIMONIALS (3-COLUMN) */}
        <section className="py-20 lg:py-24 border-t border-[#EAE5DF] bg-white/55">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
              <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#153E35]">
                CAMPUS STORIES
              </p>
              <h2 className="font-['Fraunces',serif] font-bold text-3xl sm:text-4xl text-[#1C1917] tracking-tight [text-wrap:balance]">
                Heard Across Campus
              </h2>
              <p className="text-base text-[#57534E] leading-relaxed">
                How students and club coordinators use EventHub to stay connected from registration to check-in.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {TESTIMONIALS.map(item => {
                const initials = item.name
                  .split(' ')
                  .map(part => part[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <figure
                    key={item.name}
                    className="bg-white rounded-[22px] border border-[#EAE5DF] p-7 flex flex-col justify-between space-y-6"
                  >
                    <div className="space-y-4">
                      <Quote className="w-7 h-7 text-[#B54723]/45" aria-hidden="true" />
                      <blockquote className="text-[15px] text-[#1C1917] leading-relaxed">
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                    </div>

                    <figcaption className="pt-5 border-t border-[#EAE5DF] flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-[#153E35] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#1C1917] truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-[#57534E] truncate">
                          {item.role} · {item.org}
                        </div>
                      </div>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. BOTTOM DARK FOREST CTA BANNER */}
        <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-[#153E35] text-white px-7 py-14 sm:px-14 sm:py-16 lg:py-20 overflow-hidden">
            {/* Subtle organic warm accent glow inside banner */}
            <div
              aria-hidden="true"
              className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#B54723]/25 blur-3xl pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-28 -left-20 w-72 h-72 rounded-full bg-[#FAF7F2]/8 blur-3xl pointer-events-none"
            />

            <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold tracking-[0.16em] uppercase text-[#F5DDD3]">
                YOUR CAMPUS JOURNEY STARTS HERE
              </div>

              <h2 className="font-['Fraunces',serif] font-bold text-3xl sm:text-4xl lg:text-5xl text-white leading-[1.15] tracking-tight [text-wrap:balance]">
                From Scattered Posters to One Connected Hub.
              </h2>

              <p className="text-base sm:text-lg text-[#E4ECEA] max-w-xl mx-auto leading-relaxed">
                Explore upcoming admin-approved fests, workshops, and club sessions—or sign in to publish your next campus event.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                <button
                  type="button"
                  onClick={() => setEventsModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#B54723] hover:bg-[#9A3B1C] text-white text-sm sm:text-base font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shadow-[0_10px_24px_-8px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#153E35] focus-visible:ring-white"
                >
                  <span>Browse Events</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleOpenGetStarted}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-transparent hover:bg-white/10 text-white border border-white/35 text-sm sm:text-base font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#153E35] focus-visible:ring-white"
                >
                  <span>Join EventHub</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. CLEAN 4-COLUMN FOOTER */}
      <footer className="border-t border-[#EAE5DF] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Column 1: Brand */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <EventHubLogo size="sm" />
                <div>
                  <div className="font-['Fraunces',serif] font-bold text-lg text-[#1C1917] leading-none">
                    EventHub
                  </div>
                  <div className="text-[11px] font-medium text-[#57534E] mt-1">
                    One Platform. Every Campus Event.
                  </div>
                </div>
              </div>
              <p className="text-sm text-[#57534E] leading-relaxed">
                A unified college and campus event management platform connecting students, club organizers, and administrators.
              </p>
            </div>

            {/* Column 2: Explore */}
            <div className="space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#1C1917]">
                Platform
              </h3>
              <ul className="space-y-2.5 text-sm text-[#57534E]">
                <li>
                  <a href="#home" className="hover:text-[#B54723] transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-[#B54723] transition-colors">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-[#B54723] transition-colors">
                    Why Use EventHub
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setEventsModalOpen(true)}
                    className="hover:text-[#B54723] transition-colors cursor-pointer"
                  >
                    Verified Event Catalog
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Portals */}
            <div className="space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#1C1917]">
                Portals
              </h3>
              <ul className="space-y-2.5 text-sm text-[#57534E]">
                <li>
                  <a href="#for-students" className="hover:text-[#B54723] transition-colors">
                    For Students
                  </a>
                </li>
                <li>
                  <a href="#for-organizers" className="hover:text-[#B54723] transition-colors">
                    For Organizers &amp; Clubs
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleOpenLogin}
                    className="hover:text-[#B54723] transition-colors cursor-pointer"
                  >
                    Admin Governance
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleOpenLogin}
                    className="hover:text-[#B54723] transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Get Started */}
            <div className="space-y-3.5">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#1C1917]">
                Campus Governance
              </h3>
              <ul className="space-y-2.5 text-sm text-[#57534E]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#153E35] shrink-0" />
                  <span>Admin-Reviewed Listings</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#153E35] shrink-0" />
                  <span>Instant Digital QR Passes</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#153E35] shrink-0" />
                  <span>Role-Based Campus Access</span>
                </li>
                <li className="pt-1">
                  <button
                    type="button"
                    onClick={handleOpenGetStarted}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#B54723] hover:text-[#9A3B1C] transition-colors cursor-pointer"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-7 border-t border-[#EAE5DF] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534E]">
            <p>© 2026 EventHub. All rights reserved.</p>
            <p>Galgotias University · Sector 17-A, Yamuna Expressway, Greater Noida</p>
          </div>
        </div>
      </footer>

      {/* VERIFIED EVENTS EXPLORER MODAL (Powered by Shared AppContext Data) */}
      {eventsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/55 backdrop-blur-xs"
          onClick={() => setEventsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="verified-events-modal-title"
        >
          <div
            className="bg-[#FAF7F2] border border-[#EAE5DF] rounded-[24px] shadow-2xl w-full max-w-4xl max-h-[86vh] flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-5 bg-white border-b border-[#EAE5DF] flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#153E35]">
                  Live Campus Schedule
                </p>
                <h3
                  id="verified-events-modal-title"
                  className="font-['Fraunces',serif] text-xl sm:text-2xl font-bold text-[#1C1917] mt-0.5"
                >
                  Upcoming Verified Events ({approvedEvents.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEventsModalOpen(false)}
                aria-label="Close verified events preview"
                className="p-2 rounded-xl border border-[#EAE5DF] text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category & Club Filter Bar */}
            <div className="px-6 py-3.5 bg-white/80 border-b border-[#EAE5DF] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <Filter className="w-3.5 h-3.5 text-[#153E35]" />
                  <span>
                    Showing <strong className="text-[#1C1917]">{filteredModalEvents.length}</strong> of{' '}
                    {approvedEvents.length} verified events
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Filter by Club"
                    value={selectedModalClub}
                    onChange={e => setSelectedModalClub(e.target.value)}
                    className="text-xs font-medium px-3 py-1.5 rounded-xl bg-white border border-[#EAE5DF] text-[#1C1917] focus:outline-none focus:border-[#153E35] cursor-pointer"
                  >
                    <option value="All">All Campus Clubs (25)</option>
                    <option value="Inter-Club Collaborations">Inter-Club Collaborations</option>
                    {CLUB_DOMAINS.map(domain => (
                      <optgroup key={domain.id} label={domain.label}>
                        {GALGOTIAS_CLUBS.filter(c => c.domain === domain.id).map(club => (
                          <option key={club.id} value={club.name}>
                            {club.fullName}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>

                  {(selectedCategory !== 'All' || selectedModalClub !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('All');
                        setSelectedModalClub('All');
                      }}
                      className="text-xs font-semibold text-[#B54723] hover:text-[#9A3B1C] px-2 py-1 cursor-pointer whitespace-nowrap"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                {DISCOVER_CATEGORIES.map(cat => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#153E35] text-white'
                          : 'bg-white border border-[#EAE5DF] text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Event List */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {filteredModalEvents.length === 0 ? (
                <div className="bg-white border border-[#EAE5DF] rounded-[20px] p-10 text-center space-y-2">
                  <Calendar className="w-8 h-8 text-[#B54723] mx-auto" />
                  <p className="font-semibold text-[#1C1917]">No verified events match these filters yet</p>
                  <p className="text-sm text-[#57534E]">
                    Try another club or category, or sign in to submit a new campus event.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredModalEvents.map(evt => {
                    const lowestPrice = evt.ticketTiers.length
                      ? Math.min(...evt.ticketTiers.map(t => t.price))
                      : 0;
                    const remainingSeats = evt.ticketTiers.reduce(
                      (acc, t) => acc + Math.max(0, t.quantity - t.sold),
                      0
                    );
                    const clubBadge = getEventClubBadgeText(evt);

                    return (
                      <div
                        key={evt.id}
                        className="bg-white rounded-[20px] border border-[#EAE5DF] overflow-hidden flex flex-col justify-between"
                      >
                        <div className="h-40 w-full overflow-hidden">
                          <EditorialImage
                            src={evt.bannerUrl}
                            alt={evt.title}
                            fallbackTitle={evt.title}
                            fallbackGradient={evt.fallbackGradient}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-5 flex flex-col justify-between flex-1 space-y-4">
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2 text-xs text-[#57534E]">
                              <span className="font-semibold text-[#153E35]">
                                {evt.category} · Admin Verified
                              </span>
                              <span className="font-mono tabular-nums">
                                {formatEventDate(evt.date)}
                              </span>
                            </div>

                            <h4 className="font-['Fraunces',serif] text-lg font-bold text-[#1C1917] leading-snug">
                              {evt.title}
                            </h4>

                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#EAE5DF] text-[11px] font-semibold text-[#153E35] max-w-full">
                              <Users className="w-3 h-3 text-[#B54723] shrink-0" />
                              <span className="truncate">{clubBadge}</span>
                            </div>

                            <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed">
                              {evt.description}
                            </p>

                            <div className="space-y-1 pt-1 text-xs text-[#57534E]">
                              <div className="flex items-center gap-2">
                                <MapPin className="w-3.5 h-3.5 text-[#B54723] shrink-0" />
                                <span className="truncate">{evt.venue}</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-3.5 border-t border-[#EAE5DF] flex items-center justify-between gap-3">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] font-mono tabular-nums">
                              <Ticket className="w-3.5 h-3.5 text-[#B54723]" />
                              <span>
                                {lowestPrice === 0 ? 'Free Pass' : `From ₹${lowestPrice}`}
                              </span>
                              <span className="text-[#57534E] font-sans font-normal">
                                · {remainingSeats} left
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setEventsModalOpen(false);
                                handleOpenLogin();
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#B54723] hover:bg-[#9A3B1C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <span>Register</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
