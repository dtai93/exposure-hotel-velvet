/** Wine Cellar — Vintage Secrets. Handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 7,
 "name": "Wine Cellar — Vintage Secrets",
 "introHook": {
  "title": "Mind the dripping pipes.",
  "sub": "Shadow rows hide a quiet guest."
 },
 "parSeconds": 150,
 "defaultFloor": "c",
 "ambient": {
  "color": "#8ea0b8",
  "level": 0.16
 },
 "props": {
  "A": {
   "name": "Oak barrel rack",
   "short": "RACK",
   "height": "tall"
  },
  "B": {
   "name": "Vintage shelf",
   "short": "WINE",
   "height": "tall"
  },
  "C": {
   "name": "Tasting bench",
   "short": "BENCH",
   "height": "low"
  },
  "E": {
   "name": "Cellar lift",
   "short": "LIFT",
   "height": "tall"
  }
 },
 "propNotes": [
  {
   "char": "A",
   "col": 10,
   "row": 11,
   "role": "limo",
   "label": "LIMO",
   "fill": "#f4f1ea",
   "plate": "KIBBLE-1"
  }
 ],
 "lights": [
  {
   "col": 33,
   "row": 17,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 25,
   "row": 17,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 17,
   "row": 17,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 33,
   "row": 12,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 25,
   "row": 12,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 17,
   "row": 12,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 33,
   "row": 7,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 25,
   "row": 7,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 9,
   "row": 7,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 33,
   "row": 2,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 17,
   "row": 2,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 9,
   "row": 2,
   "color": "#d5e4ff",
   "radius": 4,
   "type": "fluorescent",
   "flicker": false
  },
  {
   "col": 13,
   "row": 17,
   "color": "#d5e4ff",
   "radius": 1.5,
   "type": "fluorescent",
   "flicker": true,
   "broken": true
  },
  {
   "col": 2,
   "row": 17,
   "color": "#d5e4ff",
   "radius": 1.5,
   "type": "fluorescent",
   "flicker": true,
   "broken": true
  },
  {
   "col": 36,
   "row": 6,
   "color": "#d5e4ff",
   "radius": 1.5,
   "type": "fluorescent",
   "flicker": true,
   "broken": true
  },
  {
   "col": 2,
   "row": 3,
   "color": "#d5e4ff",
   "radius": 1.5,
   "type": "fluorescent",
   "flicker": true,
   "broken": true
  },
  {
   "col": 23,
   "row": 2,
   "color": "#d5e4ff",
   "radius": 1.5,
   "type": "fluorescent",
   "flicker": true,
   "broken": true
  },
  {
   "col": 36,
   "row": 9,
   "color": "#ffc48a",
   "radius": 2,
   "type": "lamp",
   "flicker": false
  },
  {
   "col": 7,
   "row": 19,
   "color": "#ffc48a",
   "radius": 3,
   "type": "downlight",
   "flicker": false
  },
  {
   "col": 3,
   "row": 17,
   "color": "#ffc48a",
   "radius": 3,
   "type": "downlight",
   "flicker": false
  },
  {
   "col": 6,
   "row": 11,
   "color": "#fff4d2",
   "radius": 5,
   "type": "headlight",
   "flicker": false,
   "cone": "east"
  },
  {
   "col": 6,
   "row": 10,
   "color": "#fff4d2",
   "radius": 5,
   "type": "headlight",
   "flicker": false,
   "cone": "east"
  },
  {
   "col": 1,
   "row": 19,
   "color": "#ff4040",
   "radius": 2.2,
   "type": "exit",
   "flicker": false
  }
 ],
 "guards": [
  {
   "id": "g1",
   "type": "security",
   "name": "Cellar Sal",
   "facing": "west",
   "route": [
    {
     "col": 31,
     "row": 13,
     "wait": 2
    },
    {
     "col": 13,
     "row": 13,
     "wait": 2
    },
    {
     "col": 13,
     "row": 8,
     "wait": 2
    },
    {
     "col": 31,
     "row": 8,
     "wait": 2
    }
   ]
  },
  {
   "id": "g2",
   "type": "security",
   "name": "Dee the Sommelier",
   "facing": "west",
   "route": [
    {
     "col": 33,
     "row": 6,
     "wait": 0
    },
    {
     "col": 5,
     "row": 6,
     "wait": 0
    },
    {
     "col": 5,
     "row": 2,
     "wait": 0
    },
    {
     "col": 33,
     "row": 2,
     "wait": 0
    }
   ]
  },
  {
   "id": "gus",
   "type": "seated",
   "name": "Old Gus",
   "facing": "west",
   "lookEvery": 8,
   "lookFor": 2.5,
   "route": [
    {
     "col": 36,
     "row": 10,
     "wait": 0
    }
   ]
  },
  {
   "id": "moose",
   "type": "bodyguard",
   "name": "Moose",
   "facing": "east",
   "turnPeriod": 6,
   "route": [
    {
     "col": 6,
     "row": 9,
     "wait": 0
    }
   ]
  }
 ],
 "targets": [
  {
   "id": "richard",
   "name": "Richard Sterling",
   "facing": "south",
   "path": [
    {
     "col": 7,
     "row": 9,
     "wait": 0
    },
    {
     "col": 12,
     "row": 13,
     "wait": 0
    },
    {
     "col": 12,
     "row": 17,
     "wait": 0
    },
    {
     "col": 11,
     "row": 18,
     "wait": 0
    },
    {
     "col": 4,
     "row": 18,
     "wait": 0,
     "moment": "hand-kiss-f7"
    },
    {
     "col": 2,
     "row": 20,
     "wait": 10,
     "enter": true
    }
   ],
   "respawn": {
    "col": 7,
    "row": 9
   }
  },
  {
   "id": "countess",
   "name": "The Countess",
   "facing": "south",
   "beside": "richard"
  }
 ],
 "moments": [
  {
   "id": "plate-f7",
   "evidence": "E1",
   "label": "The ledger changes hands",
   "static": true,
   "col": 11,
   "row": 11,
   "camera": {
    "maxTiles": 9,
    "withinDeg": 50
   }
  },
  {
   "id": "hand-kiss-f7",
   "evidence": "E2",
   "label": "A vintage walks away",
   "col": 4,
   "row": 18,
   "period": 40,
   "duration": 8,
   "actors": [
    "richard",
    "countess"
   ],
   "bestFrom": {
    "cols": [
     2,
     5
    ],
    "rows": [
     12,
     14
    ]
   }
  }
 ],
 "npcs": [],
 "pickups": [
  {
   "id": "coins",
   "kind": "coins",
   "col": 1,
   "row": 13,
   "amount": 3
  }
 ],
 "maskers": [
  {
   "id": "theme-masker",
   "name": "Dripping pipe",
   "kind": "pipe",
   "col": 10,
   "row": 11,
   "on": 10,
   "off": 6,
   "radius": 6,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-north",
   "col": 19,
   "row": 20,
   "sweep": "north",
   "sweepHalf": 45,
   "period": 5,
   "cone": 40,
   "range": 9
  }
 ],
 "gags": [
  {
   "id": "gus-asleep",
   "label": "Gus asleep",
   "col": 36,
   "row": 10,
   "period": 60,
   "duration": 5,
   "actor": "gus"
  }
 ],
 "evidence": [
  {
   "id": "E1",
   "label": "The ledger changes hands",
   "required": true
  },
  {
   "id": "E2",
   "label": "A vintage walks away",
   "required": true
  }
 ],
 "triggers": [
  {
   "id": "tutorial-move",
   "on": "start"
  },
  {
   "id": "tutorial-cone",
   "on": "first-cone"
  },
  {
   "id": "tutorial-dark",
   "on": "enter-shadow"
  },
  {
   "id": "tutorial-car",
   "on": "near-car"
  },
  {
   "id": "tutorial-camera",
   "on": "camera-ready"
  },
  {
   "id": "tutorial-noise",
   "on": "first-noise"
  },
  {
   "id": "tutorial-gus",
   "on": "see-gus"
  },
  {
   "id": "tutorial-plate",
   "on": "photo-e1"
  }
 ],
 "zones": [
  {
   "name": "BARREL AISLE",
   "col": 21,
   "row": 13
  },
  {
   "name": "TASTING NOOK",
   "col": 6,
   "row": 18
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": false,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#cccccccccccccccccccccccccccccccccc===S#",
  "#cwwcccccccccccccccccccdccccccccccc====#",
  "#cdcccccccccccccccccccccccccccccccccccc#",
  "#cccAAAAcccccccAAAAccAAAAcccAAAAccAAAAc#",
  "#cccAAAAcccocccAAAAccAAAAcccAAAAccAAAAc#",
  "#cccccccccccccccccccccccccccccccocccdcc#",
  "#ccccocccccccccCCCCCCCCcccccccccccccccc#",
  "#cccccccccccccccccccccccccccccccccBBBBB#",
  "#cppcccccccccccccAAAAccAAAAcccccccBcccB#",
  "#ccccccAAAAccccccAAAAccAAAAcccccccDcccB#",
  "#ccccccAAAAcccccccccccccccccccccccBBBBB#",
  "#ccccccoccccccccccccocccccccDcccocccccc#",
  "#$cccccccccccccccccccccccccc#cccccccccc#",
  "#ccccccccccccccAAAAccAAAAcccAAAAccAAAAc#",
  "##gggg######cccAAAAccAAAAcccAAAAccAAAAc#",
  "#cccccccccc#ccccccccoccccccc#cccccocccc#",
  "#cdccccoccc#cdcccccccccccccc#cccccccccc#",
  "#ccccccccccDcccAAAAccAAAAcccAAAAccAAAAc#",
  "#Xccccccccc#cccAAAAccAAAAcccAAAAccAAAAc#",
  "#EEcccccccc#cccccccccccccccc#cccccccccc#",
  "########################################"
 ]
};
