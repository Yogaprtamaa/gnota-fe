"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TabItem = {
  key: string;
  label: string;
  content: ReactNode;
};

export type TabsProps = {
  items: TabItem[];
  defaultKey?: string;
};

export function Tabs({ items, defaultKey }: TabsProps) {
  const [activeKey, setActiveKey] = useState(defaultKey ?? items[0]?.key);
  const active = items.find((item) => item.key === activeKey) ?? items[0];

  if (!active) return null;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Tab konten"
        className="flex gap-1 overflow-x-auto border-b border-neutral-100"
      >
        {items.map((item) => {
          const selected = item.key === active.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveKey(item.key)}
              className={cn(
                "shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                selected
                  ? "border-primary-500 text-primary-700"
                  : "border-transparent text-neutral-600 hover:text-primary-700",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="pt-4">
        {active.content}
      </div>
    </div>
  );
}
