/** Helipad Deck — Rooftop Departure. Handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 11,
 "name": "Helipad Deck — Rooftop Departure",
 "introHook": {
  "title": "Open sky, open sightlines.",
  "sub": "Wind covers a quiet crossing."
 },
 "parSeconds": 240,
 "defaultFloor": "c",
 "ambient": {
  "color": "#e7c9a0",
  "level": 0.12
 },
 "props": {
  "A": {
   "name": "Cargo crate",
   "short": "CRATE",
   "height": "low"
  },
  "B": {
   "name": "Fuel cabinet",
   "short": "FUEL",
   "height": "low"
  },
  "E": {
   "name": "Roof lift",
   "short": "LIFT",
   "height": "tall"
  },
  "H": {
   "name": "Baggage trolley",
   "short": "BAGS",
   "height": "tall"
  }
 },
 "propNotes": [],
 "lights": [
  {
   "col": 37,
   "row": 6,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 33,
   "row": 6,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 29,
   "row": 6,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 25,
   "row": 6,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 21,
   "row": 6,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 17,
   "row": 6,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 13,
   "row": 6,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 9,
   "row": 6,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 5,
   "row": 6,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 1,
   "row": 6,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 37,
   "row": 18,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 33,
   "row": 18,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 29,
   "row": 18,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 25,
   "row": 18,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 21,
   "row": 18,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 17,
   "row": 18,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 13,
   "row": 18,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 9,
   "row": 18,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 5,
   "row": 18,
   "color": "#ffc48a",
   "radius": 3.1,
   "type": "sconce",
   "flicker": false,
   "dim": false
  },
  {
   "col": 1,
   "row": 18,
   "color": "#a86830",
   "radius": 2.1,
   "type": "sconce",
   "flicker": false,
   "dim": true
  },
  {
   "col": 15,
   "row": 11,
   "color": "#ffc48a",
   "radius": 5,
   "type": "chandelier",
   "flicker": false
  },
  {
   "col": 4,
   "row": 3,
   "color": "#fff0d0",
   "radius": 3.4,
   "type": "downlight",
   "flicker": false
  },
  {
   "col": 4,
   "row": 15,
   "color": "#fff0d0",
   "radius": 3.4,
   "type": "downlight",
   "flicker": false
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
   "id": "marge",
   "type": "marge",
   "name": "Deck Marge",
   "facing": "west",
   "route": [
    {
     "col": 37,
     "row": 6,
     "wait": 4
    },
    {
     "col": 2,
     "row": 6,
     "wait": 4
    }
   ]
  },
  {
   "id": "g2",
   "type": "security",
   "name": "Pad Sal",
   "facing": "west",
   "route": [
    {
     "col": 37,
     "row": 17,
     "wait": 0
    },
    {
     "col": 1,
     "row": 17,
     "wait": 0
    }
   ],
   "note": "Spec east end (37,17) is a plant."
  },
  {
   "id": "mouse",
   "type": "bodyguard",
   "name": "Mouse",
   "facing": "east",
   "scan": 60,
   "route": [
    {
     "col": 13,
     "row": 12,
     "wait": 0
    }
   ],
   "note": "Spec (24,12) is the suite pool; he stands on the rim."
  },
  {
   "id": "maid",
   "type": "staff",
   "name": "Ground Crew",
   "facing": "west",
   "pushes": "B",
   "route": [
    {
     "col": 37,
     "row": 16,
     "wait": 0
    },
    {
     "col": 7,
     "row": 16,
     "wait": 0
    }
   ]
  }
 ],
 "targets": [
  {
   "id": "victoria",
   "name": "Victoria Sterling",
   "facing": "east",
   "path": [
    {
     "col": 4,
     "row": 3,
     "wait": 0
    },
    {
     "col": 4,
     "row": 6,
     "wait": 0
    },
    {
     "col": 16,
     "row": 7,
     "wait": 8,
     "moment": "handshake-f11"
    }
   ]
  },
  {
   "id": "countess",
   "name": "The Countess",
   "facing": "north",
   "path": [
    {
     "col": 11,
     "row": 12,
     "wait": 0
    },
    {
     "col": 16,
     "row": 9,
     "wait": 8,
     "moment": "handshake-f11"
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "handshake-f11",
   "evidence": "E1",
   "label": "The departure handshake",
   "col": 16,
   "row": 8,
   "period": 50,
   "duration": 8,
   "actors": [
    "victoria",
    "countess"
   ]
  },
  {
   "id": "manifest-f11",
   "evidence": "E2",
   "label": "A manifest changes hands",
   "col": 16,
   "row": 8,
   "period": 55,
   "duration": 8,
   "actors": [],
   "static": true
  }
 ],
 "npcs": [
  {
   "id": "hollis",
   "name": "Mr. Hollis",
   "kind": "sleepwalker",
   "path": [
    {
     "col": 34,
     "row": 18,
     "wait": 0
    },
    {
     "col": 9,
     "row": 18,
     "wait": 0
    },
    {
     "col": 9,
     "row": 15,
     "wait": 0
    },
    {
     "col": 34,
     "row": 15,
     "wait": 0
    }
   ],
   "pocket": "keycard"
  }
 ],
 "pickups": [
  {
   "id": "uniform",
   "kind": "uniform",
   "col": 36,
   "row": 1,
   "ifNoDisguise": true
  }
 ],
 "maskers": [
  {
   "id": "theme-masker",
   "name": "Idling rotor",
   "kind": "rotor",
   "col": 16,
   "row": 8,
   "on": 10,
   "off": 6,
   "radius": 6,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-east",
   "col": 2,
   "row": 5,
   "sweep": "east",
   "sweepHalf": 45,
   "period": 5,
   "cone": 40,
   "range": 9
  },
  {
   "id": "cam-west",
   "col": 38,
   "row": 15,
   "sweep": "west",
   "sweepHalf": 45,
   "period": 5,
   "cone": 40,
   "range": 9
  }
 ],
 "gags": [
  {
   "id": "hollis-ice",
   "label": "Hollis talks to the ice machine",
   "col": 5,
   "row": 10,
   "period": 55,
   "duration": 6,
   "actor": "hollis"
  }
 ],
 "evidence": [
  {
   "id": "E1",
   "label": "The departure handshake",
   "required": true
  },
  {
   "id": "E2",
   "label": "A manifest changes hands",
   "required": true
  }
 ],
 "triggers": [
  {
   "id": "bug-intro",
   "on": "level-start"
  },
  {
   "id": "hollis-geese",
   "on": "hollis-bump"
  }
 ],
 "zones": [
  {
   "name": "HELIPAD",
   "col": 31,
   "row": 2
  },
  {
   "name": "FUEL STORE",
   "col": 13,
   "row": 10
  },
  {
   "name": "ROOF LIFT",
   "col": 23,
   "row": 17
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": true,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#,,EEEE#_______#_______#_______#,,,,,,S#",
  "#,,,,,,#____w__#__w____#____w__#,,,,,,,#",
  "#,,,,,,#_______#_______#_______#,,,,,,,#",
  "#,,,,,,#####D#######D#######D###,,,,,,,#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
  "#,,p,,,,,,,A,,,,,,,A,,,,,,,A,,,,,,,,p,,#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
  "#,,#####D#######k#######D#######D#######",
  "#,,#HHH#_______________#_______#_______#",
  "#,,,,,,#_______________#__w____#____w__#",
  "#,,,,,,#_______~~~~____#_______#_______#",
  "#,,,,,,D_______~~~~____#_______#_______#",
  "#,,,,,,#_______________#_______#_______#",
  "#,,,,,,##u____________u#####D#######D###",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
  "#,,,,,B,,,,,,,,,,,,,,,,,,,,,,,,,,B,,,,,#",
  "#,p,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,p,,,#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
  "#X,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
  "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
  "########################################"
 ]
};
