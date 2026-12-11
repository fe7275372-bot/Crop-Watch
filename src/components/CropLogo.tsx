export function CropLogo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#1B5E20" />
      <path
        d="M11 27C11 19.5 16.5 13 26.5 12C26.5 21 21.5 27 11 27Z"
        fill="#2E7D32"
        stroke="#F5F7F2"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M11 27L21 17"
        stroke="#F5F7F2"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M12 31L18.5 25L23 27.5L29.5 20.5"
        stroke="#FBC02D"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="29.5" cy="20.5" r="2" fill="#FBC02D" />
    </svg>
  );
}
