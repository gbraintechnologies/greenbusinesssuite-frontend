"use client";

// Next & React imports
import React, { useEffect, useState, Suspense, use } from "react";

import { usePathname, useRouter } from "next/navigation";

// components
import SideNav from "@/components/SideNav/SideNav";
import TopNav from "@/components/TopNav/CompanyTopNav";
import { MobileNavProvider } from "@/contexts/MobileNavContext";

// icons
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdOutlineDashboard } from "react-icons/md";
import { TbBrandGoogleAnalytics, TbCreditCardRefund } from "react-icons/tb";
import { FaUsers } from "react-icons/fa";
import { MdOutlineSupervisedUserCircle } from "react-icons/md";
import { RiListSettingsFill } from "react-icons/ri";
import { PiListMagnifyingGlassBold } from "react-icons/pi";
import { GrMultimedia } from "react-icons/gr";

// hooks
import useAuth from "@/hooks/useAuth";
import FormsNavIcon from "@/public/icons/FormsNavIcon";
import useCompany from "@/hooks/useCompany";
import { isCompanyAdmin } from "@/lib/postLoginPath";

// components
import Deactivated from "@/components/Deactivated/Deactivated";
import { LuSend } from "react-icons/lu";
import { HiOutlineCube } from "react-icons/hi2";
import { AvailableModules } from "@/config/modules";
import { BUSINESS_SUITE_IDENTIFIER } from "@/lib/businessSuite";

