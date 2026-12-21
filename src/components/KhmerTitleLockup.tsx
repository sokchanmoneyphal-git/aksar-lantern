export function KhmerTitleLockup() {
  return (
    <div className="flex flex-col items-start gap-4">
      {/* Bespoke geometric Khmer lantern crest SVG */}
      <div className="flex items-center gap-3.5">
        <svg
          width="52"
          height="64"
          viewBox="0 0 52 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0 drop-shadow-[0_0_20px_rgba(242,190,99,0.35)]"
        >
          {/* Ambient radial glow */}
          <defs>
            <radialGradient id="lanternGlow" cx="50%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#FFE8A6" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#F2B455" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#C9643B" stopOpacity="0.0" />
            </radialGradient>
            <linearGradient id="silkBody" x1="26" y1="10" x2="26" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF0C4" />
              <stop offset="52%" stopColor="#F2B653" />
              <stop offset="100%" stopColor="#C9653B" />
            </linearGradient>
          </defs>
          <circle cx="26" cy="29" r="24" fill="url(#lanternGlow)" opacity="0.55" />
          {/* Top hanging cord & temple finial */}
          <line x1="26" y1="1" x2="26" y2="9" stroke="#F2BE63" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M18 11.5C20.5 8.5 31.5 8.5 34 11.5L36 14H16L18 11.5Z" fill="#2A2024" stroke="#F2BE63" strokeWidth="1.2" />
          {/* Lantern silk shade */}
          <path
            d="M15 14C9.5 22 9.5 36 15 44H37C42.5 36 42.5 22 37 14H15Z"
            fill="url(#silkBody)"
            stroke="#FFE5A8"
            strokeWidth="1.1"
          />
          {/* Curved silk ribs */}
          <path d="M26 14V44" stroke="#A6502E" strokeOpacity="0.45" strokeWidth="1" />
          <path d="M20.5 14C17.2 22 17.2 36 20.5 44" stroke="#A6502E" strokeOpacity="0.4" strokeWidth="1" />
          <path d="M31.5 14C34.8 22 34.8 36 31.5 44" stroke="#A6502E" strokeOpacity="0.4" strokeWidth="1" />
          {/* Carved lotus diamond center */}
          <path
            d="M26 22L30.5 29L26 36L21.5 29L26 22Z"
            fill="#FFF7DE"
            fillOpacity="0.88"
            stroke="#9E4A2C"
            strokeOpacity="0.55"
            strokeWidth="0.8"
          />
          {/* Bottom lacquer ring & tassel */}
          <path d="M16 44H36L34 47H18L16 44Z" fill="#2A2024" stroke="#F2BE63" strokeWidth="1.2" />
          <line x1="26" y1="47" x2="26" y2="57" stroke="#F2BE63" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M23.5 55L26 62L28.5 55" fill="#E87654" />
        </svg>

        <div className="flex flex-col">
          <h1
            className="font-moul text-[#F7E8C8] leading-[1.35] tracking-normal"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)', textShadow: '0 4px 28px rgba(0,0,0,0.65)' }}
          >
            អក្សរចង្កៀង
          </h1>
          <div className="flex items-center gap-2.5 text-sm font-semibold tracking-[0.14em] text-[#F2BE63]">
            <span>AKSAR LANTERN</span>
          </div>
        </div>
      </div>

      <p className="max-w-md text-[15px] leading-relaxed text-[#d2d9e4]" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.7)' }}>
        Type illuminated Khmer words drifting across the Angkor twilight pond. Supports both native Khmer keyboards and direct English QWERTY-to-NiDA typing.
      </p>

      {/* Respectful tribute to Samdech Preah Maha Sumedhādhipati Chuon Nath */}
      <div className="flex flex-col gap-0.5 pt-1 text-xs sm:text-[13px] font-khmer" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.75)' }}>
        <span className="font-semibold text-[#ffd98a]">
          រំលឹកគុណ ៖ សម្ដេចព្រះមហាសុមេធាធិបតី ជួន ណាត
        </span>
        <span className="text-[#c7d1e0]">
          ដើម្បីថែរក្សា និងលើកស្ទួយអក្សរសាស្ត្រជាតិខ្មែរ
        </span>
      </div>
    </div>
  );
}
