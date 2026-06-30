export function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export function isErrorResponse(blob: Blob): boolean {
  if (blob.type === "application/json") {
    return true;
  }
  return false;
}

export async function handleToolResponse(response: any, filename: string, onError?: (msg: string) => void) {
  const blob = new Blob([response.data], { type: response.headers["content-type"] });

  if (blob.type === "application/json") {
    const text = await blob.text();
    try {
      const json = JSON.parse(text);
      if (onError) onError(json.message || "An error occurred");
    } catch {
      if (onError) onError("An error occurred");
    }
    return;
  }

  downloadBlob(blob, filename);
}
