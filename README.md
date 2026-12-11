# Zatygold's Spectator

A playable **Spectator** for **Sid Meier's Civilization VII**, single player and
multiplayer. Current version: **1.1.9**.

Pick **Spectator** as your leader to watch the game as a real player with no
empire: whole-map vision, every leader's stats, screens and a Chronicle, the
normal HUD and End Turn, through every Age. You are never eliminated.

## Installation

1. Copy the mod folder into `…\Sid Meier's Civilization VII\Mods\`.
2. Enable **Zatygold's Spectator** in **Main Menu → Additional Content**.
3. In multiplayer, **every player must install and enable the mod**.

## Features

**Setup** — Single player: pick the Spectator leader; its civilization, **the
Observers**, follows. Multiplayer lobby: pick the leader or the civilization
(the other follows). The Spectator plays no mementos, the Observers are picked
at each Age transition, and computer players never become the Spectator.

**Playing** — Press **End Turn**, or turn on **Auto End Turn** from your ribbon
card; at the end of an Age, one click on **Transition to Next Age** carries
you into the next. **Follow the Action**, beside it, moves the camera to
captures, battles and new settlements. Your Founder is replaced by the hidden **Spectator's Eye**, which sees
the whole map and every unit.

**Ribbon** — Every living leader, with your card pinned at the right edge
(the arrows page the others). Other players never see the Spectator.
- Your card switches every card between **Yields**, **Research**,
  **Production** and **Victories**; the best value in each row is highlighted.
- Allies share a border colour, wars glow red (a pip per war), celebrations
  glow gold. Each card shows religion (or pantheon) and ideology; click a
  pantheon to compare every leader's.
- Left-click a leader for their **Perspective**; right-click to open
  diplomacy. Right-click your own portrait to hide or show details.

**Perspective** — See the game as a leader sees it: their fog of war, units,
settlements, met leaders, top-bar yields and empire screens. Click again to
return. It changes only what you see.

**Settlements** — Click any banner or city center for population, growth,
connections, warehouse yields, town focus and buildings. Town banners show
their focus; a city-state's icon names its suzerain bonus.

**Independents and city-states** — Type, suzerain and chosen bonus, and every
leader's relationship and befriending progress.

**Chronicle** — Saved with the game, for the whole game or one Age:
- **Yields** — per-turn graphs of every leader's yields (happiness included),
  each Age's turns counted from 1.
- **Summary** — Empire and Military open on cards like the Victories
  summary: one per tab (Territory, Settlements, Population, Urbanization;
  and every Military tab), each ranking the leaders; a card opens
  its tab.
- **Empire** — a per-turn graph of each leader's share of the world's
  territory (its own tiles as the total; urban, rural and unimproved on
  hover), and on a timeline of Age progress:
  - **Settlements** founded (or incorporated), captured, lost, razed and
    upgraded, a city or town pin for each, arcs from a town to its upgrade
    and from a capture or loss to its razing, cities and towns on the
    total's hover, and the leader's urbanization on the card.
  - **Population**: every new urban, rural and specialist citizen, pinned
    with the building or improvement that added it.
- **Military** — a per-turn graph of each leader's share of the world's
  military strength (its own strength as the total), and on the same timeline:
  - **Units** trained (produced, purchased or granted), lost and defeated,
    by land, naval, civilian or commander; only enemies' kills count.
  - **Promotions** and commendations, each commander's joined by an arc.
  - **Wars**: notches coloured for every turn at war (red when the leader
    declared it, yellow when declared on; green where peace was made), pins
    naming who attacked whom, and turns at war as the total.
  - **Conflicts**: sieges, battles and skirmishes (attacks and pillage
    between the same two sides, grouped into engagements), tiles pillaged by
    enemy units, and the settlements captured, lost and razed, each linked to
    what it followed from; the card names the leader's Nemesis.
- Every tab has an info icon explaining what it counts; totals and cards
  show their breakdown on hover.
- All mark each crisis stage and, in Overall, where each Age starts.

**Screens** — Resources & Trade, Legacies, Government, Great Works, Religion
and the tech / civic trees can show any leader's view, with or without a
Perspective:
- **Attribute Trees** — any leader's attributes and unspent points; open them
  from the leader's panel (**Attributes**) or switch leaders on the screen.
- **Commander Promotions** — select another player's commander and press
  **Promote** to see its promotion trees and commendations (read-only).
- **Syncretism** — the civic tree's Syncretism preview lists the options
  available to the leader you are viewing.
- **Units** — click any unit to inspect it; hover another with a combat unit
  selected for an estimated combat preview.

**Quiet** — Advisors, narrative events, diplomacy prompts and Age countdowns
are handled for you. The Spectator never appears in victories, rankings or
Age choices.

**Languages** — English and every language the game supports.

## How it works

- A Spectator leader and one Observers civilization per Age, defined like the
  game's own, with no abilities; defeat and Triumphs exclude the Spectator.
- During map generation the Spectator is hidden from player lists, so any map
  or placement mod counts and places only the real players; the Spectator's
  start and Eye are then set on the ice (`maps/zom-observer-start.js`, loaded
  through `map-globals.js`). After an Age transition the
  same script gives the Spectator a new Eye.
- Base-game overrides are verbatim copies with changes marked `ZOM:`, loaded
  only in games with a Spectator. Everything else patches the UI at runtime.

## Known limits

- In multiplayer, a player on Random gets a concrete leader when the all-ready
  countdown starts (so Random never becomes the Spectator); it shows in the
  lobby for those last seconds.
- The Eye shows as a generic ship, visible only to the Spectator.
- Combat previews between other players' units are estimates (the game only
  simulates your own attacks); promotions, abilities, policies, fortifying
  and rivers are not counted.

## Project structure

```
zatygolds-observer-mode.modinfo   # manifest
├─ art/                           # icons, portraits, backgrounds
├─ config/                        # setup database
├─ data/                          # gameplay database (leader, civs, the Eye)
├─ text/en_us/, l10n/             # English text, translations
├─ maps/, ui-next/, ui/<base folders>/            # base-game overrides
├─ ui/shared/, ui/setup/, ui/observer/             # the mod's UI modules
└─ ui/compat/                                      # fixes for other mods
```

Settings: `ui/setup/setup-config.js`, `ui/observer/observer-config.js`
(`debug: true` logs diagnostics to `UI.log`).

## Changelog

### 1.1.9

- **Multiplayer start** — fixes the desync on turn 1 after which players' starting locations swapped (with Advanced Start, a player could then lose the towns placed during it and keep only their capital): every player's game now leaves the Spectator out of start placement the same way, not only the game that sets up the map.
- **Age transitions** — the Spectator's new Eye is placed in every player's game the same way (same cause as above).
- **Chronicle** — a saved value the game has not committed (for example one written during a pause) is written again, so the Chronicle and the saved toggles are not lost.
- **Mod file** — removes the map generation entry that never loaded; the Spectator's start is set through the `map-globals.js` override as before.
- **Next Turn** — a turn the Spectator ends stays ended: on turn 1 of a multiplayer game each first meeting with a leader reopened it, so Next Turn kept coming back until most players had ended their turn. The Spectator can still un-ready the turn.

### 1.1.8

- **Spectator's Eye** — moves only through the ice next to where it is created, never across the map (on maps with little ice, such as the Earth maps, it stays on the ice nearest the bottom of the map).
- **Spectator's start** — always spawns: without ice it uses the open water nearest the bottom of the map (then any water, then land), and if the Eye cannot be created there, the next such tiles are tried.

### 1.1.7

- **Turn sounds** — the End Turn button's sounds (turn complete, blockers appearing, "Waiting on you"), notification sounds and turn-timer warnings (the game's and Better Balanced Multiplayer's) are muted for the Spectator, with or without Auto End Turn. The game's own turn-start sound is played by the engine and still plays.
- **Auto End Turn** — fixes the action panel erroring on every refresh while Auto End Turn was on (1.1.5 and 1.1.6).
- **Spectator's Eye** — placed on the deepest ice near the bottom of the map, away from tiles units can reach, so other players no longer come across it; its flag is hidden for every player.
- **Discoveries** — after a relobby or reconnection the Spectator no longer sees discoveries long gone (Discovery lens, minimap, tooltips and map search read the live map outside a Perspective).
- **Settler lens** — works in Antiquity: in a Perspective it shows where the viewed leader may settle, with their recommended sites; otherwise where any leader may settle.
- **Pantheons** — carried into later Ages by Better Balanced Multiplayer, they keep their names and ribbon badge after an Age transition.

### 1.1.6

- **Ribbon views** — the Research, Production and Victories buttons switch the cards again (since Civ VII 1.5.1 they stayed on the last view until the pause menu was opened), and those views no longer flicker during turn rollover.
- **Policy Yield Previews** — viewing another leader's screens with that mod in use costs less.

### 1.1.5

- **Ribbon** — Yields rows no longer go missing or show under the wrong icon: the card is rebuilt whenever its rows change, and the base yields show whatever the game's ribbon option. Victory scores and Production meters also update between turns.
- **Auto End Turn** — the action panel's sounds stay quiet while turns end by themselves, and "Waiting on you" no longer plays (or shows) once the Spectator's turn is ended.
- **Names** — other humans show their online names instead of `[PlayerName:n]` (portraits, Overview, graphs, timelines, diplomacy).
- **Policy Yield Previews** — with Leonardfactory's mod in use, its previews (policies, attributes, tech and civic trees) are computed for the leader shown in Perspective or a leader view.

### 1.1.4

- **Civ VII 1.5.1** — the base-game screens the mod copies (commerce, victories, government, great works, and the tech/civic tree grid) are updated to the 1.5.1 code, with the Spectator's changes kept.
- **True Start Location Earth** — a game with a Spectator on the Earth maps with historical starts now generates; the Spectator keeps its ice start and Eye.
- **Unit List** — shown to the Observer only while Perspective is on, and then lists the viewed leader's units (read-only).
- **Perspective** — unit visibility (including Map Search) follows the viewed leader's fog of war.

### 1.1.3

- **Auto End Turn** — no longer stops at advisor warnings (such as Trailing
  in Technology or Civics): they are marked as seen. A turn that stays
  blocked shows the End Turn button again instead of waiting unseen. The
  toggle is saved with the game, kept across Age transitions, and switched
  off when you open the pause menu (not when a Better Balanced Multiplayer
  pause opens it for everyone).
- **Age transition** — one click on Transition to Next Age: the Observers'
  civilization is chosen and the transition goes on by itself, through the
  loading screen's Continue (single player).
- **Follow the Action** — a new ribbon toggle that moves the camera to
  settlements captured or razed, battles and settlements founded, pausing
  while you move the camera or have a screen open. In a Perspective it only
  follows what that leader can see.
- **Perspective** — map yields no longer show on tiles the viewed leader has
  never explored.
- **Spectator slot** — in a Better Balanced Multiplayer team match (1v1 to 3v3) the
  last lobby slot is kept for the Spectator; whoever takes it becomes the
  Observer, including the extra slot on Tiny and Small maps.
- **Leader views** — every viewed leader's screen is read-only (trees, Great
  Works, Syncretism, Commerce as well as Policies); Victories no longer gives
  the Spectator a chart colour; Legacies shows race winners by name.
- **Chronicle** — a war with an eliminated leader ends there; earlier Ages'
  unique units stay in the Units tabs; turn numbers match across graphs,
  timelines and wars; crisis marks keep their turns; only the open tab
  updates; long games save and redraw faster.
- **Performance** — the ribbon, settlement banners, the settlement panel and
  Perspective redraw only what changed.
- **Fixes** — Auto End Turn no longer starts an Age transition on its own when
  the Age fills up during your turn, and keeps its stuck-turn recovery after a
  pause; the Age-transition loading screen shows the Spectator's background.

### 1.1.2

- **Every map** — map and placement mods (such as East vs West placement)
  no longer count the Spectator as a player: it no longer takes a team region
  or breaks the other players' starts, and gets a single Eye.
- **Start-placement warnings** — turn-1 start-placement warnings no longer
  report the Spectator's start.

### 1.1.1

- **Chronicle** — no longer overloads the graphics card late in an Age:
  timeline pins and Summary art are drawn without filters, pins are reused
  between updates, and only the open tab follows the game, at most once a
  second. Switching tabs quickly no longer crashes the game.
- **Auto End Turn** — switches off again when an Age is complete, so you
  choose when to begin the transition.

### 1.1.0

- **Every map** — the Spectator sees the whole map on the Earth maps and
  custom maps too.
- **Ribbon** — the Spectator's card stays on screen however many leaders
  there are; other players' ribbons no longer show the Spectator.
- **Multiplayer** — computer players can no longer be set to the Spectator.
- **Chronicle** — renamed from Yield Graphs, with a Yields / Empire /
  Military filter: happiness joins the yields; Empire shows each leader's
  share of world territory, settlements (founded, captured, lost, razed,
  upgraded) and population growth; Military its share of world strength,
  units, promotions, wars (aggression and defense) and conflicts (sieges,
  battles, skirmishes, pillage and their outcomes), each tab with an info
  panel; Empire and Military open on a Summary of their tabs. Its dock
  button and medallion icon match the game's own.
- **Leader screens**, with or without a Perspective:
  - **Attribute Trees** — any leader's, opened from their leader panel
    (**Attributes**, with their unspent points) or by switching leaders on
    the screen.
  - **Commander Promotions** — another player's commander's **Promote**
    button opens its promotion trees and commendations, read-only.
  - **Syncretism** — the civic tree's preview shows the options of the
    leader you are viewing.
- **Translations** — terms aligned with the game's own in every language.
- **Performance** — the Chronicle refreshes in batches and its timelines are
  built faster in long games.
- **Size** — the download is under half its size (about 3 MB): the
  backgrounds are compressed and the loading screen has one size.

### 1.0.0

- First standalone release (split from Multiplayer Toolkit, now Better Balanced Multiplayer; both can run
  together): Perspective, settlement details, independents and city-states,
  faith badges, Yield Graphs, game setup in single player and multiplayer,
  new art and full translations.

## Special thanks

**ArKantiK**, for all their feedback and testing.

## License

Copyright (C) 2026 Zatygold. GNU General Public License v3 or later, without
any warranty. See [`LICENSE`](LICENSE).
