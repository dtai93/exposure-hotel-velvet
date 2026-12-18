/** Penthouse Vault — Final Ledger. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 12,
 "name": "Penthouse Vault — Final Ledger",
 "introHook": {
  "title": "The final ledger sleeps here.",
  "sub": "One keycard, one quiet guest."
 },
 "parSeconds": 330,
 "defaultFloor": "_",
 "ambient": {
  "color": "#c9b8a0",
  "level": 0.12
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
   "id": "moose",
   "type": "bodyguard",
   "name": "Moose",
   "facing": "east",
   "route": [
    {
     "col": 14,
     "row": 9,
     "wait": 2
    },
    {
     "col": 26,
     "row": 9,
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
     "col": 20,
     "row": 18,
     "wait": 2
    }
   ]
  },
  {
   "id": "sal",
   "type": "security",
   "name": "Vault Sal",
   "facing": "east",
   "route": [
    {
     "col": 6,
     "row": 12,
     "wait": 2
    },
    {
     "col": 6,
     "row": 19,
     "wait": 2
    },
    {
     "col": 34,
     "row": 19,
     "wait": 2
    },
    {
     "col": 34,
     "row": 12,
     "wait": 2
    }
   ]
  },
  {
   "id": "nico",
   "type": "staff",
   "name": "Nico",
   "facing": "east",
   "route": [
    {
     "col": 10,
     "row": 7,
     "wait": 2
    },
    {
     "col": 30,
     "row": 7,
     "wait": 2
    }
   ]
  },
  {
   "id": "butler",
   "type": "staff",
   "name": "Butler",
   "facing": "west",
   "route": [
    {
     "col": 33,
     "row": 16,
     "wait": 2
    },
    {
     "col": 30,
     "row": 16,
     "wait": 2
    }
   ]
  },
  {
   "id": "marge",
   "type": "marge",
   "name": "Marge",
   "facing": "east",
   "route": [
    {
     "col": 8,
     "row": 16,
     "wait": 2
    },
    {
     "col": 10,
     "row": 16,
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
   "id": "evidence-12-1",
   "evidence": "E1",
   "label": "The ledger is opened",
   "col": 15,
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
   "id": "evidence-12-2",
   "evidence": "E2",
   "label": "A signature in the vault",
   "col": 26,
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
   "name": "Vault hum",
   "kind": "hum",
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
   "row": 20,
   "sweep": "east",
   "sweepHalf": 35,
   "period": 10,
   "cone": 50,
   "range": 7
  },
  {
   "id": "cam-2",
   "col": 38,
   "row": 20,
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
   "label": "The ledger is opened",
   "required": true
  },
  {
   "id": "E2",
   "label": "A signature in the vault",
   "required": true
  }
 ],
 "triggers": [],
 "zones": [
  {
   "name": "VAULT",
   "col": 20,
   "row": 12
  },
  {
   "name": "STUDY",
   "col": 7,
   "row": 15
  },
  {
   "name": "FOYER",
   "col": 33,
   "row": 15
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": true,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#______________________________________#",
  "#dSdddddddddddddddddpddddddddddddddddXd#",
  "#ddYpdddddddddddddddddddddddddddddddpdd#",
  "#####D#########D##########D########D####",
  "#___,________,________,________,_______#",
  "#__,________,________,________,________#",
  "#_,________,________,________,_________#",
  "#____HHH__,#########D#########__TTT__,_#",
  "#________,_#______,________,_#______,__#",
  "#_______,__#_____,________,__#_____,___#",
  "#______,___#____####k####,___#____,____#",
  "#_____,____D___,#_BBBB__#____D___,_____#",
  "#___AAAA___#__,_#______,#____#__CCCC___#",
  "#___AAAA___#_,__#########____#_,CCCC___#",
  "#__,_______#,________,_______#,________#",
  "#_,________#########D#########_________#",
  "#_________,________,________,________,_#",
  "#________,_______GGGGGG____,________,__#",
  "#_______,________,________,________,___#",
  "#______________________________________#",
  "########################################"
 ]
};
