import { TerrainType } from '../types/game';
import type { RegionPreset } from './mapGeometry';

export interface WesterosProvinceTemplate {
  id: string;
  name: string;
  duchyId: string;
  duchyName: string;
  deJureKingdomId: string;
  deJureKingdom: string;
  deJureEmpireId: string;
  deJureEmpireName: string;
  terrain: TerrainType;
  isCoastal: boolean;
  /** World coordinates directly inside the 1000×620 SVG viewport */
  xy: [number, number];
  neighbors: string[];
}

/**
 * Hand-crafted detailed atlas geometry for Westeros (1000×620 canvas, centered around x=490
 * so the full Seven Kingdoms frame cleanly on portrait mobile screens and widescreen desktop),
 * with authentic peninsulas (Fingers, Crackclaw Point, Massey's Hook, Cape Wrath, Broken Arm,
 * Cape Kraken, Flint's Finger), archipelagos (Skagos, Bear Island, Iron Islands, Fair Isle,
 * Shield Islands, Arbor, Tarth, Dragonstone, Driftmark, Stepstones), royal roads, forests,
 * marshes, mountain ranges, rivers, and western Essos across the Narrow Sea.
 */
export const WESTEROS_LAND_PATH =
  // Main Westeros landmass (clockwise from Far North -> East Coast -> Dorne -> Sunset Coast -> West Coast)
  'M 404,22 L 430,16 L 462,14 L 494,18 L 522,15 L 552,20 L 580,28 L 606,40 L 622,54 L 628,68 L 614,80 L 600,88 L 588,96 L 582,104 ' +
  // East coast south of Eastwatch (Bay of Seals -> Karhold -> Dreadfort -> White Harbor -> The Bite)
  'L 592,114 L 610,124 L 624,136 L 630,152 L 620,166 L 604,174 L 588,180 L 582,190 L 588,202 L 600,214 L 598,228 L 586,238 L 570,246 L 556,252 L 548,262 L 538,270 L 546,280 ' +
  // The Vale: The Fingers (four jagged peninsulas) & Gulltown cape
  'L 570,278 L 592,272 L 602,276 L 590,284 L 614,276 L 626,280 L 612,289 L 638,284 L 652,290 L 634,298 L 664,296 L 678,304 L 666,312 L 678,322 L 664,332 L 642,338 L 624,344 L 612,354 L 604,364 ' +
  // Bay of Crabs & Crackclaw Point -> Blackwater Bay -> Massey's Hook
  'L 618,372 L 634,378 L 638,390 L 624,398 L 606,404 L 596,414 L 598,426 L 610,432 L 628,434 L 632,442 L 612,448 L 600,454 ' +
  // Stormlands: Shipbreaker Bay -> Storm's End -> Cape Wrath
  'L 614,466 L 624,478 L 622,494 L 612,508 L 596,516 L 576,514 L 560,520 L 558,530 ' +
  // Sea of Dorne -> Broken Arm -> Sunspear -> Southern Dorne coast
  'L 582,534 L 612,538 L 638,542 L 656,550 L 672,560 L 658,572 L 638,582 L 610,586 L 580,588 L 548,584 L 518,584 L 490,578 L 466,576 L 444,584 L 424,588 L 404,582 L 390,570 ' +
  // The Reach: Oldtown Whispering Sound -> Mander mouth -> Sunset Sea
  'L 382,554 L 372,538 L 368,518 L 376,502 L 388,492 L 384,476 L 376,462 L 364,450 L 350,438 ' +
  // The Westerlands: Crakehall -> Lannisport/Casterly Rock -> Banefort
  'L 342,422 L 338,404 L 346,388 L 356,374 L 370,364 L 382,356 L 384,344 ' +
  // Ironman's Bay & Seagard -> The Neck west coast (Flint's Finger)
  'L 368,340 L 350,334 L 340,322 L 348,308 L 366,296 L 386,288 L 408,282 L 422,272 L 420,258 L 402,250 L 384,244 L 396,232 ' +
  // North west coast: Barrowlands -> Cape Kraken -> Stony Shore -> Wolfswood -> Bay of Ice
  'L 386,220 L 368,214 L 372,200 L 362,188 L 354,172 L 364,158 L 376,144 L 388,132 L 404,120 L 398,104 L 390,92 L 394,76 L 398,58 L 394,40 Z ' +
  // Skagos (large rugged island northeast of Eastwatch/Karhold)
  'M 642,118 L 664,114 L 674,126 L 666,138 L 646,136 Z ' +
  // Skane (tiny neighbor island)
  'M 632,106 L 640,104 L 642,112 L 634,114 Z ' +
  // Bear Island (Bay of Ice)
  'M 366,104 L 382,98 L 392,110 L 382,124 L 366,120 Z ' +
  // Iron Islands archipelago: Pyke, Great Wyk, Harlaw, Old Wyk, Orkmont
  'M 330,332 L 346,326 L 356,338 L 348,354 L 330,350 Z ' +
  'M 308,348 L 324,344 L 330,358 L 318,368 L 306,360 Z ' +
  'M 318,326 L 326,324 L 328,332 L 320,334 Z ' +
  'M 336,360 L 344,358 L 346,366 L 338,368 Z ' +
  // Fair Isle (off Westerlands coast)
  'M 326,396 L 334,394 L 336,410 L 328,412 Z ' +
  // Shield Islands (mouth of the Mander)
  'M 362,482 L 370,480 L 372,488 L 364,490 Z ' +
  'M 352,492 L 360,490 L 360,498 L 352,498 Z ' +
  // Dragonstone Island
  'M 628,402 L 646,396 L 656,410 L 644,424 L 628,418 Z ' +
  // Driftmark (Blackwater Bay)
  'M 616,416 L 624,414 L 626,422 L 618,424 Z ' +
  // Tarth (Evenfall — Sapphire Isle)
  'M 632,472 L 648,468 L 656,484 L 640,494 L 628,484 Z ' +
  // The Arbor (southwest of Oldtown)
  'M 358,574 L 380,570 L 392,586 L 376,598 L 356,592 Z ' +
  // Stepstones chain (between Broken Arm & Essos)
  'M 688,548 L 698,546 L 702,554 L 692,556 Z ' +
  'M 712,552 L 722,548 L 726,556 L 716,560 Z ' +
  'M 738,546 L 750,542 L 754,552 L 742,556 Z ' +
  'M 762,556 L 774,552 L 778,562 L 766,564 Z';

