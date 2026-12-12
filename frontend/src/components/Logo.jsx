export default function Logo({ taille = 72, variante = "defaut" }) {
  if (variante === "clair") {
    return (
      <svg
        width={taille}
        height={taille}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Logo BailTrack"
      >
        <rect width="64" height="64" rx="16" fill="#FFFFFF" />
        <path
          d="M16 30 L32 17 L48 30 V46 Q48 49 45 49 H19 Q16 49 16 46 Z"
          stroke="#184152"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25 36 L30 41 L40 31"
          stroke="#184152"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Logo BailTrack"
    >
      {/* Fond arrondi bleu pétrole */}
      <rect width="64" height="64" rx="14" fill="#1F4E63" />
      {/* Maison blanche */}
      <path
        d="M12 33 L32 18 L52 33 V46 Q52 50 48 50 H16 Q12 50 12 46 Z"
        fill="#FFFFFF"
      />
      {/* Porte */}
      <rect x="28" y="38" width="8" height="12" rx="1.5" fill="#1F4E63" />
      {/* Fenêtre */}
      <rect x="18" y="36" width="5" height="5" rx="1" fill="#B9A692" />
      <rect x="41" y="36" width="5" height="5" rx="1" fill="#B9A692" />
    </svg>
  );
}
