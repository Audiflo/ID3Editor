import { Plus, Trash2, Hash } from "lucide-react";
import type {
  ID3Chapter,
  ID3Comment,
  ID3Credit,
  ID3CustomTag,
  ID3Identifier,
  ID3Popularimeter,
  ID3RawFrame,
  ID3Url,
} from "../types/index.d";
import { splitList } from "../utils/constants";

interface AdvancedFramesProps {
  comments: ID3Comment[];
  onCommentsChange: (value: ID3Comment[]) => void;
  customTags: ID3CustomTag[];
  onCustomTagsChange: (value: ID3CustomTag[]) => void;
  urls: ID3Url[];
  onUrlsChange: (value: ID3Url[]) => void;
  identifiers: ID3Identifier[];
  onIdentifiersChange: (value: ID3Identifier[]) => void;
  popularimeters: ID3Popularimeter[];
  onPopularimetersChange: (value: ID3Popularimeter[]) => void;
  credits: ID3Credit[];
  onCreditsChange: (value: ID3Credit[]) => void;
  chapters: ID3Chapter[];
  onChaptersChange: (value: ID3Chapter[]) => void;
  rawFrames: ID3RawFrame[];
  onRawFramesChange: (value: ID3RawFrame[]) => void;
}

const URL_TYPES: NonNullable<ID3Url["type"]>[] = [
  "user",
  "commercial",
  "audioFile",
  "audioSource",
  "radioStation",
  "payment",
  "publisher",
];

const inputClass =
  "w-full border border-input/60 rounded-md px-2 py-1 text-sm bg-background/50";

function ListSection<T>({
  title,
  description,
  items,
  emptyLabel,
  onAdd,
  children,
}: {
  title: string;
  description: string;
  items: T[];
  emptyLabel: string;
  onAdd: () => void;
  children: (item: T, index: number) => React.ReactNode;
}) {
  return (
    <section className="glass-panel p-6 sm:p-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="micro-label">Advanced</p>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="btn"
          data-variant="soft"
          data-tone="primary"
          data-size="sm"
        >
          <Plus className="h-4 w-4 icon-accent" />
          Add
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center text-muted-foreground py-6">
          <Hash className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">{emptyLabel}</p>
        </div>
      ) : (
        <div className="space-y-3">{items.map(children)}</div>
      )}
    </section>
  );
}

