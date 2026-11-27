// Turkey Run: Escape the Farm — tuning constants, one clear job per file.
// Canvas is fixed 1280x720; the page scales it to fit the browser window.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620; // top edge of the dirt track the turkey runs on
export const LANES = [392, 492, 592]; // three running lanes (feet y)
export const PLAYER_X = 260; // turkey's fixed screen x; the world scrolls past
export const TURKEY_W = 92;
export const TURKEY_H = 78;
export const BASE_SPEED = 330; // world scroll px/s at the farm gate
export const MAX_SPEED = 590; // near the forest the turkey sprints
export const SPEED_RAMP_M = 1500; // distance over which speed ramps up
export const GOAL_M = 1500; // metres to the forest: escape and win
export const PX_PER_M = 14; // scroll pixels that count as one metre
export const START_LIVES = 3; // hearts; a stumble costs one
export const CORN_POINTS = 25;
export const GOLD_POINTS = 100;
export const GRAVITY = 2600; // px/s^2 pulling the turkey back down
export const JUMP_V = 980; // take-off speed for Space / click jumps
export const DASH_TIME = 0.55; // seconds of dash: fast + untouchable
export const DASH_COOLDOWN = 3.2; // seconds before the next dash
export const HURT_TIME = 1.4; // seconds of flashing invulnerability after a hit
export const SPAWN_GAP_MIN = 300; // px between obstacle groups, closest
export const SPAWN_GAP_MAX = 560; // px between obstacle groups, widest
export const FARMER_START = 150; // farmer's distance behind the turkey, px
export const FARMER_STEP = 46; // px closer the farmer gets per stumble
export const FARMER_CATCH = 14; // px: this close means caught
export const SKY_TOP = '#7ec8f2'; // morning sky, high up
export const SKY_LOW = '#ffe9b8'; // warm horizon over the farm
export const GRASS = '#7fb648'; // pasture green
export const DIRT = '#b98a52'; // the track the turkey runs on
export const DIRT_DARK = '#9c6f3e';
export const BARN_RED = '#b3402f'; // the barn the turkey is fleeing
export const FEATHER_BROWN = '#8a5a2b'; // turkey body feathers
export const FEATHER_DARK = '#5f3c17';
export const FEATHER_TAN = '#c98f4a'; // wing and belly feathers
// __NEXT__
