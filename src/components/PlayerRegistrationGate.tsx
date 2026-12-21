import React, { useState } from 'react';
import { ArrowRight, MapPin, User } from 'lucide-react';
import { PlayerGender, PlayerProfile } from '../game/types';
import { CreatorCreditFooter } from './CreatorCreditFooter';
import { KhmerInscription } from './KhmerInscription';
import { KhmerTitleLockup } from './KhmerTitleLockup';
import { PWAInstallButton } from './PWAInstallButton';

const CAMBODIA_PROVINCES = [
  'រាជធានីភ្នំពេញ',
  'ខេត្តសៀមរាប',
  'ខេត្តបាត់ដំបង',
  'ខេត្តកំពត',
  'ខេត្តកំពង់ចាម',
  'ខេត្តកំពង់ធំ',
  'ខេត្តកណ្តាល',
  'ខេត្តកោះកុង',
  'ខេត្តក្រចេះ',
  'ខេត្តមណ្ឌលគិរី',
  'ខេត្តព្រះវិហារ',
  'ខេត្តព្រៃវែង',
  'ខេត្តពោធិ៍សាត់',
  'ខេត្តរតនគិរី',
  'ខេត្តព្រះសីហនុ',
  'ខេត្តស្ទឹងត្រែង',
  'ខេត្តស្វាយរៀង',
  'ខេត្តតាកែវ',
  'ខេត្តឧត្តរមានជ័យ',
  'ខេត្តកែប',
  'ខេត្តប៉ៃលិន',
  'ខេត្តត្បូងឃ្មុំ',
  'ខេត្តបន្ទាយមានជ័យ',
  'ខេត្តកំពង់ស្ពឺ',
  'ខេត្តកំពង់ឆ្នាំង',
  'ផ្សេងៗ',
];

const GENDERS: PlayerGender[] = ['ប្រុស', 'ស្រី', 'ផ្សេងៗ'];

interface PlayerRegistrationGateProps {
  initialProfile?: PlayerProfile | null;
  onCancel?: () => void;
  onSubmit: (profile: PlayerProfile) => void;
}