function Row({
  children,
  onRemove,
}: {
  children: React.ReactNode;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5 p-3">
      <div className="grid flex-1 grid-cols-1 gap-2 md:grid-cols-4">{children}</div>
      <button
        type="button"
        onClick={onRemove}
        className="btn"
        data-variant="soft"
        data-tone="danger"
        data-size="xs"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function AdvancedFramesSection({
  comments,
  onCommentsChange,
  customTags,
  onCustomTagsChange,
  urls,
  onUrlsChange,
  identifiers,
  onIdentifiersChange,
  popularimeters,
  onPopularimetersChange,
  credits,
  onCreditsChange,
  chapters,
  onChaptersChange,
  rawFrames,
  onRawFramesChange,
}: AdvancedFramesProps) {
  return (
    <>
      <ListSection
        title="Comments"
        description="Multiple COMM frames with language and descriptor."
        items={comments}
        emptyLabel="No comment frames"
        onAdd={() =>
          onCommentsChange([
            ...comments,
            { language: "eng", description: "", text: "" },
          ])
        }
      >
        {(comment, index) => (
          <Row
            key={index}
            onRemove={() => onCommentsChange(comments.filter((_, i) => i !== index))}
          >
            <input
              value={comment.language}
              onChange={(event) =>
                onCommentsChange(
                  comments.map((item, i) =>
                    i === index ? { ...item, language: event.target.value } : item,
                  ),
                )
              }
              placeholder="eng"
              className={inputClass}
            />
            <input
              value={comment.description}
              onChange={(event) =>
                onCommentsChange(
                  comments.map((item, i) =>
                    i === index ? { ...item, description: event.target.value } : item,
                  ),
                )
              }
              placeholder="Description"
              className={inputClass}
            />
            <input
              value={comment.text}
              onChange={(event) =>
                onCommentsChange(
                  comments.map((item, i) =>
                    i === index ? { ...item, text: event.target.value } : item,
                  ),
                )
              }
              placeholder="Comment text"
              className={`${inputClass} md:col-span-2`}
            />
          </Row>
        )}
      </ListSection>

      <ListSection
        title="User Text Frames (TXXX)"
        description="Arbitrary user-defined text frames preserved from the file."
        items={customTags}
        emptyLabel="No TXXX frames"
        onAdd={() =>
          onCustomTagsChange([...customTags, { description: "", value: "" }])
        }
      >
        {(tag, index) => (
          <Row
            key={index}
            onRemove={() =>
              onCustomTagsChange(customTags.filter((_, i) => i !== index))
            }
          >
            <input
              value={tag.description}
              onChange={(event) =>
                onCustomTagsChange(
                  customTags.map((item, i) =>
                    i === index ? { ...item, description: event.target.value } : item,
                  ),
                )
              }
              placeholder="Description"
              className={inputClass}
            />
            <input
              value={tag.value}
              onChange={(event) =>
                onCustomTagsChange(
                  customTags.map((item, i) =>
                    i === index ? { ...item, value: event.target.value } : item,
                  ),
                )
              }
              placeholder="Value"
              className={`${inputClass} md:col-span-3`}
            />
          </Row>
        )}
      </ListSection>

      <ListSection
        title="URL Frames"
        description="WXXX and other ID3 URL link frames."
        items={urls}
        emptyLabel="No URL frames"
        onAdd={() =>
          onUrlsChange([...urls, { type: "user", description: "", url: "" }])
        }
      >
        {(url, index) => (
          <Row
            key={index}
            onRemove={() => onUrlsChange(urls.filter((_, i) => i !== index))}
          >
            <select
              value={url.type ?? "user"}
              onChange={(event) =>
                onUrlsChange(
                  urls.map((item, i) =>
                    i === index
                      ? { ...item, type: event.target.value as ID3Url["type"] }
                      : item,
                  ),
                )
              }
              className={inputClass}
            >
              {URL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <input
              value={url.description ?? ""}
              onChange={(event) =>
                onUrlsChange(
                  urls.map((item, i) =>
                    i === index ? { ...item, description: event.target.value } : item,
                  ),
                )
              }
              placeholder="Description"
              className={inputClass}
            />
            <input
              value={url.url}
              onChange={(event) =>
                onUrlsChange(
                  urls.map((item, i) =>
                    i === index ? { ...item, url: event.target.value } : item,
                  ),
                )
              }
              placeholder="https://example.com"
              className={`${inputClass} md:col-span-2`}
            />
          </Row>
        )}
      </ListSection>

      <ListSection
        title="Unique File Identifiers"
        description="UFID frames such as MusicBrainz recording IDs."
        items={identifiers}
        emptyLabel="No UFID frames"
        onAdd={() =>
          onIdentifiersChange([...identifiers, { owner: "", identifier: "" }])
        }
      >
        {(identifier, index) => (
          <Row
            key={index}
            onRemove={() =>
              onIdentifiersChange(identifiers.filter((_, i) => i !== index))
            }
          >
            <input
              value={identifier.owner}
              onChange={(event) =>
                onIdentifiersChange(
                  identifiers.map((item, i) =>
                    i === index ? { ...item, owner: event.target.value } : item,
                  ),
                )
              }
              placeholder="Owner (e.g. https://musicbrainz.org)"
              className={`${inputClass} md:col-span-2`}
            />
            <input
              value={identifier.identifier}
              onChange={(event) =>
                onIdentifiersChange(
                  identifiers.map((item, i) =>
                    i === index ? { ...item, identifier: event.target.value } : item,
                  ),
                )
              }
              placeholder="Identifier"
              className={`${inputClass} md:col-span-2`}
            />
          </Row>
        )}
      </ListSection>

      <ListSection
        title="Popularimeters"
        description="POPM rating and play-count frames."
        items={popularimeters}
        emptyLabel="No POPM frames"
        onAdd={() =>
          onPopularimetersChange([
            ...popularimeters,
            { email: "", rating: 0, counter: "0" },
          ])
        }
      >
        {(popularimeter, index) => (
          <Row
            key={index}
            onRemove={() =>
              onPopularimetersChange(
                popularimeters.filter((_, i) => i !== index),
              )
            }
          >
            <input
              value={popularimeter.email}
              onChange={(event) =>
                onPopularimetersChange(
                  popularimeters.map((item, i) =>
                    i === index ? { ...item, email: event.target.value } : item,
                  ),
                )
              }
              placeholder="Email / source"
              className={inputClass}
            />
            <input
              type="number"
              min={0}
              max={255}
              value={popularimeter.rating}
              onChange={(event) =>
                onPopularimetersChange(
                  popularimeters.map((item, i) =>
                    i === index
                      ? { ...item, rating: Number(event.target.value) }
                      : item,
                  ),
                )
              }
              placeholder="Rating 0-255"
              className={inputClass}
            />
            <input
              type="number"
              min={0}
              value={popularimeter.counter}
              onChange={(event) =>
                onPopularimetersChange(
                  popularimeters.map((item, i) =>
                    i === index ? { ...item, counter: event.target.value } : item,
                  ),
                )
              }
              placeholder="Play count"
              className={`${inputClass} md:col-span-2`}
            />
          </Row>
        )}
      </ListSection>

      <ListSection
        title="Involved People & Musicians"
        description="TIPL and TMCL role maps."
        items={credits}
        emptyLabel="No credit roles"
        onAdd={() => onCreditsChange([...credits, { role: "", people: [] }])}
      >
        {(credit, index) => (
          <Row
            key={index}
            onRemove={() => onCreditsChange(credits.filter((_, i) => i !== index))}
          >
            <input
              value={credit.role}
              onChange={(event) =>
                onCreditsChange(
                  credits.map((item, i) =>
                    i === index ? { ...item, role: event.target.value } : item,
                  ),
                )
              }
              placeholder="Role (producer, guitar, ...) "
              className={inputClass}
            />
            <input
              value={credit.people.join(", ")}
              onChange={(event) =>
                onCreditsChange(
                  credits.map((item, i) =>
                    i === index
                      ? { ...item, people: splitList(event.target.value) }
                      : item,
                  ),
                )
              }
              placeholder="Names, comma separated"
              className={`${inputClass} md:col-span-3`}
            />
          </Row>
        )}
      </ListSection>

      <ListSection
        title="Chapters"
        description="CHAP frames with start/end times and URLs."
        items={chapters}
        emptyLabel="No chapters"
        onAdd={() =>
          onChaptersChange([
            ...chapters,
            {
              elementId: `ch${chapters.length + 1}`,
              start: 0,
              title: `Chapter ${chapters.length + 1}`,
              url: "",
            },
          ])
        }
      >
        {(chapter, index) => (
          <Row
            key={index}
            onRemove={() => onChaptersChange(chapters.filter((_, i) => i !== index))}
          >
            <input
              value={chapter.elementId}
              onChange={(event) =>
                onChaptersChange(
                  chapters.map((item, i) =>
                    i === index ? { ...item, elementId: event.target.value } : item,
                  ),
                )
              }
              placeholder="Element ID"
              className={inputClass}
            />
            <input
              value={chapter.title}
              onChange={(event) =>
                onChaptersChange(
                  chapters.map((item, i) =>
                    i === index ? { ...item, title: event.target.value } : item,
                  ),
                )
              }
              placeholder="Title"
              className={inputClass}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.001"
                value={chapter.start}
                onChange={(event) =>
                  onChaptersChange(
                    chapters.map((item, i) =>
                      i === index
                        ? { ...item, start: Number(event.target.value) }
                        : item,
                    ),
                  )
                }
                placeholder="Start"
                className={inputClass}
              />
              <input
                type="number"
                step="0.001"
                value={chapter.end ?? ""}
                onChange={(event) =>
                  onChaptersChange(
                    chapters.map((item, i) =>
                      i === index
                        ? {
                            ...item,
                            end: event.target.value
                              ? Number(event.target.value)
                              : undefined,
                          }
                        : item,
                    ),
                  )
                }
                placeholder="End"
                className={inputClass}
              />
            </div>
            <input
              value={chapter.url ?? ""}
              onChange={(event) =>
                onChaptersChange(
                  chapters.map((item, i) =>
                    i === index ? { ...item, url: event.target.value } : item,
                  ),
                )
              }
              placeholder="Chapter URL"
              className={inputClass}
            />
          </Row>
        )}
      </ListSection>

      <ListSection
        title="Raw ID3 Frames"
        description="Unmanaged text frames retained from the source file."
        items={rawFrames}
        emptyLabel="No extra raw frames"
        onAdd={() => onRawFramesChange([...rawFrames, { id: "", value: "" }])}
      >
        {(frame, index) => (
          <Row
            key={index}
            onRemove={() =>
              onRawFramesChange(rawFrames.filter((_, i) => i !== index))
            }
          >
            <input
              value={frame.id}
              onChange={(event) =>
                onRawFramesChange(
                  rawFrames.map((item, i) =>
                    i === index ? { ...item, id: event.target.value } : item,
                  ),
                )
              }
              placeholder="FRAMEID or TXXX:Name"
              className={inputClass}
            />
            <input
              value={frame.value}
              onChange={(event) =>
                onRawFramesChange(
                  rawFrames.map((item, i) =>
                    i === index ? { ...item, value: event.target.value } : item,
                  ),
                )
              }
              placeholder="Value"
              className={`${inputClass} md:col-span-3`}
            />
          </Row>
        )}
      </ListSection>
    </>
  );
}
