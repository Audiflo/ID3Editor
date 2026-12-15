import type { ID3Tags } from "../types/index.d";

interface BasicTagsSectionProps {
  tags: ID3Tags;
  onTagChange: (field: keyof ID3Tags, value: string | string[] | boolean) => void;
}

type FieldKind = "text" | "list" | "boolean";

interface TagField {
  key: keyof ID3Tags;
  label: string;
  placeholder?: string;
  kind?: FieldKind;
  span?: boolean;
}

const ESSENTIALS: TagField[] = [
  { key: "title", label: "Title", placeholder: "Song title" },
  { key: "subtitle", label: "Subtitle", placeholder: "Subtitle / description" },
  { key: "artist", label: "Artist", placeholder: "Display artist" },
  { key: "artists", label: "Artists", placeholder: "Artist 1, Artist 2", kind: "list" },
  { key: "album", label: "Album", placeholder: "Album name" },
  { key: "albumArtist", label: "Album Artist", placeholder: "Album artist" },
  {
    key: "albumArtists",
    label: "Album Artists",
    placeholder: "Artist 1, Artist 2",
    kind: "list",
  },
  { key: "year", label: "Year", placeholder: "2026" },
  { key: "releaseDate", label: "Release Date", placeholder: "2026-01-15" },
  { key: "genre", label: "Genre", placeholder: "Electronic" },
  { key: "genres", label: "Genres", placeholder: "Electronic, Downtempo", kind: "list" },
  { key: "bpm", label: "BPM", placeholder: "118" },
  { key: "initialKey", label: "Initial Key", placeholder: "8A / Cm" },
];

const RELEASE: TagField[] = [
  { key: "trackNumber", label: "Track Number", placeholder: "4" },
  { key: "trackTotal", label: "Total Tracks", placeholder: "12" },
  { key: "discNumber", label: "Disc Number", placeholder: "1" },
  { key: "discTotal", label: "Total Discs", placeholder: "2" },
  {
    key: "originalReleaseDate",
    label: "Original Release Date",
    placeholder: "1999-06-01",
  },
  { key: "recordingDate", label: "Recording Date", placeholder: "1998-11-20" },
  { key: "publisher", label: "Label / Publisher", placeholder: "Record label" },
  { key: "copyright", label: "Copyright", placeholder: "© 2026 Label" },
  { key: "barcode", label: "Barcode", placeholder: "0123456789012" },
  { key: "catalogNumber", label: "Catalog Number", placeholder: "CAT-001" },
  { key: "isrc", label: "ISRC", placeholder: "US-ABC-24-00001" },
  { key: "language", label: "Language", placeholder: "eng" },
];

const CREDITS: TagField[] = [
  { key: "composer", label: "Composer", placeholder: "Composer name" },
  { key: "composers", label: "Composers", placeholder: "Name 1, Name 2", kind: "list" },
  { key: "lyricist", label: "Lyricist", placeholder: "Lyric writer" },
  { key: "lyricists", label: "Lyricists", placeholder: "Name 1, Name 2", kind: "list" },
  { key: "conductor", label: "Conductor", placeholder: "Conductor name" },
  { key: "remixer", label: "Remixer", placeholder: "Remixer name" },
  { key: "arranger", label: "Arranger", placeholder: "Arranger name" },
  { key: "engineer", label: "Engineer", placeholder: "Engineer name" },
  { key: "producer", label: "Producer", placeholder: "Producer name" },
  { key: "mixer", label: "Mixed By", placeholder: "Mixer name" },
  { key: "djMixer", label: "DJ Mixer", placeholder: "DJ mixer name" },
];

const WORK: TagField[] = [
  { key: "grouping", label: "Grouping", placeholder: "Content group" },
  { key: "work", label: "Work", placeholder: "Canonical work title" },
  { key: "movement", label: "Movement", placeholder: "Movement title" },
  { key: "movementNumber", label: "Movement Number", placeholder: "1" },
  { key: "movementTotal", label: "Movement Total", placeholder: "4" },
  { key: "originalAlbum", label: "Original Album", placeholder: "Original album title" },
  { key: "originalArtist", label: "Original Artist", placeholder: "Original performer" },
  { key: "titleSort", label: "Title Sort", placeholder: "Title, The" },
  { key: "artistSort", label: "Artist Sort", placeholder: "Last, First" },
  { key: "albumSort", label: "Album Sort", placeholder: "Album, The" },
  { key: "albumArtistSort", label: "Album Artist Sort", placeholder: "Last, First" },
  { key: "mood", label: "Mood", placeholder: "Euphoric night drive" },
  { key: "compilation", label: "Compilation", kind: "boolean" },
];

