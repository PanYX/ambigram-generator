import { SiteHeader } from "@/components/site-header";
import { enableDatabaseFeatures } from "@/config/features";
import { m } from "@/paraglide/messages.js";

export function Header() {
  
  const navLinks = [
    { href: "/#tool", label: m["landing.nav.features"]() },
    { href: "/#guide", label: m["landing.nav.pricing"]() },
    ...(enableDatabaseFeatures
      ? [{ href: "/pricing", label: m["landing.pricing.title"]() }]
      : []),
    { href: "/blog", label: m["landing.nav.blog"]() },
  ];

  return <SiteHeader navLinks={navLinks} />;
}
