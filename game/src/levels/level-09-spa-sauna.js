/** Spa & Sauna — Steam & Silence. Handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 9,
 "name": "Spa & Sauna — Steam & Silence",
 "introHook": {
  "title": "Steam keeps secrets.",
  "sub": "Soft steps on wet tile."
 },
 "parSeconds": 210,
 "defaultFloor": "t",
 "ambient": {
  "color": "#c9d4dc",
  "level": 0.14
 },
 "props": {
  "A": {
   "name": "Massage table",
   "short": "TABLE",
   "height": "tall"
  },
  "B": {
   "name": "Steam cabinet",
   "short": "STEAM",
   "height": "tall"
  },
  "C": {
   "name": "Lounger",
   "short": "LOUNGE",
   "height": "tall"
  },
  "H": {
   "name": "Towel trolley",
   "short": "TOWELS",
   "height": "tall"
  }
 },
 "propNotes": [],
 "lights": [
  {
   "col": 33,
   "row": 18,
   "color": "#d5e4ff",
   "radius": 5,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 27,
   "row": 18,
   "color": "#d5e4ff",
   "radius": 5,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 33,
   "row": 12,
   "color": "#d5e4ff",
   "radius": 5,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 27,
   "row": 12,
   "color": "#d5e4ff",
   "radius": 5,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 26,
   "row": 19,
   "color": "#8ecbff",
   "radius": 2.4,
   "type": "fridge",
   "flicker": false
  },
  {
   "col": 14,
   "row": 18,
   "color": "#ffc48a",
   "radius": 3,
   "type": "lamp",
   "flicker": false
  },
  {
   "col": 5,
   "row": 15,
   "color": "#ffc48a",
   "radius": 3,
   "type": "lamp",
   "flicker": false
  },
  {
   "col": 4,
   "row": 8,
   "color": "#ffc48a",
   "radius": 2.2,
   "type": "lamp",
   "flicker": true,
   "broken": true
  },
  {
   "col": 13,
   "row": 8,
   "color": "#ffd8a8",
   "radius": 2,
   "type": "lamp",
   "flicker": false,
   "dim": true
  },
  {
   "col": 32,
   "row": 5,
   "color": "#ffd2a1",
   "radius": 4.8,
   "type": "chandelier",
   "flicker": false
  },
  {
   "col": 26,
   "row": 4,
   "color": "#ffd2a1",
   "radius": 4.6,
   "type": "chandelier",
   "flicker": false
  },
  {
   "col": 34,
   "row": 5,
   "color": "#ffb060",
   "radius": 2.2,
   "type": "candle",
   "flicker": false
  },
  {
   "col": 27,
   "row": 3,
   "color": "#ffb060",
   "radius": 2.2,
   "type": "candle",
   "flicker": false
  },
  {
   "col": 15,
   "row": 3,
   "color": "#ffd0c8",
   "radius": 2.4,
   "type": "emergency",
   "flicker": false,
   "dim": true
  },
  {
   "col": 9,
   "row": 3,
   "color": "#ffd0c8",
   "radius": 2.4,
   "type": "emergency",
   "flicker": false,
   "dim": true
  },
  {
   "col": 3,
   "row": 3,
   "color": "#ffd0c8",
   "radius": 2.4,
   "type": "emergency",
   "flicker": false,
   "dim": true
  }
 ],
 "guards": [
  {
   "id": "anton",
   "type": "staff",
   "name": "Attendant Anton",
   "facing": "west",
   "route": [
    {
     "col": 36,
     "row": 17,
     "wait": 0
    },
    {
     "col": 27,
     "row": 17,
     "wait": 0
    },
    {
     "col": 27,
     "row": 13,
     "wait": 0
    },
    {
     "col": 36,
     "row": 13,
     "wait": 0
    }
   ]
  },
  {
   "id": "g1",
   "type": "security",
   "name": "Spa Sal",
   "facing": "west",
   "route": [
    {
     "col": 17,
     "row": 17,
     "wait": 0
    },
    {
     "col": 2,
     "row": 17,
     "wait": 0
    },
    {
     "col": 2,
     "row": 12,
     "wait": 0
    },
    {
     "col": 17,
     "row": 12,
     "wait": 0
    }
   ]
  },
  {
   "id": "g2",
   "type": "security",
   "name": "Dee",
   "facing": "west",
   "route": [
    {
     "col": 19,
     "row": 4,
     "wait": 3
    },
    {
     "col": 3,
     "row": 4,
     "wait": 3
    }
   ]
  },
  {
   "id": "maid",
   "type": "staff",
   "name": "Maid",
   "facing": "west",
   "route": [
    {
     "col": 16,
     "row": 8,
     "wait": 0
    },
    {
     "col": 9,
     "row": 8,
     "wait": 0
    }
   ]
  },
  {
   "id": "moose",
   "type": "bodyguard",
   "name": "Moose",
   "facing": "west",
   "escort": "countess",
   "route": [
    {
     "col": 15,
     "row": 5,
     "wait": 0
    },
    {
     "col": 15,
     "row": 17,
     "wait": 8
    }
   ]
  }
 ],
 "targets": [
  {
   "id": "countess",
   "name": "The Countess",
   "facing": "west",
   "path": [
    {
     "col": 15,
     "row": 17,
     "wait": 0
    },
    {
     "col": 11,
     "row": 14,
     "wait": 8,
     "moment": "envelope-f9"
    }
   ]
  },
  {
   "id": "nico",
   "name": "Nico Brass",
   "facing": "east",
   "path": [
    {
     "col": 5,
     "row": 14,
     "wait": 0
    },
    {
     "col": 10,
     "row": 14,
     "wait": 8,
     "moment": "envelope-f9"
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "ticket-f9",
   "evidence": "E1",
   "label": "The treatment ledger",
   "static": true,
   "col": 30,
   "row": 14,
   "camera": {
    "maxTiles": 5
   }
  },
  {
   "id": "envelope-f9",
   "evidence": "E2",
   "label": "A whispered booking",
   "col": 11,
   "row": 14,
   "period": 45,
   "duration": 8,
   "actors": [
    "countess",
    "nico"
   ]
  }
 ],
 "npcs": [],
 "pickups": [
  {
   "id": "uniform",
   "kind": "uniform",
   "col": 9,
   "row": 15
  }
 ],
 "maskers": [
  {
   "id": "dishwasher",
   "name": "Steam vent",
   "kind": "dishwasher",
   "col": 35,
   "row": 14,
   "on": 10,
   "off": 6,
   "radius": 7,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-laundry",
   "col": 19,
   "row": 10,
   "sweep": "north",
   "sweepHalf": 45,
   "period": 5,
   "cone": 40,
   "range": 9
  }
 ],
 "gags": [
  {
   "id": "anton-souffle",
   "label": "Anton cries into a soufflé",
   "col": 29,
   "row": 17,
   "period": 50,
   "duration": 6,
   "actor": "anton"
  }
 ],
 "evidence": [
  {
   "id": "E1",
   "label": "The treatment ledger",
   "required": true
  },
  {
   "id": "E2",
   "label": "A whispered booking",
   "required": true
  }
 ],
 "triggers": [
  {
   "id": "disguise",
   "on": "pickup-uniform"
  },
  {
   "id": "dishwasher-mask",
   "on": "masker-on"
  }
 ],
 "zones": [
  {
   "name": "STEAM ROOM",
   "col": 31,
   "row": 19
  },
  {
   "name": "PLUNGE POOL",
   "col": 9,
   "row": 17
  },
  {
   "name": "TREATMENT",
   "col": 31,
   "row": 5
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": false,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#ttttttttttttttttttt#tttttttttttttttttt#",
  "#tttttttttttttdttttt#tttttttttttttttttt#",
  "#tXttttttttttttttttt#tttttttttttttttttt#",
  "#ttttttttttttttttttt#tttttttttttttttttt#",
  "#tttttttttttttttttttDtttttttttttttttttt#",
  "#tttttt#####D######t#tttttttttttttttttt#",
  "#tttttt#tttttttttt#t#tttttttttttttttttt#",
  "#tttdtt#tttttYttttDt#tttttttttttttttttt#",
  "#tttttt#ttwwwwwwtt#t#########D##########",
  "#tttttt#tttttttttt#tttttttttttttttttttt#",
  "#####k#######D#####tttttttAAtttttttAAtt#",
  "#tttttttttttttttttt#ttttttAAtttttttAAtt#",
  "#tttHHHHHttttHHHHHtt#tttttttttttttttttt#",
  "#ltttttttttttttttttDtttttttAAAAAAttMttt#",
  "#ttttttttRttttttttt#tttt#tttttttttttttt#",
  "#ttHHHHHttttHHHHHtt#tttt#tttttAAAAAAttt#",
  "#lttttttttttttttttttDttttDttttttttttttt#",
  "#tttttttttttttttttt#ttttt#ttttAAAAAAttt#",
  "#ttCCCCCCtttCCCCCCt#BBBBBBDtttttttttt==#",
  "#tttttttttttttttttt#BBBBBB#tttttttttt=S#",
  "########################################"
 ]
};
