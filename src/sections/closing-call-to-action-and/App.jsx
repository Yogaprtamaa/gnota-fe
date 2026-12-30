"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useOrg } from "@/components/layout/org-context";
import { safeGetStorageItem, safeSetStorageItem } from "@/lib/storage";
import Field from "./Field";

const socialLinks = [
  {
    label: "X",
    href: "#tentang",
    icon: (
      <svg
        viewBox="-0.1 0 24.1 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6"
        style={{ transform: "scale(.8) translateY(1px)" }}
        aria-hidden="true"
      >
        <path
          d="M18.8799 0H22.5599L14.4799 9.2L23.9199 21.68H16.5119L10.7119 14.096L4.07187 21.68H0.391865L8.95187 11.84L-0.0881348 0H7.50387L12.7439 6.928L18.8799 0ZM17.5919 19.52H19.6319L6.43187 2.08H4.23986L17.5919 19.52Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "GitHub",
    href: "#program",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12.227 3A9.228 9.228 0 0 0 3 12.228a9.23 9.23 0 0 0 6.31 8.756c.462.085.63-.2.63-.445 0-.22-.007-.8-.012-1.57-2.567.558-3.109-1.236-3.109-1.236-.42-1.067-1.024-1.35-1.024-1.35-.838-.572.063-.561.063-.561.926.065 1.413.95 1.413.95.824 1.41 2.16 1.004 2.686.767.084-.596.322-1.002.586-1.233-2.049-.233-4.203-1.025-4.203-4.56 0-1.008.36-1.831.95-2.477-.096-.233-.412-1.171.09-2.442 0 0 .775-.248 2.538.946a8.861 8.861 0 0 1 2.31-.31 8.84 8.84 0 0 1 2.31.31c1.762-1.194 2.535-.946 2.535-.946.503 1.27.187 2.209.092 2.442.592.646.948 1.469.948 2.476 0 3.546-2.157 4.325-4.213 4.554.331.285.627.848.627 1.709 0 1.233-.012 2.228-.012 2.53 0 .248.167.535.635.445A9.228 9.228 0 0 0 12.227 3"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "#tentang",
    icon: (
      <svg
        width="24"
        height="24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7.128 4.975c0 1.076-.82 1.947-2.101 1.947-1.232 0-2.052-.87-2.026-1.947C2.975 3.845 3.795 3 5.05 3c1.258 0 2.053.846 2.077 1.975ZM3.104 21V8.46H7V21H3.104Zm7.02-8.54c0-1.564-.052-2.897-.103-4h3.385l.18 1.718h.077c.512-.795 1.794-2 3.871-2 2.564 0 4.487 1.693 4.487 5.384v7.437h-3.897V14.05c0-1.616-.564-2.718-1.974-2.718-1.077 0-1.718.744-1.974 1.461-.103.257-.153.615-.153.975V21h-3.897l-.002-8.539Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "#program",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 90 90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path
          d="M 88.119 23.338 c -1.035 -3.872 -4.085 -6.922 -7.957 -7.957 C 73.144 13.5 45 13.5 45 13.5 s -28.144 0 -35.162 1.881 c -3.872 1.035 -6.922 4.085 -7.957 7.957 C 0 30.356 0 45 0 45 s 0 14.644 1.881 21.662 c 1.035 3.872 4.085 6.922 7.957 7.957 C 16.856 76.5 45 76.5 45 76.5 s 28.144 0 35.162 -1.881 c 3.872 -1.035 6.922 -4.085 7.957 -7.957 C 90 59.644 90 45 90 45 S 90 30.356 88.119 23.338 z M 36 58.5 v -27 L 59.382 45 L 36 58.5 z"
          fill="currentColor"
        />
      </svg>
    ),
  },
];

function Key({ children }) {
  return <kbd>{children}</kbd>;
}

export default function App() {
  const { org } = useOrg();
  const router = useRouter();
  const [choice] = useState(() => safeGetStorageItem("cookie-choice"));
  const [dialog, setDialog] = useState(false);
  const [analytics, setAnalytics] = useState(choice === "yes");
  const [saved, setSaved] = useState(choice === "yes");
  const dialogRef = useRef(null);
  const cookieLink = useRef(null);

  const navGroups = [
    {
      title: "program",
      links: [
        { label: "Beasiswa Anak Asuh", href: "/salurkan?proyek=prj-01" },
        { label: "Renovasi Gedung Belajar", href: "/salurkan?proyek=prj-02" },
        { label: "Klinik Sehat Desa", href: "/salurkan?proyek=prj-03" },
        { label: "Pelatihan Pemuda", href: "/salurkan?proyek=prj-04" },
        { label: "Dana Umum Yayasan", href: "/salurkan" },
        { label: "Semua Program", href: "#program" },
      ],
    },
    {
      title: "donasi",
      links: [
        { label: "Salurkan Donasi", href: "/salurkan" },
        { label: "Donasi Perorangan", href: "/salurkan" },
        { label: "Kemitraan CSR", href: "/salurkan" },
        { label: "Opsi Hamba Allah", href: "/salurkan" },
      ],
    },
    {
      title: "transparansi",
      links: [
        { label: "Alur Penyaluran RAB", href: "#alur-donasi" },
        { label: "Verifikasi Bukti Bank", href: "#alur-donasi" },
        { label: "Aktivitas Terbaru", href: "/salurkan" },
        { label: "Tanya Jawab (FAQ)", href: "#faq" },
      ],
    },
    {
      title: "portal internal",
      links: [
        { label: "Masuk Portal", href: "/login" },
        { label: "Dashboard Utama", href: "/dashboard" },
        { label: "Kelola Proyek & RAB", href: "/proyek" },
        { label: "Pencatatan Donasi", href: "/donasi" },
        { label: "Catatan Keuangan", href: "/keuangan" },
        { label: "Antrean Persetujuan", href: "/persetujuan" },
        { label: "Laporan Donatur", href: "/laporan" },
        { label: "Jejak Audit", href: "/audit" },
      ],
    },
    {
      title: "partisipasi",
      links: [
        { label: "Daftar Relawan", href: "/relawan/daftar/REL-001" },
        { label: "Kelola Relawan", href: "/relawan" },
        { label: "Data Donatur", href: "/donatur" },
        { label: "Profil Yayasan", href: "/pengguna" },
      ],
    },
    {
      title: "yayasan",
      links: [
        { label: `Tentang ${org.singkatan}`, href: "#tentang" },
        { label: "Hubungi Kami", href: `mailto:halo@${org.domainEmail}` },
        { label: "Rekening Resmi", href: "/salurkan" },
        { label: "Akses Pengurus", href: "/login" },
      ],
    },
  ];

  const close = () => {
    setDialog(false);
    cookieLink.current?.focus();
  };

  const open = (e) => {
    e?.preventDefault();
    setAnalytics(saved);
    setDialog(true);
  };

  const decide = (value) => {
    setSaved(value);
    setAnalytics(value);
    safeSetStorageItem("cookie-choice", value ? "yes" : "no");
    setDialog(false);
  };

  useEffect(() => {
    function key(e) {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
      ) {
        return;
      }
      if (e.key === "Escape" && dialog) {
        close();
        return;
      }
      if (dialog) {
        if (e.key === "Tab") {
          const a = [
            ...dialogRef.current.querySelectorAll(
              "button:not(:disabled),a[href]",
            ),
          ];
          if (e.shiftKey && document.activeElement === a[0]) {
            e.preventDefault();
            a.at(-1).focus();
          } else if (!e.shiftKey && document.activeElement === a.at(-1)) {
            e.preventDefault();
            a[0].focus();
          }
        }
        return;
      }
      if (e.key.toLowerCase() === "d") router.push("/salurkan");
      if (e.key.toLowerCase() === "p") router.push("/login");
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [dialog, router]);

  useEffect(() => {
    if (dialog) dialogRef.current?.querySelector("button")?.focus();
  }, [dialog]);

  return (
    <>
      <footer className="footer-shell">
        <Field />
        <div className="content">
          <div className="intro">
            <h1>
              Kelola donasi &amp; program
              <br />
              lebih transparan
            </h1>
            <div className="actions">
              <Link className="button primary" href="/salurkan">
                Salurkan donasi<Key>D</Key>
              </Link>
              <Link className="button quiet" href="/login">
                Portal internal<Key>P</Key>
              </Link>
            </div>
          </div>

          <nav aria-label="Navigasi footer">
            {navGroups.map((group) => (
              <div key={group.title}>
                <h2>{group.title}</h2>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith("/") ? (
                        <Link href={link.href}>{link.label}</Link>
                      ) : (
                        <a href={link.href}>{link.label}</a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="bottom">
            <div className="social">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  aria-label={`${link.label} ${org.nama}`}
                  href={link.href}
                >
                  {link.icon}
                </a>
              ))}
            </div>
            <div className="legal">
              <span>© 2026 {org.nama}</span>
              <span>/</span>
              <a href="#faq">Ketentuan layanan</a>
              <span>/</span>
              <a href="#faq">Kebijakan privasi</a>
              <span>/</span>
              <a href="#cookie" ref={cookieLink} onClick={open}>
                Preferensi cookie
              </a>
            </div>
          </div>
        </div>
      </footer>

      {dialog && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <section
            className="cookie-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-title"
            ref={dialogRef}
          >
            <div className="modal-header">
              <h2 id="cookie-title">Preferensi cookie</h2>
              <p>Atur bagaimana cookie mendukung kunjungan Anda di portal {org.nama}.</p>
            </div>
            <div className="modal-body">
              <div className="setting">
                <div>
                  <h3>Cookie esensial</h3>
                  <p>
                    Diperlukan agar navigasi, formulir donasi, dan sesi portal
                    berjalan semestinya.
                  </p>
                </div>
                <span>Selalu aktif</span>
              </div>
              <div className="setting">
                <div>
                  <h3 id="analytics-title">Cookie analitik kunjungan</h3>
                  <p>
                    Opsional untuk membantu kami memahami halaman program yang
                    paling diminati dan meningkatkan layanan.
                  </p>
                </div>
                <button
                  type="button"
                  className="switch"
                  role="switch"
                  aria-checked={analytics}
                  aria-labelledby="analytics-title"
                  onClick={() => setAnalytics((v) => !v)}
                >
                  <span />
                </button>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="button quiet" onClick={close}>
                Batal
              </button>
              <button
                type="button"
                className="button solid"
                disabled={analytics === saved}
                onClick={() => decide(analytics)}
              >
                Simpan pengaturan
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
