import { createFileRoute, Outlet } from '@tanstack/react-router';
import { m } from "@/paraglide/messages.js";
import { LayoutDashboard, User, CreditCard, Key, Receipt, Coins, Home, LifeBuoy } from "lucide-react";

import { AppLayout } from "@/components/app-layout";
import { SupportWidget } from "@/blocks/support-widget";
import { envConfigs } from "@/config";
import { enableDatabaseFeatures } from "@/config/features";
import { DatabaseFeatureDisabled } from "@/components/database-feature-disabled";

export const Route = createFileRoute('/settings')({
  component: SettingsLayout,
});

function SettingsLayout() {
  if (!enableDatabaseFeatures) {
    return (
      <DatabaseFeatureDisabled
        title="Dashboard is temporarily hidden"
        description="Settings and account pages depend on auth and database tables. Enable VITE_ENABLE_DATABASE_FEATURES=true after database initialization to restore them."
      />
    );
  }
  

  const group = m["common.systems.settings"]();
  const navItems = [
    { href: "/settings", label: m["settings.nav.overview"](), icon: LayoutDashboard, group },
    { href: "/settings/billing", label: m["settings.nav.billing"](), icon: CreditCard, group },
    { href: "/settings/payments", label: m["settings.nav.payments"](), icon: Receipt, group },
    { href: "/settings/credits", label: m["settings.nav.credits"](), icon: Coins, group },
    { href: "/settings/apikeys", label: m["settings.nav.apikeys"](), icon: Key, group },
    { href: "/settings/tickets", label: m["settings.nav.tickets"](), icon: LifeBuoy, group },
  ];

  const footerNavItems = [
    { href: "/settings/profile", label: m["settings.nav.profile"](), icon: User },
    { href: "/", label: m["common.systems.home"](), icon: Home, newTab: true },
  ];

  return (
    <AppLayout navItems={navItems} footerNavItems={footerNavItems} brand={envConfigs.app_name} brandHref="/settings">
      <Outlet />
      <SupportWidget />
    </AppLayout>
  );
}
