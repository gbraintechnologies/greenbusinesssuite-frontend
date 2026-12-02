"use client";

import { useQuery } from "@tanstack/react-query";
import { FiBell } from "react-icons/fi";
import Link from "next/link";
import services from "@/services";

function messageList(payload: any) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  return [];
}

function isUnread(item: any) {
  if (item?.read === true || item?.isRead === true) return false;
  const status = String(item?.status ?? item?.messageStatus ?? "").toUpperCase();
  if (status === "READ" || status === "SEEN") return false;
  return true;
}

export function unreadMessages(payload: any) {
  return messageList(payload).filter(isUnread).length;
}

export default function ClientNotificationBell() {
  const { data } = useQuery({
    queryKey: ["client notifications"],
    queryFn: services.allPastNotifications(0, 20),
  });
  const unread = unreadMessages(data);

  return (
    <Link
      href="/client/notifications"
      aria-label={
        unread > 0 ? `${unread} unread notifications` : "Notifications"
      }
      className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#e3e3e3] bg-white text-slate-700 hover:bg-slate-50"
    >
      <FiBell size={18} />
      {unread > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}
