"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  allowedRoles: string[];
  children: ReactNode;
}

function getHomeForRole(role: string): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "/admin/analytics";
    case "ADMIN":
    case "SYAO":
      return "/admin";
    case "CUSTOMER":
      return "/customer";
    default:
      return "/";
  }
}

export default function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user === null) {
      const saved = localStorage.getItem("hajj_user");
      if (!saved) {
        router.replace("/login");
      }
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace(getHomeForRole(user.role));
    }
  }, [user, allowedRoles, router]);

  if (user === null) {
    const saved = typeof window !== "undefined" ? localStorage.getItem("hajj_user") : null;
    if (!saved) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-emerald-600 animate-spin" />
        </div>
      );
    }
  }

  if (user && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
