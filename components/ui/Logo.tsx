interface LogoProps {
  variant?: "full" | "icon";
  className?: string;
}

export function Logo({ variant = "full", className }: LogoProps) {
  if (variant === "icon") {
    return (
      <svg
        viewBox="0 0 48 48"
        className={className}
        role="img"
        aria-label="Analist Rehberi"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M24 3l5.4 15.6L45 24l-15.6 5.4L24 45l-5.4-15.6L3 24l15.6-5.4z"
          fill="currentColor"
        />
        <path d="M24 3l5.4 15.6L24 24z" fill="#C98A2B" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 280 72"
      className={className}
      role="img"
      aria-label="Analist Rehberi"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="ar-north-f"
          x1="36"
          y1="12"
          x2="36"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#8dab94" />
          <stop offset="1" stopColor="#3d5b44" />
        </linearGradient>
      </defs>
      <circle cx="36" cy="36" r="30" fill="#1C2426" />
      <path d="M36 12 L41 31 L60 36 L41 41 L36 60 L31 41 L12 36 L31 31 Z" fill="#FFFFFF" />
      <path d="M36 12 L41 31 L36 36 Z" fill="url(#ar-north-f)" />
      <text
        x="78"
        y="34"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="25"
        fontWeight="bold"
        fill="#1C2426"
      >
        Analist
      </text>
      <text
        x="78"
        y="60"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="18"
        fill="#4A6B52"
      >
        Rehberi
      </text>
    </svg>
  );
}
