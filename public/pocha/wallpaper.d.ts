export type VerseContent = { verse: string; reference: string };
export type GeneratedImage = { blob: Blob; filename: string };
export function generateWallpapers(data: VerseContent): Promise<{ images: GeneratedImage[]; template: string }>;
