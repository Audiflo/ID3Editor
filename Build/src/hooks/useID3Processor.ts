import { useState } from "react";
import type { TagPatch } from "music-metadata";
import type {
  ID3Chapter,
  ID3Credit,
  ID3LyricsEntry,
  ID3Metadata,
  ID3RawFrame,
  ID3UpdateResult,
} from "../types/index.d";
import {
  asciiLatin1,
  asciiUrl,
  integerOrUndefined,
  joinList,
  outputFileName,
  patchValue,
  PICTURE_TYPES,
  splitList,
} from "../utils/constants";

function arrayPatch(value?: string): string[] | null | undefined {
  if (value === undefined) return undefined;
  const values = splitList(value);
  return values.length ? values : null;
}

function textListPatch(
  values: string[] | undefined,
  fallback?: string,
): string[] | null | undefined {
  if (values?.length) return values.filter(Boolean);
  const split = splitList(fallback);
  if (split.length) return split;
  if (fallback?.trim()) return [fallback.trim()];
  return fallback === undefined ? undefined : null;
}

function buildLyrics(lyrics: ID3LyricsEntry[]) {
  if (!lyrics.length) return null;
  const result: Array<{
    text?: string;
    language?: string;
    descriptor?: string;
    contentType?: number;
    timeStampFormat?: number;
    syncText?: Array<{ text: string; timestamp: number }>;
  }> = [];

  for (const entry of lyrics) {
    const syncText = entry.syncText
      ?.filter((line) => line.text.trim())
      .map((line) => ({
        text: line.text.replace(/[\r\n]+/g, " ").trim(),
        timestamp: Math.max(0, Math.round(line.timestamp ?? 0)),
      }));
    const plainText =
      entry.text?.trim() ||
      (syncText?.length ? syncText.map((line) => line.text).join("\n") : "");
    const base = {
      language: entry.language?.trim() || "eng",
      descriptor: entry.description?.trim() || "Lyrics",
      contentType: entry.type ?? 1,
    };

    if (syncText?.length) {
      if (plainText) result.push({ ...base, text: plainText });
      result.push({ ...base, timeStampFormat: 2, syncText });
    } else if (plainText) {
      result.push({ ...base, text: plainText });
    }
  }

  return result.length ? result : null;
}

function buildChapters(chapters: ID3Chapter[]) {
  if (!chapters.length) return null;
  return chapters.map((chapter, index) => {
    const start = Math.max(0, Number(chapter.start) || 0);
    const end = chapter.end === undefined ? undefined : Number(chapter.end);
    return {
      id: chapter.elementId?.trim() || `ch${index + 1}`,
      title: chapter.title || `Chapter ${index + 1}`,
      start,
      end: end !== undefined && Number.isFinite(end) && end > start ? end : undefined,
      url: asciiUrl(chapter.url)
        ? { url: asciiUrl(chapter.url) as string, description: "" }
        : undefined,
    };
  });
}

function buildRoleMap(credits: ID3Credit[], musical: boolean) {
  const roleMap: Record<string, string[]> = {};
  for (const credit of credits) {
    const role = credit.role.trim();
    if (!role || !credit.people.length) continue;
    const isMusical = /instrument|musician|guitar|bass|drum|piano|violin|vocals?|keyboard/i.test(
      role,
    );
    if (isMusical !== musical) continue;
    roleMap[role] = credit.people.map((person) => person.trim()).filter(Boolean);
  }
  return Object.keys(roleMap).length ? roleMap : null;
}

function identifierBytes(value: string): Uint8Array {
  const bytes = new TextEncoder().encode(value);
  if (bytes.length <= 64) return bytes;
  let end = 64;
  while (end > 0 && (bytes[end] & 0b1100_0000) === 0b1000_0000) end--;
  return bytes.slice(0, end);
}

function buildPictures(metadata: ID3Metadata) {
  return metadata.pictures.map((picture) => ({
    data: picture.data,
    format: picture.format,
    description: picture.description,
    name: picture.name,
    type: PICTURE_TYPES[picture.type] ?? "Cover (front)",
  }));
}

function groupRawFrames(frames: ID3RawFrame[]) {
  const native: Record<string, string | string[] | null> = {};
  for (const frame of frames) {
    const id = frame.id.trim().toUpperCase();
    const value = frame.value.trim();
    if (!id || !value) continue;
    if (native[id]) {
      const existing = native[id];
      native[id] = Array.isArray(existing)
        ? [...existing, value]
        : [String(existing), value];
    } else {
      native[id] = value;
    }
  }
  return native;
}

function buildNative(metadata: ID3Metadata) {
  const native: Record<string, unknown> = groupRawFrames(metadata.rawFrames);

  native.PCNT = metadata.tags.playCount?.trim()
    ? Math.max(0, Math.floor(Number(metadata.tags.playCount) || 0))
    : null;

  if (metadata.identifiers.length) {
    native.UFID = metadata.identifiers
      .filter((item) => item.owner.trim() && item.identifier.trim())
      .map((item) => ({
        owner_identifier: asciiLatin1(item.owner.trim()),
        identifier: identifierBytes(item.identifier),
      }));
    if (!(native.UFID as unknown[]).length) native.UFID = null;
  } else {
    native.UFID = null;
  }

  if (metadata.popularimeters.length) {
    native.POPM = metadata.popularimeters.map((item) => ({
      email: asciiLatin1(item.email),
      rating: Math.min(255, Math.max(0, Math.floor(Number(item.rating) || 0))),
      counter: Math.max(0, Math.floor(Number(item.counter) || 0)),
    }));
  } else {
    native.POPM = null;
  }

  native.TIPL = buildRoleMap(metadata.credits, false);
  native.TMCL = buildRoleMap(metadata.credits, true);

  return native;
}

