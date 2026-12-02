import { mount as mountBMW } from './bmw-restoration.js';
import { mount as mountFusionGame } from './fusion-game.js';
import { mount as mountGoKart } from './go-kart.js';
import { mount as mountLoRaMesh } from './lora-mesh.js';
import { mount as mountLunarRover } from './lunar-rover.js';
import { mount as mountRoboCup } from './robocup-navigation.js';
import { mount as mountScamPrevention } from './scam-prevention.js';
import { mount as mountSkittleSorter } from './skittle-sorter.js';
import { mount as mountStockTrader } from './stock-trader.js';
import { mount as mountVEX } from './vex-robotics.js';
import { mount as mountVigilante } from './vigilante-assessment.js';

const DEMOS = {
  bmw: mountBMW,
  fusion: mountFusionGame,
  gokart: mountGoKart,
  lora: mountLoRaMesh,
  robocup: mountRoboCup,
  rover: mountLunarRover,
  scam: mountScamPrevention,
  skittle: mountSkittleSorter,
  trading: mountStockTrader,
  vex: mountVEX,
  vigilante: mountVigilante,
};

export function mountProjectDemo(container, key) {
  const mount = DEMOS[key];
  if (!mount) throw new Error(`Unknown project demo: ${key}`);
  return mount(container);
}
