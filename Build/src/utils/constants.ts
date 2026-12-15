import type { ID3Metadata, ID3PictureType, ID3Tags } from "../types/index.d";

export const DEFAULT_TAGS: ID3Tags = {
  title: "",
  subtitle: "",
  artist: "",
  artists: [],
  album: "",
  albumArtist: "",
  albumArtists: [],
  trackNumber: "",
  trackTotal: "",
  discNumber: "",
  discTotal: "",
  year: "",
  releaseDate: "",
  originalReleaseDate: "",
  recordingDate: "",
  genre: "",
  genres: [],
  composer: "",
  composers: [],
  lyricist: "",
  lyricists: [],
  conductor: "",
  remixer: "",
  arranger: "",
  engineer: "",
  producer: "",
  mixer: "",
  djMixer: "",
  publisher: "",
  copyright: "",
  bpm: "",
  initialKey: "",
  mood: "",
  language: "",
  grouping: "",
  work: "",
  movement: "",
  movementNumber: "",
  movementTotal: "",
  isrc: "",
  barcode: "",
  catalogNumber: "",
  encoder: "",
  encodedBy: "",
  encoderSettings: "",
  comment: "",
  website: "",
  originalAlbum: "",
  originalArtist: "",
  titleSort: "",
  artistSort: "",
  albumSort: "",
  albumArtistSort: "",
  compilation: false,
  playCount: "",
  rating: "",
  replayGainTrackGain: "",
  replayGainTrackPeak: "",
  replayGainAlbumGain: "",
  replayGainAlbumPeak: "",
  replayGainTrackRange: "",
  replayGainAlbumRange: "",
  replayGainReferenceLoudness: "",
};

export function emptyMetadata(): ID3Metadata {
  return {
    tags: { ...DEFAULT_TAGS },
    pictures: [],
    comments: [],
    lyrics: [],
    customTags: [],
    urls: [],
    identifiers: [],
    popularimeters: [],
    credits: [],
    chapters: [],
    rawFrames: [],
  };
}

export const PICTURE_TYPES: Record<number, string> = {
  0: "Other",
  1: "32x32 pixels 'file icon' (PNG only)",
  2: "Other file icon",
  3: "Cover (front)",
  4: "Cover (back)",
  5: "Leaflet page",
  6: "Media (label side of CD)",
  7: "Lead artist / soloist",
  8: "Artist / performer",
  9: "Conductor",
  10: "Band / orchestra",
  11: "Composer",
  12: "Lyricist / text writer",
  13: "Recording location",
  14: "During recording",
  15: "During performance",
  16: "Movie / video screen capture",
  17: "A bright coloured fish",
  18: "Illustration",
  19: "Band / artist logotype",
  20: "Publisher / studio logotype",
};

export const PICTURE_TYPE_OPTIONS = Object.entries(PICTURE_TYPES).map(
  ([value, label]) => ({ value: Number(value) as ID3PictureType, label }),
);

export const MANAGED_NATIVE_IDS = new Set([
  "TIT2",
  "TIT1",
  "TIT3",
  "TPE1",
  "TPE2",
  "TPE3",
  "TPE4",
  "TALB",
  "TOAL",
  "TOPE",
  "TRCK",
  "TPOS",
  "TYER",
  "TDRC",
  "TDRL",
  "TDOR",
  "TCON",
  "TCOM",
  "TEXT",
  "TOLY",
  "TPUB",
  "TCOP",
  "TBPM",
  "TKEY",
  "TMOO",
  "TLAN",
  "TSRC",
  "TSOT",
  "TSOP",
  "TSOA",
  "TSO2",
  "TMCL",
  "TIPL",
  "IPLS",
  "TCMP",
  "TENC",
  "TSSE",
  "COMM",
  "USLT",
  "SYLT",
  "APIC",
  "WXXX",
  "WOAR",
  "WOAS",
  "WORS",
  "WCOM",
  "WCOP",
  "WPUB",
  "WOAF",
  "WPAY",
  "UFID",
  "POPM",
  "PCNT",
  "CHAP",
  "CTOC",
  "PRIV",
]);

export function isMp3(file: File): boolean {
  const type = (file.type || "").toLowerCase();
  return (
    type === "audio/mpeg" ||
    type === "audio/mp3" ||
    /\.mp3$/i.test(file.name)
  );
}

export function splitList(value?: string): string[] {
  if (!value) return [];
  return value
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function joinList(values?: string[]): string {
  return (values ?? []).filter(Boolean).join(", ");
}

export function firstString(value: unknown): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? trimmed : undefined;
  }
  if (typeof value === "number" || typeof value === "bigint") {
    return String(value);
  }
  if (typeof value === "boolean") return value ? "true" : "false";
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = firstString(item);
      if (found) return found;
    }
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of [
      "text",
      "description",
      "shortText",
      "url",
      "value",
      "lyrics",
      "identifier",
      "id",
    ]) {
      const found = firstString(record[key]);
      if (found) return found;
    }
  }
  return undefined;
}

export function collectStrings(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => collectStrings(item));
  }
  const found = firstString(value);
  return found ? [found] : [];
}

export function patchValue(value?: string): string | null | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export function integerOrUndefined(value?: string): number | undefined {
  if (!value || !/^-?\d+$/.test(value.trim())) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function asciiUrl(value?: string): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  try {
    return new URL(trimmed).toString();
  } catch {
    let result = "";
    for (const character of trimmed) {
      result += (character.codePointAt(0) ?? 0) > 255
        ? encodeURIComponent(character)
        : character;
    }
    return result;
  }
}

export function asciiLatin1(value?: string): string {
  return (value ?? "")
    .split("")
    .map((character) =>
      (character.codePointAt(0) ?? 0) > 255 ? "?" : character,
    )
    .join("");
}

export function sanitizeFileName(value: string): string {
  return value
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function outputFileName(tags: ID3Tags, originalName: string): string {
  const artist = sanitizeFileName(tags.artist || joinList(tags.artists));
  const title = sanitizeFileName(tags.title || "");
  const base = sanitizeFileName(originalName.replace(/\.[^/.]+$/, ""));
  if (artist && title) return `${artist} - ${title}.mp3`;
  if (title) return `${title}.mp3`;
  return `${base || "audio"}_tagged.mp3`;
}
