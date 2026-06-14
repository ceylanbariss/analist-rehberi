interface LogoProps {
  variant?: "full" | "icon";
  darkBg?: boolean;
  className?: string;
}

export function Logo({ variant = "full", darkBg = false, className }: LogoProps) {
  const textPrimary = darkBg ? "#F2EFE9" : "#2E5D4B";
  const textSecondary = darkBg ? "#F2EFE9" : "#C0633A";

  if (variant === "icon") {
    return (
      <svg
        viewBox="0 0 72 72"
        className={className}
        role="img"
        aria-label="Analist Rehberi"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="36" cy="36" r="30" fill="#2E5D4B" />
        <path d="M36 12 L41 31 L60 36 L41 41 L36 60 L31 41 L12 36 L31 31 Z" fill="#F2EFE9" />
        <path d="M36 12 L41 31 L36 36 Z" fill="#C0633A" />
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
      <circle cx="36" cy="36" r="30" fill="#2E5D4B" />
      <path d="M36 12 L41 31 L60 36 L41 41 L36 60 L31 41 L12 36 L31 31 Z" fill="#F2EFE9" />
      <path d="M36 12 L41 31 L36 36 Z" fill="#C0633A" />
      <text
        x="80"
        y="43"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="22"
        fontWeight="bold"
        fill={textPrimary}
      >
        Analist
      </text>
      <text
        x="172"
        y="43"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="22"
        fill={textSecondary}
      >
        Rehberi
      </text>
    </svg>
  );
}
