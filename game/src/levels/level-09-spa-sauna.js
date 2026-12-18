/** Spa & Sauna — Steam & Silence. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 9,
 "name": "Spa & Sauna — Steam & Silence",
 "introHook": {
  "title": "Steam keeps secrets.",
  "sub": "Soft steps on wet tile."
 },
 "parSeconds": 240,
 "defaultFloor": "t",
 "ambient": {
  "color": "#c9b8a0",
  "level": 0.12
 },
 "props": {
  "A": {
   "name": "Massage table",
   "short": "TABLE",
   "height": "low"
  },
  "B": {
   "name": "Steam cabinet",
   "short": "STEAM",
   "height": "tall"
  },
  "C": {
   "name": "Lounger",
   "short": "LOUNGE",
   "height": "low"
  },
  "E": {
   "name": "Spa lift",
   "short": "LIFT",
   "height": "tall"
  },
  "G": {
   "name": "Stone heater",
   "short": "HEATER",
   "height": "tall"
  },
  "H": {
   "name": "Towel trolley",
   "short": "TOWELS",
   "height": "low"
  },
  "T": {
   "name": "Treatment table",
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
   "id": "anton",
   "type": "staff",
   "name": "Attendant Anton",
   "facing": "east",
   "route": [
    {
     "col": 5,
     "row": 12,
     "wait": 2
    },
    {
     "col": 16,
     "row": 12,
     "wait": 2
    }
   ]
  },
  {
   "id": "sal",
   "type": "security",
   "name": "Spa Sal",
   "facing": "east",
   "route": [
    {
     "col": 20,
     "row": 5,
     "wait": 2
    },
    {
     "col": 34,
     "row": 5,
     "wait": 2
    },
    {
     "col": 34,
     "row": 12,
     "wait": 2
    },
    {
     "col": 20,
     "row": 12,
     "wait": 2
    }
   ]
  },
  {
   "id": "dee",
   "type": "security",
   "name": "Dee",
   "facing": "east",
   "route": [
    {
     "col": 8,
     "row": 3,
     "wait": 2
    },
    {
     "col": 8,
     "row": 9,
     "wait": 2
    }
   ]
  },
  {
   "id": "maid",
   "type": "staff",
   "name": "Maid",
   "facing": "east",
   "route": [
    {
     "col": 26,
     "row": 15,
     "wait": 2
    },
    {
     "col": 36,
     "row": 15,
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
     "col": 18,
     "row": 15,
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
   "id": "evidence-9-1",
   "evidence": "E1",
   "label": "The treatment ledger",
   "col": 10,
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
   "id": "evidence-9-2",
   "evidence": "E2",
   "label": "A whispered booking",
   "col": 32,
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
   "name": "Steam vent",
   "kind": "steam",
   "col": 21,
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
   "label": "The treatment ledger",
   "required": true
  },
  {
   "id": "E2",
   "label": "A whispered booking",
   "required": true
  }
 ],
 "triggers": [],
 "zones": [
  {
   "name": "STEAM ROOMS",
   "col": 8,
   "row": 5
  },
  {
   "name": "THERMAL POOL",
   "col": 22,
   "row": 10
  },
  {
   "name": "CHANGING",
   "col": 34,
   "row": 15
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": false,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#ttttttttttttttt#tttttttttttttttttttttt#",
  "#tttttt:tttttttt#tttttttt:tttttttt:tttt#",
  "#ttBBBBtttttttt:#ttttttt:ttttttttAAAAtt#",
  "#ttBBBBttttttt:t#tttttt:tttttttt:AAAAtt#",
  "#ttt:tttttttt:ttDttttt:tttttttt:ttttttt#",
  "#tt:tttttttt:ttt#tttt:tttttttt:tttttttt#",
  "#t:tttttttt:tttt#ttt:tttttttt:ttttttttt#",
  "#ttttttttt:ttttt#tt:tttttttt:tttttttt:t#",
  "#ttttt#tt:tttttt#######D#######ttttt:tt#",
  "#ttttt#t:tttttttt:tttttttt:ttt#tttt:ttt#",
  "#ttttt#:CCCCtttt:tt~~~~~~~~ttt#ttt:GGGt#",
  "#ttttt#tttttttt:ttt~~~~~~~~ttt#tt:tGGGt#",
  "#tttt:Dttttttt:tttt~~~~~~~~tttDt:tttttt#",
  "#ttt:t#tttttt:tttttttt:tHHHttt#:ttttttt#",
  "#tt:tt#ttttt:tttttttt:tttttttt#tttttttt#",
  "#t:ttt#tttt:tttttttt:tttttttt:#tttttttt#",
  "#####D####D#####################D##D####",
  "#dddpdddddddddddddpdddddddddddddddddpdd#",
  "#dSddddddddddddddddddddddddddddddddddXd#",
  "#tttttttttttttttttttttttttttttttttttttt#",
  "########################################"
 ]
};
