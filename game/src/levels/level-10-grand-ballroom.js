/** Grand Ballroom — The Midnight Waltz. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 10,
 "name": "Grand Ballroom — The Midnight Waltz",
 "introHook": {
  "title": "Waltz between the columns.",
  "sub": "The orchestra covers your steps."
 },
 "parSeconds": 270,
 "defaultFloor": ":",
 "ambient": {
  "color": "#c9b8a0",
  "level": 0.12
 },
 "props": {
  "A": {
   "name": "Banquet table",
   "short": "BANQUET",
   "height": "low"
  },
  "B": {
   "name": "Orchestra riser",
   "short": "STAGE",
   "height": "tall"
  },
  "C": {
   "name": "Velvet chair",
   "short": "CHAIR",
   "height": "low"
  },
  "E": {
   "name": "Ballroom lift",
   "short": "LIFT",
   "height": "tall"
  },
  "G": {
   "name": "Grand piano",
   "short": "PIANO",
   "height": "tall"
  },
  "H": {
   "name": "Serving trolley",
   "short": "SERVICE",
   "height": "low"
  },
  "T": {
   "name": "Round table",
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
   "id": "mouse",
   "type": "bodyguard",
   "name": "Mouse",
   "facing": "east",
   "route": [
    {
     "col": 10,
     "row": 8,
     "wait": 2
    },
    {
     "col": 30,
     "row": 8,
     "wait": 2
    }
   ]
  },
  {
   "id": "moose",
   "type": "bodyguard",
   "name": "Moose",
   "facing": "west",
   "route": [
    {
     "col": 30,
     "row": 14,
     "wait": 2
    },
    {
     "col": 10,
     "row": 14,
     "wait": 2
    }
   ]
  },
  {
   "id": "sal",
   "type": "security",
   "name": "Ballroom Sal",
   "facing": "east",
   "route": [
    {
     "col": 20,
     "row": 6,
     "wait": 2
    },
    {
     "col": 20,
     "row": 16,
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
     "col": 5,
     "row": 18,
     "wait": 2
    },
    {
     "col": 35,
     "row": 18,
     "wait": 2
    }
   ]
  },
  {
   "id": "maestro",
   "type": "staff",
   "name": "Maestro",
   "facing": "east",
   "route": [
    {
     "col": 20,
     "row": 19,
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
   "id": "evidence-10-1",
   "evidence": "E1",
   "label": "The waltz handoff",
   "col": 14,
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
   "id": "evidence-10-2",
   "evidence": "E2",
   "label": "A dance-card secret",
   "col": 27,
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
   "name": "Orchestra swell",
   "kind": "orchestra",
   "col": 20,
   "row": 2,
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
   "label": "The waltz handoff",
   "required": true
  },
  {
   "id": "E2",
   "label": "A dance-card secret",
   "required": true
  }
 ],
 "triggers": [],
 "zones": [
  {
   "name": "DANCE FLOOR",
   "col": 20,
   "row": 11
  },
  {
   "name": "ORCHESTRA",
   "col": 20,
   "row": 18
  },
  {
   "name": "GALLERY",
   "col": 5,
   "row": 11
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": false,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#::::::::::::::::::::::::::::::::::::::#",
  "#dSdddddddddddddddddpddddddddddddddddXd#",
  "#dddpdddddddddddddddddddddddddddddddpdd#",
  "#####D########D############D#######D####",
  "#:::,::::::::,::::::::,::::::::,:::::::#",
  "#::,::::#:::,::::::::,::::::::,:#::::::#",
  "#:,:::::#::,o:::::::o:::::::o,::#::::::#",
  "#::CCC::#:,::::::::,::::::::,:::#:CCC,:#",
  "#::CCC::#,::::::::,::::::::,::::#:CCC::#",
  "#:::::::#:::TTT::,:::::::TTT::::#::,:::#",
  "#::::::,D:::::::,::::::::,::::::D:,::::#",
  "#:::::,:#::::::,::AAAA::,:::::::#,:::::#",
  "#::::,::#:::::,::::::::,::::::::#::::::#",
  "#:::,:::#::::,::::::::,::::::::,#::::::#",
  "#::,::::#:::o:::::::o,::::::o:,:#::::::#",
  "#:,:::::#::,::::::::,::::::::,::#::::::#",
  "#:::::::::,:::######D######:,::::::::,:#",
  "#::::::::,::::::BBBBBBBB:::,::::::::,::#",
  "#:::::::,::::::::,::::::::,::::::::,:::#",
  "#::::::::::::::::::::::::::::::::::::::#",
  "########################################"
 ]
};
