import { level as parking } from './level-01-parking.js';
import { level as lobby } from './level-02-lobby.js';
import { level as kitchen } from './level-03-kitchen.js';
import { level as rooftop } from './level-04-rooftop.js';
import { level as vip } from './level-05-vip.js';
import { level as suite } from './level-06-presidential-suite.js';

export const LEVELS = [parking, lobby, kitchen, rooftop, vip, suite];

export function getLevel(id) {
  const found = LEVELS.find((level) => level.id === Number(id));
  if (!found) throw new Error(`Unknown level ${id}`);
  return found;
}
