export type ID3PictureType =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20;

export interface ID3Tags {
  title?: string;
  subtitle?: string;
  artist?: string;
  artists?: string[];
  album?: string;
  albumArtist?: string;
  albumArtists?: string[];
  trackNumber?: string;
  trackTotal?: string;
  discNumber?: string;
  discTotal?: string;
  year?: string;
  releaseDate?: string;
  originalReleaseDate?: string;
  recordingDate?: string;
  genre?: string;
  genres?: string[];
  composer?: string;
  composers?: string[];
  lyricist?: string;
  lyricists?: string[];
  conductor?: string;
  remixer?: string;
  arranger?: string;
  engineer?: string;
  producer?: string;
  mixer?: string;
  djMixer?: string;
  publisher?: string;
  copyright?: string;
  bpm?: string;
  initialKey?: string;
  mood?: string;
  language?: string;
  grouping?: string;
  work?: string;
  movement?: string;
  movementNumber?: string;
  movementTotal?: string;
  isrc?: string;
  barcode?: string;
  catalogNumber?: string;
  encoder?: string;
  encodedBy?: string;
  encoderSettings?: string;
  comment?: string;
  website?: string;
  originalAlbum?: string;
  originalArtist?: string;
  titleSort?: string;
  artistSort?: string;
  albumSort?: string;
  albumArtistSort?: string;
  compilation?: boolean;
  playCount?: string;
  rating?: string;
  replayGainTrackGain?: string;
  replayGainTrackPeak?: string;
  replayGainAlbumGain?: string;
  replayGainAlbumPeak?: string;
  replayGainTrackRange?: string;
  replayGainAlbumRange?: string;
  replayGainReferenceLoudness?: string;
}

export interface ID3Picture {
  data: Uint8Array;
  format: string;
  description: string;
  type: ID3PictureType;
  name?: string;
}

export interface ID3Comment {
  language: string;
  description: string;
  text: string;
}

export interface ID3LyricLine {
  text: string;
  timestamp?: number;
}

export interface ID3LyricsEntry {
  language: string;
  description: string;
  text: string;
  type?: number;
  timeStampFormat?: number;
  syncText?: ID3LyricLine[];
}

export interface ID3CustomTag {
  description: string;
  value: string;
}

export interface ID3Url {
  type?:
    | "commercial"
    | "audioFile"
    | "audioSource"
    | "radioStation"
    | "payment"
    | "publisher"
    | "user";
  description?: string;
  url: string;
}

export interface ID3Identifier {
  owner: string;
  identifier: string;
}

export interface ID3Popularimeter {
  email: string;
  rating: number;
  counter: string;
}

export interface ID3Credit {
  role: string;
  people: string[];
}

export interface ID3Chapter {
  elementId: string;
  start: number;
  end?: number;
  title: string;
  subtitle?: string;
  url?: string;
}

export interface ID3RawFrame {
  id: string;
  value: string;
}

export interface ID3Metadata {
  tags: ID3Tags;
  pictures: ID3Picture[];
  comments: ID3Comment[];
  lyrics: ID3LyricsEntry[];
  customTags: ID3CustomTag[];
  urls: ID3Url[];
  identifiers: ID3Identifier[];
  popularimeters: ID3Popularimeter[];
  credits: ID3Credit[];
  chapters: ID3Chapter[];
  rawFrames: ID3RawFrame[];
}

export interface ID3FileInfo {
  container: string;
  codec?: string;
  sampleRate?: number;
  numberOfChannels?: number;
  bitrate?: number;
  duration?: number;
  tagCount: number;
}

export interface ID3LoadResult extends ID3Metadata {
  info: ID3FileInfo | null;
}

export interface ID3ProcessResult {
  success: boolean;
  message: string;
}

export interface ID3UpdateResult extends ID3ProcessResult {
  bytes?: Uint8Array;
  outputName?: string;
}