/** Decorative unplayable western edge of Essos (Braavos, Pentos, Myr, Tyrosh, Lys) */
export const ESSOS_COAST_PATH =
  'M 998,84 L 946,96 L 908,112 L 872,130 L 844,158 L 832,188 L 848,208 L 836,228 L 818,248 L 834,274 L 844,302 L 832,334 L 814,358 L 822,380 L 802,404 L 792,434 L 806,466 L 826,492 L 848,512 L 832,526 L 846,544 L 882,554 L 916,576 L 960,590 L 998,596 Z ' +
  // Tyrosh
  'M 786,522 L 798,518 L 802,528 L 790,532 Z ' +
  // Lys
  'M 822,566 L 834,562 L 838,572 L 826,576 Z';

/** The Wall — sheer blue-white glacial barrier across the far North */
export const WESTEROS_WALL_PATH = 'M 398,104 L 444,102 L 492,100 L 540,101 L 582,104';

/** Watchtower ticks along The Wall */
export const WESTEROS_WALL_TOWERS: { x: number; y: number }[] = [
  { x: 424, y: 103 }, // Shadow Tower
  { x: 454, y: 101 }, // Nightfort
  { x: 492, y: 100 }, // Castle Black
  { x: 526, y: 101 }, // Long Barrow
  { x: 560, y: 103 }, // Eastwatch-by-the-Sea
];

export const WESTEROS_RIVERS: [number, number][][] = [
  // Milkwater (Beyond the Wall)
  [[446, 46], [462, 68], [472, 92]],
  // White Knife (North -> White Harbor)
  [[472, 178], [496, 198], [520, 222], [534, 244]],
  // Last River (East of Last Hearth)
  [[522, 134], [552, 146], [584, 152]],
  // Weeping Water (Dreadfort)
  [[534, 186], [556, 200], [576, 212]],
  // Trident: Green Fork, Red Fork, Blue Fork -> Bay of Crabs
  [[464, 286], [476, 316], [500, 344], [542, 356], [580, 366], [602, 370]],
  [[422, 352], [456, 350], [500, 344]],
  [[434, 314], [466, 334], [500, 344]],
  // Blackwater Rush (Reach/Riverlands -> Blackwater Bay)
  [[468, 412], [516, 416], [562, 422], [596, 424]],
  // Wendwater (Kingswood)
  [[558, 444], [584, 438], [602, 434]],
  // Slayne (Stormlands)
  [[564, 492], [592, 496], [614, 498]],
  // The Mander (Reach)
  [[502, 448], [462, 468], [420, 488], [386, 496]],
  // Honeywine (Oldtown)
  [[424, 514], [408, 536], [398, 554]],
  // Torrentine (Starfall)
  [[488, 538], [486, 560], [480, 578]],
  // Brimstone (Western Dorne)
  [[518, 556], [528, 576]],
  // Greenblood (Dorne -> Sunspear)
  [[548, 554], [584, 558], [622, 560], [648, 560]],
];

