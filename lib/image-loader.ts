'use client';

export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }
  const separator = src.includes('?') ? '&' : '?';
  return `${src}${separator}w=${width}&q=${quality ?? 85}`;
}