export const PlayerRegistrationGate: React.FC<PlayerRegistrationGateProps> = ({
  initialProfile,
  onCancel,
  onSubmit,
}) => {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [gender, setGender] = useState<PlayerGender | ''>(initialProfile?.gender ?? '');
  const [selectedProvince, setSelectedProvince] = useState<string>(() => {
    if (!initialProfile?.location) return '';
    return CAMBODIA_PROVINCES.includes(initialProfile.location)
      ? initialProfile.location
      : 'ផ្សេងៗ';
  });
  const [customLocation, setCustomLocation] = useState<string>(() => {
    if (!initialProfile?.location) return '';
    return CAMBODIA_PROVINCES.includes(initialProfile.location)
      ? ''
      : initialProfile.location;
  });
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError('សូមបញ្ចូលឈ្មោះរបស់អ្នកឱ្យបានត្រឹមត្រូវ។');
      return;
    }
    if (!gender) {
      setError('សូមជ្រើសរើសភេទ។');
      return;
    }
    const finalLocation =
      selectedProvince === 'ផ្សេងៗ' ? customLocation.trim() : selectedProvince.trim();
    if (!finalLocation) {
      setError('សូមជ្រើសរើស ឬបញ្ចូលទីតាំងរបស់អ្នក។');
      return;
    }

    setError(null);
    onSubmit({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      gender,
      location: finalLocation,
      registeredAt: new Date().toISOString(),
    });
  };

  return (
    <div className="relative z-30 flex h-full w-full flex-col justify-between overflow-y-auto no-scrollbar safe-pt safe-pb safe-px px-5 py-6 sm:px-12 sm:py-9">
      <div className="flex w-full max-w-[1160px] mx-auto justify-end pb-2">
        <PWAInstallButton />
      </div>
      <div className="flex flex-1 flex-col lg:flex-row items-center justify-center lg:justify-between gap-8 lg:gap-12 my-auto max-w-[1160px] w-full mx-auto">
        {/* Left serene branding over open sky */}
        <div className="hidden lg:flex flex-col items-start max-w-[460px]">
          <KhmerTitleLockup />
        </div>

        {/* Registration card — strictly Name, Gender, Location ONLY */}
        <div className="w-full max-w-[440px] rounded-2xl border border-[#f2be63]/28 bg-[#0c1523]/90 p-6 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.58)]">
          {/* Compact title on mobile/tablet */}
          <div className="mb-4 flex items-center gap-3 lg:hidden">
            <h1 className="font-moul text-xl text-[#f7e8c8]">អក្សរចង្កៀង</h1>
            <span className="text-xs font-semibold tracking-wider text-[#f2be63]">
              AKSAR LANTERN
            </span>
          </div>

          <h2 className="font-moul text-lg sm:text-xl text-[#f7e8c8] leading-snug">
            ចុះឈ្មោះចូលលេងសាកល្បង
          </h2>
          <p className="mt-1.5 text-xs sm:text-[13px] text-[#b9c4d6] font-khmer leading-relaxed">
            សូមបំពេញឈ្មោះ ភេទ និងទីតាំង ដើម្បីចូលប្រើប្រាស់កម្មវិធី។ មិនទាមទារ Telegram, Gmail ឬលេខទូរសព្ទឡើយ។
          </p>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4" noValidate>
            {/* 1. Name */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-name"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#f2be63] font-khmer"
              >
                <User className="h-3.5 w-3.5" />
                <span>ឈ្មោះ</span>
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="បញ្ចូលឈ្មោះរបស់អ្នក..."
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                className="h-11 w-full rounded-xl border border-white/14 bg-[#142136]/90 px-3.5 text-sm text-[#fff8eb] placeholder:text-[#7c8ca3] font-khmer focus:border-[#f2be63] focus:outline-none focus:ring-2 focus:ring-[#f2be63]/30"
              />
            </div>

            {/* 2. Gender */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#f2be63] font-khmer">ភេទ</span>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="ភេទ">
                {GENDERS.map((g) => {
                  const active = gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setGender(g);
                        if (error) setError(null);
                      }}
                      className={`h-11 rounded-xl border text-sm font-khmer font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63] ${
                        active
                          ? 'bg-[#f2be63] border-[#ffd98a] text-[#101826] font-semibold'
                          : 'bg-[#142136]/80 border-white/12 text-[#d8e0ec] hover:bg-[#1c2d48]'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Location */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-location"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#f2be63] font-khmer"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>ទីតាំង (រាជធានី / ខេត្ត)</span>
              </label>
              <select
                id="reg-location"
                value={selectedProvince}
                onChange={(e) => {
                  setSelectedProvince(e.target.value);
                  if (error) setError(null);
                }}
                className="h-11 w-full rounded-xl border border-white/14 bg-[#142136]/90 px-3 text-sm text-[#fff8eb] font-khmer focus:border-[#f2be63] focus:outline-none focus:ring-2 focus:ring-[#f2be63]/30"
              >
                <option value="" className="bg-[#0d1522] text-[#9aa8be]">
                  — ជ្រើសរើសទីតាំង —
                </option>
                {CAMBODIA_PROVINCES.map((prov) => (
                  <option key={prov} value={prov} className="bg-[#0d1522] text-[#f7f2e8]">
                    {prov}
                  </option>
                ))}
              </select>

              {selectedProvince === 'ផ្សេងៗ' && (
                <input
                  type="text"
                  placeholder="សរសេរទីតាំងរបស់អ្នក..."
                  value={customLocation}
                  onChange={(e) => {
                    setCustomLocation(e.target.value);
                    if (error) setError(null);
                  }}
                  className="mt-1 h-11 w-full rounded-xl border border-white/14 bg-[#142136]/90 px-3.5 text-sm text-[#fff8eb] placeholder:text-[#7c8ca3] font-khmer focus:border-[#f2be63] focus:outline-none focus:ring-2 focus:ring-[#f2be63]/30"
                />
              )}
            </div>

            {error && (
              <p className="text-xs font-khmer text-[#ff9f84]" role="alert">
                {error}
              </p>
            )}

            <div className="mt-1 flex items-center gap-2.5">
              <button
                type="submit"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#f2be63] px-5 text-sm font-semibold font-khmer text-[#101826] shadow-[0_10px_28px_rgba(242,190,99,0.28)] hover:bg-[#ffd480] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fff2cf]"
              >
                <span>ចូលលេងហ្គេម</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-white/14 bg-white/[0.04] px-4 text-sm font-khmer text-[#cfd8e6] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  បោះបង់
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Bottom student creator credit + NPIC logo on left, quiet stone inscription on right */}
      <div className="mt-6 flex flex-col lg:flex-row lg:items-end justify-between gap-3 w-full max-w-[1160px] mx-auto">
        <CreatorCreditFooter />
        <KhmerInscription align="right" className="hidden lg:flex shrink-0" />
        <KhmerInscription align="center" className="flex lg:hidden pt-1" />
      </div>
    </div>
  );
};
