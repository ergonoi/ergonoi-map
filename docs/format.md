# The map as text

A map is plain text, one line per node, in the manner of the journal of ergonoi Agenda.
It is what the Text view shows and what a connected file holds.

```
Map: Summer trip
Group: Places #group-places #color-218380
Group: Things to do #group-things-to-do #color-FFB400
Group: Status #group-status #color-2B3BD6 #stickers
Summer trip #node-1 #with-2 #to-4 #label-"before July" #at-5222,4092
Lake shore {{bring towels}} #node-8 #group-places #with-2 #to-9 #dashed #at-5160,4310 #pinned
booked #node-12 #group-status #with-8 #at-5000,4000
```

## The map line

`Map: <name>` names the map; the header shows it. Without it the header shows the name of the
connected file, else "Untitled map".

## Group lines

`Group: <name> #group-<key> #color-<RRGGBB>` names a group and gives its colour. The key is
the name in lower case with other characters as `-`; nodes refer to it. A group without a
name gets the key `g<n>`. Grey (`#B8B4B4`) is "no group" and has no line.

`#stickers` at the end shows the group as stickers: its nodes are not drawn on the canvas,
and every node linked to one of them carries its name as a small sticker. This is for
groups that are attributes rather than things (a status, a priority); in the file they stay
nodes and links like all others.

## Node lines

In this order:

1. the text of the node;
2. its note, if any, in `{{…}}`; line breaks in the note are written as `\n`;
3. `#node-<n>`, the node's own id; it never changes;
4. `#group-<key>`, if the node belongs to a group;
5. for every link one tag naming the other node by its id: `#with-<m>` (no direction),
   `#to-<m>` (arrow from this node to m), `#from-<m>` (arrow from m to this node) or
   `#both-<m>` (arrows at both ends); then, if set, `#dashed` for a dashed line and
   `#label-"<text>"` for its label (no `"` inside);
6. `#at-<x>,<y>`, the position on the canvas;
7. `#pinned`, if the node was placed by hand (layouts leave it).

Every link stands on both of its nodes: `#to-9` on node 8 goes with `#from-8` on node 9.

No tag shares its name with a tag of ergonoi Agenda, so that map lines and journal lines can
stand side by side. Until 0.9.12 a node was `#id-<n>` and a link `#id-<m> #link-plain|to|from|both`;
that form is still read, and written in the current one.

## Editing

Edits in the Text view are taken over with *Apply*, or when going back to the map; *Undo*
takes them back.

- A line keeps its node by its id; the text, group and position may change.
- A line without `#node-…` becomes a new node and gets the next free id
  (`New idea #with-3`).
- A deleted line removes its node and its links.
- Links are compared with the map before the edit: a link that one of its two nodes newly
  names is made; a link that one of its two nodes no longer names is removed. A link need
  only be written or struck on one side; the other side is written back.
- A node without `#at-…` is placed beside its neighbours.
- An unknown tag, a second `#node-…` on a line or an id used twice is reported with its line
  number, and nothing is applied.
