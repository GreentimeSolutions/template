import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { GhostCelebration } from "@/components/youcog/ghost-celebration";
import { ForgeClaim } from "@/components/youcog/forge-claim";
import { StreakLevelUp } from "@/components/youcog/streak-flames";
import { streakFlamesEnabled } from "@/lib/youcog/streak-flames";
import { forgeClaimEnabled } from "@/lib/youcog/forge-claim";
import { SITE_DESCRIPTION } from "@/constants/site";
import appCss from "../styles.css?url";

const APP_NAME = "Youcognito";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { name: "description", content: SITE_DESCRIPTION },
      { name: "google-site-verification", content: "8gNUhtGsRTYUZhuNMt5srcdWiLeyvT3e_TqKiq61Bng" },
      { property: "og:site_name", content: APP_NAME },
      { property: "og:type", content: "website" },
      { name: "theme-color", content: "#1a0b2e" },
      { name: "apple-mobile-web-app-title", content: APP_NAME },
      { name: "apple-mobile-web-app-status-bar-style", content: "black" },
    ],
    links: [
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Outfit:wght@400;500;600&family=Creepster&display=swap",
      },
    ],
  }),
  component: () => (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <GhostCelebration />
        {forgeClaimEnabled() ? <ForgeClaim /> : null}
        {streakFlamesEnabled() ? <StreakLevelUp /> : null}
        <Scripts />
      </body>
    </html>
  ),
});
