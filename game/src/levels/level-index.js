import { level as parking } from './level-01-parking.js';
import { level as lobby } from './level-02-lobby.js';
import { level as kitchen } from './level-03-kitchen.js';
import { level as rooftop } from './level-04-rooftop.js';
import { level as vip } from './level-05-vip.js';
import { level as suite } from './level-06-presidential-suite.js';
import { level as cellar } from './level-07-wine-cellar.js';
import { level as casino } from './level-08-velvet-casino.js';
import { level as spa } from './level-09-spa-sauna.js';
import { level as ballroom } from './level-10-grand-ballroom.js';
import { level as helipad } from './level-11-helipad-deck.js';
import { level as vault } from './level-12-penthouse-vault.js';
import { level as cabaret } from './level-13-jazz-cabaret.js';
import { level as darkroom } from './level-14-press-darkroom.js';
import { level as annex } from './level-15-security-annex.js';
import { level as observatory } from './level-16-sky-observatory.js';

export const LEVELS = [
  parking, lobby, kitchen, rooftop, vip, suite, cellar, casino, spa, ballroom, helipad, vault,
  cabaret, darkroom, annex, observatory,
];

export function getLevel(id) {
  const found = LEVELS.find((level) => level.id === Number(id));
  if (!found) throw new Error(`Unknown level ${id}`);
  return found;
}
