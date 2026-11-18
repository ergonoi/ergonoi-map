# ergonoi Map

An open mind map in a single HTML file.

![ergonoi Map in the browser](docs/screenshot.png)

Nodes in sets, links with or without direction, a note for every node. It runs in the browser without a server and loads nothing from the network. The map is kept in the browser and can be saved as a plain text file, one line per node.

- **Open the app:** https://ergonoi.github.io/ergonoi-map/ (can be installed as an app from there)
- **Manual:** [docs/manual.md](docs/manual.md)
- **Text format:** [docs/format.md](docs/format.md), the vocabulary of ergonoi Agenda (ids, revisions, facets, sets, links)
- **Converting older map files:** in the map, menu of the map name, *Convert older map files*
- **ergonoi:** https://ergonoi.com
- **ergonoi Agenda**, the planning journal of the same family: https://github.com/ergonoi/ergonoi-agenda

## What it does

- Map, List and Text: the same map drawn, as columns per set, and as text to edit
- Arrange by sets, untangle crossing links, adjust the spacing
- Versions in the browser, files to save and open, print and PDF
- Import and export of Markmap outlines
- Works on phones and computers, offline once loaded

## Building

`dist/ergonoi-map.html` and the site in `site/` are built from `src/map.src.html` and `src/format.js` (the text form, shared with `tools/convert.mjs`):

```
python3 build.py
```

Browser tests: [test](test).

Author: Markus Schatzl
