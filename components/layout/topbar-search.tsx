"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useDebounce } from "@/lib/use-debounce";
import { donaturSeed } from "@/mocks/donatur";
import { proyekSeed } from "@/mocks/proyek";

type Result = {
  key: string;
  label: string;
  hint: string;
  href: string;
};

export function TopbarSearch() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 200);
  const needle = debouncedQuery.trim().toLowerCase();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results: Result[] =
    needle.length >= 2
      ? [
          ...proyekSeed.map((proyek) => ({
            key: `proyek-${proyek.id}`,
            label: proyek.judul,
            hint: `Proyek · ${proyek.lokasi}`,
            href: `/proyek/${proyek.id}`,
          })),
          ...donaturSeed.map((donatur) => ({
            key: `donatur-${donatur.id}`,
            label: donatur.anonim ? "Hamba Allah" : donatur.nama,
            hint: `Donatur · ${donatur.tipe === "lembaga" ? "Lembaga" : "Perorangan"}`,
            href: "/donatur",
          })),
        ]
          .filter(
            (item) =>
              item.label.toLowerCase().includes(needle) ||
              item.hint.toLowerCase().includes(needle),
          )
          .slice(0, 6)
      : [];

  return (
    <div className="relative w-full sm:max-w-md">
      <label htmlFor="global-search" className="sr-only">
        Cari proyek atau donatur
      </label>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-neutral-600"
        aria-hidden
      />
      <input
        ref={inputRef}
        id="global-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setQuery("");
        }}
        placeholder="Cari proyek atau donatur"
        className="h-11 w-full rounded-full bg-neutral-50 pl-11 pr-16 text-sm text-neutral-800 placeholder:text-neutral-600 transition-colors focus-visible:bg-neutral-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md bg-neutral-0 px-2 py-1 text-xs font-medium text-neutral-600 ring-1 ring-neutral-100 sm:block">
        ⌘K
      </kbd>

      {needle.length >= 2 ? (
        <div className="absolute inset-x-0 top-[3.25rem] z-40 overflow-hidden rounded-2xl bg-neutral-0 shadow-lg ring-1 ring-neutral-100">
          {results.length > 0 ? (
            <ul className="divide-y divide-neutral-100">
              {results.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    onClick={() => setQuery("")}
                    className="block px-4 py-3 transition-colors hover:bg-primary-50"
                  >
                    <p className="text-sm font-medium text-primary-900">
                      {item.label}
                    </p>
                    <p className="text-xs text-neutral-600">{item.hint}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-neutral-600">
              Tidak ada hasil untuk “{query}”.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