export default function CompanyLayout(props: any) {
  const params: any = use(props.params);

  const { children } = props;

  // {

  //  children: React.ReactNode;
  // }

  const pathname = usePathname();
  const router = useRouter();

  const {
    companyAdmin,
    addCompanyAdminData,
    companyBranding: company,
    company: companyInfo,
  } = useCompany();

  const { auth, removeAuth } = useAuth();

  const [loading, setLoading] = useState(true);

  // Redirect to login if not authenticated
  useEffect(() => {
    setLoading(true);
    const signedInAdmin = isCompanyAdmin(auth) ? auth : null;
    if (!auth?.accessToken && !auth?.access_token) {
      router.push(`/${params?.tenantId}/auth`);
    } else if (!signedInAdmin) {
      router.replace("/client/dashboard");
    } else {
      if (!companyAdmin || companyAdmin?.email !== auth?.email) {
        addCompanyAdminData({
          ...auth,
          first_name: auth?.firstName ?? auth?.first_name,
          last_name: auth?.lastName ?? auth?.last_name,
          role_name: auth?.roleName ?? auth?.role_name,
        });
      }
      setLoading(false);
    }

    setLoading(false);
  }, [companyAdmin, auth, pathname]);

  // COMPANY ADMIN NAVIGATION

  const [navigation, setNavigation] = useState([]);

  // Display modules based on what's available
  let all_navigation = [
    {
      name: "Dashboard",
      linkedModule: AvailableModules.Dashboard,
      icon: <MdOutlineDashboard size={20} />,
      link: `/${company?.company_identifier}/admin`,
    },
    {
      name: "Forms",
      linkedModule: AvailableModules.FormBuilder,
      icon: <FormsNavIcon />,
      link: `/${company?.company_identifier}/admin/forms`,
    },
    {
      name: "Apps",
      linkedModule: AvailableModules.Dashboard,
      icon: <HiOutlineCube size={20} />,
      link: `/${company?.company_identifier}/admin/apps`,
    },
    {
      name: "Service Requests",
      linkedModule: AvailableModules.FormBuilder,
      icon: <MdOutlineSupervisedUserCircle size={20} />,
      link: `/${company?.company_identifier}/admin/service-requests`,
    },
    {
      name: "Payments & Billing",
      linkedModule: AvailableModules.FormBuilder,
      icon: <TbCreditCardRefund size={20} />,
      link: null,
      subNavigation: [
        {
          name: "Billing",
          linkedModule: AvailableModules.FormBuilder,
          icon: null,
          link: `/${company?.company_identifier}/admin/billings`,
        },
        {
          name: "Payments",
          linkedModule: AvailableModules.FormBuilder,
          icon: null,
          link: `/${company?.company_identifier}/admin/payments`,
        },
        {
          name: "Discounted Services",
          linkedModule: AvailableModules.FormBuilder,
          icon: null,
          link: `/${company?.company_identifier}/admin/discounted-services`,
        },
        {
          name: "Invoices",
          linkedModule: AvailableModules.FormBuilder,
          icon: null,
          link: `/${company?.company_identifier}/admin/invoices`,
        },
      ],
    },
    {
      name: "Notifications Center",
      linkedModule: AvailableModules.Notifications,
      icon: <LuSend size={20} />,
      link: `/${company?.company_identifier}/admin/notifications-center`,
    },
    {
      name: "Media Center",
      linkedModule: AvailableModules.MediaCenter,
      icon: <GrMultimedia size={20} />,
      link: `/${company?.company_identifier}/admin/media-center`,
    },
    {
      name: "Reports",
      linkedModule: AvailableModules.FormBuilder,
      icon: <TbBrandGoogleAnalytics size={20} />,
      link: null,
      subNavigation: [
        {
          name: "Form Reports",
          linkedModule: AvailableModules.FormBuilder,
          icon: null,
          link: `/${company?.company_identifier}/admin/form-reports`,
        },
      ],
    },

    {
      name: "Company Profile",
      linkedModule: AvailableModules.CompanyProfile,
      icon: <RiListSettingsFill size={20} />,
      link: `/${company?.company_identifier}/admin/company-profile`,
    },
    {
      name: "Clients",
      linkedModule: AvailableModules.UserManagement,
      icon: <FaUsers size={20} />,
      link: `/${company?.company_identifier}/admin/usermanagement`,
    },
    {
      name: "Audit Trail",
      icon: <PiListMagnifyingGlassBold size={18} />,
      link: "/company/audit-trail",
    },
  ];

  //
  useEffect(() => {
    let enabled_modules = company.companyModules || [];
    let temp: any = [];

    all_navigation.forEach((item) => {
      if (enabled_modules.includes(item.linkedModule)) {
        temp.push(item);
      }
    });

    // BusinessSuite always surfaces Apps (published suite apps from platform).
    const isBusinessSuite =
      company?.company_identifier === BUSINESS_SUITE_IDENTIFIER;
    if (
      isBusinessSuite &&
      !temp.some((item: any) => item.name === "Apps")
    ) {
      temp.splice(Math.min(2, temp.length), 0, {
        name: "Apps",
        linkedModule: AvailableModules.Dashboard,
        icon: <HiOutlineCube size={20} />,
        link: `/${company?.company_identifier}/admin/apps`,
      });
    }

    // assign
    setNavigation(temp);
  }, [company]);

  const thirdPartyApps: any = [];

  if (companyInfo && companyInfo?.status?.toLowerCase() === "inactive") {
    return (
      <Deactivated
        title={`${company.name} Deactivated`}
        reason={`${company.name} has been deactivated.`}
      />
    );
  }

  return (
    <Suspense>
      {loading ? (
        <div className="w-full h-screen flex items-center justify-center">
          <AiOutlineLoading3Quarters size={24} className="animate-spin" />
        </div>
      ) : (
        // TWO LAYOUTS: NORMAL VIEW AND BUILDER VIEW

        <MobileNavProvider hasSideNav={!pathname.includes("settings")}>
          <div className="w-full min-h-screen bg-surface-muted">
            <TopNav />
            <div className="mt-[3.5rem] flex min-h-[calc(100vh-3.5rem)] flex-row">
              {!pathname.includes("settings") && (
                <SideNav
                  helpAudience="company"
                  thirdPartyApps={thirdPartyApps}
                  navigation={navigation}
                  homeHref={
                    company?.company_identifier
                      ? `/${company.company_identifier}/admin`
                      : "/"
                  }
                  brandTitle={company?.name ?? "Green Business Suite"}
                  brandSubtitle="Company Admin"
                />
              )}

              <div
                className={`${
                  pathname.includes("settings") ? "ml-0" : "md:ml-[17.5rem]"
                } w-full min-w-0`}
              >
                {children}
              </div>
            </div>
          </div>
        </MobileNavProvider>
      )}
    </Suspense>
  );
}
