import { useState, useCallback, useEffect, useRef } from "react";
import { Music, Bug } from "lucide-react";
import { FileUploadSection } from "./Upload";
import { BasicTagsSection } from "./BasicTags";
import { ArtworkSection } from "./Artwork";
import { SyncedLyricsSection } from "./SyncedLyrics";
import { AdvancedFramesSection } from "./AdvancedFrames";
import { ProcessButton } from "./Process";
import { AlertMessage } from "./Alert";
import { ThemeToggle } from "./ThemeToggle";
import { useID3Processor } from "../hooks/useID3Processor";
import { useID3Loader } from "../hooks/useID3Loader";
import { emptyMetadata, isMp3 } from "../utils/constants";
import type {
  ID3Chapter,
  ID3Comment,
  ID3Credit,
  ID3CustomTag,
  ID3Identifier,
  ID3Metadata,
  ID3Picture,
  ID3Popularimeter,
  ID3RawFrame,
  ID3Tags,
  ID3Url,
  ID3LyricsEntry,
} from "../types/index.d";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [originalBytes, setOriginalBytes] = useState<Uint8Array | null>(null);
  const [metadata, setMetadata] = useState<ID3Metadata>(emptyMetadata);
  const [showEruda, setShowEruda] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [metadataSummary, setMetadataSummary] = useState("");
  const activeFileSignature = useRef("");

  const { isProcessing, updateFile, downloadFile } = useID3Processor();
  const { isLoading: isReadingMetadata, loadMetadata } = useID3Loader();

  const buildFileSignature = useCallback(
    (target: File) => `${target.name}:${target.lastModified}:${target.size}`,
    [],
  );

  useEffect(() => {
    if (typeof window !== "undefined" && showEruda) {
      import("eruda").then((eruda) => {
        eruda.default.init();
        eruda.default.show();
      });
    }
  }, [showEruda]);

  const handleFileUpload = useCallback(
    async (uploadedFile: File | null) => {
      if (!uploadedFile) {
        activeFileSignature.current = "";
        setFile(null);
        setOriginalBytes(null);
        setMetadata(emptyMetadata());
        setMetadataSummary("");
        setSuccess(null);
        setError(null);
        return;
      }

      if (!isMp3(uploadedFile)) {
        setError("Please upload a valid MP3 file");
        setSuccess(null);
        return;
      }

      const signature = buildFileSignature(uploadedFile);
      activeFileSignature.current = signature;
      setFile(uploadedFile);
      setError(null);
      setSuccess("File loaded. Reading ID3 tags...");
      setMetadataSummary("Scanning embedded metadata...");
      setMetadata(emptyMetadata());

      try {
        const result = await loadMetadata(uploadedFile);
        if (activeFileSignature.current !== signature) return;

        setOriginalBytes(new Uint8Array(await uploadedFile.arrayBuffer()));
        setMetadata({
          tags: result.tags,
          pictures: result.pictures,
          comments: result.comments,
          lyrics: result.lyrics,
          customTags: result.customTags,
          urls: result.urls,
          identifiers: result.identifiers,
          popularimeters: result.popularimeters,
          credits: result.credits,
          chapters: result.chapters,
          rawFrames: result.rawFrames,
        });

        const fieldCount = Object.values(result.tags).filter((value) => {
          if (typeof value === "string") return value.trim().length > 0;
          if (Array.isArray(value)) return value.length > 0;
          return typeof value === "boolean" && value;
        }).length;
        const extraCount =
          result.pictures.length +
          result.lyrics.length +
          result.comments.length +
          result.customTags.length +
          result.urls.length +
          result.identifiers.length +
          result.popularimeters.length +
          result.credits.length +
          result.chapters.length +
          result.rawFrames.length;

        setMetadataSummary(
          fieldCount + extraCount > 0
            ? `Imported ${fieldCount} tag field${fieldCount === 1 ? "" : "s"} and ${extraCount} advanced frame${extraCount === 1 ? "" : "s"}.`
            : "No embedded ID3 tags found.",
        );
        setSuccess(
          fieldCount + extraCount > 0
            ? "Existing metadata imported. Continue editing below."
            : "File loaded. Add or update tags below.",
        );
      } catch (loaderErr) {
        if (activeFileSignature.current !== signature) return;
        console.error("Failed to parse metadata", loaderErr);
        setMetadataSummary("");
        setError(
          "Loaded file, but could not read embedded metadata automatically.",
        );
        setSuccess(null);
      }
    },
    [buildFileSignature, loadMetadata],
  );

  const handleTagChange = (
    field: keyof ID3Tags,
    value: string | string[] | boolean,
  ) => {
    setMetadata((prev) => ({ ...prev, tags: { ...prev.tags, [field]: value } }));
  };

  const handleProcess = async () => {
    if (!file || !originalBytes) return;
    setError(null);
    setSuccess(null);

    const result = await updateFile(originalBytes, metadata, file.name);
    if (result.success && result.bytes && result.outputName) {
      downloadFile(result.bytes, result.outputName);
      setSuccess(result.message);
    } else {
      setError(result.message);
    }
  };

  const setter = <K extends keyof ID3Metadata>(key: K) => {
    return (value: ID3Metadata[K]) =>
      setMetadata((prev) => ({ ...prev, [key]: value }));
  };

  const populatedFields = Object.values(metadata.tags).filter((value) => {
    if (typeof value === "string") return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return typeof value === "boolean" && value;
  }).length;

  const sessionStats = [
    {
      label: "Tag fields set",
      value: populatedFields.toString(),
      helper: "ID3 frames to write",
    },
    {
      label: "Lyrics",
      value: metadata.lyrics.length.toString(),
      helper: "USLT / SYLT entries",
    },
    {
      label: "Artwork",
      value: metadata.pictures.length.toString(),
      helper: "embedded APIC frames",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10 sm:px-6">
      <div
        className="pointer-events-none absolute -top-24 -right-16 h-80 w-80 rounded-full blur-3xl opacity-60"
        style={{ backgroundImage: "var(--themegradient-active)" }}
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full blur-[140px] opacity-40"
        style={{ backgroundImage: "var(--themegradient-active)" }}
      />

      <main className="relative mx-auto flex max-w-5xl flex-col gap-6">
        <section className="glass-panel p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-4 lg:max-w-2xl">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-primary/12 p-3 text-primary shadow-inner shadow-primary/30">
                  <Music className="h-6 w-6 icon-accent" />
                </div>
                <div>
                  <h1 className="text-3xl font-semibold hero-title">
                    <span className="gradient-text inline-block">ID3Editor</span>
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Full ID3v2 metadata editing for MP3 files: frames, lyrics, art,
                    identifiers, and chapters.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex w-full flex-col gap-4 lg:max-w-xs">
              <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 text-right shadow-inner shadow-primary/10">
                <p className="micro-label justify-end text-primary/80">Current file</p>
                <p
                  className={`text-2xl font-semibold ${file ? "text-primary" : "text-muted-foreground"}`}
                >
                  {file ? file.name : "No file loaded"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {file
                    ? "Ready for ID3 frame tweaks."
                    : "Load an MP3 to unlock controls."}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                <ThemeToggle />
                <button
                  onClick={() => setShowEruda(!showEruda)}
                  type="button"
                  className="btn w-full"
                  data-variant="soft"
                  data-size="sm"
                  data-tone="secondary"
                >
                  <Bug className="h-4 w-4 icon-accent" />
                  {showEruda ? "Hide" : "Show"} Debug
                </button>
              </div>
            </div>
          </div>

          {error && <AlertMessage type="error" message={error} />}
          {success && <AlertMessage type="success" message={success} />}

          <FileUploadSection
            file={file}
            onFileUpload={handleFileUpload}
            isParsingMetadata={isReadingMetadata}
            metadataSummary={metadataSummary}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {sessionStats.map(({ label, value, helper }) => (
              <div
                key={label}
                className="relative overflow-hidden rounded-xl border px-4 py-3 text-sm text-white shadow-lg shadow-primary/30"
                style={{
                  backgroundImage:
                    "var(--stat-card-gradient, var(--themegradient-active))",
                  borderColor: "var(--stat-card-border, transparent)",
                }}
              >
                <div className="pointer-events-none absolute inset-0 bg-black/10" />
                <div className="relative space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
                    {label}
                  </p>
                  <p className="text-2xl font-semibold">{value}</p>
                  <p className="text-xs text-white/80">{helper}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <BasicTagsSection tags={metadata.tags} onTagChange={handleTagChange} />
        <ArtworkSection
          pictures={metadata.pictures as ID3Picture[]}
          onPicturesChange={setter<"pictures">("pictures") as (value: ID3Picture[]) => void}
        />
        <SyncedLyricsSection
          lyrics={metadata.lyrics as ID3LyricsEntry[]}
          onLyricsChange={setter<"lyrics">("lyrics") as (value: ID3LyricsEntry[]) => void}
        />
        <AdvancedFramesSection
          comments={metadata.comments as ID3Comment[]}
          onCommentsChange={setter<"comments">("comments") as (value: ID3Comment[]) => void}
          customTags={metadata.customTags as ID3CustomTag[]}
          onCustomTagsChange={setter<"customTags">("customTags") as (value: ID3CustomTag[]) => void}
          urls={metadata.urls as ID3Url[]}
          onUrlsChange={setter<"urls">("urls") as (value: ID3Url[]) => void}
          identifiers={metadata.identifiers as ID3Identifier[]}
          onIdentifiersChange={setter<"identifiers">("identifiers") as (value: ID3Identifier[]) => void}
          popularimeters={metadata.popularimeters as ID3Popularimeter[]}
          onPopularimetersChange={setter<"popularimeters">("popularimeters") as (value: ID3Popularimeter[]) => void}
          credits={metadata.credits as ID3Credit[]}
          onCreditsChange={setter<"credits">("credits") as (value: ID3Credit[]) => void}
          chapters={metadata.chapters as ID3Chapter[]}
          onChaptersChange={setter<"chapters">("chapters") as (value: ID3Chapter[]) => void}
          rawFrames={metadata.rawFrames as ID3RawFrame[]}
          onRawFramesChange={setter<"rawFrames">("rawFrames") as (value: ID3RawFrame[]) => void}
        />
        <ProcessButton
          disabled={!file || !originalBytes || isProcessing}
          isProcessing={isProcessing}
          fileName={file?.name}
          onProcess={handleProcess}
        />
      </main>
    </div>
  );
}
