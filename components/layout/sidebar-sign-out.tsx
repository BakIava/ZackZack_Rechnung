"use client";

import { LogOut } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { NavigationForm } from "@/components/shared/navigation-form";
import { signOut } from "@/lib/auth/actions";
import "./sidebar-sign-out.css";

interface SidebarSignOutProps {
  /** Eingeklappte Leiste: nur das Symbol, der Text steht im Tooltip. */
  collapsed: boolean;
}

/** Abmelden unten in der Sidebar; führt zum Login der aktuellen Bediensprache. */
export function SidebarSignOut({ collapsed }: SidebarSignOutProps) {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const label = t("sidebarSignOut");

  return (
    <NavigationForm action={() => signOut(locale)} className="dside-signout-form">
      <button
        type="submit"
        className={collapsed ? "dside-signout dside-signout--icon" : "dside-signout"}
        title={collapsed ? label : undefined}
        aria-label={collapsed ? label : undefined}
      >
        <LogOut size={18} strokeWidth={1.75} aria-hidden />
        {!collapsed && <span>{label}</span>}
      </button>
    </NavigationForm>
  );
}
