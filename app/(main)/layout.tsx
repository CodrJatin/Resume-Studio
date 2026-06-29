"use client";

import { Header } from "@/components/header";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";

/**
 * (main) layout — wraps every page that shows the global Header.
 * Auth state is owned here and passed down to Header via props.
 *
 * Pages that should NOT have a header (login, register, etc.)
 * should live under the (auth) route group instead.
 */
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isLoggedIn, userProfile, logout } = useAuth();
  const router = useRouter();

  const handleLoginToggle = () => {
    if (isLoggedIn) {
      logout();
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        isLoggedIn={isLoggedIn}
        onLoginToggle={handleLoginToggle}
        userProfile={{ name: userProfile.name, email: userProfile.email }}
      />
      <div className="flex-1">{children}</div>
    </div>
  );
}
