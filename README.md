# Beneath Darkmoon · The Sixteen Strokes

[Play in English or Russian](https://pavelvasin.github.io/beneath-darkmoon-web/)

Lead four adventurers through sixteen floors in a turn-based, first-person dungeon crawler. Use **Quick Start** for a ready-made party, **Tab** for the automap and **F1** for controls. Your browser stores saves locally. Use **Camp → Export** to move your party to another device.

The public game offers optional statistics. You can decline or change your choice in **Settings → Game statistics**. With permission the game sends random browser and session identifiers, a referral category, game starts and resumes, active seconds, deepest floor and victories. Names, notes and saves stay local. No account is required.

## Building the web version

`index.source.html` lists the original scripts and styles in load order. Edit that template, `app.js`, `lib/` or the two source stylesheets. Run the following commands with Node.js 22 or later.

```sh
npm ci --ignore-scripts
npm run build
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [the local build](http://127.0.0.1:8765/). The generated files are `index.html`, `game.min.js` and `game.min.css`. Include them when publishing this directory on GitHub Pages. The build keeps the original illustrations and fonts. Local builds do not send statistics.
