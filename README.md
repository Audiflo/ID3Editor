# ID3Editor

A browser-based editor for viewing and updating ID3 metadata in MP3 files. Edit tags, add album artwork, and work with synced or unsynced lyrics, then download the tagged MP3.

> **This is a prototype.**

## What it does

Load an MP3 and edit its embedded metadata, including:

- Core tags such as title, artist, album, album artist, genre, and year
- Track and disc numbers, BPM, key, and ISRC
- Composer, lyricist, publisher, copyright, grouping, mood, and encoder
- Comments and website links
- Album artwork
- Synced and unsynced lyrics, with LRC file or text import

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
