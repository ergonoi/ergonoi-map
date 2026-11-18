# The map as text

A map is plain text, one line per node, in the vocabulary of ergonoi Agenda: every line is
an entry with an id and a revision, a node serves a facet, nodes are related by links, and a
group of nodes is a set. It is what the Text view shows and what a connected file holds.

```
Journal id: 5d1f0c4e-9a7b-4e43-8f2a-0b6c1d2e3f40 #journal-map #type-meta
Journal name: Summer trip #type-meta #id-0388092781282164744 #rev-0388092781282164744
Set: Places #set-0388092781282164736 #color-218380 #type-meta #id-0388092781282164736 #rev-0388092781282164736
Set: Status #set-0388092781282164738 #color-2B3BD6 #stickers #type-meta #id-0388092781282164738 #rev-0388092781282164738
Summer trip #facet-none #link-with-0388092781282164740 #link-to-0388092781282164741 #edge-label-0388092781282164741-"before July" #at-5222,4092 #id-0388092781282164739 #rev-0388092781282164739
Places #facet-none #set-0388092781282164736 #link-with-0388092781282164739 #at-5100,4200 #id-0388092781282164740 #rev-0388092781282164740
Pack the tent {{bring the pegs}} #facet-none #link-from-0388092781282164739 #edge-label-0388092781282164739-"before July" #at-5300,4300 #pinned #id-0388092781282164741 #rev-0388092781282164741
```

## Ids and revisions

`#id-<snowflake>` is the id of a line: 19 digits, made as in ergonoi Agenda (time, machine,
sequence). It never changes. `#rev-<snowflake>` is its revision: equal to the id on the first
version; a node whose line changes gets a new revision. Links and sets name nodes and sets by
their id.

## The journal lines

- `Journal id: <uuid> #journal-map #type-meta` identifies the map and says that it is a map.
  The map writes it when it first writes the text.
- `Journal facet: <name> #type-meta`: every map has a facet, the life area it serves;
  `none` until one is chosen (menu of the map name, *Facet*). Nodes inherit it: every new node
  gets it, and when the facet of the map changes, nodes that carried only the former one
  follow. A file without this line is read as `none`.
- `Journal name: <name> #type-meta #id-… #rev-…` names the map; the header shows it. Without
  it the header shows the name of the connected file, else "Untitled map".

## Set lines

`Set: <name> #set-<id> #color-<RRGGBB> [#stickers] #type-meta #id-<id> #rev-…` names a set
and gives its colour; `<id>` is the id of the line itself. Nodes of the set carry
`#set-<id>`. Grey (`#B8B4B4`) is "no set" and has no line. The map shows the first set of a
node as its colour and keeps any further set the node carries.

`#stickers` shows the set as stickers: its nodes are not drawn on the canvas, and every node
linked to one of them carries its name as a small sticker. This is for sets that are
attributes rather than things (a status, a priority); in the file they stay nodes and links
like all others.

Other lines with `#type-meta` (for example `Set order: …`) are kept as they are.

## Node lines

In this order:

1. the text of the node;
2. its note, if any, in `{{…}}`; line breaks in the note are written as `\n`;
3. `#facet-<name>`, one to three: the life area the node serves. Every new node gets the facet
   of the map (`Journal facet:`, `none` until one is chosen); facets a node already carries are kept;
4. `#set-<id>` for every set the node belongs to;
5. tags of ergonoi Agenda the map does not use (`#topic-…` and others): kept as they are;
6. for every link: `#link-with-<id>` (no direction), `#link-to-<id>` (arrow from this node to
   the other), `#link-from-<id>` (arrow from the other to this node) or `#link-both-<id>`
   (arrows at both ends); then, if set, `#edge-dashed-<id>` for a dashed line and
   `#edge-label-<id>-"<text>"` for its label (no `"` inside);
7. `#at-<x>,<y>`, the position on the canvas;
8. `#pinned`, if the node was placed by hand (layouts leave it);
9. `#id-<snowflake>` and `#rev-<snowflake>`.

Every link and every edge attribute stands on both of its nodes: `#link-to-B` on node A goes
with `#link-from-A` on node B.

## Former forms

The map reads every former form and writes the present one:

- until 0.9.12: `#id-<n>` (a small number) for the node, `#id-<m> #link-plain|to|from|both`
  for a link;
- 0.9.13: `Map: <name>`, `Group: <name> #group-<key> #color-… [#stickers]`, `#node-<n>`,
  `#group-<key>`, `#with-`, `#to-`, `#from-`, `#both-<n>`, followed by `#dashed` and
  `#label-"…"`.

Groups become sets, nodes and sets get ids, every node gets the facet of the map, else `#facet-none`.

**Converting files.** A file opened in the map is converted when the map writes it next.
To convert files without opening them, choose *Convert older map files* in the menu of the
map name and pick one or more files: each comes back as a download under its own name. For
developers the same is available as `node tools/convert.mjs <file>` (keeps `<file>.bak`).

A file already in the present form stays as it is.

## Editing

Edits in the Text view are taken over with *Apply*, or when going back to the map; *Undo*
takes them back.

- A line keeps its node by its id; the text, sets and position may change, and the node gets
  a new revision.
- A line without `#id-…` becomes a new node and gets an id (`New idea #link-with-<id>`).
- A deleted line removes its node and its links.
- Links are compared with the map before the edit: a link that one of its two nodes newly
  names is made; a link that one of its two nodes no longer names is removed. A link need
  only be written or struck on one side; the other side is written back.
- A node without `#at-…` is placed beside its neighbours.
- A second `#id-…` on a line, an id used twice, or a tag of the map in a form it does not
  understand is reported with its line number, and nothing is applied.
