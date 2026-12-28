import { isLabGhostPfp, resolveGhostPfpSrc, useGhostPfp } from "@/lib/youcog/ghost-pfp";
import { themeGreeting, useTheme } from "@/lib/youcog/themes";
import { ChristmasLights, NewYearBunting } from "@/components/youcog/halloween";

/** Small animated spy ghost (same shapes as public/favicon.svg). */
function BannerGhost() {
  const pfp = useGhostPfp();
  const theme = useTheme();
  const thanksgiving = theme === "thanksgiving";
  const holidays = theme === "winter";
  const christmas = theme === "christmas";
  const newyear = theme === "newyear";
  return (
    <span className="banner-ghost" aria-hidden="true">
      {pfp ? (
        <img
          src={resolveGhostPfpSrc(pfp, 2) ?? pfp}
          alt=""
          className={`size-full rounded-[10px] ${isLabGhostPfp(pfp) ? "object-contain ghost-avatar-lab-img" : "object-cover"}`}
        />
      ) : (
        <svg viewBox="0 0 32 32" className="size-full">
          <path
            fill="#D7DDE6"
            d="M6.2 29.5V21.6c0-2.4 2.2-3.6 4.6-3.1l3.3 3.3c.6.7 1.2 1 1.9 1s1.3-.3 1.9-1l3.3-3.3c2.4-.5 4.6.7 4.6 3.1v7.9H6.2z"
          />
          <path
            fill="#ECEAE6"
            d="M10.5 13.4h11c1.4 0 2.3 1 2.3 2.5v2.8c0 2.1-1.7 3.4-3.7 3.4h-8.2c-2 0-3.7-1.3-3.7-3.4v-2.8c0-1.5.9-2.5 2.3-2.5z"
          />
          {thanksgiving ? (
            <g className="banner-ghost-hat">
              <ellipse cx="16" cy="11.3" rx="11" ry="2" fill="#1a1208" />
              <rect x="10.4" y="3.2" width="11.2" height="8" rx="1" fill="#1a1208" />
              <rect x="10.4" y="8.3" width="11.2" height="2" fill="#7f1d1d" />
              <rect x="14.1" y="7.8" width="3.8" height="2.9" fill="#eab308" />
              <rect x="14.9" y="8.4" width="2.2" height="1.7" fill="#7f1d1d" />
            </g>
          ) : christmas ? (
            <g className="banner-ghost-hat santa-hat">
              <path fill="#d7263d" d="M8.2 11.2C8.6 6.6 11.4 3.4 16.4 2.4c3.4-.7 6.8.6 8.2 3.2.5 1-.3 1.8-1.3 1.5-1.7 2.3-4.3 3.9-7.3 4.3z" />
              <path fill="#b91c33" d="M16.4 2.4c3.4-.7 6.8.6 8.2 3.2.5 1-.3 1.8-1.3 1.5-1 1.4-2.3 2.5-3.8 3.3.6-3-.4-6-3.1-8z" opacity="0.55" />
              <circle cx="24.6" cy="6.2" r="2.5" fill="#f7f9fc" />
              <rect x="6.6" y="10.2" width="18.8" height="3.4" rx="1.7" fill="#f7f9fc" />
              <circle cx="10.4" cy="11.9" r="0.9" fill="#ffffff" />
              <circle cx="16" cy="12.1" r="0.9" fill="#ffffff" />
              <circle cx="21.6" cy="11.9" r="0.9" fill="#ffffff" />
            </g>
          ) : newyear ? (
            <g className="banner-ghost-hat party-hat">
              <path fill="#8b5cf6" d="M16.2 0.6 8.4 12.2h15.4z" />
              <path fill="#f472b6" d="M11.6 7.4h9.1l1.4 2.1h-11.9z" />
              <path fill="#facc15" d="M14 3.9h4.3l1.3 2H12.7z" />
              <circle cx="16.2" cy="1.2" r="1.7" fill="#fde68a" />
              <path d="M7.2 12.3h17.6" stroke="#fde68a" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M26.4 2.2v3.2M24.8 3.8h3.2" stroke="#fde68a" strokeWidth="0.9" strokeLinecap="round" />
            </g>
          ) : holidays ? (
            <g className="banner-ghost-hat">
              <ellipse cx="16" cy="11.4" rx="11" ry="2.1" fill="#cfe9ff" opacity="0.55" />
              <path fill="#f5fbff" d="M7.2 11.6c1.1-4.2 3.2-6.4 8.8-6.8 5.6.4 7.7 2.6 8.8 6.8-1.8-1.2-4.2-1.8-8.8-1.8s-7 .6-8.8 1.8z" />
              <circle cx="11.2" cy="9.4" r="1.3" fill="#ffffff" />
              <circle cx="16" cy="8.2" r="1.55" fill="#ffffff" />
              <circle cx="20.4" cy="9.6" r="1.2" fill="#ffffff" />
            </g>
          ) : (
            <g className="banner-ghost-hat">
              <path fill="#ECEAE6" d="M12.1 11.5C12.3 7.8 13.6 5.6 16 5.6s3.7 2.2 3.9 5.9h-7.8z" />
              <path
                fill="#ECEAE6"
                d="M6.3 12.5C8 10.9 10.8 10.2 16 10.2s8 .7 9.7 2.3c.5.5.2 1.2-.6 1.2H6.9c-.8 0-1.1-.7-.6-1.2z"
              />
              <rect x="12.3" y="10.15" width="7.4" height="1.15" rx="0.3" fill="#1a0b2e" />
            </g>
          )}
          <rect x="10.6" y="15.2" width="4.2" height="2.5" rx="0.7" fill="#1a0b2e" />
          <rect className="banner-ghost-wink" x="17.2" y="15.2" width="4.2" height="2.5" rx="0.7" fill="#1a0b2e" />
          <rect x="14.65" y="16" width="2.7" height="0.9" rx="0.3" fill="#1a0b2e" />
        </svg>
      )}
    </span>
  );
}

export function TopBanner() {
  const greeting = themeGreeting(useTheme());
  return (
    <div className="top-banner flex h-14 shrink-0 items-center gap-3 px-4">
      {useTheme() === "christmas" ? <ChristmasLights /> : null}
      {useTheme() === "newyear" ? <NewYearBunting /> : null}
      <BannerGhost />
      <div className="min-w-0 leading-none">
        <p className="font-spooky text-2xl leading-none tracking-wide text-violet-100">YOUCOGNITO</p>
        {greeting ? (
          <p className="seasonal-greeting mt-1 truncate" data-testid="seasonal-greeting">{greeting}</p>
        ) : (
          <p className="mt-1 truncate text-xs text-mist">Private AI research on Base</p>
        )}
      </div>
    </div>
  );
}
