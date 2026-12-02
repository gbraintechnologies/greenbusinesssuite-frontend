"use client";

import { useQuery } from "@tanstack/react-query";
import services from "@/services";
import LoadingIcon from "@/components/LoadingIcon/LoadingIcon";

function messageList(payload: any) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  return [];
}

function text(item: any) {
  return (
    item?.subject ||
    item?.title ||
    item?.heading ||
    item?.message ||
    item?.body ||
    "Notification"
  );
}

export default function ClientNotificationsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["client notifications"],
    queryFn: services.allPastNotifications(0, 20),
  });
  const messages = messageList(data);

  return (
    <div className="px-5 py-6 pb-16 sm:px-8">
      <h1 className="text-xl font-semibold text-slate-900">Notifications</h1>
      <p className="mt-1 text-sm text-slate-500">
        Messages sent to your account.
      </p>

      {isLoading ? (
        <div className="mt-8">
          <LoadingIcon />
        </div>
      ) : isError ? (
        <p className="mt-8 text-sm text-slate-500">
          Notifications could not be loaded. Try again in a moment.
        </p>
      ) : messages.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-sm text-slate-500">
          You have no notifications yet.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {messages.map((item: any, index: number) => (
            <li key={item?.id ?? index} className="px-4 py-4">
              <p className="text-sm font-medium text-slate-900">{text(item)}</p>
              {item?.message && item.message !== text(item) && (
                <p className="mt-1 text-sm text-slate-600">{item.message}</p>
              )}
              {(item?.createdOn || item?.created_on || item?.sentOn) && (
                <p className="mt-2 text-xs text-slate-400">
                  {String(
                    item.createdOn ?? item.created_on ?? item.sentOn
                  ).replace("T", " ")}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
