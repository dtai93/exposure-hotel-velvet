/** Velvet Casino — High Rollers. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 8,
 "name": "Velvet Casino — High Rollers",
 "introHook": {
  "title": "The house always watches.",
  "sub": "Chips cover a careful step."
 },
 "parSeconds": 210,
 "defaultFloor": "_",
 "ambient": {
  "color": "#c9b8a0",
  "level": 0.12
 },
 "props": {
  "A": {
   "name": "Roulette table",
   "short": "ROULETTE",
   "height": "low"
  },
  "B": {
   "name": "Cashier cage",
   "short": "CAGE",
   "height": "tall"
  },
  "C": {
   "name": "Gaming table",
   "short": "TABLE",
   "height": "low"
  },
  "E": {
   "name": "Chip lift",
   "short": "LIFT",
   "height": "tall"
  },
  "G": {
   "name": "Grand piano",
   "short": "PIANO",
   "height": "tall"
  },
  "H": {
   "name": "Chip trolley",
   "short": "CHIPS",
   "height": "low"
  },
  "T": {
   "name": "Poker table",
   "short": "POKER",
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
   "id": "marge",
   "type": "marge",
   "name": "Pit Boss Marge",
   "facing": "east",
   "route": [
    {
     "col": 8,
     "row": 12,
     "wait": 2
    },
    {
     "col": 31,
     "row": 12,
     "wait": 2
    }
   ]
  },
  {
   "id": "sal",
   "type": "security",
   "name": "Casino Sal",
   "facing": "east",
   "route": [
    {
     "col": 14,
     "row": 7,
     "wait": 2
    },
    {
     "col": 26,
     "row": 7,
     "wait": 2
    },
    {
     "col": 26,
     "row": 15,
     "wait": 2
    },
    {
     "col": 14,
     "row": 15,
     "wait": 2
    }
   ]
  },
  {
   "id": "mouse",
   "type": "bodyguard",
   "name": "Mouse",
   "facing": "east",
   "route": [
    {
     "col": 34,
     "row": 18,
     "wait": 2
    }
   ]
  },
  {
   "id": "dealer",
   "type": "staff",
   "name": "Dealer",
   "facing": "east",
   "route": [
    {
     "col": 6,
     "row": 18,
     "wait": 2
    },
    {
     "col": 16,
     "row": 18,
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
     "row": 9,
     "wait": 4
    },
    {
     "col": 28,
     "row": 9,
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
     "row": 10,
     "wait": 4
    },
    {
     "col": 14,
     "row": 10,
     "wait": 4
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "evidence-8-1",
   "evidence": "E1",
   "label": "The marker is signed",
   "col": 12,
   "row": 7,
   "period": 45,
   "duration": 9,
   "static": true,
   "actors": [],
   "camera": {
    "maxTiles": 9
   }
  },
  {
   "id": "evidence-8-2",
   "evidence": "E2",
   "label": "A toast to the house",
   "col": 28,
   "row": 7,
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
   "name": "Slot chorus",
   "kind": "slots",
   "col": 20,
   "row": 3,
   "on": 11,
   "off": 6,
   "radius": 7,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-1",
   "col": 1,
   "row": 19,
   "sweep": "east",
   "sweepHalf": 35,
   "period": 10,
   "cone": 50,
   "range": 7
  },
  {
   "id": "cam-2",
   "col": 38,
   "row": 19,
   "sweep": "west",
   "sweepHalf": 35,
   "period": 12,
   "cone": 50,
   "range": 7
  }
 ],
 "gags": [],
 "evidence": [
  {
   "id": "E1",
   "label": "The marker is signed",
   "required": true
  },
  {
   "id": "E2",
   "label": "A toast to the house",
   "required": true
  }
 ],
 "triggers": [],
 "zones": [
  {
   "name": "ROULETTE PIT",
   "col": 20,
   "row": 10
  },
  {
   "name": "HIGH LIMITS",
   "col": 33,
   "row": 16
  },
  {
   "name": "CASHIER",
   "col": 6,
   "row": 16
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": false,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#______________________________________#",
  "#dSdddddddddddddddddpddddddddddddddddXd#",
  "#dddddpdddddddddddddddddddddddddddpdddd#",
  "#####D######D###############D######D####",
  "#___,________,________,________,_______#",
  "#__,________,#_______,_____#__,________#",
  "#_,________,_#______,______#_,_________#",
  "#_____TTTT,__#_____,_______#,_CCCCC__,_#",
  "#_____TTTT___#__AAAAAAAA___#__CCCCC_,__#",
  "#___#___,____#__AAAAAAAA__,#_______,___#",
  "#___#__,_____D__AAAAAAAA_,_D______,____#",
  "#___#_,______#_,________,__#_____,_____#",
  "#___#,_______#,________,___#____,______#",
  "#___#________#________,____#___,_______#",
  "#__,D_______,#_______,_____#__,________#",
  "#_,_#______,_#######D#######_,_________#",
  "#___#_____,________,________,________,_#",
  "#___#__HHHH______GGGGGG____,__BBBB__,__#",
  "#___#___,________,________,________,___#",
  "#___#__________________________________#",
  "########################################"
 ]
};
