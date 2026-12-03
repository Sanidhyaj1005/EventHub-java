import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Plus,
  Trash2,
  ShieldCheck,
  Upload,
  FileText,
  CheckCircle2,
  Building2,
  MapPin,
  Ticket,
  AlertCircle,
  Search,
  ChevronDown,
  Users,
  Check,
} from 'lucide-react';
import { OrganizerEventItem, OrganizerTicketTierDraft } from './OrganizerEventDetailsModal';
import { useApp } from '../../../context/AppContext';
import {
  CLUB_DOMAINS,
  GALGOTIAS_CLUBS,
  EDITORIAL_PHOTO_PRESETS,
  GU_CAMPUS_ADDRESS,
} from '../../../data/clubsAndEvents';

interface OrganizerEventFormModalProps {
  isOpen: boolean;
  eventToEdit: OrganizerEventItem | null;
  onClose: () => void;
  onSave: (eventData: Partial<OrganizerEventItem>, asDraft?: boolean) => void;
}

const CATEGORIES = [
  'Technology',
  'Business',
  'Marketing',
  'Management',
  'Literature',
  'Social Impact',
  'Cultural & Arts',
  'Gaming & Tech',
  'Music & Arts',
  'Cultural & Dance',
  'Fashion',
  'Inter-Club Flagship',
];

