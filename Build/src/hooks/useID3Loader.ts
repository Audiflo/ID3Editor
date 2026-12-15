import { useCallback, useState } from "react";
import type {
  IAudioMetadata,
  ILyricsTag,
  INativeTags,
  IPicture,
} from "music-metadata";
import type {
  ID3Chapter,
  ID3Comment,
  ID3Credit,
  ID3CustomTag,
  ID3Identifier,
  ID3LoadResult,
  ID3LyricLine,
  ID3LyricsEntry,
  ID3Metadata,
  ID3Picture,
  ID3Popularimeter,
  ID3RawFrame,
  ID3Tags,
  ID3Url,
} from "../types/index.d";
import {
  collectStrings,
  firstString,
  isMp3,
  MANAGED_NATIVE_IDS,
  PICTURE_TYPE_OPTIONS,
} from "../utils/constants";

interface NativeTag {
  rawId: string;
  id: string;
  descriptor?: string;
  value: unknown;
}

export function useID3Loader() {
  const [isLoading, setIsLoading] = useState(false);

  const loadMetadata = useCallback(
    async (file: File): Promise<ID3LoadResult> => {
      setIsLoading(true);
      try {
        const { parseBlob } = await import("music-metadata");
        const metadata = await parseBlob(file, { duration: true });
        return normalizeMetadata(metadata);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return { isLoading, loadMetadata, isMp3 };
}

function normalizeMetadata(metadata: IAudioMetadata): ID3LoadResult {
  const common = metadata.common ?? ({} as IAudioMetadata["common"]);
  const native = flattenNative(metadata.native);
  const tags: ID3Tags = {};

  const set = (key: keyof ID3Tags, value: unknown) => {
    const text = firstString(value);
    if (text !== undefined) (tags as Record<string, unknown>)[key] = text;
  };
  const setBool = (key: keyof ID3Tags, value: unknown) => {
    if (typeof value === "boolean") (tags as Record<string, unknown>)[key] = value;
  };
  const setList = (key: keyof ID3Tags, value: unknown) => {
    const values = collectStrings(value);
    if (values.length) (tags as Record<string, unknown>)[key] = values;
  };

  const nativeText = (id: string, descriptor?: string) =>
    getNativeText(native, id, descriptor);
  const pickList = (...ids: string[]) => {
    const values = ids.flatMap((id) => getNativeValues(native, id));
    return [...new Set(values)];
  };

  set("title", common.title ?? nativeText("TIT2"));
  set("subtitle", common.subtitles?.[0] ?? nativeText("TIT3"));
  set("artist", common.artist ?? common.artists?.[0]);
  setList("artists", common.artists ?? nativeText("TPE1"));
  set("album", common.album ?? nativeText("TALB"));
  set("albumArtist", common.albumArtist ?? common.albumArtists?.[0]);
  setList("albumArtists", common.albumArtists ?? nativeText("TPE2"));
  set("trackNumber", common.trackNumber ?? splitPair(nativeText("TRCK"))[0]);
  set("trackTotal", common.trackTotal ?? splitPair(nativeText("TRCK"))[1]);
  set("discNumber", common.discNumber ?? splitPair(nativeText("TPOS"))[0]);
  set("discTotal", common.discTotal ?? splitPair(nativeText("TPOS"))[1]);
  set("year", common.year ?? nativeText("TYER") ?? nativeText("TDRC"));
  set("releaseDate", common.releaseDate ?? common.date ?? nativeText("TDRL"));
  set(
    "originalReleaseDate",
    common.originalDate ?? common.originalYear ?? nativeText("TDOR") ?? nativeText("TORY"),
  );
  set("recordingDate", common.recordingDate ?? nativeText("TDRC"));
  set("genre", common.genres?.[0]);
  setList("genres", common.genres ?? pickList("TCON"));
  set("composer", common.composers?.[0]);
  setList("composers", common.composers ?? pickList("TCOM"));
  set("lyricist", common.lyricists?.[0]);
  setList("lyricists", common.lyricists ?? pickList("TEXT", "TOLY"));
  set("conductor", common.conductors?.[0] ?? nativeText("TPE3"));
  set("remixer", common.remixers?.[0] ?? nativeText("TPE4"));
  set("arranger", common.arrangers?.[0] ?? nativeText("TXXX", "Arranger"));
  set("engineer", common.engineers?.[0] ?? nativeText("TXXX", "Engineer"));
  set("producer", common.producers?.[0] ?? nativeText("TXXX", "Producer"));
  set("mixer", common.mixers?.[0] ?? nativeText("TXXX", "Mixed By"));
  set("djMixer", common.djMixers?.[0] ?? nativeText("TXXX", "DJ-Mixer"));
  set("publisher", common.labels?.[0] ?? common.publishers?.[0] ?? nativeText("TPUB"));
  set("copyright", common.copyright ?? nativeText("TCOP"));
  set("bpm", common.bpm ?? nativeText("TBPM"));
  set("initialKey", common.key ?? nativeText("TKEY"));
  set("mood", common.mood ?? nativeText("TMOO") ?? nativeText("TXXX", "Mood"));
  set("language", common.language ?? nativeText("TLAN"));
  set("grouping", common.grouping ?? nativeText("TIT1") ?? nativeText("GRP1"));
  set("work", common.work ?? nativeText("TPRO") ?? nativeText("MVNM"));
  set("movement", common.movement ?? nativeText("MVNM"));
  set("movementNumber", common.movementNumber ?? nativeText("MVIN"));
  set("movementTotal", common.movementTotal ?? nativeText("TXXX", "Movement Total"));
  set("isrc", common.isrcs?.[0] ?? nativeText("TSRC"));
  set("barcode", common.barcode ?? nativeText("TXXX", "BARCODE"));
  set("catalogNumber", common.catalogNumber?.[0] ?? nativeText("TXXX", "CATALOGNUMBER"));
  set("encoder", common.encodedBy ?? nativeText("TENC"));
  set("encodedBy", common.encodedBy ?? nativeText("TXXX", "Encoded By"));
  set("encoderSettings", common.encoderSettings ?? nativeText("TSSE"));
  set("comment", common.comments?.find((comment) => !comment.descriptor)?.text ?? common.comments?.[0]?.text);
  set("website", common.website ?? getNativeUrl(native));
  set("originalAlbum", common.originalAlbum ?? nativeText("TOAL"));
  set("originalArtist", common.originalArtist ?? nativeText("TOPE"));
  set("titleSort", common.titleSort ?? nativeText("TSOT"));
  set("artistSort", common.artistSort ?? nativeText("TSOP"));
  set("albumSort", common.albumSort ?? nativeText("TSOA"));
  set("albumArtistSort", common.albumArtistSort ?? nativeText("TSO2"));
  setBool("compilation", common.compilation ?? nativeText("TCMP") === "1");
  set("playCount", getNativeNumber(native, "PCNT"));
  set(
    "rating",
    common.rating?.[0]?.rating ?? getNativePopularimeter(native)?.rating,
  );
  set("replayGainTrackGain", nativeText("TXXX", "REPLAYGAIN_TRACK_GAIN"));
  set("replayGainTrackPeak", nativeText("TXXX", "REPLAYGAIN_TRACK_PEAK"));
  set("replayGainAlbumGain", nativeText("TXXX", "REPLAYGAIN_ALBUM_GAIN"));
  set("replayGainAlbumPeak", nativeText("TXXX", "REPLAYGAIN_ALBUM_PEAK"));
  set("replayGainTrackRange", nativeText("TXXX", "REPLAYGAIN_TRACK_RANGE"));
  set("replayGainAlbumRange", nativeText("TXXX", "REPLAYGAIN_ALBUM_RANGE"));
  set(
    "replayGainReferenceLoudness",
    common.replayGainReferenceLoudness ?? nativeText("TXXX", "REPLAYGAIN_REFERENCE_LOUDNESS"),
  );

  const pictures: ID3Picture[] = (common.picture ?? []).map(mapPicture);
  const comments: ID3Comment[] = (common.comments ?? []).map(mapComment);
  const lyrics = extractLyrics(common.lyrics, native);
  const customTags: ID3CustomTag[] = (common.customTags ?? []).map((tag) => ({
    description: tag.name,
    value: tag.value,
  }));
  if (!customTags.length) {
    for (const tag of native) {
      if (tag.id === "TXXX") {
        customTags.push({
          description: tag.descriptor ?? "",
          value: firstString(tag.value) ?? "",
        });
      }
    }
  }

  const urls: ID3Url[] = (common.urls ?? []).map(mapUrl);
  if (!urls.length) {
    for (const tag of native) {
      if (tag.id === "WXXX") {
        urls.push({
          description: tag.descriptor,
          url: firstString(tag.value) ?? "",
        });
      }
    }
  }

  const identifiers: ID3Identifier[] = native
    .filter((tag) => tag.id === "UFID")
    .map((tag) => {
      const value = tag.value as { owner_identifier?: string; identifier?: unknown };
      return {
        owner: value?.owner_identifier ?? tag.descriptor ?? "",
        identifier: decodeIdentifier(value?.identifier ?? tag.value),
      };
    });

  const popularimeters: ID3Popularimeter[] = native
    .filter((tag) => tag.id === "POPM")
    .map((tag) => {
      const value = tag.value as {
        email?: string;
        rating?: number;
        counter?: number;
      };
      return {
        email: value?.email ?? "",
        rating: typeof value?.rating === "number" ? value.rating : 0,
        counter: String(value?.counter ?? 0),
      };
    });

  const credits: ID3Credit[] = [];
  for (const id of ["TMCL", "TIPL", "IPLS"]) {
    for (const tag of native.filter((entry) => entry.id === id)) {
      for (const [role, people] of Object.entries(
        (tag.value ?? {}) as Record<string, string[]>,
      )) {
        credits.push({ role, people: collectStrings(people) });
      }
    }
  }

  const chapters: ID3Chapter[] = (common.chapters ?? []).map((chapter, index) => ({
    elementId: chapter.id ?? `ch${index + 1}`,
    start: chapter.start,
    end: chapter.end,
    title: chapter.title,
    url: chapter.url?.url,
  }));

  const rawFrames: ID3RawFrame[] = [];
  for (const tag of native) {
    if (MANAGED_NATIVE_IDS.has(tag.id)) continue;
    if (tag.id === "TXXX" || tag.id === "WXXX") continue;
    const value = firstString(tag.value);
    if (value) rawFrames.push({ id: tag.rawId, value });
  }

  const result: ID3Metadata = {
    tags,
    pictures,
    comments,
    lyrics,
    customTags,
    urls,
    identifiers,
    popularimeters,
    credits,
    chapters,
    rawFrames,
  };

  return {
    ...result,
    info: {
      container: metadata.format.container ?? "MP3",
      codec: metadata.format.codec,
      sampleRate: metadata.format.sampleRate,
      numberOfChannels: metadata.format.numberOfChannels,
      bitrate: metadata.format.bitrate,
      duration: metadata.format.duration,
      tagCount: native.length,
    },
  };
}

function mapPicture(picture: IPicture): ID3Picture {
  const typeIndex =
    PICTURE_TYPE_OPTIONS.find((option) => option.label === picture.type)?.value ?? 3;
  return {
    data: new Uint8Array(picture.data),
    format: picture.format || "image/jpeg",
    description: picture.description ?? "",
    type: (typeIndex >= 0 ? typeIndex : 3) as ID3Picture["type"],
    name: picture.name,
  };
}

function mapComment(comment: { language?: string; descriptor?: string; text?: string }): ID3Comment {
  return {
    language: comment.language ?? "eng",
    description: comment.descriptor ?? "",
    text: comment.text ?? "",
  };
}

function mapUrl(url: { type: string; url: string; description?: string }): ID3Url {
  const types = new Set([
    "commercial",
    "audioFile",
    "audioSource",
    "radioStation",
    "payment",
    "publisher",
    "user",
  ]);
  return {
    type: (types.has(url.type) ? url.type : "user") as ID3Url["type"],
    description: url.description ?? url.type,
    url: url.url,
  };
}

function extractLyrics(
  lyrics: ILyricsTag[] | undefined,
  native: NativeTag[],
): ID3LyricsEntry[] {
  const result: ID3LyricsEntry[] = [];
  for (const lyric of lyrics ?? []) {
    const syncText = lyric.syncText
      ?.filter((line) => line.text)
      .map((line) => ({
        text: line.text,
        timestamp: line.timestamp ?? 0,
      }));
    result.push({
      language: lyric.language ?? "eng",
      description: lyric.descriptor ?? "Lyrics",
      text: lyric.text ?? "",
      type: typeof lyric.contentType === "number" ? lyric.contentType : 1,
      timeStampFormat:
        typeof lyric.timeStampFormat === "number"
          ? lyric.timeStampFormat
          : syncText?.length
            ? 2
            : undefined,
      syncText: syncText?.length ? syncText : undefined,
    });
  }

  if (!result.length) {
    for (const tag of native.filter((entry) => entry.id === "USLT")) {
      const value = tag.value as {
        language?: string;
        descriptor?: string;
        description?: string;
        text?: string;
        lyrics?: string;
      };
      result.push({
        language: value?.language ?? "eng",
        description: value?.descriptor ?? value?.description ?? "",
        text: value?.text ?? value?.lyrics ?? "",
        type: 1,
      });
    }
    for (const tag of native.filter((entry) => entry.id === "SYLT")) {
      const value = tag.value as {
        language?: string;
        descriptor?: string;
        description?: string;
        shortText?: string;
        text?: unknown;
        events?: unknown;
        syncText?: unknown;
        contentType?: number;
        type?: number;
        timeStampFormat?: number;
      };
      const syncText: ID3LyricLine[] = [];
      const add = (item: unknown) => {
        if (Array.isArray(item)) {
          const text = firstString(item[0]);
          const timestamp = Number(item[1] ?? 0);
          if (text) {
            syncText.push({
              text,
              timestamp: Number.isFinite(timestamp) ? Math.max(0, timestamp) : 0,
            });
          }
          return;
        }
        if (!item || typeof item !== "object") return;
        const record = item as Record<string, unknown>;
        const text = firstString(record.text ?? record.content);
        const timestamp = Number(
          record.timeStamp ?? record.timestamp ?? record.time ?? 0,
        );
        if (text) {
          syncText.push({
            text,
            timestamp: Number.isFinite(timestamp) ? Math.max(0, timestamp) : 0,
          });
        }
      };
      const rows = value?.syncText ?? value?.text ?? value?.events;
      if (Array.isArray(rows)) rows.forEach(add);
      if (!syncText.length) continue;
      result.push({
        language: value?.language ?? "eng",
        description:
          value?.descriptor ?? value?.description ?? value?.shortText ?? "Lyrics",
        text: syncText.map((line) => line.text).join("\n"),
        type: value?.contentType ?? value?.type ?? 1,
        timeStampFormat: value?.timeStampFormat ?? 2,
        syncText,
      });
    }
  }
  return mergeLyricsFrames(result);
}

function mergeLyricsFrames(entries: ID3LyricsEntry[]): ID3LyricsEntry[] {
  const paired = new Map<number, number>();
  const synchronized = (entry: ID3LyricsEntry) =>
    Boolean(entry.syncText?.length) ||
    entry.timeStampFormat === 1 ||
    entry.timeStampFormat === 2;
  const sameFrameKey = (left: ID3LyricsEntry, right: ID3LyricsEntry) =>
    left.language.trim().toLowerCase() === right.language.trim().toLowerCase() &&
    left.description.trim().toLowerCase() ===
      right.description.trim().toLowerCase();

  entries.forEach((entry, index) => {
    if (!synchronized(entry) || paired.has(index)) return;
    const unsynchronizedIndex = entries.findIndex(
      (candidate, candidateIndex) =>
        !synchronized(candidate) &&
        !paired.has(candidateIndex) &&
        sameFrameKey(entry, candidate),
    );
    if (unsynchronizedIndex >= 0) {
      paired.set(index, unsynchronizedIndex);
      paired.set(unsynchronizedIndex, index);
    }
  });

  const result: ID3LyricsEntry[] = [];
  const seen = new Set<string>();
  entries.forEach((entry, index) => {
    const pairIndex = paired.get(index);
    let merged = entry;
    if (pairIndex !== undefined) {
      if (pairIndex < index) return;
      const unsynchronized = synchronized(entry) ? entries[pairIndex] : entry;
      const timed = synchronized(entry) ? entry : entries[pairIndex];
      merged = {
        ...unsynchronized,
        type: timed.type ?? unsynchronized.type,
        timeStampFormat: timed.timeStampFormat,
        syncText: timed.syncText,
      };
    }
    const key = `${synchronized(merged) ? "S" : "U"}\u0000${merged.language.trim().toLowerCase()}\u0000${merged.description.trim().toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    result.push(merged);
  });
  return result;
}

function flattenNative(groups: INativeTags | undefined): NativeTag[] {
  if (!groups) return [];
  return Object.values(groups).flatMap((tagList) =>
    (tagList ?? []).flatMap((tag) => {
      if (!tag || typeof tag.id !== "string") return [];
      const [rawId, ...rest] = tag.id.split(":");
      return [
        {
          rawId: tag.id,
          id: rawId.trim().toUpperCase(),
          descriptor: rest.join(":").trim() || undefined,
          value: tag.value,
        },
      ];
    }),
  );
}

function getNativeText(
  tags: NativeTag[],
  id: string,
  descriptor?: string,
): string | undefined {
  const values = getNativeValues(tags, id, descriptor);
  return values[0];
}

function getNativeValues(
  tags: NativeTag[],
  id: string,
  descriptor?: string,
): string[] {
  const wanted = id.trim().toUpperCase();
  const wantedDescriptor = descriptor?.trim().toLowerCase();
  const values: string[] = [];
  for (const tag of tags) {
    if (tag.id !== wanted) continue;
    if (
      wantedDescriptor &&
      tag.descriptor?.trim().toLowerCase() !== wantedDescriptor
    ) {
      continue;
    }
    const found = collectStrings(tag.value);
    for (const value of found) {
      if (!values.includes(value)) values.push(value);
    }
  }
  return values;
}

function getNativeNumber(tags: NativeTag[], id: string): string | undefined {
  const value = tags.find((tag) => tag.id === id)?.value;
  if (typeof value === "number") return String(value);
  return firstString(value);
}

function getNativePopularimeter(native: NativeTag[]): { rating: number } | undefined {
  const tag = native.find((entry) => entry.id === "POPM");
  if (!tag || !tag.value || typeof tag.value !== "object") return undefined;
  const value = tag.value as { rating?: number };
  return typeof value.rating === "number" ? { rating: value.rating } : undefined;
}

function getNativeUrl(tags: NativeTag[]): string | undefined {
  const wxxx = tags.find(
    (tag) =>
      tag.id === "WXXX" &&
      tag.descriptor?.trim().toLowerCase() === "website",
  );
  const found =
    firstString(wxxx?.value) ??
    getNativeText(tags, "WOAR") ??
    getNativeText(tags, "WOAS") ??
    getNativeText(tags, "WXXX") ??
    getNativeText(tags, "TXXX", "Website");
  return found;
}

function decodeIdentifier(value: unknown): string {
  if (typeof value === "string") return value;
  if (value instanceof Uint8Array) {
    return new TextDecoder().decode(value);
  }
  return firstString(value) ?? "";
}

function splitPair(value?: string): [string | undefined, string | undefined] {
  if (!value) return [undefined, undefined];
  const [first, second] = value.split("/");
  return [first || undefined, second || undefined];
}
