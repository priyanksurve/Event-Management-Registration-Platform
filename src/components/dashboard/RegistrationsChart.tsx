"use client";

import React from "react";

interface TimePoint {
  date: string;
  label: string;
  count: number;
}

export function RegistrationsChart({ data }: { data: TimePoint[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Registrations Over Time
          </h3>
          <p className="text-xs text-slate-500">Daily registration trend (last 14 days)</p>
        </div>
      </div>

      <div className="h-48 flex items-end gap-1.5 sm:gap-2 pt-4">
        {data.map((point) => {
          const heightPct = Math.round((point.count / max) * 100);
          return (
            <div
              key={point.date}
              className="flex-1 flex flex-col items-center gap-1.5 group min-w-0"
            >
              <span className="text-[11px] font-semibold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                {point.count}
              </span>
              <div className="w-full flex items-end justify-center h-32 bg-slate-100/80 rounded-t-lg overflow-hidden">
                <div
                  style={{ height: `${Math.max(point.count > 0 ? 10 : 3, heightPct)}%` }}
                  className={`w-full rounded-t-lg transition-all duration-700 ease-out origin-bottom group-hover:scale-y-105 ${
                    point.count > 0
                      ? "bg-gradient-to-t from-indigo-600 to-cyan-500 group-hover:from-indigo-500 group-hover:to-cyan-400"
                      : "bg-slate-200"
                  }`}
                  title={`${point.label}: ${point.count} registration(s)`}
                />
              </div>
              <span className="text-[10px] text-slate-500 truncate w-full text-center">
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
