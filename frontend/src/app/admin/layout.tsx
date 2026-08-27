"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navigation from "@/components/Navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/lib/auth";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const role = user?.role || "ADMIN";

  return (
    <ProtectedRoute allowedRoles={["SUPER_ADMIN", "ADMIN", "SYAO"]}>
      <div className="min-h-screen bg-gray-50">
        <Navigation role={role} currentPath={pathname} />
        <main className="lg:pl-0 pb-20 lg:pb-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
