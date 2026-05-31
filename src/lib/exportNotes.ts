import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun } from "docx";
import * as XLSX from "xlsx";

export type ExportFormat = "pdf" | "docx" | "xlsx";

export type NoteExportPayload = {
  title: string;
  subject: string;
  level: string;
  mode: string;
  content: string;
  createdAt: string;
};

function safeFilename(title: string) {
  return title.replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
}

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function exportPdf(payload: NoteExportPayload, filename: string) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const pageWidth = doc.internal.pageSize.getWidth() - margin * 2;
  let y = margin;

  doc.setFontSize(18);
  doc.text(payload.title, margin, y);
  y += 28;

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(
    `Subject: ${payload.subject} · Level: ${payload.level} · Mode: ${payload.mode}`,
    margin,
    y,
  );
  y += 16;
  doc.text(`Generated: ${payload.createdAt.slice(0, 10)}`, margin, y);
  y += 24;

  doc.setTextColor(0);
  doc.setFontSize(11);
  const lines = doc.splitTextToSize(payload.content, pageWidth);
  for (const line of lines) {
    if (y > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(line, margin, y);
    y += 14;
  }

  downloadBlob(`${filename}.pdf`, doc.output("blob"));
}

async function exportDocx(payload: NoteExportPayload, filename: string) {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun({ text: payload.title, bold: true, size: 32 })],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Subject: ${payload.subject} · Level: ${payload.level} · Mode: ${payload.mode}`,
                size: 22,
                color: "666666",
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Generated: ${payload.createdAt.slice(0, 10)}`,
                size: 20,
                color: "666666",
              }),
            ],
          }),
          new Paragraph({ text: "" }),
          ...payload.content.split("\n").map((line) => new Paragraph({ text: line })),
        ],
      },
    ],
  });
  const blob = await Packer.toBlob(doc);
  downloadBlob(`${filename}.docx`, blob);
}

function exportXlsx(payload: NoteExportPayload, filename: string) {
  const metaRows = [
    ["Title", payload.title],
    ["Subject", payload.subject],
    ["Level", payload.level],
    ["Mode", payload.mode],
    ["Generated", payload.createdAt],
    ["", ""],
    ["Content", ""],
  ];
  const contentRows = payload.content.split("\n").map((line) => ["", line]);
  const ws = XLSX.utils.aoa_to_sheet([...metaRows, ...contentRows]);
  ws["!cols"] = [{ wch: 14 }, { wch: 80 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Study Notes");
  const arrayBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  downloadBlob(`${filename}.xlsx`, new Blob([arrayBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
}

export async function exportNote(payload: NoteExportPayload, format: ExportFormat) {
  const filename = `${safeFilename(payload.title)}-${payload.createdAt.slice(0, 10)}`;

  switch (format) {
    case "pdf":
      await exportPdf(payload, filename);
      break;
    case "docx":
      await exportDocx(payload, filename);
      break;
    case "xlsx":
      exportXlsx(payload, filename);
      break;
  }
}

export function summarizeDiscussion(
  messages: { role: string; content: string }[],
  meta: {
    subject: string;
    level: string;
    mode: string;
    lesson?: string;
    curriculumNote?: string;
    sourceLabel?: string;
  },
): string {
  const userTopics = messages.filter((m) => m.role === "user").map((m) => m.content);
  const assistantPoints = messages
    .filter((m) => m.role === "assistant" && m.content.length > 40)
    .map((m) =>
      m.content
        .split("\n")
        .filter((line) => line.trim() && !line.startsWith("_"))
        .slice(0, 5)
        .join("\n"),
    );

  const lines = [
    `# Study Notes — ${meta.lesson ?? meta.subject}`,
    meta.sourceLabel ? `Source: ${meta.sourceLabel}` : "",
    meta.curriculumNote ? `\n${meta.curriculumNote}\n` : "",
    "",
    "## Topics you explored",
    ...userTopics.slice(-6).map((t, i) => `${i + 1}. ${t}`),
    "",
    "## Key concepts & explanations",
    ...assistantPoints.slice(-3).map((p, i) => `### Point ${i + 1}\n${p}`),
    "",
    "## Session details",
    `- Subject: ${meta.subject}`,
    `- Level: ${meta.level}`,
    `- Mode: ${meta.mode}`,
    meta.lesson ? `- Lesson: ${meta.lesson}` : "",
    "",
    "---",
    "Generated from your AI assistant conversation. Verify important details with your teacher.",
  ].filter(Boolean);
  return lines.join("\n");
}
