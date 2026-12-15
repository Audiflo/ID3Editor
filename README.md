# ID3Editor

A browser-based editor for viewing and updating ID3 metadata in MP3 files. Edit tags, add album artwork, and work with synced or unsynced lyrics, then download the tagged MP3.

## What it does

Load an MP3 and edit its embedded metadata, including:

- Core tags such as title, subtitle, artist(s), album, album artist(s), genre(s), and dates
- Track/disc numbers, BPM, key, ISRC, barcode, catalog number, and sort fields
- Credits including composer, lyricist, conductor, remixer, arranger, engineer, producer, mixer, and DJ mixer
- Multi-value fields, ReplayGain, compilation flag, and work/movement metadata
- Multiple APIC pictures, including APNG/aWebP with automatic still-frame fallback
- Multiple USLT/SYLT lyric entries with language, descriptor, content type, timestamps, and LRC import
- Multiple comments, TXXX and WXXX frames, UFID identifiers, POPM ratings, TIPL/TMCL credits, and CHAP chapters
- Editable raw ID3 frames retained from the source file
- Sanitized `Artist - Title.mp3` download names

Files are processed locally in your browser. The edited tags are written to a new MP3 download; the original file is not changed.

## Run it

### Web

Open <https://audiflo.github.io/ID3Editor> in your browser.

### Locally

```sh
cd Build
npm install
npm run dev
```

Open <http://localhost:5173> in your browser.

## Build for deployment

From the `Build` directory, run:

```sh
npm run build
```

The production build is written to `Build/dist`.

## Standalone HTML version

To build a single HTML file with the app bundled:

```sh
npm run build:single
```

The output is written to `Build/dist`. The GitHub Actions single-file workflow also uploads `ID3Editor.html` as a downloadable artifact.

## Contributing

Issues and pull requests are welcome.

## License

MIT. See [LICENSE](LICENSE).
