/*
 * Zatygold's Spectator - a playable Spectator for Civilization VII.
 * Copyright (C) 2026  Zatygold
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/**
 * Zatygold's Spectator - Observer's Eye placement (gameplay scripts).
 *
 * Used by zom-observer-start.js (map generation and Age transitions): creates
 * each Observer's Eye on open water by the ocean ice nearest the bottom-center
 * of the map, then moves it onto the ice (the engine refuses to create units on
 * ice but allows the move): the deepest ocean ice connected to it within a few
 * rings, since a stealthed unit still shows to units next to it.
 * Backups, so the Observer always spawns: without ice, the open water nearest
 * the bottom-center (then any water, then land); if the Eye cannot be created
 * there, the next such plots are tried.
 */
// Gameplay scripts cannot import ui/shared/zom-util.js, so the Observer check is repeated here.
const OBSERVER_LEADER = 'LEADER_ZOM_OBSERVER';
const EYE_UNIT = 'UNIT_ZOM_OBSERVER_EYE';
const ICE_DEPTH = 3;          // rings of ice wanted around the Eye
const ICE_SEARCH_RINGS = 4;   // how far through connected ice the Eye may move from where it is created
const EYE_BACKUP_TRIES = 20;  // other plots tried when the Eye cannot be created where planned

const log = (m) => console.log('[ZOM observer-eye] ' + m);

function isObserverPlayerId(playerId) {
  try { return GameInfo.Leaders.lookup(Players.get(playerId)?.leaderType)?.LeaderType === OBSERVER_LEADER; }
  catch (e) { return false; }
}

const terrainType = (p) => { try { return GameInfo.Terrains.lookup(GameplayMap.getTerrainType(p.x, p.y))?.TerrainType ?? ''; } catch (e) { return ''; } };
const featureType = (p) => { try { return GameInfo.Features.lookup(GameplayMap.getFeatureType(p.x, p.y))?.FeatureType ?? ''; } catch (e) { return ''; } };
const isWater = (p) => { try { return GameplayMap.isWater(p.x, p.y); } catch (e) { return false; } };
const isIce = (p) => featureType(p) === 'FEATURE_ICE';
const isOceanIce = (p) => isWater(p) && terrainType(p) === 'TERRAIN_OCEAN' && isIce(p);
const isOpenWater = (p) => isWater(p) && !isIce(p);

/** Neighbouring plots of p that match the test. */
function neighbors(p, test) {
  const found = [];
  try {
    for (let dir = 0; dir < DirectionTypes.NUM_DIRECTION_TYPES; dir++) {
      const adj = GameplayMap.getAdjacentPlotLocation({ x: p.x, y: p.y }, dir);
      if (adj && adj.x >= 0 && test(adj)) found.push({ x: adj.x, y: adj.y });
    }
  } catch (e) { /* none */ }
  return found;
}

const plotKey = (p) => `${p.x},${p.y}`;

/** Rings of ice around p, up to max (0: next to a plot units can reach). */
function iceDepth(p, max) {
  const seen = new Set([plotKey(p)]);
  let frontier = [p];
  for (let ring = 1; ring <= max; ring++) {
    const next = [];
    for (const q of frontier) {
      for (const n of neighbors(q, () => true)) {
        if (seen.has(plotKey(n))) continue;
        seen.add(plotKey(n));
        if (!isIce(n)) return ring - 1;
        next.push(n);
      }
    }
    frontier = next;
  }
  return max;
}

const withIndex = (p) => ({ x: p.x, y: p.y, index: p.y * GameplayMap.getGridWidth() + p.x });

/**
 * The deepest unused ocean ice connected to origin within ICE_SEARCH_RINGS (nearest origin among
 * equals), else origin. A map with little ice (the Earth maps) keeps the Eye where it is created.
 */
function deepestIceNear(origin, usedPlots) {
  const seen = new Set([plotKey(origin)]);
  let frontier = [origin], best = origin, bestDepth = iceDepth(origin, ICE_DEPTH);
  for (let ring = 1; ring <= ICE_SEARCH_RINGS && bestDepth < ICE_DEPTH && frontier.length; ring++) {
    const next = [];
    for (const q of frontier) {
      for (const n of neighbors(q, isOceanIce)) {
        if (seen.has(plotKey(n))) continue;
        seen.add(plotKey(n));
        next.push(n);
        if (usedPlots.has(withIndex(n).index)) continue;
        const depth = iceDepth(n, ICE_DEPTH);
        if (depth > bestDepth) { best = n; bestDepth = depth; }
      }
    }
    frontier = next;
  }
  return withIndex(best);
}

