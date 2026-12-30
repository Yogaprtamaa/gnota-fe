/**
 * Pure client-side PDF 1.4 generator for official GN-OTA donation receipts.
 * Styled as a clean classic A4 receipt (header, 3-column metadata, 4-column
 * bordered table, subtotal/total summary, signature, and terms footer).
 */

import { formatRupiah } from "@/lib/format";

export interface DonationReceiptPdfInput {
  orgName: string;
  orgShort: string;
  code: string;
  dateLabel: string;
  donorName: string;
  programTitle: string;
  channelBrand: string;
  nominal: number;
}

function pdfText(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : ["-"];
}

/** Approximate right-aligned x coordinate for Helvetica/Helvetica-Bold */
function rightAlignX(text: string, fontSize: number, rightEdge: number, bold = false): number {
  const factor = bold ? 0.56 : 0.52;
  return Math.max(44, rightEdge - text.length * fontSize * factor);
}

function buildReceiptPdfBlob(data: DonationReceiptPdfInput): Blob {
  // Standard A4 portrait: 595 x 842 pt
  const W = 595;
  const H = 842;
  const L = 48;
  const R = W - 48; // 547
  const ops: string[] = [];

  // Pure white background
  ops.push("1 1 1 rg");
  ops.push(`0 0 ${W} ${H} re f`);

  // ── 1. TOP HEADER ──────────────────────────────────────────────────────────
  ops.push("0.063 0.094 0.125 rg"); // crisp near-black ink
  ops.push(`BT /F2 18 Tf ${L} 778 Td (${pdfText(data.orgName)}) Tj ET`);

  const kwitansiLabel = "KWITANSI";
  const kwX = rightAlignX(kwitansiLabel, 18, R, true);
  ops.push(`BT /F2 18 Tf ${kwX.toFixed(1)} 778 Td (${kwitansiLabel}) Tj ET`);

  ops.push("0.22 0.25 0.30 rg");
  ops.push(
    `BT /F1 10 Tf ${L} 748 Td (${pdfText("Sistem Pengelolaan Donasi & Program Sosial")}) Tj ET`,
  );
  ops.push(
    `BT /F1 10 Tf ${L} 733 Td (${pdfText("Transparansi Audit RAB · " + data.orgShort)}) Tj ET`,
  );

  // ── 2. THREE-COLUMN METADATA BLOCK ─────────────────────────────────────────
  const metaY = 668;

  // Column 1: Donatur
  ops.push("0.063 0.094 0.125 rg");
  ops.push(`BT /F2 10 Tf ${L} ${metaY} Td (Donatur) Tj ET`);
  ops.push("0.18 0.20 0.24 rg");
  const donorLines = wrapText(data.donorName, 24);
  donorLines.slice(0, 2).forEach((line, i) => {
    ops.push(`BT /F1 10 Tf ${L} ${metaY - 17 - i * 14} Td (${pdfText(line)}) Tj ET`);
  });
  ops.push(
    `BT /F1 9.5 Tf ${L} ${metaY - 17 - Math.min(donorLines.length, 2) * 14} Td (Donatur Terdaftar) Tj ET`,
  );

  // Column 2: Program Tujuan
  const col2X = 200;
  ops.push("0.063 0.094 0.125 rg");
  ops.push(`BT /F2 10 Tf ${col2X} ${metaY} Td (Program Tujuan) Tj ET`);
  ops.push("0.18 0.20 0.24 rg");
  const progLines = wrapText(data.programTitle, 24);
  progLines.slice(0, 2).forEach((line, i) => {
    ops.push(`BT /F1 10 Tf ${col2X} ${metaY - 17 - i * 14} Td (${pdfText(line)}) Tj ET`);
  });
  ops.push(
    `BT /F1 9.5 Tf ${col2X} ${metaY - 17 - Math.min(progLines.length, 2) * 14} Td (100% ke Pos RAB) Tj ET`,
  );

  // Column 3: Clean left-aligned key-value grid (no truncation, exact vertical alignment)
  const metaRows: Array<[string, string]> = [
    ["No. Kwitansi", data.code],
    ["Tanggal", data.dateLabel],
    ["Kanal", data.channelBrand],
    ["Status", "TERVERIFIKASI"],
  ];
  metaRows.forEach(([label, val], idx) => {
    const rowY = metaY - idx * 18;
    ops.push("0.063 0.094 0.125 rg");
    ops.push(`BT /F2 9.5 Tf 344 ${rowY} Td (${pdfText(label)}) Tj ET`);
    ops.push("0.40 0.44 0.48 rg");
    ops.push(`BT /F1 9.5 Tf 410 ${rowY} Td (:) Tj ET`);
    ops.push("0.18 0.20 0.24 rg");
    ops.push(`BT /F1 9.5 Tf 418 ${rowY} Td (${pdfText(val)}) Tj ET`);
  });

  // ── 3. FOUR-COLUMN BORDERED TABLE ──────────────────────────────────────────
  const tableTop = 556;
  const headerH = 28;
  const rowH = 30;
  const colQty = L; // 48..96 (w=48)
  const colDesc = 96; // 96..340 (w=244)
  const colUnit = 340; // 340..444 (w=104)
  const colAmt = 444; // 444..547 (w=103)

  // Header background (#f2f2f2)
  ops.push("0.949 0.949 0.949 rg");
  ops.push(`${L} ${tableTop - headerH} ${R - L} ${headerH} re f`);

  // Table border stroke (#9e9e9e)
  ops.push("0.62 0.62 0.62 RG 0.8 w");
  const tableRows = [
    {
      qty: "1",
      desc: `Donasi Program - ${data.programTitle}`.slice(0, 42),
      unit: formatRupiah(data.nominal),
      amt: formatRupiah(data.nominal),
    },
    {
      qty: "1",
      desc: "Biaya Platform (100% ke Program)",
      unit: "Rp 0",
      amt: "Rp 0",
    },
  ];
  const tableBottom = tableTop - headerH - tableRows.length * rowH;

  // Outer box
  ops.push(`${L} ${tableBottom} ${R - L} ${tableTop - tableBottom} re S`);
  // Vertical dividers
  ops.push(`${colDesc} ${tableBottom} m ${colDesc} ${tableTop} l S`);
  ops.push(`${colUnit} ${tableBottom} m ${colUnit} ${tableTop} l S`);
  ops.push(`${colAmt} ${tableBottom} m ${colAmt} ${tableTop} l S`);
  // Horizontal dividers
  ops.push(`${L} ${tableTop - headerH} m ${R} ${tableTop - headerH} l S`);
  for (let i = 1; i < tableRows.length; i++) {
    const yLine = tableTop - headerH - i * rowH;
    ops.push(`${L} ${yLine} m ${R} ${yLine} l S`);
  }

  // Header labels
  ops.push("0.063 0.094 0.125 rg");
  const hdrY = tableTop - 18;
  ops.push(`BT /F2 9.5 Tf ${colQty + 13} ${hdrY} Td (QTY) Tj ET`);
  ops.push(`BT /F2 9.5 Tf ${colDesc + 82} ${hdrY} Td (DESKRIPSI) Tj ET`);
  ops.push(`BT /F2 9.5 Tf ${colUnit + 26} ${hdrY} Td (NOMINAL) Tj ET`);
  ops.push(`BT /F2 9.5 Tf ${colAmt + 28} ${hdrY} Td (JUMLAH) Tj ET`);

  // Data rows
  ops.push("0.12 0.14 0.18 rg");
  tableRows.forEach((row, idx) => {
    const textY = tableTop - headerH - idx * rowH - 19;
    ops.push(`BT /F1 9.5 Tf ${colQty + 21} ${textY} Td (${pdfText(row.qty)}) Tj ET`);
    ops.push(`BT /F1 9.5 Tf ${colDesc + 10} ${textY} Td (${pdfText(row.desc)}) Tj ET`);
    const uX = rightAlignX(row.unit, 9.5, colAmt - 10, false);
    const aX = rightAlignX(row.amt, 9.5, R - 10, false);
    ops.push(`BT /F1 9.5 Tf ${uX.toFixed(1)} ${textY} Td (${pdfText(row.unit)}) Tj ET`);
    ops.push(`BT /F1 9.5 Tf ${aX.toFixed(1)} ${textY} Td (${pdfText(row.amt)}) Tj ET`);
  });

  // ── 4. SUBTOTAL / ADMIN / TOTAL SUMMARY ────────────────────────────────────
  const subH = 26;
  const sub1Top = tableBottom;
  const sub2Top = sub1Top - subH;
  const totalTop = sub2Top - subH;
  const totalH = 34;
  const totalBottom = totalTop - totalH;

  // Borders for right amount column under table
  ops.push("0.62 0.62 0.62 RG 0.8 w");
  ops.push(`${colAmt} ${totalTop} ${R - colAmt} ${subH * 2} re S`);
  ops.push("0.949 0.949 0.949 rg");
  ops.push(`${colAmt} ${totalBottom} ${R - colAmt} ${totalH} re f`);
  ops.push(`${colAmt} ${totalBottom} ${R - colAmt} ${totalH} re S`);

  // Subtotal row
  ops.push("0.12 0.14 0.18 rg");
  const subLabelX = rightAlignX("Subtotal", 10, colAmt - 12, false);
  const subVal = formatRupiah(data.nominal);
  const subValX = rightAlignX(subVal, 10, R - 10, false);
  ops.push(`BT /F1 10 Tf ${subLabelX.toFixed(1)} ${sub1Top - 17} Td (Subtotal) Tj ET`);
  ops.push(`BT /F1 10 Tf ${subValX.toFixed(1)} ${sub1Top - 17} Td (${pdfText(subVal)}) Tj ET`);

  // Biaya Admin 0% row
  const taxLabel = "Biaya Admin 0%";
  const taxLabelX = rightAlignX(taxLabel, 10, colAmt - 12, false);
  const taxValX = rightAlignX("Rp 0", 10, R - 10, false);
  ops.push(`BT /F1 10 Tf ${taxLabelX.toFixed(1)} ${sub2Top - 17} Td (${taxLabel}) Tj ET`);
  ops.push(`BT /F1 10 Tf ${taxValX.toFixed(1)} ${sub2Top - 17} Td (Rp 0) Tj ET`);

  // TOTAL row
  ops.push("0.063 0.094 0.125 rg");
  const totLabelX = rightAlignX("TOTAL", 13, colAmt - 12, true);
  const totValX = rightAlignX(subVal, 12.5, R - 10, true);
  ops.push(`BT /F2 13 Tf ${totLabelX.toFixed(1)} ${totalTop - 22} Td (TOTAL) Tj ET`);
  ops.push(`BT /F2 12.5 Tf ${totValX.toFixed(1)} ${totalTop - 22} Td (${pdfText(subVal)}) Tj ET`);

  // ── 5. SIGNATURE BLOCK ─────────────────────────────────────────────────────
  const sigY = totalBottom - 44;
  ops.push("0.063 0.094 0.125 RG 1.6 w 1 J 1 j");
  ops.push(
    `440 ${sigY} m 455 ${sigY + 24} 468 ${sigY - 12} 482 ${sigY + 14} c 496 ${sigY + 28} 510 ${sigY - 6} 534 ${sigY + 8} c S`,
  );
  ops.push("0.35 0.38 0.42 rg");
  const sigCaption = `Pengurus ${data.orgShort}`;
  const sigCaptionX = rightAlignX(sigCaption, 9, R - 4, false);
  ops.push(`BT /F1 9 Tf ${sigCaptionX.toFixed(1)} ${sigY - 22} Td (${pdfText(sigCaption)}) Tj ET`);

  // ── 6. FOOTER TERMS & CONDITIONS ───────────────────────────────────────────
  ops.push("0.063 0.094 0.125 rg");
  ops.push(`BT /F2 10 Tf ${L} 112 Td (Ketentuan & Transparansi) Tj ET`);
  ops.push("0.22 0.25 0.30 rg");
  ops.push(
    `BT /F1 9.5 Tf ${L} 95 Td (${pdfText("100% donasi tercatat transparan pada pos RAB yayasan.")}) Tj ET`,
  );
  ops.push(
    `BT /F1 9.5 Tf ${L} 72 Td (${pdfText("Bukti donasi elektronik ini diterbitkan resmi oleh " + data.orgName + ".")}) Tj ET`,
  );

  const stream = ops.join("\n");
  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

export function downloadDonationReceiptPdf(data: DonationReceiptPdfInput): void {
  if (typeof window === "undefined") return;
  const blob = buildReceiptPdfBlob(data);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeCode = data.code.replace(/[^a-zA-Z0-9_-]/g, "");
  link.href = url;
  link.download = `Bukti-Donasi-${safeCode || "GNOTA"}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
