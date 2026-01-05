const EXTENSIONS = ["pdf", "docx", "jpg", "png", "xlsx"] as const;
type FileExt = (typeof EXTENSIONS)[number] | "other";

export function detectFileExt(file: File): FileExt {
  const mime = file.type;
  const name = file.name.toLowerCase();

  if (mime === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (
    mime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    name.endsWith(".docx")
  )
    return "docx";
  if (
    mime ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    name.endsWith(".xlsx")
  )
    return "xlsx";
  if (mime.startsWith("image/jpeg") || name.endsWith(".jpg")) return "jpg";
  if (mime.startsWith("image/png") || name.endsWith(".png")) return "png";

  return "other";
}