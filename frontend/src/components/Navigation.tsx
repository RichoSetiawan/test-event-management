"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Calendar,
  Ticket,
  BarChart3,
  Award,
  ScanLine,
  Mail,
  LogOut,
  Menu,
  X,
  User,
  Users,
  Bell,
  Mailbox,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

interface NavigationProps {
  role: string;
  currentPath: string;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const ROLE_BADGES: Record<string, { label: string; className: string }> = {
  SUPER_ADMIN: { label: "Super Admin", className: "bg-purple-100 text-purple-700" },
  ADMIN: { label: "Admin", className: "bg-blue-100 text-blue-700" },
  SYAO: { label: "SYAO", className: "bg-amber-100 text-amber-700" },
  CUSTOMER: { label: "Customer", className: "bg-emerald-100 text-emerald-700" },
};

function getNavItems(role: string): NavItem[] {
  switch (role) {
    case "SUPER_ADMIN":
      return [
        { label: "Dashboard", href: "/admin", icon: <LayoutDashboard className="h-5 w-5" /> },
        { label: "Events", href: "/admin/events", icon: <Calendar className="h-5 w-5" /> },
        { label: "Bookings", href: "/admin/bookings", icon: <Ticket className="h-5 w-5" /> },
        { label: "Analytics", href: "/admin/analytics", icon: <BarChart3 className="h-5 w-5" /> },
        { label: "Awards", href: "/admin/awards", icon: <Award className="h-5 w-5" /> },
        { label: "Scanner", href: "/admin/scanner", icon: <ScanLine className="h-5 w-5" /> },
        { label: "Users", href: "/admin/users", icon: <Users className="h-5 w-5" /> },
        { label: "Blast Email", href: "/admin/blast", icon: <Mail className="h-5 w-5" /> },
      ];
    case "ADMIN":
    case "SYAO":
      return [
        { label: "Dashboard", href: "/admin", icon: <LayoutDashboard className="h-5 w-5" /> },
        { label: "Events", href: "/admin/events", icon: <Calendar className="h-5 w-5" /> },
        { label: "Bookings", href: "/admin/bookings", icon: <Ticket className="h-5 w-5" /> },
        { label: "Scanner", href: "/admin/scanner", icon: <ScanLine className="h-5 w-5" /> },
        { label: "Blast Email", href: "/admin/blast", icon: <Mail className="h-5 w-5" /> },
      ];
    case "CUSTOMER":
      return [
        { label: "My Bookings", href: "/customer/bookings", icon: <Ticket className="h-5 w-5" /> },
        { label: "My Invitations", href: "/customer/invitations", icon: <Mailbox className="h-5 w-5" /> },
        { label: "Notifications", href: "/customer/notifications", icon: <Bell className="h-5 w-5" /> },
      ];
    default:
      return [];
  }
}

export default function Navigation({ role, currentPath }: NavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navItems = getNavItems(role);
  const badge = ROLE_BADGES[role] || ROLE_BADGES.CUSTOMER;

  function isActive(href: string) {
    if (href === "/admin" || href === "/customer") {
      return currentPath === href;
    }
    return currentPath.startsWith(href);
  }

  function handleLogout() {
    logout();
    setMobileOpen(false);
  }

  return (
    <>
      {/* Desktop Top Nav */}
      <nav className="hidden lg:block bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link href={role === "CUSTOMER" ? "/customer" : "/admin"} className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">H</span>
                </div>
                <span className="font-bold text-gray-800 text-lg">Hajj Travel</span>
              </Link>
              <div className="flex items-center gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive(item.href)
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-800">{user?.fullName || user?.username}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>
                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Top Bar */}
      <nav className="lg:hidden bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="flex items-center justify-between h-14 px-4">
          <Link href={role === "CUSTOMER" ? "/customer" : "/admin"} className="flex items-center gap-2">
            <div className="w-7 h-7 bg-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">H</span>
            </div>
            <span className="font-bold text-gray-800">Hajj Travel</span>
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5 text-gray-600" /> : <Menu className="h-5 w-5 text-gray-600" />}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileOpen && (
          <>
            <div className="fixed inset-0 bg-black/20 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            <div className="absolute top-14 left-0 right-0 bg-white border-b border-gray-100 shadow-lg z-50 lg:hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="font-medium text-gray-800">{user?.fullName || user?.username}</p>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badge.className}`}>
                  {badge.label}
                </span>
              </div>
              <div className="py-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                      isActive(item.href)
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="border-t border-gray-100 py-2">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                  Logout
                </button>
              </div>
            </div>
          </>
        )}
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.slice(0, 5).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-2 py-1.5 rounded-lg min-w-[56px] transition-colors ${
                isActive(item.href)
                  ? "text-emerald-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-medium leading-tight">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