/** Royal & regional roads rendered as crisp cartographic dashed tracks */
export const WESTEROS_ROADS: { name: string; pts: [number, number][] }[] = [
  // The Kingsroad (Castle Black -> Winterfell -> Moat Cailin -> Twins -> King's Landing -> Storm's End)
  {
    name: 'Kingsroad',
    pts: [
      [492, 114], [482, 146], [466, 174], [484, 214], [472, 266],
      [466, 304], [486, 336], [518, 358], [556, 392], [586, 424],
      [594, 456], [596, 484],
    ],
  },
  // The Roseroad (King's Landing -> Goldengrove -> Highgarden -> Oldtown)
  {
    name: 'Roseroad',
    pts: [[586, 424], [534, 434], [466, 444], [446, 488], [424, 516], [404, 540]],
  },
  // The Goldroad (King's Landing -> Stoney Sept -> Golden Tooth -> Casterly Rock)
  {
    name: 'Goldroad',
    pts: [[586, 424], [526, 408], [464, 396], [418, 386], [374, 396]],
  },
  // The Ocean Road (Casterly Rock -> Crakehall -> Highgarden)
  {
    name: 'Ocean Road',
    pts: [[374, 396], [386, 434], [414, 464], [446, 488]],
  },
  // The High Road (Harrenhal / Riverlands -> The Eyrie -> Gulltown)
  {
    name: 'High Road',
    pts: [[518, 358], [548, 336], [574, 318], [604, 352]],
  },
  // The Boneway (Blackhaven -> Yronwood -> Sunspear)
  {
    name: 'Boneway',
    pts: [[534, 488], [546, 524], [554, 558], [600, 558], [638, 560]],
  },
];

/** Forest canopy clusters rendered as tiny pine/tree silhouettes in the cached bitmap */
export const WESTEROS_FORESTS: { x: number; y: number }[] = [
  // Haunted Forest (Beyond the Wall)
  { x: 486, y: 66 }, { x: 500, y: 60 }, { x: 514, y: 68 }, { x: 496, y: 78 }, { x: 526, y: 78 },
  { x: 540, y: 68 }, { x: 478, y: 80 }, { x: 514, y: 84 },
  // Wolfswood (West of Winterfell)
  { x: 416, y: 158 }, { x: 428, y: 164 }, { x: 414, y: 176 }, { x: 432, y: 182 }, { x: 444, y: 168 },
  // Whispering Wood (Riverlands)
  { x: 438, y: 334 }, { x: 446, y: 338 },
  // Kingswood (South of Blackwater)
  { x: 572, y: 448 }, { x: 584, y: 452 }, { x: 564, y: 458 }, { x: 578, y: 462 },
  // Rainwood (Cape Wrath)
  { x: 586, y: 502 }, { x: 598, y: 504 }, { x: 608, y: 494 },
];

/** Marshland tuft indicators for The Neck */
export const WESTEROS_MARSHES: { x: number; y: number }[] = [
  { x: 458, y: 262 }, { x: 472, y: 256 }, { x: 486, y: 264 },
  { x: 464, y: 274 }, { x: 480, y: 274 },
];

export const WESTEROS_MOUNTAINS: { x: number; y: number }[] = [
  // Frostfangs (Beyond the Wall)
  { x: 414, y: 50 }, { x: 428, y: 44 }, { x: 442, y: 52 }, { x: 424, y: 66 }, { x: 456, y: 58 },
  // Skagos peaks
  { x: 656, y: 126 },
  // Northern Hills near Winterfell / Dreadfort
  { x: 496, y: 146 }, { x: 512, y: 142 },
  // Mountains of the Moon (The Vale)
  { x: 554, y: 306 }, { x: 566, y: 298 }, { x: 578, y: 308 }, { x: 588, y: 320 },
  { x: 558, y: 324 }, { x: 572, y: 330 }, { x: 598, y: 312 },
  // Westerlands Crags
  { x: 396, y: 376 }, { x: 408, y: 382 }, { x: 418, y: 396 }, { x: 400, y: 408 }, { x: 386, y: 386 },
  // Red Mountains of Dorne (Prince's Pass & Boneway)
  { x: 478, y: 536 }, { x: 494, y: 530 }, { x: 512, y: 528 }, { x: 530, y: 530 },
  { x: 548, y: 536 }, { x: 562, y: 540 }, { x: 504, y: 542 }, { x: 522, y: 542 },
  // Dragonstone volcanic peak
  { x: 642, y: 408 },
];

