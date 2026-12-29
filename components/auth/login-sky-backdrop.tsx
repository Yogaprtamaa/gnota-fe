"use client";

import { useState } from "react";
import Image from "next/image";

interface LoginSkyBackdropProps {
  /**
   * Path gambar awan lokal di folder /public (mis. "/images/login-clouds.jpg" atau ".webp").
   * Jika file tidak ditemukan atau gagal dimuat, komponen otomatis fallback ke awan SVG prosedural.
   */
  cloudImageSrc?: string;
}

export function LoginSkyBackdrop({ cloudImageSrc }: LoginSkyBackdropProps) {
  // Simpan URL yang gagal alih-alih boolean agar aman jika prop cloudImageSrc berubah tanpa useEffect.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const shouldRenderImage =
    Boolean(cloudImageSrc) && failedSrc !== cloudImageSrc;

  return (
    <div
      aria-hidden="true"
      className="login-sky-canvas pointer-events-none fixed inset-0 z-0 select-none overflow-hidden [contain:layout_paint_style]"
    >
      {shouldRenderImage && cloudImageSrc ? (
        <>
          <Image
            src={cloudImageSrc}
            alt=""
            fill
            priority
            sizes="100vw"
            onError={() => setFailedSrc(cloudImageSrc)}
            className="object-cover object-bottom"
          />
          {/* Color grading tipis agar foto awan menyatu halus dengan token langit GN-OTA */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(180deg, color-mix(in srgb, var(--color-sky-400) 14%, transparent) 0%, color-mix(in srgb, var(--color-sky-200) 8%, transparent) 42%, transparent 72%)",
            }}
          />
        </>
      ) : (
        /* Fallback otomatis: awan kumulus prosedural SVG bila gambar belum tersedia atau gagal dimuat */
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <filter
              id="login-cloud-back"
              x="-15%"
              y="-20%"
              width="130%"
              height="140%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.0085 0.014"
                numOctaves="4"
                seed="11"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="92"
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              />
              <feGaussianBlur in="displaced" stdDeviation="7" />
            </filter>

            <filter
              id="login-cloud-mid"
              x="-15%"
              y="-20%"
              width="130%"
              height="145%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.013 0.022"
                numOctaves="5"
                seed="29"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="64"
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              />
              <feGaussianBlur in="displaced" stdDeviation="2.6" />
            </filter>

            <filter
              id="login-cloud-front"
              x="-12%"
              y="-20%"
              width="124%"
              height="140%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.019 0.03"
                numOctaves="5"
                seed="47"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="42"
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              />
              <feGaussianBlur in="displaced" stdDeviation="1.6" />
            </filter>

            <linearGradient id="login-cloud-shade-back" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-neutral-0)" stopOpacity="0.88" />
              <stop offset="60%" stopColor="var(--color-sky-100)" stopOpacity="0.82" />
              <stop offset="100%" stopColor="var(--color-sky-200)" stopOpacity="0.6" />
            </linearGradient>

            <linearGradient id="login-cloud-shade-shadow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-sky-200)" stopOpacity="0.58" />
              <stop offset="55%" stopColor="var(--color-sky-400)" stopOpacity="0.34" />
              <stop offset="100%" stopColor="var(--color-sky-200)" stopOpacity="0.72" />
            </linearGradient>

            <linearGradient id="login-cloud-shade-lit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-neutral-0)" stopOpacity="0.98" />
              <stop offset="68%" stopColor="var(--color-sky-50)" stopOpacity="0.96" />
              <stop offset="100%" stopColor="var(--color-sky-100)" stopOpacity="0.9" />
            </linearGradient>
          </defs>

          <g filter="url(#login-cloud-back)" fill="url(#login-cloud-shade-back)">
            <ellipse cx="70" cy="650" rx="230" ry="155" />
            <ellipse cx="260" cy="610" rx="200" ry="145" />
            <ellipse cx="430" cy="680" rx="185" ry="125" />
            <ellipse cx="1010" cy="675" rx="195" ry="130" />
            <ellipse cx="1210" cy="605" rx="215" ry="150" />
            <ellipse cx="1395" cy="650" rx="225" ry="155" />
            <ellipse cx="720" cy="755" rx="340" ry="125" />
          </g>

          <g
            filter="url(#login-cloud-mid)"
            fill="url(#login-cloud-shade-shadow)"
            transform="translate(0 18)"
          >
            <circle cx="95" cy="715" r="145" />
            <circle cx="245" cy="670" r="130" />
            <circle cx="385" cy="725" r="115" />
            <circle cx="535" cy="785" r="110" />
            <circle cx="910" cy="785" r="115" />
            <circle cx="1065" cy="720" r="120" />
            <circle cx="1215" cy="665" r="135" />
            <circle cx="1365" cy="715" r="145" />
          </g>

          <g filter="url(#login-cloud-mid)" fill="url(#login-cloud-shade-lit)">
            <circle cx="70" cy="710" r="150" />
            <circle cx="215" cy="660" r="125" />
            <circle cx="335" cy="705" r="105" />
            <circle cx="440" cy="755" r="100" />
            <circle cx="585" cy="805" r="110" />
            <circle cx="725" cy="825" r="120" />
            <circle cx="865" cy="805" r="110" />
            <circle cx="1010" cy="750" r="105" />
            <circle cx="1125" cy="698" r="112" />
            <circle cx="1245" cy="655" r="130" />
            <circle cx="1385" cy="705" r="150" />
          </g>

          <g filter="url(#login-cloud-front)" fill="var(--color-neutral-0)" opacity="0.96">
            <ellipse cx="140" cy="855" rx="230" ry="115" />
            <ellipse cx="420" cy="875" rx="210" ry="105" />
            <ellipse cx="720" cy="895" rx="260" ry="105" />
            <ellipse cx="1030" cy="875" rx="215" ry="105" />
            <ellipse cx="1310" cy="855" rx="235" ry="115" />
          </g>
        </svg>
      )}

      {/* Busur orbit putih halus memudar ke arah awan */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="login-orbit-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-neutral-0)" stopOpacity="0.52" />
            <stop offset="55%" stopColor="var(--color-neutral-0)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--color-neutral-0)" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        <circle
          cx="720"
          cy="820"
          r="465"
          stroke="url(#login-orbit-fade)"
          strokeWidth="1.2"
        />
        <circle
          cx="720"
          cy="820"
          r="655"
          stroke="url(#login-orbit-fade)"
          strokeWidth="1"
          opacity="0.72"
        />
        <circle
          cx="720"
          cy="820"
          r="860"
          stroke="url(#login-orbit-fade)"
          strokeWidth="1"
          opacity="0.45"
        />
      </svg>

      {/* Lapisan horizon bawah lembut untuk menyatukan tepi di rasio layar ekstrem */}
      <div
        className="absolute inset-x-0 bottom-0 h-16"
        style={{
          backgroundImage:
            "linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--color-neutral-0) 48%, transparent) 100%)",
        }}
      />
    </div>
  );
}