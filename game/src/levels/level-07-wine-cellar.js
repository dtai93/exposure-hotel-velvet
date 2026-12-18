/** Wine Cellar — Vintage Secrets. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 7,
 "name": "Wine Cellar — Vintage Secrets",
 "introHook": {
  "title": "Mind the dripping pipes.",
  "sub": "Shadow rows hide a quiet guest."
 },
 "parSeconds": 180,
 "defaultFloor": "c",
 "ambient": {
  "color": "#c9b8a0",
  "level": 0.12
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
  },
  "G": {
   "name": "Cask stack",
   "short": "CASK",
   "height": "tall"
  },
  "H": {
   "name": "Bottle trolley",
   "short": "CASES",
   "height": "low"
  },
  "T": {
   "name": "Barrel table",
   "short": "TABLE",
   "height": "low"
  }
 },
 "propNotes": [],
 "lights": [
  {
   "col": 6,
   "row": 5,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 6,
   "row": 11,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 6,
   "row": 16,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 14,
   "row": 5,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 14,
   "row": 11,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 14,
   "row": 16,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 5,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 11,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 16,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 30,
   "row": 5,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 30,
   "row": 11,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 30,
   "row": 16,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 36,
   "row": 5,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 36,
   "row": 11,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 36,
   "row": 16,
   "color": "#ffc48a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  }
 ],
 "guards": [
  {
   "id": "cellar-sal",
   "type": "security",
   "name": "Cellar Sal",
   "facing": "east",
   "route": [
    {
     "col": 6,
     "row": 5,
     "wait": 2
    },
    {
     "col": 18,
     "row": 5,
     "wait": 2
    },
    {
     "col": 18,
     "row": 10,
     "wait": 2
    },
    {
     "col": 6,
     "row": 10,
     "wait": 2
    }
   ]
  },
  {
   "id": "dee",
   "type": "staff",
   "name": "Dee the Sommelier",
   "facing": "east",
   "route": [
    {
     "col": 24,
     "row": 4,
     "wait": 2
    },
    {
     "col": 35,
     "row": 4,
     "wait": 2
    },
    {
     "col": 35,
     "row": 9,
     "wait": 2
    },
    {
     "col": 24,
     "row": 9,
     "wait": 2
    }
   ]
  },
  {
   "id": "gus",
   "type": "seated",
   "name": "Old Gus",
   "facing": "east",
   "route": [
    {
     "col": 33,
     "row": 14,
     "wait": 2
    }
   ]
  },
  {
   "id": "moose",
   "type": "bodyguard",
   "name": "Moose",
   "facing": "east",
   "route": [
    {
     "col": 12,
     "row": 13,
     "wait": 2
    },
    {
     "col": 28,
     "row": 13,
     "wait": 2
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
     "col": 10,
     "row": 12,
     "wait": 4
    },
    {
     "col": 28,
     "row": 12,
     "wait": 4
    }
   ]
  },
  {
   "id": "countess",
   "name": "The Countess",
   "facing": "west",
   "path": [
    {
     "col": 28,
     "row": 12,
     "wait": 4
    },
    {
     "col": 14,
     "row": 12,
     "wait": 4
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "evidence-7-1",
   "evidence": "E1",
   "label": "The ledger changes hands",
   "col": 14,
   "row": 14,
   "period": 45,
   "duration": 9,
   "static": true,
   "actors": [],
   "camera": {
    "maxTiles": 9
   }
  },
  {
   "id": "evidence-7-2",
   "evidence": "E2",
   "label": "A vintage walks away",
   "col": 30,
   "row": 14,
   "period": 45,
   "duration": 9,
   "static": true,
   "actors": [],
   "camera": {
    "maxTiles": 9
   }
  }
 ],
 "npcs": [],
 "pickups": [],
 "maskers": [
  {
   "id": "theme-masker",
   "name": "Dripping pipe",
   "kind": "pipe",
   "col": 20,
   "row": 18,
   "on": 11,
   "off": 6,
   "radius": 7,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-1",
   "col": 38,
   "row": 2,
   "sweep": "west",
   "sweepHalf": 35,
   "period": 10,
   "cone": 50,
   "range": 7
  }
 ],
 "gags": [],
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
 "triggers": [],
 "zones": [
  {
   "name": "BARREL AISLE",
   "col": 10,
   "row": 4
  },
  {
   "name": "TASTING ALCOVE",
   "col": 27,
   "row": 12
  },
  {
   "name": "DUMBWAITER",
   "col": 35,
   "row": 19
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": false,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#ccccccccccccccccccc#cccccccccccccccccc#",
  "#cccccc:cccccccc:ccc#cccc:cccccccc:cccc#",
  "#ccAAAAAccccBBBBBccc#ccc:cccccccc:ccccc#",
  "#ccAAAAAccccBBBBBccc#cc:cccccccc:cccccc#",
  "#ccc:cccccccc:cccccc#c:cccccccc:ccccccc#",
  "#cc:cccccccc:cccccccD:cGGGGccc:cccccccc#",
  "###############D#######GGGG####cccccccc#",
  "#cccccccc#:cccccccc:#ccccccc:cccccccc:c#",
  "#cccccccc#cccccccc:c#cccccc:cccccccc:cc#",
  "#ccccccc:#ccccccc:cc#ccccc:c#####D######",
  "#cccHHHHc#cccccc:ccc#cccc:cccccccc:cccc#",
  "#cccHHHHcDccccc:cccc#ccc:ccccccAAAAcccc#",
  "#cccc:ccc#cccc:cccccccc:cccccccAAAAcccc#",
  "#ccc:cccc#ccc:ccccccccTTTcccccc:ccccccc#",
  "#cc:ccccc#cc:cccccccc:cccccccc:cccccpcc#",
  "#c:cccccc#c:cccccccc:cccccccc:ccccccccc#",
  "#####D########D###############D####D####",
  "#ddddpddddddddddddddddpdddddddddddddddd#",
  "#dSddddddddddddddddddddddddddddddddddXd#",
  "#cccccccccccccccccccccccccccccccccccccc#",
  "########################################"
 ]
};
