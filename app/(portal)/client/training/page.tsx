"use client";

import { useQuery } from "@tanstack/react-query";
import services from "@/services";
import LoadingIcon from "@/components/LoadingIcon/LoadingIcon";

function rows(payload: any) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.content)) return payload.content;
  return [];
}

function ResourceList({
  title,
  items,
  loading,
}: {
  title: string;
  items: any[];
  loading: boolean;
}) {
  return (
    <section>
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      {loading ? (
        <div className="mt-3">
          <LoadingIcon />
        </div>
      ) : items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Nothing published in this section yet.</p>
      ) : (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const href = item.url || item.fileUrl || item.thumbnail;
            return (
              <li
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.heading || item.altText || "Training resource"}
                  </p>
                  {item.altText && item.heading && (
                    <p className="mt-1 text-xs text-slate-500">{item.altText}</p>
                  )}
                </div>
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="mt-4 inline-flex text-sm font-semibold text-brand-700"
                  >
                    Open or download
                  </a>
                ) : (
                  <p className="mt-4 text-xs text-slate-400">No file attached</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function ClientTrainingPage() {
  const videos = useQuery({
    queryKey: ["training videos"],
    queryFn: services.getMediaByType("VIDEOS", 0, 12),
  });
  const blogs = useQuery({
    queryKey: ["training blogs"],
    queryFn: services.getMediaByType("BLOGS", 0, 12),
  });

  return (
    <div className="px-5 py-6 pb-16 sm:px-8">
      <h1 className="text-xl font-semibold text-slate-900">Training</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-500">
        Videos and documents published for customers. Open a resource to watch
        it or download the file.
      </p>
      <div className="mt-8 space-y-8">
        <ResourceList
          title="Videos"
          items={rows(videos.data)}
          loading={videos.isLoading}
        />
        <ResourceList
          title="Guides and documents"
          items={rows(blogs.data)}
          loading={blogs.isLoading}
        />
      </div>
    </div>
  );
}
