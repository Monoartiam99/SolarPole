export type BottomSheetSnap = "peek" | "half" | "full";

export function nextSheetSnap(current: BottomSheetSnap): BottomSheetSnap {
  if (current === "peek") return "half";
  if (current === "half") return "full";
  return "peek";
}

export function getPdfCanvasScale(viewportWidth: number, attempt: 1 | 2 = 1): number {
  if (attempt === 2) return 0.85;
  if (viewportWidth < 420) return 1.1;
  if (viewportWidth < 768) return 1.25;
  return 2;
}

export async function runMobileSafePdfExport(
  renderAtScale: (scale: number) => Promise<void>,
  viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1024
): Promise<{ ok: boolean; error?: string }> {
  try {
    await renderAtScale(getPdfCanvasScale(viewportWidth, 1));
    return { ok: true };
  } catch (_firstErr) {
    try {
      await renderAtScale(getPdfCanvasScale(viewportWidth, 2));
      return { ok: true };
    } catch (fallbackErr) {
      const message =
        fallbackErr instanceof Error && fallbackErr.message
          ? fallbackErr.message
          : "PDF export ran out of memory on this device. Close other tabs or try again.";
      return { ok: false, error: message };
    }
  }
}