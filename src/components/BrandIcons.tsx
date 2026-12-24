import React from "react";

type BrandIconProps = {
  size?: number;
  className?: string;
};

/** Microsoft Power Apps — dual overlapping magenta/plum diamond mark */
export function PowerAppsIcon({ size = 18, className = "" }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pa-back" x1="2" y1="3" x2="18" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#742774" />
          <stop offset="1" stopColor="#521652" />
        </linearGradient>
        <linearGradient id="pa-front" x1="7" y1="3" x2="21" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E488E4" />
          <stop offset="0.52" stopColor="#C14FC1" />
          <stop offset="1" stopColor="#8B2D8B" />
        </linearGradient>
      </defs>
      <path
        d="M11.15 2.45a1.2 1.2 0 0 1 1.7 0l8.7 8.7a1.2 1.2 0 0 1 0 1.7l-8.7 8.7a1.2 1.2 0 0 1-1.7 0l-8.7-8.7a1.2 1.2 0 0 1 0-1.7l8.7-8.7Z"
        fill="url(#pa-back)"
      />
      <path
        d="M13.6 5.6a1.15 1.15 0 0 1 1.62 0l5.58 5.58a1.15 1.15 0 0 1 0 1.64l-5.58 5.58a1.15 1.15 0 0 1-1.62 0L8.02 12.82a1.15 1.15 0 0 1 0-1.64L13.6 5.6Z"
        fill="url(#pa-front)"
      />
      <path
        d="M11.7 9.15a.8.8 0 0 1 1.13 0l2.28 2.28a.8.8 0 0 1 0 1.14l-2.28 2.28a.8.8 0 0 1-1.13 0l-2.28-2.28a.8.8 0 0 1 0-1.14l2.28-2.28Z"
        fill="#FCE3FC"
        fillOpacity="0.92"
      />
    </svg>
  );
}

/** Microsoft Power Automate — blue folded chevron ribbon */
export function PowerAutomateIcon({ size = 18, className = "" }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pauto-top" x1="2" y1="5" x2="21" y2="12" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0D47A1" />
          <stop offset="1" stopColor="#2B88D8" />
        </linearGradient>
        <linearGradient id="pauto-mid" x1="5" y1="9" x2="22" y2="19" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1E88E5" />
          <stop offset="1" stopColor="#64B5F6" />
        </linearGradient>
        <linearGradient id="pauto-bot" x1="2" y1="12" x2="17" y2="19" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B5CAD" />
          <stop offset="1" stopColor="#4FC3F7" />
        </linearGradient>
      </defs>
      <path
        d="M3.2 5.2h12.2a1 1 0 0 1 .76.35l4.94 5.8a1 1 0 0 1 0 1.3l-4.94 5.8a1 1 0 0 1-.76.35H3.2c-.82 0-1.26-.96-.73-1.58L7.9 12 2.47 6.78C1.94 6.16 2.38 5.2 3.2 5.2Z"
        fill="url(#pauto-top)"
      />
      <path
        d="M8.55 12 15.2 5.42a1 1 0 0 1 .96-.17l4.94 6.1a1 1 0 0 1 0 1.3l-4.94 5.8a1 1 0 0 1-.76.35H9.4l-.85-6.8Z"
        fill="url(#pauto-mid)"
        fillOpacity="0.92"
      />
      <path
        d="M2.47 17.22 7.9 12l7.95 6.32c.25.2.1.48-.21.48H3.2c-.82 0-1.26-.96-.73-1.58Z"
        fill="url(#pauto-bot)"
      />
    </svg>
  );
}

/** Microsoft Power BI — three ascending golden bars */
export function PowerBiIcon({ size = 18, className = "" }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pbi-1" x1="15" y1="3" x2="15" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E6AD10" />
          <stop offset="1" stopColor="#B88204" />
        </linearGradient>
        <linearGradient id="pbi-2" x1="11.5" y1="8" x2="11.5" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F6D751" />
          <stop offset="1" stopColor="#E6AD10" />
        </linearGradient>
        <linearGradient id="pbi-3" x1="7.5" y1="13" x2="7.5" y2="21" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FCEB8C" />
          <stop offset="1" stopColor="#F2C811" />
        </linearGradient>
      </defs>
      <rect x="13" y="3" width="6.2" height="18" rx="1.6" fill="url(#pbi-1)" />
      <rect x="8.8" y="7.8" width="6.2" height="13.2" rx="1.6" fill="url(#pbi-2)" />
      <rect x="4.6" y="12.5" width="6.2" height="8.5" rx="1.6" fill="url(#pbi-3)" />
    </svg>
  );
}

