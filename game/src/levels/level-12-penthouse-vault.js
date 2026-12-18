/** Penthouse Vault — Final Ledger. Handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 12,
 "name": "Penthouse Vault — Final Ledger",
 "introHook": {
  "title": "The final ledger sleeps here.",
  "sub": "One keycard, one quiet guest."
 },
 "parSeconds": 270,
 "defaultFloor": "_",
 "ambient": {
  "color": "#9eb6d4",
  "level": 0.1
 },
 "props": {
  "A": {
   "name": "Ledger desk",
   "short": "DESK",
   "height": "low"
  },
  "B": {
   "name": "Vault shelving",
   "short": "VAULT",
   "height": "tall"
  },
  "C": {
   "name": "Leather sofa",
   "short": "SOFA",
   "height": "low"
  },
  "E": {
   "name": "Private lift",
   "short": "LIFT",
   "height": "tall"
  },
  "G": {
   "name": "Grand piano",
   "short": "PIANO",
   "height": "tall"
  },
  "H": {
   "name": "Document trolley",
   "short": "FILES",
   "height": "low"
  },
  "T": {
   "name": "Counting table",
   "short": "TABLE",
   "height": "tall"
  }
 },
 "propNotes": [],
 "lights": [
  {
   "col": 18,
   "row": 10,
   "color": "#3de2ff",
   "radius": 6,
   "type": "aquarium",
   "flicker": false
  },
  {
   "col": 14,
   "row": 14,
   "color": "#ffc48a",
   "radius": 7.2,
   "type": "chandelier",
   "flicker": false
  },
  {
   "col": 25,
   "row": 17,
   "color": "#ffcf8a",
   "radius": 6.6,
   "type": "chandelier",
   "flicker": false
  },
  {
   "col": 8,
   "row": 13,
   "color": "#d6ff8a",
   "radius": 2.5,
   "type": "banker",
   "flicker": false
  },
  {
   "col": 11,
   "row": 3,
   "color": "#ffc48a",
   "radius": 2.2,
   "type": "lamp",
   "flicker": false
  },
  {
   "col": 3,
   "row": 3,
   "color": "#ffc48a",
   "radius": 2.2,
   "type": "lamp",
   "flicker": false
  },
  {
   "col": 33,
   "row": 12,
   "color": "#ffc48a",
   "radius": 2.4,
   "type": "lamp",
   "flicker": false
  },
  {
   "col": 24,
   "row": 1,
   "color": "#ffc48a",
   "radius": 2.4,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 20,
   "row": 1,
   "color": "#ffc48a",
   "radius": 2.4,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 5,
   "row": 7,
   "color": "#9ec4ff",
   "radius": 3.5,
   "type": "city",
   "flicker": false
  },
  {
   "col": 29,
   "row": 18,
   "color": "#7ee0ff",
   "radius": 4,
   "type": "underwater",
   "flicker": false
  },
  {
   "col": 34,
   "row": 18,
   "color": "#7ee0ff",
   "radius": 4,
   "type": "underwater",
   "flicker": false
  },
  {
   "col": 1,
   "row": 20,
   "color": "#ff4040",
   "radius": 2.2,
   "type": "exit",
   "flicker": false
  }
 ],
 "guards": [
  {
   "id": "moose",
   "type": "bodyguard",
   "name": "Moose",
   "facing": "east",
   "scan": 60,
   "route": [
    {
     "col": 5,
     "row": 9,
     "wait": 0
    }
   ]
  },
  {
   "id": "mouse",
   "type": "bodyguard",
   "name": "Mouse",
   "facing": "west",
   "route": [
    {
     "col": 27,
     "row": 18,
     "wait": 0
    },
    {
     "col": 3,
     "row": 18,
     "wait": 0
    }
   ]
  },
  {
   "id": "g1",
   "type": "security",
   "name": "Vault Sal",
   "facing": "west",
   "route": [
    {
     "col": 27,
     "row": 8,
     "wait": 0
    },
    {
     "col": 2,
     "row": 8,
     "wait": 0
    },
    {
     "col": 2,
     "row": 11,
     "wait": 0
    },
    {
     "col": 27,
     "row": 11,
     "wait": 0
    }
   ]
  },
  {
   "id": "nico",
   "type": "staff",
   "name": "Nico",
   "facing": "south",
   "cone": 70,
   "range": 6,
   "route": [
    {
     "col": 24,
     "row": 3,
     "wait": 0
    }
   ],
   "note": "Eats at the bar. Cone 70° / 6 tiles."
  },
  {
   "id": "butler",
   "type": "staff",
   "name": "Butler",
   "facing": "south",
   "route": [
    {
     "col": 37,
     "row": 8,
     "wait": 0
    },
    {
     "col": 31,
     "row": 14,
     "wait": 0
    }
   ]
  },
  {
   "id": "marge",
   "type": "marge",
   "name": "Marge",
   "facing": "south",
   "activeWhen": "alert>=1",
   "spawn": {
    "col": 37,
    "row": 2
   },
   "route": [
    {
     "col": 37,
     "row": 2,
     "wait": 0
    },
    {
     "col": 19,
     "row": 12,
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
     "col": 8,
     "row": 12,
     "wait": 9,
     "moment": "signing-f12"
    }
   ]
  },
  {
   "id": "countess",
   "name": "The Countess",
   "facing": "east",
   "path": [
    {
     "col": 6,
     "row": 12,
     "wait": 9,
     "moment": "signing-f12"
    },
    {
     "col": 22,
     "row": 3,
     "wait": 10,
     "moment": "licence-f12"
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "signing-f12",
   "evidence": "E1",
   "label": "The ledger is opened",
   "col": 8,
   "row": 12,
   "period": 45,
   "duration": 9,
   "actors": [
    "richard",
    "countess"
   ],
   "bestFrom": {
    "cols": [
     8,
     8
    ],
    "rows": [
     16,
     19
    ]
   }
  },
  {
   "id": "licence-f12",
   "evidence": "E2",
   "label": "A signature in the vault",
   "col": 22,
   "row": 3,
   "period": 40,
   "duration": 10,
   "camera": {
    "maxTiles": 5
   },
   "static": true
  }
 ],
 "npcs": [],
 "pickups": [
  {
   "id": "uniform",
   "kind": "uniform",
   "col": 35,
   "row": 2,
   "ifNoDisguise": true
  }
 ],
 "maskers": [
  {
   "id": "piano",
   "name": "Vault hum",
   "kind": "piano",
   "col": 32,
   "row": 13,
   "on": 8,
   "off": 10,
   "radius": 7,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-suite",
   "col": 28,
   "row": 7,
   "sweep": "south-west",
   "sweepHalf": 45,
   "period": 5,
   "cone": 40,
   "range": 9
  }
 ],
 "gags": [],
 "evidence": [
  {
   "id": "E1",
   "label": "The ledger is opened",
   "required": true
  },
  {
   "id": "E2",
   "label": "A signature in the vault",
   "required": true
  }
 ],
 "triggers": [
  {
   "id": "countess-phone",
   "on": "near-bar"
  },
  {
   "id": "ending",
   "on": "exit"
  }
 ],
 "zones": [
  {
   "name": "VAULT",
   "col": 23,
   "row": 4
  },
  {
   "name": "COUNTING ROOM",
   "col": 17,
   "row": 15
  },
  {
   "name": "PRIVATE LIFT",
   "col": 34,
   "row": 19
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": true,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#____________#:::::::::::::::#,,,,,,Y,S#",
  "#____AAAAAA__#:::::BBBBBBB:::#,,,,,,,,,#",
  "#____AAAAAA__#:::::::::::::::#,w,,,,w,,#",
  "#_w__AAAAAA__#:::::::::::::::D,,,,,,,,,#",
  "#____________D:::::::o:::::::#,,,,,,,,,#",
  "#u__________u#:::::::::::::::#####D#####",
  "#ggggggDggggg###########D#####_________#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#___CCCC__#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,D______C__#",
  "#,,,,,,,,,,,,,TTTTTTTTTT,,,,,#__p___C__#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#_________#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#___GGG___#",
  "#,,,,,HHHH,,,,,,,,,,,,,,,,,,,#__MGGG___#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,D_________#",
  "#,,,,,,,,,,,,,,,CCCCCC,,,,,,,#_________#",
  "#,,,,,,,,,,,,,,,,,,,,C,,,,,,,#####k#####",
  "#,p,,,,,,,,,,,,,,,,,,,,,,,,,,g~~~~~~~~~#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,g~~~~~~~~~#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,g~~~~~~~~~#",
  "#X,,,,,,,,,,,,,,,,,,,,,,,,,uug~~~~~~~~~#",
  "########################################"
 ]
};
