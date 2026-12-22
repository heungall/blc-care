import type { GeneratedImage, VerseContent } from "./wallpaper";

export const PRINT_YEAR: 2027;
export function generatePrints(data: VerseContent): Promise<{ images: GeneratedImage[]; width: number; height: number }>;