export function buildPatch(metadata: ID3Metadata): TagPatch {
  const { tags } = metadata;
  const native = buildNative(metadata);
  const comments = metadata.comments
    .filter((comment) => comment.text.trim())
    .map((comment) => ({
      language: comment.language?.trim() || "eng",
      descriptor: comment.description ?? "",
      text: comment.text,
    }));

  const customTags = metadata.customTags
    .filter((tag) => tag.description.trim() && tag.value.trim())
    .map((tag) => ({ name: tag.description.trim(), value: tag.value.trim() }));
  const urlTypes = new Set([
    "commercial",
    "audioFile",
    "audioSource",
    "radioStation",
    "payment",
    "publisher",
    "user",
  ]);
  const urls = metadata.urls
    .filter((url) => url.url.trim())
    .map((url) => ({
      type: (urlTypes.has(url.type ?? "") ? url.type : "user") as
        | "commercial"
        | "audioFile"
        | "audioSource"
        | "radioStation"
        | "payment"
        | "publisher"
        | "user",
      url: asciiUrl(url.url) ?? "",
      description: url.description?.trim() || undefined,
    }));

  const artist = tags.artist?.trim() || joinList(tags.artists);
  const albumArtist = tags.albumArtist?.trim() || joinList(tags.albumArtists);
  const composer = tags.composer?.trim() || joinList(tags.composers);
  const lyricist = tags.lyricist?.trim() || joinList(tags.lyricists);
  const genre = tags.genre?.trim() || joinList(tags.genres);

  return {
    title: patchValue(tags.title),
    subtitles: tags.subtitle?.trim() ? [tags.subtitle.trim()] : null,
    artist: tags.artists?.length ? undefined : patchValue(artist),
    artists: textListPatch(tags.artists, tags.artist),
    album: patchValue(tags.album),
    albumArtist: tags.albumArtists?.length ? undefined : patchValue(albumArtist),
    albumArtists: textListPatch(tags.albumArtists, tags.albumArtist),
    trackNumber: integerOrUndefined(tags.trackNumber) ?? null,
    trackTotal: integerOrUndefined(tags.trackTotal) ?? null,
    discNumber: integerOrUndefined(tags.discNumber) ?? null,
    discTotal: integerOrUndefined(tags.discTotal) ?? null,
    year: integerOrUndefined(tags.year) ?? null,
    releaseDate: patchValue(tags.releaseDate),
    originalDate: patchValue(tags.originalReleaseDate),
    recordingDate: patchValue(tags.recordingDate),
    genres: textListPatch(tags.genres, genre),
    composers: textListPatch(tags.composers, composer),
    lyricists: textListPatch(tags.lyricists, lyricist),

    conductors: arrayPatch(tags.conductor),
    remixers: arrayPatch(tags.remixer),
    arrangers: arrayPatch(tags.arranger),
    engineers: arrayPatch(tags.engineer),
    producers: arrayPatch(tags.producer),
    mixers: arrayPatch(tags.mixer),
    djMixers: arrayPatch(tags.djMixer),
    labels: arrayPatch(tags.publisher),
    copyright: patchValue(tags.copyright),
    bpm: integerOrUndefined(tags.bpm) ?? null,
    key: patchValue(tags.initialKey),
    mood: patchValue(tags.mood),
    language: patchValue(tags.language),
    grouping: patchValue(tags.grouping),
    work: patchValue(tags.work),
    movement: patchValue(tags.movement),
    movementNumber: integerOrUndefined(tags.movementNumber) ?? null,
    movementTotal: integerOrUndefined(tags.movementTotal) ?? null,
    isrcs: patchValue(tags.isrc) ? splitList(tags.isrc) : null,
    barcode: patchValue(tags.barcode),
    catalogNumber: patchValue(tags.catalogNumber),
    encodedBy: patchValue(tags.encodedBy),
    encoderSettings: patchValue(tags.encoderSettings),
    originalAlbum: patchValue(tags.originalAlbum),
    originalArtist: patchValue(tags.originalArtist),
    titleSort: patchValue(tags.titleSort),
    artistSort: patchValue(tags.artistSort),
    albumSort: patchValue(tags.albumSort),
    albumArtistSort: patchValue(tags.albumArtistSort),
    compilation: tags.compilation ? true : null,
    website: patchValue(asciiUrl(tags.website)),
    comments: comments.length ? comments : null,
    lyrics: buildLyrics(metadata.lyrics),
    picture: metadata.pictures.length ? buildPictures(metadata) : null,
    chapters: buildChapters(metadata.chapters),
    customTags: customTags.length ? customTags : null,
    urls: urls.length ? urls : null,
    native: native as TagPatch["native"],
  };
}

export function useID3Processor() {
  const [isProcessing, setIsProcessing] = useState(false);

  const updateFile = async (
    originalBytes: Uint8Array,
    metadata: ID3Metadata,
    fileName: string,
  ): Promise<ID3UpdateResult> => {
    setIsProcessing(true);
    try {
      const { updateBuffer } = await import("music-metadata");
      const updated = await updateBuffer(originalBytes, buildPatch(metadata));

      const outputName = outputFileName(metadata.tags, fileName);
      return {
        success: true,
        message: `File processed and downloaded successfully as ${outputName}`,
        bytes: updated,
        outputName,
      };
    } catch (err) {
      console.error("Error processing ID3 file:", err);
      return {
        success: false,
        message: `Failed to process file: ${err instanceof Error ? err.message : "Unknown error"}`,
      };
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadFile = (bytes: Uint8Array, fileName: string) => {
    const blob = new Blob([bytes as unknown as BlobPart], { type: "audio/mpeg" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return { isProcessing, updateFile, downloadFile };
}