export const WESTEROS_LANDMARKS: {
  id: string;
  name: string;
  x: number;
  y: number;
  kind: 'capital' | 'fortress' | 'city';
}[] = [
  { id: 'ws_kings_landing', name: "King's Landing", x: 586, y: 424, kind: 'capital' },
  { id: 'ws_winterfell', name: 'Winterfell', x: 466, y: 174, kind: 'fortress' },
  { id: 'ws_castle_black', name: 'Castle Black', x: 492, y: 114, kind: 'fortress' },
  { id: 'ws_eyrie', name: 'The Eyrie', x: 574, y: 318, kind: 'fortress' },
  { id: 'ws_riverrun', name: 'Riverrun', x: 452, y: 348, kind: 'fortress' },
  { id: 'ws_harrenhal', name: 'Harrenhal', x: 518, y: 358, kind: 'fortress' },
  { id: 'ws_pyke', name: 'Pyke', x: 340, y: 340, kind: 'fortress' },
  { id: 'ws_casterly_rock', name: 'Casterly Rock', x: 374, y: 396, kind: 'fortress' },
  { id: 'ws_dragonstone', name: 'Dragonstone', x: 640, y: 410, kind: 'fortress' },
  { id: 'ws_highgarden', name: 'Highgarden', x: 446, y: 488, kind: 'city' },
  { id: 'ws_oldtown', name: 'Oldtown', x: 404, y: 540, kind: 'city' },
  { id: 'ws_white_harbor', name: 'White Harbor', x: 518, y: 240, kind: 'city' },
  { id: 'ws_storms_end', name: "Storm's End", x: 596, y: 484, kind: 'fortress' },
  { id: 'ws_sunspear', name: 'Sunspear', x: 638, y: 560, kind: 'city' },
];

export const ESSOS_CITY_LABELS: { name: string; x: number; y: number }[] = [
  { name: 'Braavos', x: 866, y: 196 },
  { name: 'Pentos', x: 856, y: 354 },
  { name: 'Myr', x: 858, y: 492 },
  { name: 'Tyrosh', x: 794, y: 508 },
  { name: 'Lys', x: 830, y: 586 },
];

export const WESTEROS_SEA_LABELS: { label: string; x: number; y: number; size: number }[] = [
  { label: 'SUNSET SEA', x: 245, y: 410, size: 9.2 },
  { label: 'SHIVERING SEA', x: 720, y: 145, size: 8.4 },
  { label: 'NARROW SEA', x: 728, y: 378, size: 8.8 },
  { label: 'SUMMER SEA', x: 515, y: 610, size: 8.6 },
  { label: "IRONMAN'S BAY", x: 298, y: 306, size: 6.0 },
  { label: 'BAY OF ICE', x: 326, y: 132, size: 5.5 },
  { label: 'THE BITE', x: 618, y: 256, size: 5.8 },
  { label: 'BAY OF CRABS', x: 656, y: 366, size: 5.2 },
  { label: 'BLACKWATER BAY', x: 678, y: 432, size: 5.4 },
  { label: 'SHIPBREAKER BAY', x: 682, y: 468, size: 5.2 },
  { label: 'SEA OF DORNE', x: 618, y: 525, size: 5.8 },
  { label: 'STEPSTONES', x: 734, y: 570, size: 5.0 },
  { label: 'WHISPERING SOUND', x: 332, y: 540, size: 4.8 },
];

export const WESTEROS_REGION_PRESETS: RegionPreset[] = [
  { id: 'world', label: 'Seven Kingdoms', centerLonLat: [495, 320], zoom: 1.05 },
  { id: 'wall', label: 'The Wall & Beyond', centerLonLat: [490, 95], zoom: 2.35 },
  { id: 'north', label: 'The North', centerLonLat: [485, 195], zoom: 2.0 },
  { id: 'riverlands', label: 'Riverlands', centerLonLat: [485, 345], zoom: 2.65 },
  { id: 'vale', label: 'The Vale', centerLonLat: [595, 325], zoom: 2.75 },
  { id: 'iron', label: 'Iron Islands', centerLonLat: [338, 348], zoom: 3.3 },
  { id: 'westerlands', label: 'Westerlands', centerLonLat: [398, 412], zoom: 2.7 },
  { id: 'crownlands', label: "King's Landing", centerLonLat: [590, 418], zoom: 2.85 },
  { id: 'reach', label: 'The Reach', centerLonLat: [445, 505], zoom: 2.35 },
  { id: 'stormlands', label: 'Stormlands', centerLonLat: [575, 488], zoom: 2.6 },
  { id: 'dorne', label: 'Dorne', centerLonLat: [555, 560], zoom: 2.6 },
];

/** Compatible minimal projection wrapper mapping [x, y] directly into the 1000×620 canvas */
export const WESTEROS_PROJECTION = Object.assign(
  (pt: [number, number]): [number, number] => [pt[0], pt[1]],
  {
    invert: (pt: [number, number]): [number, number] => [pt[0], pt[1]],
  }
) as unknown as import('d3-geo').GeoProjection;

