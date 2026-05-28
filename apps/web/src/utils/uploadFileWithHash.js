/**
 * Helper: compute SHA-256 hash of a File and return both the hash and the uploaded URL.
 * Uses the platform's useUpload hook for the actual upload.
 */
export async function computeSha256(file) {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Convert a PDF first page (or image file) to a PNG data URL for OCR analysis.
 * For PDFs we just send the raw file; for images we re-encode to PNG.
 * To keep things simple in v1, we only run OCR on image uploads. PDF OCR can be added later.
 */
export async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
