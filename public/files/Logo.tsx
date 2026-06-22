interface LogoProps {
  variant?: "full" | "icon";
  className?: string;
}

/**
 * Analist Rehberi logosu.
 * variant="full"  -> pusula simgesi + "Analist Rehberi" yazısı (header için)
 * variant="icon"  -> sadece pusula simgesi (mobil / dar alan için)
 */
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
        fill="#C0633A"
      >
        Rehberi
      </text>
    </svg>
  );
}
