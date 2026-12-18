/** Velvet Casino — High Rollers. Handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 8,
 "name": "Velvet Casino — High Rollers",
 "introHook": {
  "title": "The house always watches.",
  "sub": "Chips cover a careful step."
 },
 "parSeconds": 180,
 "defaultFloor": "_",
 "ambient": {
  "color": "#f0d8b0",
  "level": 0.14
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
  }
 },
 "propNotes": [],
 "lights": [
  {
   "col": 30,
   "row": 14,
   "color": "#ffc48a",
   "radius": 6,
   "type": "chandelier",
   "flicker": false
  },
  {
   "col": 18,
   "row": 9,
   "color": "#ffc48a",
   "radius": 6,
   "type": "chandelier",
   "flicker": false
  },
  {
   "col": 8,
   "row": 5,
   "color": "#ffc48a",
   "radius": 6,
   "type": "chandelier",
   "flicker": false
  },
  {
   "col": 8,
   "row": 19,
   "color": "#ffc48a",
   "radius": 2.4,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 5,
   "row": 19,
   "color": "#ffc48a",
   "radius": 2.4,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 2,
   "row": 19,
   "color": "#ffc48a",
   "radius": 2.4,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 32,
   "row": 19,
   "color": "#ffc48a",
   "radius": 2.6,
   "type": "lamp",
   "flicker": false
  },
  {
   "col": 25,
   "row": 19,
   "color": "#ffc48a",
   "radius": 2.6,
   "type": "lamp",
   "flicker": false
  },
  {
   "col": 17,
   "row": 14,
   "color": "#7ee7ff",
   "radius": 3.5,
   "type": "underwater",
   "flicker": false
  },
  {
   "col": 38,
   "row": 4,
   "color": "#ffc48a",
   "radius": 2,
   "type": "lamp",
   "flicker": false,
   "dim": true
  },
  {
   "col": 1,
   "row": 4,
   "color": "#ffc48a",
   "radius": 2,
   "type": "lamp",
   "flicker": false,
   "dim": true
  },
  {
   "col": 27,
   "row": 1,
   "color": "#b7d4ff",
   "radius": 3.2,
   "type": "street",
   "flicker": false
  },
  {
   "col": 17,
   "row": 1,
   "color": "#b7d4ff",
   "radius": 3.2,
   "type": "street",
   "flicker": false
  },
  {
   "col": 7,
   "row": 1,
   "color": "#b7d4ff",
   "radius": 3.2,
   "type": "street",
   "flicker": false
  }
 ],
 "guards": [
  {
   "id": "marge",
   "type": "marge",
   "name": "Pit Boss Marge",
   "facing": "west",
   "route": [
    {
     "col": 27,
     "row": 8,
     "wait": 3
    },
    {
     "col": 9,
     "row": 8,
     "wait": 3
    },
    {
     "col": 9,
     "row": 2,
     "wait": 3
    },
    {
     "col": 27,
     "row": 2,
     "wait": 3
    }
   ]
  },
  {
   "id": "g2",
   "type": "security",
   "name": "Casino Sal",
   "facing": "west",
   "route": [
    {
     "col": 22,
     "row": 20,
     "wait": 0
    },
    {
     "col": 12,
     "row": 20,
     "wait": 0
    },
    {
     "col": 12,
     "row": 14,
     "wait": 0
    },
    {
     "col": 22,
     "row": 14,
     "wait": 0
    }
   ]
  },
  {
   "id": "mouse",
   "type": "bodyguard",
   "name": "Mouse",
   "facing": "north",
   "scan": 60,
   "route": [
    {
     "col": 9,
     "row": 17,
     "wait": 0
    }
   ],
   "note": "Spec (30,5) is a sofa; he stands on the floor just north."
  },
  {
   "id": "receptionist",
   "type": "staff",
   "name": "Dealer",
   "facing": "south",
   "route": [
    {
     "col": 34,
     "row": 10,
     "wait": 0
    }
   ]
  }
 ],
 "targets": [
  {
   "id": "richard",
   "name": "Richard Sterling",
   "facing": "north",
   "path": [
    {
     "col": 34,
     "row": 12,
     "wait": 8,
     "moment": "register-f8"
    },
    {
     "col": 23,
     "row": 12,
     "wait": 0
    },
    {
     "col": 12,
     "row": 12,
     "wait": 0
    },
    {
     "col": 8,
     "row": 13,
     "wait": 0
    },
    {
     "col": 7,
     "row": 18,
     "wait": 7,
     "moment": "toast-f8"
    }
   ]
  },
  {
   "id": "countess",
   "name": "The Countess",
   "facing": "east",
   "path": [
    {
     "col": 33,
     "row": 12,
     "wait": 0
    },
    {
     "col": 22,
     "row": 12,
     "wait": 0
    },
    {
     "col": 11,
     "row": 12,
     "wait": 0
    },
    {
     "col": 8,
     "row": 13,
     "wait": 0
    },
    {
     "col": 6,
     "row": 18,
     "wait": 7,
     "moment": "toast-f8"
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "register-f8",
   "evidence": "E1",
   "label": "The marker is signed",
   "col": 34,
   "row": 12,
   "period": 45,
   "duration": 8,
   "facing": "north",
   "actors": [
    "richard"
   ]
  },
  {
   "id": "toast-f8",
   "evidence": "E2",
   "label": "A toast to the house",
   "col": 7,
   "row": 18,
   "period": 40,
   "duration": 7,
   "actors": [
    "richard",
    "countess"
   ]
  }
 ],
 "npcs": [
  {
   "id": "brenda",
   "name": "Brenda",
   "kind": "bride",
   "col": 28,
   "row": 18,
   "hiding": "plant"
  },
  {
   "id": "pianist",
   "name": "Pianist",
   "kind": "pianist",
   "col": 2,
   "row": 9
  },
  {
   "id": "pierre",
   "name": "Pierre",
   "kind": "bellhop",
   "reports": false,
   "pushes": "H",
   "path": [
    {
     "col": 31,
     "row": 8,
     "wait": 0
    },
    {
     "col": 21,
     "row": 5,
     "wait": 0
    },
    {
     "col": 9,
     "row": 5,
     "wait": 0
    },
    {
     "col": 19,
     "row": 2,
     "wait": 0
    },
    {
     "col": 31,
     "row": 2,
     "wait": 0
    }
   ]
  }
 ],
 "pickups": [],
 "maskers": [
  {
   "id": "fountain",
   "name": "Slot chorus",
   "kind": "fountain",
   "col": 18,
   "row": 12,
   "on": 1,
   "off": 0,
   "radius": 4,
   "constant": true
  },
  {
   "id": "piano",
   "name": "Grand piano",
   "kind": "piano",
   "col": 2,
   "row": 9,
   "on": 12,
   "off": 8,
   "radius": 7,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-atrium",
   "col": 38,
   "row": 12,
   "sweep": "west",
   "sweepHalf": 45,
   "period": 5,
   "cone": 40,
   "range": 9
  }
 ],
 "gags": [
  {
   "id": "brenda-veil",
   "label": "Veil in the fern",
   "col": 28,
   "row": 18,
   "period": 30,
   "duration": 4,
   "actor": "brenda"
  }
 ],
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
 "triggers": [
  {
   "id": "brenda-fern",
   "on": "near-brenda"
  },
  {
   "id": "piano-mask",
   "on": "masker-on"
  },
  {
   "id": "marge-intro",
   "on": "see-marge"
  }
 ],
 "zones": [
  {
   "name": "SLOT ROW",
   "col": 29,
   "row": 19
  },
  {
   "name": "HIGH LIMITS",
   "col": 19,
   "row": 5
  },
  {
   "name": "CASHIER",
   "col": 5,
   "row": 17
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": false,
  "cameraLoop": true
 },
 "rows": [
  "######gggggggggggggggggggggggggggg######",
  "#____________________________________S_#",
  "#______________________________________#",
  "#u___o________o_________o_________o___u#",
  "#u____________________________________u#",
  "#_____HH____,,,,,,,,,,,,,,,,___________#",
  "#_p_________,CC,,,,,,,,,,CC,________p__#",
  "#___________,,,,,,,,,,,,,,,,___________#",
  "#______________________________________#",
  "#_MGGG________________________A_____A__#",
  "#__GGG_________o_______o______A_____A__#",
  "#_____________________________AAAAAAA__#",
  "#X________________M____________________#",
  "########D###___~~~~~___________________#",
  "#_____p____#___~~~~~______o_________o__#",
  "#__CC___CC_#___~~~~~___________________#",
  "#__CC___CC_#___________######D#####____#",
  "#__________#___________#,,,,,,,,,,#____#",
  "#__________D_____o_____D,CC,p,,CC,D____#",
  "#__BBBBBB__#___________#,CC,,,,CC,#____#",
  "#__________#___________#,,,,,,,,,,#EEEE#",
  "########################################"
 ]
};
