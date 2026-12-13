/**
 * The person's notes for a report to the police, as one typed object. Built on
 * the phone from what they typed; Skif files nothing.
 */
import type { Report } from "@/lib/theft";

export type ReportItem = { label: string; serial?: string; imei?: string };

export type ReportNotes = {
  v: 1;
  kind: "police_report";
  place?: { label: string; lat?: number; lon?: number };
  what: string;
  when: string;
  where: string;
  items: ReportItem[];
  transcript?: string;
};

const list = (text: string) => text.split(",").map((s) => s.trim()).filter(Boolean);

/** The IMEI or serial field goes with the first item, where a phone usually is. */
export function toReportNotes(report: Report): ReportNotes {
  const numbers = list(report.serial);
  const imei = numbers.find((n) => /^\d{15}$/.test(n));
  const serial = numbers.filter((n) => n !== imei).join(", ");
  const labels = list(report.items);
  const items: ReportItem[] = (labels.length ? labels : imei || serial ? [""] : []).map((label, i) => ({
    label,
    ...(i === 0 && imei ? { imei } : {}),
    ...(i === 0 && serial ? { serial } : {}),
  }));
  const where = report.where.trim();
  return { v: 1, kind: "police_report", ...(where ? { place: { label: where } } : {}), what: report.what.trim(), when: report.when.trim(), where, items };
}
