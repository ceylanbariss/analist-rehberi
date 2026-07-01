interface LogoProps {
  variant?: "full" | "icon";
  className?: string;
}

export function Logo({ variant = "full", className }: LogoProps) {
  if (variant === "icon") {
    return (
      <svg
        viewBox="0 0 72 72"
        className={className}
        role="img"
        aria-label="Analist Rehberi"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="ar-north-i"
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
        <circle cx="36" cy="36" r="30" fill="#2E5D4B" />
        <path d="M36 12 L41 31 L60 36 L41 41 L36 60 L31 41 L12 36 L31 31 Z" fill="#F2EFE9" />
        <path d="M36 12 L41 31 L36 36 Z" fill="url(#ar-north-i)" />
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
      <circle cx="36" cy="36" r="30" fill="#2E5D4B" />
      <path d="M36 12 L41 31 L60 36 L41 41 L36 60 L31 41 L12 36 L31 31 Z" fill="#F2EFE9" />
      <path d="M36 12 L41 31 L36 36 Z" fill="url(#ar-north-f)" />
      <text
        x="78"
        y="34"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="25"
        fontWeight="bold"
        fill="#2E5D4B"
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
