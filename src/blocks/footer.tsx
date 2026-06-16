import { m } from "@/paraglide/messages.js";
import { SiteFooter, type FooterColumn } from "@/components/site-footer";
import { enableDatabaseFeatures } from "@/config/features";

export function Footer() {
  const columns: FooterColumn[] = [
    ...(enableDatabaseFeatures
      ? [
          {
            title: m["landing.footer.feature"](),
            links: [
              {
                label: m["landing.footer.settings"](),
                href: "/settings",
                external: true,
              },
              { label: m["landing.footer.admin"](), href: "/admin", external: true },
            ],
          },
        ]
      : []),
    {
      title: m["landing.footer.resources"](),
      links: [
        { label: m["landing.footer.blog"](), href: "/blog" },
        { label: m["landing.footer.guide"](), href: "/#guide" },
      ],
    },
    {
      title: m["landing.footer.legal"](),
      links: [
        { label: m["landing.footer.privacy"](), href: "/privacy-policy" },
        { label: m["landing.footer.terms"](), href: "/terms-of-service" },
      ],
    },
  ];

  return (
    <SiteFooter
      tagline={m["landing.footer.tagline"]()}
      columns={columns}
    />
  );
}