export const WESTEROS_PROVINCES: WesterosProvinceTemplate[] = [
  // ================= BEYOND THE WALL (Empire 2: emp_beyond_wall) =================
  {
    id: 'ws_haunted_forest', name: 'Haunted Forest', duchyId: 'ws_d_wildlings', duchyName: 'Lands Beyond the Wall',
    deJureKingdomId: 'ws_k_free_folk', deJureKingdom: 'Beyond the Wall',
    deJureEmpireId: 'emp_beyond_wall', deJureEmpireName: 'The True North',
    terrain: 'forest', isCoastal: false, xy: [500, 74],
    neighbors: ['ws_thenn', 'ws_hardhome', 'ws_frostfangs', 'ws_castle_black'],
  },
  {
    id: 'ws_thenn', name: 'Valley of Thenn', duchyId: 'ws_d_wildlings', duchyName: 'Lands Beyond the Wall',
    deJureKingdomId: 'ws_k_free_folk', deJureKingdom: 'Beyond the Wall',
    deJureEmpireId: 'emp_beyond_wall', deJureEmpireName: 'The True North',
    terrain: 'mountains', isCoastal: true, xy: [512, 38],
    neighbors: ['ws_haunted_forest', 'ws_hardhome', 'ws_frostfangs'],
  },
  {
    id: 'ws_frostfangs', name: 'Frostfangs', duchyId: 'ws_d_wildlings', duchyName: 'Lands Beyond the Wall',
    deJureKingdomId: 'ws_k_free_folk', deJureKingdom: 'Beyond the Wall',
    deJureEmpireId: 'emp_beyond_wall', deJureEmpireName: 'The True North',
    terrain: 'mountains', isCoastal: true, xy: [432, 60],
    neighbors: ['ws_thenn', 'ws_haunted_forest', 'ws_shadow_tower'],
  },
  {
    id: 'ws_hardhome', name: 'Hardhome', duchyId: 'ws_d_wildlings', duchyName: 'Lands Beyond the Wall',
    deJureKingdomId: 'ws_k_free_folk', deJureKingdom: 'Beyond the Wall',
    deJureEmpireId: 'emp_beyond_wall', deJureEmpireName: 'The True North',
    terrain: 'coast', isCoastal: true, xy: [576, 62],
    neighbors: ['ws_thenn', 'ws_haunted_forest', 'ws_eastwatch'],
  },

  // ================= THE NIGHT'S WATCH (Iron Throne frontier watch) =================
  {
    id: 'ws_castle_black', name: 'Castle Black', duchyId: 'ws_d_wall', duchyName: "The Gift & The Wall",
    deJureKingdomId: 'ws_k_nights_watch', deJureKingdom: "The Night's Watch",
    deJureEmpireId: 'emp_beyond_wall', deJureEmpireName: 'The True North',
    terrain: 'hills', isCoastal: false, xy: [492, 114],
    neighbors: ['ws_haunted_forest', 'ws_shadow_tower', 'ws_eastwatch', 'ws_last_hearth', 'ws_winterfell'],
  },
  {
    id: 'ws_shadow_tower', name: 'Shadow Tower', duchyId: 'ws_d_wall', duchyName: "The Gift & The Wall",
    deJureKingdomId: 'ws_k_nights_watch', deJureKingdom: "The Night's Watch",
    deJureEmpireId: 'emp_beyond_wall', deJureEmpireName: 'The True North',
    terrain: 'mountains', isCoastal: true, xy: [426, 116],
    neighbors: ['ws_frostfangs', 'ws_castle_black', 'ws_bear_island', 'ws_winterfell'],
  },
  {
    id: 'ws_eastwatch', name: 'Eastwatch-by-the-Sea', duchyId: 'ws_d_wall', duchyName: "The Gift & The Wall",
    deJureKingdomId: 'ws_k_nights_watch', deJureKingdom: "The Night's Watch",
    deJureEmpireId: 'emp_beyond_wall', deJureEmpireName: 'The True North',
    terrain: 'coast', isCoastal: true, xy: [558, 118],
    neighbors: ['ws_hardhome', 'ws_castle_black', 'ws_last_hearth', 'ws_karhold'],
  },

  // ================= THE NORTH (House Stark) =================
  {
    id: 'ws_winterfell', name: 'Winterfell', duchyId: 'ws_d_winterfell', duchyName: 'Winterfell & Wolfswood',
    deJureKingdomId: 'ws_k_north', deJureKingdom: 'The North',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'plains', isCoastal: false, xy: [466, 174],
    neighbors: ['ws_castle_black', 'ws_shadow_tower', 'ws_bear_island', 'ws_deepwood', 'ws_dreadfort', 'ws_white_harbor', 'ws_torrhens_sq'],
  },
  {
    id: 'ws_deepwood', name: 'Deepwood Motte', duchyId: 'ws_d_winterfell', duchyName: 'Winterfell & Wolfswood',
    deJureKingdomId: 'ws_k_north', deJureKingdom: 'The North',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'forest', isCoastal: true, xy: [404, 170],
    neighbors: ['ws_bear_island', 'ws_winterfell', 'ws_torrhens_sq'],
  },
  {
    id: 'ws_bear_island', name: 'Bear Island', duchyId: 'ws_d_winterfell', duchyName: 'Winterfell & Wolfswood',
    deJureKingdomId: 'ws_k_north', deJureKingdom: 'The North',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [380, 116],
    neighbors: ['ws_shadow_tower', 'ws_deepwood', 'ws_winterfell'],
  },
  {
    id: 'ws_last_hearth', name: 'Last Hearth', duchyId: 'ws_d_dreadfort', duchyName: 'Dreadfort & Umber Marches',
    deJureKingdomId: 'ws_k_north', deJureKingdom: 'The North',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'forest', isCoastal: false, xy: [524, 152],
    neighbors: ['ws_castle_black', 'ws_eastwatch', 'ws_karhold', 'ws_dreadfort', 'ws_winterfell'],
  },
  {
    id: 'ws_karhold', name: 'Karhold', duchyId: 'ws_d_dreadfort', duchyName: 'Dreadfort & Umber Marches',
    deJureKingdomId: 'ws_k_north', deJureKingdom: 'The North',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [584, 156],
    neighbors: ['ws_eastwatch', 'ws_last_hearth', 'ws_dreadfort'],
  },
  {
    id: 'ws_dreadfort', name: 'The Dreadfort', duchyId: 'ws_d_dreadfort', duchyName: 'Dreadfort & Umber Marches',
    deJureKingdomId: 'ws_k_north', deJureKingdom: 'The North',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'hills', isCoastal: true, xy: [544, 198],
    neighbors: ['ws_winterfell', 'ws_last_hearth', 'ws_karhold', 'ws_white_harbor'],
  },
  {
    id: 'ws_white_harbor', name: 'White Harbor', duchyId: 'ws_d_neck', duchyName: 'White Harbor & The Neck',
    deJureKingdomId: 'ws_k_north', deJureKingdom: 'The North',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [518, 240],
    neighbors: ['ws_winterfell', 'ws_dreadfort', 'ws_moat_cailin', 'ws_torrhens_sq'],
  },
  {
    id: 'ws_torrhens_sq', name: "Torrhen's Square", duchyId: 'ws_d_neck', duchyName: 'White Harbor & The Neck',
    deJureKingdomId: 'ws_k_north', deJureKingdom: 'The North',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'hills', isCoastal: true, xy: [426, 226],
    neighbors: ['ws_deepwood', 'ws_winterfell', 'ws_white_harbor', 'ws_moat_cailin'],
  },
  {
    id: 'ws_moat_cailin', name: 'Greywater Watch', duchyId: 'ws_d_neck', duchyName: 'White Harbor & The Neck',
    deJureKingdomId: 'ws_k_north', deJureKingdom: 'The North',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'forest', isCoastal: true, xy: [472, 266],
    neighbors: ['ws_torrhens_sq', 'ws_white_harbor', 'ws_twins', 'ws_seagard'],
  },

  // ================= THE RIVERLANDS (House Tully) =================
  {
    id: 'ws_twins', name: 'The Twins', duchyId: 'ws_d_twins', duchyName: 'The Crossing & Seagard',
    deJureKingdomId: 'ws_k_riverlands', deJureKingdom: 'The Riverlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'plains', isCoastal: false, xy: [466, 304],
    neighbors: ['ws_moat_cailin', 'ws_seagard', 'ws_riverrun', 'ws_harrenhal', 'ws_eyrie'],
  },
  {
    id: 'ws_seagard', name: 'Seagard', duchyId: 'ws_d_twins', duchyName: 'The Crossing & Seagard',
    deJureKingdomId: 'ws_k_riverlands', deJureKingdom: 'The Riverlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [396, 314],
    neighbors: ['ws_moat_cailin', 'ws_twins', 'ws_riverrun', 'ws_pyke'],
  },
  {
    id: 'ws_riverrun', name: 'Riverrun', duchyId: 'ws_d_trident', duchyName: 'Riverrun & The Trident',
    deJureKingdomId: 'ws_k_riverlands', deJureKingdom: 'The Riverlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'plains', isCoastal: false, xy: [452, 348],
    neighbors: ['ws_seagard', 'ws_twins', 'ws_harrenhal', 'ws_golden_tooth', 'ws_stoney_sept'],
  },
  {
    id: 'ws_harrenhal', name: 'Harrenhal', duchyId: 'ws_d_trident', duchyName: 'Riverrun & The Trident',
    deJureKingdomId: 'ws_k_riverlands', deJureKingdom: 'The Riverlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'plains', isCoastal: false, xy: [518, 358],
    neighbors: ['ws_twins', 'ws_riverrun', 'ws_stoney_sept', 'ws_kings_landing', 'ws_duskendale', 'ws_eyrie'],
  },
  {
    id: 'ws_stoney_sept', name: 'Stoney Sept', duchyId: 'ws_d_trident', duchyName: 'Riverrun & The Trident',
    deJureKingdomId: 'ws_k_riverlands', deJureKingdom: 'The Riverlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'hills', isCoastal: false, xy: [464, 396],
    neighbors: ['ws_riverrun', 'ws_harrenhal', 'ws_golden_tooth', 'ws_goldengrove', 'ws_kings_landing'],
  },

  // ================= THE VALE (House Arryn) =================
  {
    id: 'ws_eyrie', name: 'The Eyrie', duchyId: 'ws_d_eyrie', duchyName: 'The Eyrie & Moon Mountains',
    deJureKingdomId: 'ws_k_vale', deJureKingdom: 'The Vale',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'mountains', isCoastal: false, xy: [574, 318],
    neighbors: ['ws_twins', 'ws_harrenhal', 'ws_fingers', 'ws_runestone', 'ws_gulltown'],
  },
  {
    id: 'ws_fingers', name: 'The Fingers', duchyId: 'ws_d_eyrie', duchyName: 'The Eyrie & Moon Mountains',
    deJureKingdomId: 'ws_k_vale', deJureKingdom: 'The Vale',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [638, 304],
    neighbors: ['ws_eyrie', 'ws_runestone'],
  },
  {
    id: 'ws_gulltown', name: 'Gulltown', duchyId: 'ws_d_runestone', duchyName: 'Gulltown & Runestone',
    deJureKingdomId: 'ws_k_vale', deJureKingdom: 'The Vale',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [604, 352],
    neighbors: ['ws_eyrie', 'ws_runestone', 'ws_duskendale'],
  },
  {
    id: 'ws_runestone', name: 'Runestone', duchyId: 'ws_d_runestone', duchyName: 'Gulltown & Runestone',
    deJureKingdomId: 'ws_k_vale', deJureKingdom: 'The Vale',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'hills', isCoastal: true, xy: [642, 336],
    neighbors: ['ws_eyrie', 'ws_fingers', 'ws_gulltown'],
  },

  // ================= IRON ISLANDS (House Greyjoy) =================
  {
    id: 'ws_pyke', name: 'Pyke', duchyId: 'ws_d_iron_isles', duchyName: 'Pyke & Great Wyk',
    deJureKingdomId: 'ws_k_iron_islands', deJureKingdom: 'Iron Islands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [340, 340],
    neighbors: ['ws_seagard', 'ws_harlaw', 'ws_casterly_rock'],
  },
  {
    id: 'ws_harlaw', name: 'Harlaw', duchyId: 'ws_d_iron_isles', duchyName: 'Pyke & Great Wyk',
    deJureKingdomId: 'ws_k_iron_islands', deJureKingdom: 'Iron Islands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [316, 356],
    neighbors: ['ws_pyke', 'ws_casterly_rock'],
  },

  // ================= WESTERLANDS (House Lannister) =================
  {
    id: 'ws_casterly_rock', name: 'Casterly Rock', duchyId: 'ws_d_rock', duchyName: 'Casterly Rock & Lannisport',
    deJureKingdomId: 'ws_k_westerlands', deJureKingdom: 'The Westerlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'hills', isCoastal: true, xy: [374, 396],
    neighbors: ['ws_pyke', 'ws_harlaw', 'ws_golden_tooth', 'ws_crakehall'],
  },
  {
    id: 'ws_golden_tooth', name: 'Golden Tooth', duchyId: 'ws_d_rock', duchyName: 'Casterly Rock & Lannisport',
    deJureKingdomId: 'ws_k_westerlands', deJureKingdom: 'The Westerlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'mountains', isCoastal: false, xy: [418, 386],
    neighbors: ['ws_casterly_rock', 'ws_riverrun', 'ws_stoney_sept', 'ws_crakehall'],
  },
  {
    id: 'ws_crakehall', name: 'Crakehall', duchyId: 'ws_d_rock', duchyName: 'Casterly Rock & Lannisport',
    deJureKingdomId: 'ws_k_westerlands', deJureKingdom: 'The Westerlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'forest', isCoastal: true, xy: [386, 434],
    neighbors: ['ws_casterly_rock', 'ws_golden_tooth', 'ws_goldengrove', 'ws_highgarden'],
  },

  // ================= CROWNLANDS (House Baratheon of King's Landing) =================
  {
    id: 'ws_kings_landing', name: "King's Landing", duchyId: 'ws_d_crown', duchyName: "King's Landing & Blackwater",
    deJureKingdomId: 'ws_k_crownlands', deJureKingdom: 'The Crownlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [586, 424],
    neighbors: ['ws_harrenhal', 'ws_stoney_sept', 'ws_duskendale', 'ws_dragonstone', 'ws_storms_end', 'ws_goldengrove'],
  },
  {
    id: 'ws_duskendale', name: 'Duskendale', duchyId: 'ws_d_crown', duchyName: "King's Landing & Blackwater",
    deJureKingdomId: 'ws_k_crownlands', deJureKingdom: 'The Crownlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [596, 388],
    neighbors: ['ws_harrenhal', 'ws_gulltown', 'ws_kings_landing', 'ws_dragonstone'],
  },
  {
    id: 'ws_dragonstone', name: 'Dragonstone', duchyId: 'ws_d_dragonstone', duchyName: 'Dragonstone & Narrow Sea',
    deJureKingdomId: 'ws_k_crownlands', deJureKingdom: 'The Crownlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'mountains', isCoastal: true, xy: [640, 410],
    neighbors: ['ws_duskendale', 'ws_kings_landing', 'ws_tarth'],
  },

  // ================= THE REACH (House Tyrell) =================
  {
    id: 'ws_highgarden', name: 'Highgarden', duchyId: 'ws_d_highgarden', duchyName: 'Highgarden & The Mander',
    deJureKingdomId: 'ws_k_reach', deJureKingdom: 'The Reach',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'plains', isCoastal: false, xy: [446, 488],
    neighbors: ['ws_crakehall', 'ws_goldengrove', 'ws_horn_hill', 'ws_oldtown', 'ws_arbor'],
  },
  {
    id: 'ws_goldengrove', name: 'Goldengrove', duchyId: 'ws_d_highgarden', duchyName: 'Highgarden & The Mander',
    deJureKingdomId: 'ws_k_reach', deJureKingdom: 'The Reach',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'plains', isCoastal: false, xy: [466, 444],
    neighbors: ['ws_crakehall', 'ws_stoney_sept', 'ws_kings_landing', 'ws_highgarden', 'ws_blackhaven'],
  },
  {
    id: 'ws_horn_hill', name: 'Horn Hill', duchyId: 'ws_d_oldtown', duchyName: 'Oldtown & The Arbor',
    deJureKingdomId: 'ws_k_reach', deJureKingdom: 'The Reach',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'hills', isCoastal: false, xy: [464, 526],
    neighbors: ['ws_highgarden', 'ws_oldtown', 'ws_blackhaven', 'ws_starfall'],
  },
  {
    id: 'ws_oldtown', name: 'Oldtown', duchyId: 'ws_d_oldtown', duchyName: 'Oldtown & The Arbor',
    deJureKingdomId: 'ws_k_reach', deJureKingdom: 'The Reach',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [404, 540],
    neighbors: ['ws_highgarden', 'ws_horn_hill', 'ws_arbor'],
  },
  {
    id: 'ws_arbor', name: 'The Arbor', duchyId: 'ws_d_oldtown', duchyName: 'Oldtown & The Arbor',
    deJureKingdomId: 'ws_k_reach', deJureKingdom: 'The Reach',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [374, 584],
    neighbors: ['ws_oldtown', 'ws_highgarden'],
  },

  // ================= STORMLANDS (House Baratheon of Storm's End) =================
  {
    id: 'ws_storms_end', name: "Storm's End", duchyId: 'ws_d_storms_end', duchyName: "Storm's End & Cape Wrath",
    deJureKingdomId: 'ws_k_stormlands', deJureKingdom: 'The Stormlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [596, 484],
    neighbors: ['ws_kings_landing', 'ws_tarth', 'ws_blackhaven', 'ws_sunspear'],
  },
  {
    id: 'ws_tarth', name: 'Tarth', duchyId: 'ws_d_storms_end', duchyName: "Storm's End & Cape Wrath",
    deJureKingdomId: 'ws_k_stormlands', deJureKingdom: 'The Stormlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [640, 480],
    neighbors: ['ws_dragonstone', 'ws_storms_end'],
  },
  {
    id: 'ws_blackhaven', name: 'Blackhaven', duchyId: 'ws_d_storms_end', duchyName: "Storm's End & Cape Wrath",
    deJureKingdomId: 'ws_k_stormlands', deJureKingdom: 'The Stormlands',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'mountains', isCoastal: false, xy: [534, 488],
    neighbors: ['ws_goldengrove', 'ws_horn_hill', 'ws_storms_end', 'ws_yronwood'],
  },

  // ================= DORNE (House Martell) =================
  {
    id: 'ws_sunspear', name: 'Sunspear', duchyId: 'ws_d_dorne_east', duchyName: 'Sunspear & Greenblood',
    deJureKingdomId: 'ws_k_dorne', deJureKingdom: 'Dorne',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [638, 560],
    neighbors: ['ws_storms_end', 'ws_yronwood'],
  },
  {
    id: 'ws_yronwood', name: 'Yronwood', duchyId: 'ws_d_dorne_east', duchyName: 'Sunspear & Greenblood',
    deJureKingdomId: 'ws_k_dorne', deJureKingdom: 'Dorne',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'mountains', isCoastal: true, xy: [554, 558],
    neighbors: ['ws_blackhaven', 'ws_sunspear', 'ws_starfall'],
  },
  {
    id: 'ws_starfall', name: 'Starfall', duchyId: 'ws_d_dorne_east', duchyName: 'Sunspear & Greenblood',
    deJureKingdomId: 'ws_k_dorne', deJureKingdom: 'Dorne',
    deJureEmpireId: 'emp_iron_throne', deJureEmpireName: 'The Iron Throne',
    terrain: 'coast', isCoastal: true, xy: [484, 566],
    neighbors: ['ws_horn_hill', 'ws_yronwood'],
  },
];
