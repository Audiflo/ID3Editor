import type { ID3LyricsEntry, ID3LyricLine } from "../types/index.d";

export function parseLrc(text: string): ID3LyricsEntry | null {
  const lines: ID3LyricLine[] = [];
  const untimed: string[] = [];

  for (const line of text.replace(/\r/g, "").split("\n")) {
    const match = line.match(/\[(\d{1,3}):(\d{2})[:.](\d{2,3})\](.*)/);
    if (!match) {
      if (line.trim()) untimed.push(line.trim());
      continue;
    }
    const minutes = Number(match[1]);
    const seconds = Number(match[2]);
    const fraction = match[3];
    const millis = fraction.length === 3 ? Number(fraction) : Number(fraction) * 10;
    lines.push({
      text: match[4].trim(),
      timestamp: minutes * 60_000 + seconds * 1000 + millis,
    });
  }

  lines.sort((a, b) => (a.timestamp ?? 0) - (b.timestamp ?? 0));
  if (!lines.length && !untimed.length) return null;

  return {
    language: "eng",
    description: "Lyrics",
    type: 1,
    text: lines.length ? lines.map((line) => line.text).join("\n") : untimed.join("\n"),
    syncText: lines.length ? lines : undefined,
    timeStampFormat: lines.length ? 2 : undefined,
  };
}

export function lyricsToText(entry: ID3LyricsEntry): string {
  if (entry.syncText?.length) {
    return entry.syncText
      .map((line) => {
        const timestamp = line.timestamp ?? 0;
        const minutes = Math.floor(timestamp / 60_000)
          .toString()
          .padStart(2, "0");
        const seconds = Math.floor((timestamp % 60_000) / 1000)
          .toString()
          .padStart(2, "0");
        const millis = (timestamp % 1000).toString().padStart(3, "0");
        return `[${minutes}:${seconds}.${millis}]${line.text}`;
      })
      .join("\n");
  }
  return entry.text || "";
}

export function emptyLyricsEntry(): ID3LyricsEntry {
  return {
    language: "eng",
    description: "Lyrics",
    text: "",
    type: 1,
    timeStampFormat: 2,
    syncText: [],
  };
}
