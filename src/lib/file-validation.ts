export const PDF_UPLOAD_ERROR = "Bukti pendukung wajib diunggah dalam format PDF.";

export const isPdfFile = (file: File): boolean =>
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