/** Microsoft Copilot Studio — iridescent cyan-violet-magenta ribbon mark */
export function CopilotStudioIcon({ size = 18, className = "" }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cs-a" x1="3" y1="4" x2="17" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38BDF8" />
          <stop offset="0.55" stopColor="#6366F1" />
          <stop offset="1" stopColor="#A855F7" />
        </linearGradient>
        <linearGradient id="cs-b" x1="7" y1="19" x2="21" y2="5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2DD4BF" />
          <stop offset="0.5" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <path
        d="M15.8 4.4c-2.6 0-4.6 1.7-5.5 4.2l-1.5 4.3c-.6 1.7-1.6 2.7-3.2 2.7-.9 0-1.6-.6-1.6-1.5 0-1.1.8-1.9 2.1-1.9h1.3l.9-2.8H6.1C3.6 9.4 1.6 11.4 1.6 14c0 2.5 1.9 4.4 4.5 4.4 2.7 0 4.6-1.7 5.6-4.3l1.4-4.2c.6-1.7 1.6-2.7 3.2-2.7.9 0 1.6.6 1.6 1.5 0 1.1-.8 1.9-2.1 1.9h-1.3l-.9 2.8h2.2c2.5 0 4.5-2 4.5-4.6 0-2.5-1.9-4.4-4.5-4.4Z"
        fill="url(#cs-a)"
      />
      <circle cx="17.6" cy="7.2" r="2.2" fill="url(#cs-b)" />
      <circle cx="6.2" cy="14" r="1.4" fill="#E0F2FE" fillOpacity="0.9" />
    </svg>
  );
}

/** Microsoft SharePoint Online — layered teal circles + S badge */
export function SharePointIcon({ size = 18, className = "" }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12.6" cy="7.4" r="5" fill="#036C70" />
      <circle cx="16.4" cy="13.2" r="4.4" fill="#1A9BA1" />
      <circle cx="11.6" cy="17.2" r="3.9" fill="#37C6D0" />
      <rect x="2.6" y="7" width="10.2" height="10.2" rx="1.8" fill="#038387" />
      <path
        d="M9.7 10.2c-.4-.38-1.08-.6-1.85-.6-1.15 0-1.92.54-1.92 1.4 0 .78.56 1.15 1.54 1.38l.6.14c.62.14.84.33.84.66 0 .38-.36.64-.95.64-.65 0-1.2-.22-1.66-.58l-.52.93c.53.44 1.28.7 2.13.7 1.33 0 2.16-.62 2.16-1.56 0-.8-.5-1.24-1.56-1.48l-.58-.14c-.56-.13-.8-.3-.8-.62 0-.34.33-.56.83-.56.56 0 1.05.17 1.45.45l.39-.76Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/** Microsoft Excel — green worksheet grid + X tile */
export function ExcelIcon({ size = 18, className = "" }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="7.4" y="3.6" width="13.8" height="16.8" rx="1.8" fill="#107C41" />
      <path d="M7.4 5.4A1.8 1.8 0 0 1 9.2 3.6h5.1v4.2H7.4V5.4Z" fill="#21A366" />
      <rect x="14.3" y="3.6" width="6.9" height="4.2" rx="0.6" fill="#33C481" />
      <rect x="14.3" y="7.8" width="6.9" height="4.2" fill="#21A366" />
      <rect x="14.3" y="12" width="6.9" height="4.2" fill="#185C37" />
      <rect x="7.4" y="12" width="6.9" height="4.2" fill="#107C41" />
      <rect x="7.4" y="16.2" width="13.8" height="4.2" rx="0.8" fill="#144F2F" />
      <rect x="2.6" y="7" width="10.2" height="10.2" rx="1.8" fill="#185C37" />
      <path
        d="M5.55 9.6h1.35l.88 1.84.88-1.84h1.3l-1.48 2.52 1.56 2.68H8.68l-.94-1.92-.94 1.92H5.48l1.56-2.66L5.55 9.6Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/** Microsoft Teams — indigo people silhouettes + T badge */
export function TeamsIcon({ size = 18, className = "" }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18.2" cy="8.2" r="2.1" fill="#5059C9" />
      <path d="M16.2 11h3.7c.7 0 1.25.56 1.25 1.25v3.2a2.6 2.6 0 0 1-2.6 2.6h-.6v-6.1l-1.75-.95Z" fill="#5059C9" />
      <circle cx="13.6" cy="7" r="2.7" fill="#7B83EB" />
      <path d="M9.6 10.7h7.3c.72 0 1.3.58 1.3 1.3v4.4a4.2 4.2 0 0 1-4.2 4.2h-.8a4.2 4.2 0 0 1-4.2-4.2V12c0-.72.58-1.3 1.3-1.3Z" fill="#7B83EB" />
      <rect x="2.6" y="7" width="10.2" height="10.2" rx="1.8" fill="#4B53BC" />
      <path d="M5.4 9.75h4.6v1.22H8.35v3.78H7.05v-3.78H5.4V9.75Z" fill="#FFFFFF" />
    </svg>
  );
}

/** Google 4-color G mark for Google Android search bullet */
export function GoogleGIcon({ size = 16, className = "" }: BrandIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M21.8 12.23c0-.68-.06-1.36-.18-2.02H12v3.82h5.5a4.7 4.7 0 0 1-2.04 3.09v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.45Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.92.61-2.09.98-3.46.98-2.66 0-4.91-1.8-5.72-4.21H2.87v2.64A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.28 13.74A6 6 0 0 1 5.97 12c0-.6.11-1.2.31-1.74V7.62H2.87A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.38l3.21-2.64Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 2.99 14.75 2 12 2A10 10 0 0 0 2.87 7.62l3.41 2.64C7.09 7.85 9.34 6.05 12 6.05Z"
        fill="#EA4335"
      />
    </svg>
  );
}
