"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import {
  TbApps,
  TbChartBar,
  TbCurrencyDollar,
  TbDeviceLaptop,
  TbLayoutDashboard,
  TbSchool,
} from "react-icons/tb";
import useAuth from "@/hooks/useAuth";
import useUser from "@/hooks/useUser";
import useAdmin from "@/hooks/useAdmin";
import useCompany from "@/hooks/useCompany";
import services from "@/services";
import { isCompanyAdmin, postLoginPath, sessionTenant } from "@/lib/postLoginPath";
import MobileNavToggle from "@/components/TopNav/MobileNavToggle";
import SideNav from "@/components/SideNav/SideNav";
import { MobileNavProvider } from "@/contexts/MobileNavContext";
import ClientNotificationBell from "@/components/Notifications/ClientNotificationBell";
import TopNavProfileMenu from "@/components/TopNav/TopNavProfileMenu";

const navigation = [
  {
    name: "Dashboard",
    icon: <TbLayoutDashboard size={20} />,
    link: "/client/dashboard",
  },
  {
    name: "Services",
    icon: <TbDeviceLaptop size={20} />,
    link: "/client/services",
  },
  {
    name: "Financial",
    icon: <TbCurrencyDollar size={20} />,
    link: "/client/financial",
  },
  {
    name: "Apps",
    icon: <TbApps size={20} />,
    link: "/client/apps",
  },
  {
    name: "Training",
    icon: <TbSchool size={20} />,
    link: "/client/training",
  },
  {
    name: "Analytics",
    icon: <TbChartBar size={20} />,
    link: "/client/analytics",
  },
];

export default function ClientPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { auth, hasHydrated, removeAuth } = useAuth();
  const { user, removeUser } = useUser();
  const { removeAdmin } = useAdmin();
  const { companyBranding, setCompanyBranding } = useCompany();
  const accessToken = auth?.accessToken ?? auth?.access_token;
  const person = user ?? auth;
  const tenant = sessionTenant(person);

  const { data: companyRecord } = useQuery({
    queryKey: ["client portal company", tenant],
    queryFn: services.getCompanyByIdentifier(tenant),
    enabled: Boolean(tenant) && !companyBranding?.id && !companyBranding?.companyId,
  });

  useEffect(() => {
    if (!companyRecord) return;
    const companyId =
      companyRecord.id ?? companyRecord.companyId ?? companyRecord.company_id;
    if (!companyId || companyBranding?.id || companyBranding?.companyId) return;
    setCompanyBranding({
      id: companyId,
      companyId,
      company_identifier: tenant,
      name: companyRecord.companyName ?? companyRecord.company_name ?? "",
      color: "#1FA35C",
      logo: companyRecord.companyLogo ?? companyRecord.company_logo ?? "",
    });
  }, [companyRecord, companyBranding, setCompanyBranding, tenant]);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!accessToken) {
      router.replace("/auth");
      return;
    }
    if (isCompanyAdmin(auth)) {
      router.replace(postLoginPath(auth));
    }
  }, [hasHydrated, accessToken, auth, router]);

  if (!hasHydrated || !accessToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <AiOutlineLoading3Quarters
          size={24}
          className="animate-spin text-brand-600"
        />
      </div>
    );
  }

  return (
    <MobileNavProvider hasSideNav>
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
        <header className="fixed top-0 z-[100] flex h-14 w-full items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <MobileNavToggle />
            <Link
              href="/client/dashboard"
              className="flex items-center"
              aria-label="Green Business Suite"
            >
              <Image
                src="/brand/greensuite_logo_on_light.png"
                alt="Green Business Suite"
                width={180}
                height={60}
                className="h-8 w-auto"
                unoptimized
              />
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <ClientNotificationBell />
            <TopNavProfileMenu
            tone="onLight"
            firstName={person?.firstName ?? person?.first_name}
            lastName={person?.lastName ?? person?.last_name}
            email={person?.email}
            profileHref="/client/profile"
            settingsHref="/client/settings"
            onLogout={() => {
              removeAuth();
              removeUser();
              removeAdmin();
              toast.success("Logged out");
              router.push("/auth");
            }}
          />
          </div>
        </header>

        <div className="mt-14 flex min-h-[calc(100vh-3.5rem)]">
          <SideNav
            type="client"
            navigation={navigation}
            homeHref="/client/dashboard"
            brandTitle="Green Business Suite"
            brandSubtitle="Client Portal"
          />
          <main className="min-w-0 w-full md:ml-[17.5rem]">{children}</main>
        </div>
      </div>
    </MobileNavProvider>
  );
}