/** Every plot not in usedPlots, nearest the bottom-center of the map first (row 0 is the bottom). */
function plotsFromBottomCenter(usedPlots) {
  const w = GameplayMap.getGridWidth(), h = GameplayMap.getGridHeight();
  const cx = Math.floor(w / 2);
  const plots = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const index = y * w + x;
    if (!usedPlots.has(index)) plots.push({ x, y, index, d: Math.abs(x - cx) + y });
  }
  return plots.sort((a, b) => a.d - b.d);
}

/** Backup plots, in the order of plots (nearest the bottom-center first): open water, then any water, then land. */
function backupPlots(plots) {
  return [...plots.filter(isOpenWater), ...plots.filter((p) => isWater(p) && !isOpenWater(p)), ...plots.filter((p) => !isWater(p))];
}

/** The ice next to open water nearest the bottom-center and the Eye's tile there, or null. */
function icePlots(plots, usedPlots) {
  try {
    const ice = plots.find((p) => isOceanIce(p) && neighbors(p, isOpenWater).length > 0);
    if (!ice) return null;
    let start = ice;
    try { start = deepestIceNear(ice, usedPlots); } catch (e) { log(`ice search failed: ${e}`); }
    return { start, water: neighbors(ice, isOpenWater)[0] };
  } catch (e) { log(`ice search failed: ${e}`); return null; }
}

/** { start, water }: the Eye's tile and where it is created; the start plot is added to usedPlots. Null only on an empty map. */
function observerPlots(usedPlots) {
  const plots = plotsFromBottomCenter(usedPlots);
  const found = icePlots(plots, usedPlots);
  const start = found?.start ?? backupPlots(plots)[0];
  if (!start) return null;
  usedPlots.add(start.index);
  return found ?? { start, water: start };
}

const onPlot = (unitId, p) => { const loc = Units.get(unitId)?.location; return !!loc && loc.x === p.x && loc.y === p.y; };

/** The new unit's ID, or null (validated first, then not). */
function createEyeAt(playerId, p) {
  const type = GameInfo.Units.lookup(EYE_UNIT)?.$hash ?? Database.makeHash(EYE_UNIT);
  for (const validate of [true, false]) {
    try {
      const result = Units.create(playerId, { Type: type, Location: { x: p.x, y: p.y }, Validate: validate });
      if (result?.Success && result.ID) {
        if (!onPlot(result.ID, p)) Units.setLocation(result.ID, { x: p.x, y: p.y });
        return result.ID;
      }
    } catch (e) { /* next */ }
  }
  return null;
}

/** Create the Eye on the water, then move it onto the start plot (the ice); else on the first backup plot that takes it. */
function createObserverEye(playerId, { start, water }, usedPlots = new Set()) {
  let id = createEyeAt(playerId, water);
  if (id && (start.x !== water.x || start.y !== water.y)) {
    Units.setLocation(id, { x: start.x, y: start.y });
    if (!onPlot(id, start)) Units.setLocation(id, { x: water.x, y: water.y });
  }
  if (!id) {
    for (const p of backupPlots(plotsFromBottomCenter(usedPlots)).slice(0, EYE_BACKUP_TRIES)) {
      if ((id = createEyeAt(playerId, p))) { log(`player ${playerId}: eye placed on a backup plot`); break; }
    }
  }
  if (!id) { log(`player ${playerId}: eye could not be created`); return false; }
  const loc = Units.get(id)?.location;
  log(`player ${playerId}: eye at (${loc?.x},${loc?.y})`);
  return true;
}

function hasEye(playerId) {
  const eyeType = GameInfo.Units.lookup(EYE_UNIT)?.$hash;
  return (Players.get(playerId)?.Units?.getUnits?.() ?? []).some((u) => u.type === eyeType);
}

/** Give every living Observer without an Eye a new one (after an Age transition resets units). */
function placeObserverEyes() {
  const usedPlots = new Set();
  for (const playerId of Players.getAliveMajorIds()) {
    if (!isObserverPlayerId(playerId) || hasEye(playerId)) continue;
    try {
      const plots = observerPlots(usedPlots);
      if (plots) createObserverEye(playerId, plots, usedPlots);
      else log(`player ${playerId}: no plot for the eye`);
    } catch (e) { log(`eye placement failed for ${playerId}: ${e}`); }
  }
}

export { createObserverEye, hasEye, isObserverPlayerId, observerPlots, placeObserverEyes };