export const OrganizerEventFormModal: React.FC<OrganizerEventFormModalProps> = ({
  isOpen,
  eventToEdit,
  onClose,
  onSave,
}) => {
  const { currentUser } = useApp();

  // Section 1: Organizer & Club Identity
  const [organizerFullName, setOrganizerFullName] = useState('');
  const [selectedClubId, setSelectedClubId] = useState('club-technojam');
  const [clubDepartment, setClubDepartment] = useState('TechnoJam');
  const [clubDropdownOpen, setClubDropdownOpen] = useState(false);
  const [clubSearchQuery, setClubSearchQuery] = useState('');
  const [collaboratingClubs, setCollaboratingClubs] = useState<string[]>([]);
  const [collabDropdownOpen, setCollabDropdownOpen] = useState(false);
  const [collabSearchQuery, setCollabSearchQuery] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [departmentAddress, setDepartmentAddress] = useState('');

  const clubPickerRef = useRef<HTMLDivElement>(null);
  const collabPickerRef = useRef<HTMLDivElement>(null);

  // Section 2: Complete Venue & Event Details
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Technology');
  const [description, setDescription] = useState('');
  const [venue, setVenue] = useState('');
  const [address, setAddress] = useState(GU_CAMPUS_ADDRESS);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [capacity, setCapacity] = useState(300);
  const [imageUrl, setImageUrl] = useState(EDITORIAL_PHOTO_PRESETS[0].url);
  const [fallbackGradient, setFallbackGradient] = useState(EDITORIAL_PHOTO_PRESETS[0].gradient);
  const [ticketTiers, setTicketTiers] = useState<OrganizerTicketTierDraft[]>([
    {
      name: 'GU Student Pass',
      price: 0,
      quantity: 300,
      description: 'Verified Galgotias University student pass',
    },
  ]);

  // Section 3: Legitimacy & Legal Verification
  const [facultyCoordinatorName, setFacultyCoordinatorName] = useState('');
  const [nocReferenceId, setNocReferenceId] = useState('');
  const [supportingDocName, setSupportingDocName] = useState('');
  const [supportingDocUrl, setSupportingDocUrl] = useState<string | undefined>(undefined);
  const [supportingDocType, setSupportingDocType] = useState<'image' | 'pdf'>('pdf');
  const [legalDeclarationAccepted, setLegalDeclarationAccepted] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (clubPickerRef.current && !clubPickerRef.current.contains(e.target as Node)) {
        setClubDropdownOpen(false);
      }
      if (collabPickerRef.current && !collabPickerRef.current.contains(e.target as Node)) {
        setCollabDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const filteredOrganizingClubs = useMemo(() => {
    const q = clubSearchQuery.trim().toLowerCase();
    if (!q) return GALGOTIAS_CLUBS;
    return GALGOTIAS_CLUBS.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q)
    );
  }, [clubSearchQuery]);

  const filteredCollabClubs = useMemo(() => {
    const q = collabSearchQuery.trim().toLowerCase();
    return GALGOTIAS_CLUBS.filter(c => {
      if (c.name === clubDepartment) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q)
      );
    });
  }, [collabSearchQuery, clubDepartment]);

  const selectedClubObj = useMemo(
    () =>
      GALGOTIAS_CLUBS.find(c => c.id === selectedClubId || c.name === clubDepartment) ||
      GALGOTIAS_CLUBS[0],
    [selectedClubId, clubDepartment]
  );

  useEffect(() => {
    if (!isOpen) return;

    const findMatchingClub = (nameOrId?: string) => {
      if (!nameOrId) return GALGOTIAS_CLUBS.find(c => c.name === 'TechnoJam') || GALGOTIAS_CLUBS[0];
      const lower = nameOrId.toLowerCase();
      return (
        GALGOTIAS_CLUBS.find(
          c =>
            c.id === nameOrId ||
            c.name.toLowerCase() === lower ||
            lower.includes(c.name.toLowerCase()) ||
            c.fullName.toLowerCase().includes(lower)
        ) || GALGOTIAS_CLUBS[0]
      );
    };

    if (eventToEdit) {
      const v = eventToEdit.verification;
      const matchedClub = findMatchingClub(
        eventToEdit.clubId || eventToEdit.clubName || v?.clubDepartment || currentUser.organization
      );
      setSelectedClubId(matchedClub.id);
      setClubDepartment(matchedClub.name);
      setCollaboratingClubs(
        (eventToEdit.collaboratingClubs || []).filter(c => c !== matchedClub.name)
      );
      setOrganizerFullName(v?.organizerFullName || currentUser.name || '');
      setOfficialEmail(
        v?.officialEmail || currentUser.email || 'organizer@galgotiasuniversity.edu.in'
      );
      setPhoneNumber(v?.phoneNumber || currentUser.phone || '+91 98765 12340');
      setDepartmentAddress(
        v?.departmentAddress || 'C-Block Student Activities Office, Galgotias University'
      );

      setTitle(eventToEdit.name);
      setCategory(eventToEdit.category);
      setDescription(eventToEdit.description);
      setVenue(eventToEdit.venue);
      setAddress(eventToEdit.address || GU_CAMPUS_ADDRESS);
      setDate(eventToEdit.rawDate || '');
      setTime(eventToEdit.time || '10:00');
      setCapacity(eventToEdit.totalCapacity || 300);
      setImageUrl(eventToEdit.imageUrl || EDITORIAL_PHOTO_PRESETS[0].url);
      setFallbackGradient(eventToEdit.fallbackGradient || EDITORIAL_PHOTO_PRESETS[0].gradient);
      setTicketTiers(
        eventToEdit.ticketTiers && eventToEdit.ticketTiers.length > 0
          ? eventToEdit.ticketTiers
          : [
              {
                name: 'GU Student Pass',
                price: 0,
                quantity: eventToEdit.totalCapacity || 300,
                description: 'Standard campus attendee pass',
              },
            ]
      );

      setFacultyCoordinatorName(v?.facultyCoordinatorName || '');
      setNocReferenceId(v?.nocReferenceId || '');
      setSupportingDocName(v?.supportingDocName || '');
      setSupportingDocUrl(v?.supportingDocUrl);
      setSupportingDocType(v?.supportingDocType || 'pdf');
      setLegalDeclarationAccepted(Boolean(v?.legalDeclarationAccepted));
    } else {
      const matchedDefault = findMatchingClub(currentUser.organization);
      setSelectedClubId(matchedDefault.id);
      setClubDepartment(matchedDefault.name);
      setCollaboratingClubs([]);
      setOrganizerFullName(currentUser.name || '');
      setOfficialEmail(
        currentUser.email?.includes('galgotias')
          ? currentUser.email
          : 'rahul.sharma@galgotiasuniversity.edu.in'
      );
      setPhoneNumber(currentUser.phone || '+91 98765 12340');
      setDepartmentAddress('Room 204, C-Block, Galgotias University, Sector 17-A, Greater Noida');

      setTitle('');
      setCategory('Technology');
      setDescription('');
      setVenue('');
      setAddress(GU_CAMPUS_ADDRESS);
      setDate('');
      setTime('10:00');
      setCapacity(300);
      setImageUrl(EDITORIAL_PHOTO_PRESETS[0].url);
      setFallbackGradient(EDITORIAL_PHOTO_PRESETS[0].gradient);
      setTicketTiers([
        {
          name: 'GU Student Pass',
          price: 0,
          quantity: 250,
          description: 'Complimentary entry for Galgotias University students with ID',
        },
        {
          name: 'VIP / External Delegate',
          price: 299,
          quantity: 50,
          description: 'Priority seating and workshop kit',
        },
      ]);

      setFacultyCoordinatorName('');
      setNocReferenceId('');
      setSupportingDocName('');
      setSupportingDocUrl(undefined);
      setSupportingDocType('pdf');
      setLegalDeclarationAccepted(false);
    }
    setClubSearchQuery('');
    setCollabSearchQuery('');
    setClubDropdownOpen(false);
    setCollabDropdownOpen(false);
    setErrorMsg(null);
  }, [eventToEdit, isOpen, currentUser]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    setSupportingDocName(file.name);
    setSupportingDocType(isPdf ? 'pdf' : 'image');

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSupportingDocUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddTier = () => {
    if (ticketTiers.length >= 4) return;
    setTicketTiers(prev => [
      ...prev,
      {
        name: '',
        price: 199,
        quantity: 100,
        description: '',
      },
    ]);
  };

  const handleUpdateTier = (
    idx: number,
    field: keyof OrganizerTicketTierDraft,
    value: string | number
  ) => {
    setTicketTiers(prev =>
      prev.map((tier, i) => (i === idx ? { ...tier, [field]: value } : tier))
    );
  };

  const handleRemoveTier = (idx: number) => {
    if (ticketTiers.length <= 1) return;
    setTicketTiers(prev => prev.filter((_, i) => i !== idx));
  };

  const validate = () => {
    // 1. Organizer & Club Identity
    if (!organizerFullName.trim()) {
      setErrorMsg('Please enter the Organizer Full Name.');
      return false;
    }
    if (!clubDepartment.trim()) {
      setErrorMsg('Please enter your Club or Department Name.');
      return false;
    }
    if (!officialEmail.trim() || !officialEmail.includes('@') || !officialEmail.includes('.')) {
      setErrorMsg('Please enter a valid Official GU Email address.');
      return false;
    }
    if (!phoneNumber.trim() || phoneNumber.trim().length < 8) {
      setErrorMsg('Please provide a valid Organizer Phone Number.');
      return false;
    }
    if (!departmentAddress.trim()) {
      setErrorMsg('Please enter your Department / Office Address on campus.');
      return false;
    }

    // 2. Venue & Event Details
    if (!title.trim() || !description.trim() || !venue.trim() || !address.trim() || !date) {
      setErrorMsg('Please complete all required Event Title, Description, Venue, Address, and Date fields.');
      return false;
    }

    const selectedDate = new Date(`${date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today && !eventToEdit) {
      setErrorMsg('Event date cannot be in the past. Please choose an upcoming campus date.');
      return false;
    }

    if (Number(capacity) < 10) {
      setErrorMsg('Seat capacity must be at least 10.');
      return false;
    }

    const invalidTier = ticketTiers.find(
      t => !t.name.trim() || Number(t.price) < 0 || Number(t.quantity) < 1
    );
    if (invalidTier) {
      setErrorMsg('Every ticket tier must have a tier name, valid price (₹0 or above), and at least 1 seat.');
      return false;
    }

    // 3. Legitimacy & Legal Verification
    if (!facultyCoordinatorName.trim()) {
      setErrorMsg('Faculty Coordinator Name is required for Galgotias University approval.');
      return false;
    }
    if (!nocReferenceId.trim()) {
      setErrorMsg('Campus NOC / Dean Approval Reference ID is required (e.g., GU-NOC-2026-104).');
      return false;
    }
    if (!supportingDocName.trim()) {
      setErrorMsg('Please upload a Supporting Document (Permission Letter / ID Proof in PDF or Image format).');
      return false;
    }
    if (!legalDeclarationAccepted) {
      setErrorMsg('You must check the mandatory Legal & Safety Declaration before submitting for Admin approval.');
      return false;
    }

    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!validate()) return;

    const totalTierSeats = ticketTiers.reduce((sum, t) => sum + (Number(t.quantity) || 0), 0);
    const resolvedCapacity = Math.max(Number(capacity) || 0, totalTierSeats);
    const allClubNames =
      collaboratingClubs.length > 0
        ? [clubDepartment, ...collaboratingClubs.filter(c => c !== clubDepartment)]
        : undefined;
    const isInterClub = Boolean(allClubNames && allClubNames.length > 1);

    onSave(
      {
        id: eventToEdit?.id,
        name: title.trim(),
        description: description.trim(),
        date,
        rawDate: date,
        time,
        venue: venue.trim(),
        address: address.trim(),
        category,
        totalCapacity: resolvedCapacity,
        imageUrl: imageUrl.trim() || EDITORIAL_PHOTO_PRESETS[0].url,
        fallbackGradient,
        clubId: selectedClubObj.id,
        clubName: clubDepartment.trim(),
        collaboratingClubs: allClubNames,
        isInterClub,
        ticketTiers: ticketTiers.map(t => ({
          ...t,
          name: t.name.trim(),
          price: Math.max(0, Number(t.price) || 0),
          quantity: Math.max(1, Number(t.quantity) || 1),
          description: t.description.trim() || 'Campus event pass',
        })),
        verification: {
          organizerFullName: organizerFullName.trim(),
          clubDepartment: isInterClub && allClubNames ? allClubNames.join(' + ') : clubDepartment.trim(),
          officialEmail: officialEmail.trim(),
          phoneNumber: phoneNumber.trim(),
          departmentAddress: departmentAddress.trim(),
          facultyCoordinatorName: facultyCoordinatorName.trim(),
          nocReferenceId: nocReferenceId.trim().toUpperCase(),
          supportingDocName: supportingDocName.trim(),
          supportingDocUrl,
          supportingDocType,
          legalDeclarationAccepted,
          submittedAt: new Date().toISOString(),
        },
      },
      false
    );
    onClose();
  };

  const toggleCollaboratingClub = (clubName: string) => {
    setCollaboratingClubs(prev =>
      prev.includes(clubName) ? prev.filter(c => c !== clubName) : [...prev, clubName]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/55 backdrop-blur-xs animate-in fade-in duration-150">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-[#EAE5DF] shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#EAE5DF] flex items-center justify-between bg-[#FAF7F2] shrink-0">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#153E35]">
              Galgotias University · Event Verification Portal
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-[#1C1917] mt-0.5">
              {eventToEdit ? 'Edit & Resubmit Event for Verification' : 'Submit New Campus Event'}
            </h3>
            <p className="text-xs text-[#57534E] mt-0.5">
              Submissions enter <strong className="text-[#B54723]">Pending Approval</strong> and require Admin verification before appearing in Student Discover.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="p-2 text-[#57534E] hover:text-[#1C1917] rounded-xl hover:bg-white border border-transparent hover:border-[#EAE5DF] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Validation Error Alert */}
        {errorMsg && (
          <div className="mx-6 mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 font-medium flex items-start gap-2.5 shrink-0">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Scrollable 3-Section Form Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* SECTION 1: ORGANIZER & CLUB IDENTITY */}
          <section className="space-y-4 p-5 rounded-2xl bg-[#FAF7F2]/75 border border-[#EAE5DF]">
            <div className="flex items-center gap-2 border-b border-[#EAE5DF] pb-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#153E35] text-white flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                  1. Organizer &amp; Club Identity
                </h4>
                <p className="text-[11px] text-[#57534E]">
                  Verified identity details reviewed by the Galgotias University Admin team.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Organizer Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={organizerFullName}
                  onChange={e => setOrganizerFullName(e.target.value)}
                  placeholder="e.g. Ananya Verma"
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                />
              </div>

              {/* Searchable Organizing Club Dropdown (All 25 Galgotias University Clubs) */}
              <div ref={clubPickerRef} className="relative">
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Organizing Club (25 GU Clubs) *
                </label>
                <button
                  type="button"
                  onClick={() => setClubDropdownOpen(prev => !prev)}
                  className="w-full text-left text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] hover:border-[#153E35] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723] flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="truncate font-semibold text-[#1C1917]">
                    {selectedClubObj.fullName}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#57534E] shrink-0" />
                </button>

                {clubDropdownOpen && (
                  <div className="absolute z-30 mt-1.5 w-full bg-white rounded-2xl border border-[#EAE5DF] shadow-xl overflow-hidden">
                    <div className="p-2.5 border-b border-[#EAE5DF] bg-[#FAF7F2]">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#57534E] absolute left-2.5 top-2" />
                        <input
                          type="text"
                          value={clubSearchQuery}
                          onChange={e => setClubSearchQuery(e.target.value)}
                          placeholder="Search all 25 Galgotias clubs..."
                          className="w-full text-xs pl-8 pr-3 py-1.5 bg-white rounded-lg border border-[#EAE5DF] focus:outline-none focus:border-[#153E35]"
                        />
                      </div>
                    </div>

                    <div className="max-h-56 overflow-y-auto p-1.5 space-y-2">
                      {CLUB_DOMAINS.map(domain => {
                        const domainClubs = filteredOrganizingClubs.filter(
                          c => c.domain === domain.id
                        );
                        if (domainClubs.length === 0) return null;
                        return (
                          <div key={domain.id}>
                            <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#153E35] bg-[#FAF7F2] rounded-md">
                              {domain.label}
                            </div>
                            <div className="mt-1 space-y-0.5">
                              {domainClubs.map(club => {
                                const isPicked = club.id === selectedClubObj.id;
                                return (
                                  <button
                                    key={club.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedClubId(club.id);
                                      setClubDepartment(club.name);
                                      setCollaboratingClubs(prev =>
                                        prev.filter(c => c !== club.name)
                                      );
                                      setClubDropdownOpen(false);
                                      setClubSearchQuery('');
                                    }}
                                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                                      isPicked
                                        ? 'bg-[#153E35] text-white font-semibold'
                                        : 'hover:bg-[#FAF7F2] text-[#1C1917]'
                                    }`}
                                  >
                                    <span className="truncate">{club.fullName}</span>
                                    {isPicked && <Check className="w-3.5 h-3.5 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                      {filteredOrganizingClubs.length === 0 && (
                        <p className="text-xs text-[#57534E] text-center py-4">
                          No matching Galgotias University club found.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Collaborating Clubs Multi-Select Picker (For Inter-Club Events) */}
              <div ref={collabPickerRef} className="sm:col-span-2 relative space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#1C1917] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#B54723]" />
                    <span>Collaborating Clubs (Optional — for Inter-Club Events)</span>
                  </label>
                  {collaboratingClubs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCollaboratingClubs([])}
                      className="text-[11px] font-semibold text-[#B54723] hover:text-[#9A3B1C] cursor-pointer"
                    >
                      Clear ({collaboratingClubs.length})
                    </button>
                  )}
                </div>

                {/* Selected Collaborating Club Tags */}
                {collaboratingClubs.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#153E35] text-white text-[11px] font-semibold">
                      Lead: {clubDepartment}
                    </span>
                    {collaboratingClubs.map(clubName => (
                      <span
                        key={clubName}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#B54723]/35 text-[#B54723] text-[11px] font-semibold"
                      >
                        <span>× {clubName}</span>
                        <button
                          type="button"
                          onClick={() => toggleCollaboratingClub(clubName)}
                          aria-label={`Remove ${clubName}`}
                          className="hover:text-[#1C1917] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setCollabDropdownOpen(prev => !prev)}
                  className="w-full text-left text-xs px-3.5 py-2 bg-white rounded-xl border border-[#EAE5DF] hover:border-[#B54723] text-[#57534E] flex items-center justify-between cursor-pointer"
                >
                  <span>
                    {collaboratingClubs.length === 0
                      ? 'Tag co-organizing campus clubs for Inter-Club Flagship events...'
                      : `${collaboratingClubs.length} collaborating club${
                          collaboratingClubs.length > 1 ? 's' : ''
                        } tagged — click to add or remove`}
                  </span>
                  <ChevronDown className="w-4 h-4 shrink-0" />
                </button>

                {collabDropdownOpen && (
                  <div className="absolute z-30 mt-1 w-full bg-white rounded-2xl border border-[#EAE5DF] shadow-xl overflow-hidden">
                    <div className="p-2.5 border-b border-[#EAE5DF] bg-[#FAF7F2]">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#57534E] absolute left-2.5 top-2" />
                        <input
                          type="text"
                          value={collabSearchQuery}
                          onChange={e => setCollabSearchQuery(e.target.value)}
                          placeholder="Filter collaborating clubs..."
                          className="w-full text-xs pl-8 pr-3 py-1.5 bg-white rounded-lg border border-[#EAE5DF] focus:outline-none focus:border-[#B54723]"
                        />
                      </div>
                    </div>
                    <div className="max-h-48 overflow-y-auto p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {filteredCollabClubs.map(club => {
                        const isChecked = collaboratingClubs.includes(club.name);
                        return (
                          <button
                            key={club.id}
                            type="button"
                            onClick={() => toggleCollaboratingClub(club.name)}
                            className={`text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                              isChecked
                                ? 'bg-[#FAF7F2] text-[#B54723] font-semibold border border-[#B54723]/30'
                                : 'hover:bg-[#FAF7F2] text-[#1C1917] border border-transparent'
                            }`}
                          >
                            <span className="truncate">{club.fullName}</span>
                            {isChecked && <Check className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Official GU Email *
                </label>
                <input
                  type="email"
                  required
                  value={officialEmail}
                  onChange={e => setOfficialEmail(e.target.value)}
                  placeholder="name@galgotiasuniversity.edu.in"
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Department / Office Address *
                </label>
                <input
                  type="text"
                  required
                  value={departmentAddress}
                  onChange={e => setDepartmentAddress(e.target.value)}
                  placeholder="e.g. Room 204, C-Block, Galgotias University, Greater Noida"
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                />
              </div>
            </div>
          </section>

          {/* SECTION 2: COMPLETE VENUE & EVENT DETAILS */}
          <section className="space-y-4 p-5 rounded-2xl bg-[#FAF7F2]/75 border border-[#EAE5DF]">
            <div className="flex items-center gap-2 border-b border-[#EAE5DF] pb-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#B54723] text-white flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                  2. Complete Venue, Schedule &amp; Ticket Tiers (₹)
                </h4>
                <p className="text-[11px] text-[#57534E]">
                  Exact block, auditorium or lab location plus seat capacity and pass pricing.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Hack'em Hex 2026 — 8-Hour AI & Full-Stack Hackathon"
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Seat Capacity *
                </label>
                <input
                  type="number"
                  min={10}
                  required
                  value={capacity}
                  onChange={e => setCapacity(parseInt(e.target.value, 10) || 100)}
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Event Date *
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Start Time *
                </label>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Specific Block / Venue Name *
                </label>
                <input
                  type="text"
                  required
                  value={venue}
                  onChange={e => setVenue(e.target.value)}
                  placeholder="e.g. A-Block Main Auditorium, Galgotias University, Greater Noida"
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Full Campus / Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder={GU_CAMPUS_ADDRESS}
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Event Description &amp; Agenda *
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Describe keynote sessions, eligibility, hackathon tracks, and campus entry guidelines..."
                  className="w-full text-xs p-3 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723] resize-none"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-semibold text-[#1C1917]">
                  Editorial Cover Photography (Unsplash)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {EDITORIAL_PHOTO_PRESETS.map(preset => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setImageUrl(preset.url);
                        setFallbackGradient(preset.gradient);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        imageUrl === preset.url
                          ? 'bg-[#153E35] text-white'
                          : 'bg-white border border-[#EAE5DF] text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full text-[11px] px-3.5 py-2 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#B54723]/20 focus:border-[#B54723] font-mono"
                />
              </div>
            </div>

            {/* Ticket Tiers in INR */}
            <div className="pt-3 border-t border-[#EAE5DF] space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#1C1917] flex items-center gap-1.5">
                  <Ticket className="w-3.5 h-3.5 text-[#B54723]" />
                  <span>Ticket Tiers (₹ — Set ₹0 for Free Pass) *</span>
                </label>
                {ticketTiers.length < 4 && (
                  <button
                    type="button"
                    onClick={handleAddTier}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#EAE5DF] hover:border-[#153E35] text-[11px] font-semibold text-[#153E35] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Tier</span>
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {ticketTiers.map((tier, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-white border border-[#EAE5DF] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                  >
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        required
                        value={tier.name}
                        onChange={e => handleUpdateTier(idx, 'name', e.target.value)}
                        placeholder="Tier Name (e.g. Student Pass)"
                        className="w-full text-xs px-3 py-2 rounded-lg border border-[#EAE5DF] focus:outline-none focus:border-[#B54723]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <div className="relative">
                        <span className="absolute left-2.5 top-2 text-xs text-[#57534E] font-mono">
                          ₹
                        </span>
                        <input
                          type="number"
                          min={0}
                          required
                          value={tier.price}
                          onChange={e =>
                            handleUpdateTier(idx, 'price', Math.max(0, Number(e.target.value) || 0))
                          }
                          placeholder="0"
                          className="w-full text-xs pl-6 pr-2 py-2 rounded-lg border border-[#EAE5DF] font-mono focus:outline-none focus:border-[#B54723]"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="number"
                        min={1}
                        required
                        value={tier.quantity}
                        onChange={e =>
                          handleUpdateTier(
                            idx,
                            'quantity',
                            Math.max(1, parseInt(e.target.value, 10) || 1)
                          )
                        }
                        placeholder="Seats"
                        className="w-full text-xs px-2.5 py-2 rounded-lg border border-[#EAE5DF] font-mono focus:outline-none focus:border-[#B54723]"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={tier.description}
                        onChange={e => handleUpdateTier(idx, 'description', e.target.value)}
                        placeholder="Short perks"
                        className="w-full text-xs px-2.5 py-2 rounded-lg border border-[#EAE5DF] focus:outline-none focus:border-[#B54723]"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        disabled={ticketTiers.length <= 1}
                        onClick={() => handleRemoveTier(idx)}
                        aria-label="Remove ticket tier"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 3: LEGITIMACY & LEGAL VERIFICATION */}
          <section className="space-y-4 p-5 rounded-2xl bg-[#FAF7F2] border border-[#153E35]/20">
            <div className="flex items-center gap-2 border-b border-[#EAE5DF] pb-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#153E35] text-white flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#153E35]">
                  3. Legitimacy &amp; Legal Verification
                </h4>
                <p className="text-[11px] text-[#57534E]">
                  Required university authorization before Admin can approve and publish this event.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Faculty Coordinator Name *
                </label>
                <input
                  type="text"
                  required
                  value={facultyCoordinatorName}
                  onChange={e => setFacultyCoordinatorName(e.target.value)}
                  placeholder="e.g. Prof. Arvind Kumar (SCSE)"
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#153E35]/20 focus:border-[#153E35]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                  Campus NOC / Dean Approval Reference ID *
                </label>
                <input
                  type="text"
                  required
                  value={nocReferenceId}
                  onChange={e => setNocReferenceId(e.target.value)}
                  placeholder="e.g. GU-NOC-2026-104"
                  className="w-full text-xs px-3.5 py-2.5 bg-white rounded-xl border border-[#EAE5DF] focus:outline-none focus:ring-2 focus:ring-[#153E35]/20 focus:border-[#153E35] font-mono uppercase"
                />
              </div>
            </div>

            {/* Supporting Document Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#1C1917]">
                Supporting Document Upload (PDF / Image — Permission Letter or ID Proof) *
              </label>

              <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border-2 border-dashed border-[#D6CEC5] bg-white hover:border-[#B54723] transition-colors cursor-pointer">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-[#EAE5DF] flex items-center justify-center text-[#B54723] shrink-0">
                    {supportingDocName ? (
                      <FileText className="w-5 h-5 text-[#153E35]" />
                    ) : (
                      <Upload className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1C1917] truncate">
                      {supportingDocName || 'Click to upload Permission Letter / Faculty NOC / ID Proof'}
                    </div>
                    <div className="text-[11px] text-[#57534E]">
                      {supportingDocName
                        ? `${supportingDocType.toUpperCase()} attached and ready for Admin inspection`
                        : 'Supports PDF, PNG, JPG (max 5 MB)'}
                    </div>
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#EAE5DF] text-[11px] font-semibold text-[#1C1917] whitespace-nowrap self-start sm:self-center">
                  {supportingDocName ? 'Replace File' : 'Browse File'}
                </span>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {supportingDocUrl && supportingDocType === 'image' && (
                <div className="mt-2 p-2 bg-white rounded-xl border border-[#EAE5DF] inline-flex items-center gap-3">
                  <img
                    src={supportingDocUrl}
                    alt="Uploaded supporting document preview"
                    className="w-16 h-12 object-cover rounded-lg border border-[#EAE5DF]"
                  />
                  <span className="text-[11px] text-[#153E35] font-semibold flex items-center gap-1 pr-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Image preview ready for Admin review
                  </span>
                </div>
              )}
            </div>

            {/* Mandatory Legal & Safety Declaration Checkbox */}
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#EAE5DF] cursor-pointer">
              <input
                type="checkbox"
                checked={legalDeclarationAccepted}
                onChange={e => setLegalDeclarationAccepted(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-[#D6CEC5] text-[#153E35] focus:ring-[#153E35] shrink-0 cursor-pointer"
              />
              <span className="text-xs text-[#1C1917] leading-relaxed">
                <strong>Mandatory Legal &amp; Safety Declaration *:</strong> I confirm this event
                has valid university venue permission, follows all safety &amp; legal guidelines,
                and all submitted details are authentic.
              </span>
            </label>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#FAF7F2] border-t border-[#EAE5DF] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-semibold text-[#57534E] bg-white border border-[#EAE5DF] rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 text-xs font-semibold text-white bg-[#B54723] hover:bg-[#9A3B1C] rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Submit for Admin Approval</span>
          </button>
        </div>
      </form>
    </div>
  );
};
