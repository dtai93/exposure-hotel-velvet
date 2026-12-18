/** Helipad Deck — Rooftop Departure. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 11,
 "name": "Helipad Deck — Rooftop Departure",
 "introHook": {
  "title": "Open sky, open sightlines.",
  "sub": "Wind covers a quiet crossing."
 },
 "parSeconds": 300,
 "defaultFloor": "c",
 "ambient": {
  "color": "#c9b8a0",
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
   "height": "tall"
  },
  "C": {
   "name": "Deck bench",
   "short": "BENCH",
   "height": "low"
  },
  "E": {
   "name": "Roof lift",
   "short": "LIFT",
   "height": "tall"
  },
  "G": {
   "name": "Antenna housing",
   "short": "ANTENNA",
   "height": "tall"
  },
  "H": {
   "name": "Baggage trolley",
   "short": "BAGS",
   "height": "low"
  },
  "T": {
   "name": "Service table",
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
   "id": "marge",
   "type": "marge",
   "name": "Deck Marge",
   "facing": "east",
   "route": [
    {
     "col": 6,
     "row": 8,
     "wait": 2
    },
    {
     "col": 33,
     "row": 8,
     "wait": 2
    }
   ]
  },
  {
   "id": "sal",
   "type": "security",
   "name": "Pad Sal",
   "facing": "east",
   "route": [
    {
     "col": 14,
     "row": 13,
     "wait": 2
    },
    {
     "col": 28,
     "row": 13,
     "wait": 2
    },
    {
     "col": 28,
     "row": 16,
     "wait": 2
    },
    {
     "col": 14,
     "row": 16,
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
     "row": 12,
     "wait": 2
    }
   ]
  },
  {
   "id": "crew",
   "type": "staff",
   "name": "Ground Crew",
   "facing": "east",
   "route": [
    {
     "col": 8,
     "row": 15,
     "wait": 2
    },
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
   "id": "evidence-11-1",
   "evidence": "E1",
   "label": "The departure handshake",
   "col": 16,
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
   "id": "evidence-11-2",
   "evidence": "E2",
   "label": "A manifest changes hands",
   "col": 29,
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
   "name": "Idling rotor",
   "kind": "rotor",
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
  },
  {
   "id": "cam-2",
   "col": 1,
   "row": 2,
   "sweep": "east",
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
   "label": "The departure handshake",
   "required": true
  },
  {
   "id": "E2",
   "label": "A manifest changes hands",
   "required": true
  }
 ],
 "triggers": [],
 "zones": [
  {
   "name": "HELIPAD",
   "col": 20,
   "row": 9
  },
  {
   "name": "COMMS SHACK",
   "col": 34,
   "row": 4
  },
  {
   "name": "ROOF LIFT",
   "col": 5,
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
  "#ccccccccccccccccccccccccccccc#cccccccc#",
  "#cccccc=cccccccc=cccccccc=cccc#ccc=cccc#",
  "#ccccc=cccccccc=cccccccc=ccccc#cGGGGccc#",
  "#cccBBBBcccccc=cccccccc=ccccccDcGGGGccc#",
  "#cccBBBBccccc=cccccccc=ccccccc#=ccccccc#",
  "#cc=cccccccc=cccAAAAAAAAcccccc#cccccccc#",
  "#c=cccccccc=ccccAAAAAAAAccccc=####D#####",
  "#ccccccccc=cccccAAAAAAAAcccc=cccccccc=c#",
  "#cccccccc=ccccccAAAAAAAAccc=cccccccc=cc#",
  "#ccccccc=cccccccc=cccccccc=cccccccc=ccc#",
  "#c#####D#####ccc=cccccccc=cccccccc=cccc#",
  "#ccccc=ccccc#cc=ccccTTTc=cccccccc=ccccc#",
  "#ccccHHHHccc#c=cccccccc=cccccccc=cccccc#",
  "#ccc=cccccccD=cccccccc=cccccccc=ccccccc#",
  "#cc=cccccccc#cccccccc=cccccccc=ccCCCccc#",
  "#c=cccccccc=#ccccccc=cccccccc=ccccccccc#",
  "#####D##########D############D#####D####",
  "#dddpddddddddddddddddpddddddddddddddpdd#",
  "#dSddddddddddddddddddddddddddddddddddXd#",
  "#cccccccccccccccccccccccccccccccccccccc#",
  "########################################"
 ]
};