const ENCODING: TagField[] = [
  { key: "website", label: "Website", placeholder: "https://example.com" },
  { key: "encoder", label: "Encoder", placeholder: "Encoder software" },
  { key: "encodedBy", label: "Encoded By", placeholder: "Person or organization" },
  { key: "encoderSettings", label: "Encoder Settings", placeholder: "-b 320 -q 2" },
  { key: "comment", label: "Comment", placeholder: "General note", span: true },
];

const REPLAY_GAIN: TagField[] = [
  { key: "replayGainTrackGain", label: "Track Gain", placeholder: "-6.20 dB" },
  { key: "replayGainTrackPeak", label: "Track Peak", placeholder: "0.988" },
  { key: "replayGainAlbumGain", label: "Album Gain", placeholder: "-6.20 dB" },
  { key: "replayGainAlbumPeak", label: "Album Peak", placeholder: "0.988" },
  { key: "replayGainTrackRange", label: "Track Range", placeholder: "8.4 LU" },
  { key: "replayGainAlbumRange", label: "Album Range", placeholder: "9.1 LU" },
  {
    key: "replayGainReferenceLoudness",
    label: "Reference Loudness",
    placeholder: "89 dB",
  },
];

const SECTIONS = [
  { title: "Essentials", fields: ESSENTIALS },
  { title: "Release Details", fields: RELEASE },
  { title: "Credits", fields: CREDITS },
  { title: "Work, Sort & Mood", fields: WORK },
  { title: "Encoding & Notes", fields: ENCODING },
  { title: "ReplayGain", fields: REPLAY_GAIN },
];

function displayValue(tags: ID3Tags, field: TagField): string {
  const value = tags[field.key];
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "true" : "false";
  return typeof value === "string" ? value : "";
}

export function BasicTagsSection({ tags, onTagChange }: BasicTagsSectionProps) {
  const populated = Object.values(tags).filter((value) => {
    if (typeof value === "string") return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return typeof value === "boolean" && value;
  }).length;

  const renderField = (field: TagField) => {
    const { key, label, placeholder, kind, span } = field;
    return (
      <div
        key={key}
        className={`space-y-2 ${span ? "md:col-span-2" : ""}`}
      >
        <label
          htmlFor={key}
          className="text-sm font-semibold tracking-wide text-foreground/80"
        >
          {label}
        </label>
        {kind === "boolean" ? (
          <select
            id={key}
            value={tags[key] ? "true" : "false"}
            onChange={(event) => onTagChange(key, event.target.value === "true")}
            className="w-full border border-input/80 bg-background/50 focus:bg-background rounded-md px-3 py-2 text-sm transition-colors"
          >
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        ) : (
          <input
            id={key}
            value={displayValue(tags, field)}
            onChange={(event) => {
              const value = event.target.value;
              onTagChange(key, kind === "list" ? value.split(/[,;]/).map((part) => part.trim()).filter(Boolean) : value);
            }}
            placeholder={placeholder}
            className="w-full border border-input/80 bg-background/50 focus:bg-background rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          />
        )}
      </div>
    );
  };

  return (
    <section className="glass-panel p-6 mb-6">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <p className="micro-label">Metadata</p>
          <h2 className="text-xl font-semibold mt-1">ID3 Tags</h2>
        </div>
        <div className="text-sm bg-primary/10 border border-primary/30 rounded-full px-4 py-1 font-medium text-primary-foreground/80">
          {populated} fields set
        </div>
      </div>

      <div className="space-y-8">
        {SECTIONS.map((section) => (
          <div key={section.title} className="space-y-4">
            <h3 className="text-sm font-semibold tracking-wide text-foreground/70">
              {section.title}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {section.fields.map(renderField)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
