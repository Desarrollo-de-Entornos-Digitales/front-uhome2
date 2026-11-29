"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { UserRole } from "../../services/auth";
import { useSessionStore } from "../../store/sessionStore";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const router = useRouter();

  const hydrate = useSessionStore((state) => state.hydrate);
  const hydrated = useSessionStore((state) => state.hydrated);
  const token = useSessionStore((state) => state.token);
  const user = useSessionStore((state) => state.user);

  const hasAllowedRole =
    !allowedRoles ||
    allowedRoles.length === 0 ||
    (user?.role ? allowedRoles.includes(user.role) : false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (!token || !user) {
      router.replace("/login");
      return;
    }

    if (!hasAllowedRole) {
      router.replace("/properties");
    }
  }, [hydrated, token, user, hasAllowedRole, router]);

  if (!hydrated) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          fontFamily: "var(--font-sans)",
        }}
      >
        Loading...
      </div>
    );
  }

  if (!token || !user || !hasAllowedRole) {
    return null;
  }

  return <>{children}</>;
}