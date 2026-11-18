# ergonoi Map: manual

A mind map in a single HTML file: nodes in sets, links with or without direction, a note
for every node. It runs in the browser without a server and without loading anything from
the network.

Open it at https://ergonoi.github.io/ergonoi-map/ and, if you like, install it as an
app from there (see *Install as an app*). Or download `dist/ergonoi-map.html` from the repository and open the
file; it works the same.

## First visit

An empty map shows what the app is and where the map is kept, and four ways to begin:
a first node, sets in the List view, the example, or a saved file. On the site it also
says how to install it as an app (not when it already runs as one).

## Layout

The layout follows the interface concept of ergonoi Agenda: a header with one task, lists
of rows in the columns, choices in menus rather than in bars over the content.

- **Header:** the map's name (a click opens the map menu: name, sets, file, versions,
  print), whether it is kept, *Map* and *Text*, *+ Node*, the details column, search,
  settings and help.
- **Left column:** sets, *Arrange*, *File*.
- **Right column:** the chosen node.
- **Canvas:** *Fit* bottom right, always; *Arrange* there too when the left column is
  folded.
- On computers both columns fold away (☰, the column symbol, or the key `\`), so that the
  map takes the whole window. Below 1100 px the left column is a drawer and the details
  come up as a sheet from below; on phones *Map* and *Text* are at the bottom.

## Nodes

- A click in the middle of a node makes its name editable; a click near its edge only
  selects it. On touch screens the name is edited in the details.
- A double click on a node makes a new node of the same set on a free place beside it,
  without a link. A double click on the canvas makes a node there. *+ Linked node* in the
  details makes one with a link. A new node is always brought into view.
- The blue handle of a selected node, dragged onto another node, links the two; dragged
  onto free space, it makes a new linked node. *Link to* in the details does the same by
  tapping.
- The details are headed by the node itself: its set as a vertical bar (click: another
  set) and its name (click: edit; a clear button empties it). Below: its links, each with
  a drawn arrow and the colour bar of the linked node's set; the note; the actions.
- The grey dot on a node opens its note; it is dark when there is one.
- The pin keeps a node in place: Untangle leaves it where it is. Pins are set and released
  only on purpose (a click on the pin of the selected node, or *Keep in place* in the
  details); moving a node does not pin it. *Unpin all* appears under *Arrange* while there
  are pins.

## Links

A click on a link opens its menu: label, arrow (none, away from the node, towards it, both
ends) and a solid or dashed line. Directions are seen from the selected node. Labels sit
horizontally beside the line where they cover no node and no other label.

## Sets

A set is a name with a colour (formerly called a group). A row in the left column shows its colour, name, number of
nodes, the sticker symbol and the eye.

- *+ Add set* makes a set together with a first node of it, in the middle of the view;
  the name given to the set goes to that node too.
- A click on the colour opens the set menu: fourteen strong colours (the house colours
  Teal, Amethyst, Wisteria, Scarlet, Amber, Blue and eight more chosen to stay apart; a node
  shows its colour only as a frame, so pale tones are left out), *Other colour*, and last
  *Delete the set*. Deleting a set with nodes asks which set they get, or deletes
  them as well. Undo takes it back.
- A click on the name renames it.
- The eye hides or shows the set; press and hold: only this set. Which sets are
  hidden is kept in the browser, not in the map.
- The sticker symbol shows the set as stickers: its nodes leave the canvas and appear as
  small labels on the nodes linked to them. For sets that are attributes rather than
  things; the map still describes everything with nodes and links.

## Arrange

- **Untangle** lays the map out with as few crossing links and as short links as it can.
  Per connected part and from several roots: a radial tree (which as such has no
  crossings), the order of the children chosen recursively from the root down against the
  remaining crossings, springs that repel only in the neighbourhood, a local search that
  moves or swaps nodes until a pass changes nothing, no crossing is left or about three
  seconds are up, and a compaction that pulls nodes together as far as that adds no
  crossing and no overlap. The parts are packed side by side, nodes without links below.
  With pins, the same search runs fitted to the pinned nodes; the menu offers to lay out
  everything, pinned nodes too.
- **By sets** sets every set in an area of its own and ranks by the arrows: a node from
  which arrows only go out stands at the top of its set, every arrow leads one row down;
  the sets are ranked the same way by the arrows between them, sets of the same rank
  side by side. The rows are ordered against crossings, also across sets.
- **Spacing − +** scales the map about its centre; the nodes keep their size, so the layout
  and its crossings stay as they are. − pushes apart what would overlap. After each step
  the map fills the window again.
- **Check overlaps** pushes overlapping nodes apart and marks crossing links.
- **Unconnected** (switch): nodes without any link stand out, the others step back; a link
  to a sticker counts.
- **Set areas** (switch): a soft area with the set's name behind each set.

## Where the map is kept

- In the browser, after every change.
- In a connected text file (Chrome, Edge and Opera on computers): *File → Save to a file*.
  The file is written about two seconds after each change; after a browser restart the
  panel offers to resume writing, which the browser confirms once. The dot in the header is
  green when everything is kept, amber when changes are not in a file.
- Other browsers download the map as a text file; the dot shows when changes are not in a
  file yet, and the browser asks before closing.
- Earlier versions: every five minutes in which something changed, the last 50, under
  *File → Versions*.
- *File → Markmap* imports and exports Markmap files (markmap.js.org).

The text format, which also the *Text* view shows, is described in
[docs/format.md](docs/format.md).

## Print and PDF

*File → Print or PDF* prints the map on DIN A4 to A0, portrait or landscape; *Save as
PDF* in the browser's print dialog makes the PDF, the paper size is set. For every format
the dialog shows the size the text of the nodes will have and recommends the smallest one
on which it keeps at least 12 pt. The map prints as it is shown: hidden sets stay hidden,
set areas print when they are on; name and date stand at the top.

## Search

The magnifier (or `/`) turns the header into a search field. It matches the names of
nodes and stickers, upper and lower case and accents ignored. Matches get an amber ring,
everything else steps back; the count says which match is shown ("2 of 7") and how many
more lie in hidden sets. Enter or ↓ goes to the next match, Shift+Enter or ↑ to the
previous one: it is selected and moved into view, on computers with its details on the
right. Escape or the arrow on the left closes the search.

## List

*List* (between *Map* and *Text*) shows every set as a column of its nodes, in the order
they were made; sets hidden with the eye are left out here too. It is a second view of
the same nodes: whatever is added or changed here is in the map.

- **Building:** *+ Set* asks for a name and starts the first member; *+ Member* at the
  end of a column adds a node to that set, Enter after a name the next one, Escape (or
  Enter on an empty row) ends. New nodes are placed in the map beside the others of their
  set.
- **A row** is a node: a click selects it, its details are on the right as in the map; a
  click on the selected row or a double click renames it. Ctrl/Cmd+click selects several.
- **Linking:** the selected row shows its links as arcs and a blue point; dragged onto
  another row, it links the two. At the edge of the window the columns scroll along.
- **Set:** a row dragged into another column takes that set (with several selected,
  all of them).
- **Many sets:** the columns scroll sideways; a click on a column head folds it to a
  narrow strip and back (rows can still be dropped on it).
- **Phones:** one column fills the screen, the sets are tabs above it, a swipe goes to
  the next; a tap on a row edits its name, the arrow opens its details. Linking goes through *Link to* in the details, then a tap on a
  row; holding a row selects several, as in the map.

## New map

*New map* in the map menu (a click on the map's name) starts an empty map. The untouched
example goes without asking; any other map is offered for saving to a file first, stays
under *Versions*, and a file it was written to is let go.

## Selecting several

- **Mouse:** Ctrl+click (Cmd+click on a Mac) adds a node to the selection or takes it out.
  Shift and drag on the canvas draws a frame; what it touches is selected, with Ctrl/Cmd
  added to the selection.
- **Touch:** hold a node for half a second: the header shows "1 selected", and every tap
  on a node adds it or takes it out. A tap beside the nodes keeps the selection; × ends it.
- **Search:** the square at the end of the search field selects all matches.

The details then show the number of nodes and their sets: one choice sets the set of
all of them, one Undo takes it back. *Keep in place* and *Delete* act on all of them too.
On a phone the header has *Set* directly; ⋯ opens the details as a sheet.

## Install as an app

The page at https://ergonoi.github.io/ergonoi-map/ can be installed: in Safari on
iPhone and iPad with *Share → Add to Home Screen*, in Chrome and Edge from the install
symbol in the address bar or the menu. It then starts in its own window, with its icon,
and without a network: a service worker keeps the page on the device, takes a new version
from the network when there is one, and falls back to the copy on the device after three
seconds. Maps never leave the device; they are kept in the browser's storage as before,
for this address. A map kept in the browser under the downloaded file is not seen at the
address, and the other way round; *File → Save to a file* and *Open* carry a map across.

## Look

The map follows the design contract of ergonoi (`design/` in ergonoi-agenda): a light
Wisteria header, grey buttons, the word *ergonoi* in Mona Sans Mono Bold, type sizes, control
heights and corners as in ergonoi Agenda. `test/22-contract.test.mjs` checks the running page
against it on a desktop and a phone. Maps a browser kept under the former name of the
product are moved to the current one when the page opens.

When the system is set to dark, the map is dark as well, with the values of ergonoi Agenda:
ground #1A1A1A, the header on the ground with a 3 px stick of Wisteria below it, selected nodes
and links being drawn in Wisteria. Printing stays light.

## Fonts

Inter, IBM Plex Sans, IBM Plex Mono and Mona Sans Mono Bold (Latin subset, for the ergonoi
wordmark), all under the SIL Open Font License (`fonts/`).

## Facet of the map

Every map serves a life area, its facet, as every entry in ergonoi Agenda does. Until one is chosen it is *none*. In the menu of the map name, *Facet* sets it; new nodes inherit it, and nodes that carried only the former facet follow.

## Converting older map files

Maps saved before version 0.9.14 use an older text form. A file opened in the map is converted when the map writes it next. To convert files without opening them: in the menu of the map name choose *Convert older map files* and pick one or more files. Each comes back as a download under its own name, in the present form; the map shown is not touched. Files already in the present form are only reported.
