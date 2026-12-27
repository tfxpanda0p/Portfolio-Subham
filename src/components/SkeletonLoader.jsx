import React from "react";

export function TabSkeleton({ tab = "about" }) {
  if (tab === "works") {
    return (
      <div className="space-y-6 animate-fade-in" aria-hidden="true">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="skeleton h-7 w-44" />
          <div className="flex gap-2">
            <div className="skeleton h-7 w-20 rounded-full" />
            <div className="skeleton h-7 w-20 rounded-full" />
            <div className="skeleton h-7 w-20 rounded-full" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
            >
              <div className="flex justify-between items-center">
                <div className="skeleton h-10 w-10 rounded-lg" />
                <div className="skeleton h-6 w-16 rounded-md" />
              </div>
              <div className="space-y-2">
                <div className="skeleton h-5 w-3/4" />
                <div className="skeleton h-3.5 w-full" />
                <div className="skeleton h-3.5 w-5/6" />
              </div>
              <div className="flex gap-2 pt-2">
                <div className="skeleton h-5 w-14" />
                <div className="skeleton h-5 w-16" />
                <div className="skeleton h-5 w-12" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "resume") {
    return (
      <div className="space-y-7 animate-fade-in" aria-hidden="true">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="space-y-2 w-full sm:w-2/3">
            <div className="skeleton h-5 w-32" />
            <div className="skeleton h-3.5 w-3/4" />
          </div>
          <div className="skeleton h-9 w-32 rounded-xl" />
        </div>
        <div className="space-y-4">
          <div className="skeleton h-6 w-32" />
          {[0, 1].map((i) => (
            <div key={i} className="pl-6 space-y-2">
              <div className="skeleton h-5 w-36 rounded-full" />
              <div className="skeleton h-5 w-2/3" />
              <div className="skeleton h-3.5 w-1/3" />
              <div className="skeleton h-3.5 w-full" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <div className="skeleton h-3.5 w-2/3" />
                <div className="skeleton h-3.5 w-10" />
              </div>
              <div className="skeleton h-2.5 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "contact") {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-fade-in" aria-hidden="true">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="skeleton h-6 w-36" />
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3.5 w-4/5" />
          <div className="space-y-3 pt-4">
            <div className="skeleton h-9 w-full rounded-lg" />
            <div className="skeleton h-9 w-full rounded-lg" />
            <div className="skeleton h-24 w-full rounded-lg" />
          </div>
          <div className="skeleton h-10 w-full rounded-lg mt-4" />
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 h-[380px] xl:min-h-[535px] space-y-3">
          <div className="skeleton h-5 w-40 opacity-40" />
          <div className="skeleton h-3.5 w-2/3 opacity-30" />
          <div className="skeleton h-3.5 w-1/2 opacity-30" />
          <div className="skeleton h-3.5 w-3/4 opacity-30" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" aria-hidden="true">
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <div className="skeleton h-7 w-40" />
          <div className="skeleton h-6 w-36 rounded-full" />
        </div>
        <div className="skeleton h-5 w-56" />
        <div className="skeleton h-3.5 w-full" />
        <div className="skeleton h-3.5 w-11/12" />
        <div className="skeleton h-3.5 w-4/5" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-16 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-32 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function PortfolioSkeleton({ darkMode }) {
  return (
    <div
      className="w-full lg:max-w-7xl lg:h-[700px] rounded-2xl overflow-hidden flex flex-col lg:flex-row border shadow-2xl"
      style={{
        backgroundColor: darkMode ? "rgba(15, 23, 42, 0.95)" : "rgba(255, 255, 255, 0.97)",
        borderColor: darkMode ? "rgba(30, 41, 59, 0.8)" : "#e2e8f0",
      }}
      aria-label="Loading portfolio"
    >
      {/* Left sidebar skeleton */}
      <div className="w-full lg:w-[390px] flex-shrink-0 p-4 lg:p-5">
        <div className="w-full h-full rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between p-0">
          <div className="skeleton h-36 w-full rounded-none" />
          <div className="px-6 -mt-8 flex flex-col items-center gap-3">
            <div className="skeleton w-16 h-16 rounded-full" />
            <div className="skeleton h-6 w-44" />
            <div className="skeleton h-4 w-32" />
            <div className="flex gap-3 my-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton w-10 h-10 rounded-lg" />
              ))}
            </div>
            <div className="skeleton h-7 w-40 rounded-full" />
            <div className="skeleton h-8 w-44 rounded-xl" />
            <div className="flex flex-wrap justify-center gap-2 pt-3 w-full">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="skeleton h-7 w-16 rounded-lg" />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-px pt-4">
            <div className="skeleton h-12 rounded-none" />
            <div className="skeleton h-12 rounded-none" />
          </div>
        </div>
      </div>

      {/* Right pane skeleton */}
      <div className="flex-grow flex flex-col overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px border-b border-slate-200 dark:border-slate-800 p-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex justify-center py-2">
              <div className="skeleton h-4 w-20" />
            </div>
          ))}
        </div>
        <div className="flex-grow p-6 md:p-8 lg:p-10">
          <TabSkeleton tab="about" />
        </div>
      </div>
    </div>
  );
}
