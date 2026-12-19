/** Jazz Cabaret — Backstage. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 13,
 "name": "Jazz Cabaret — Backstage",
 "introHook": {
  "title": "The quartet covers the shutter.",
  "sub": "Curtains, booths, one quiet aisle."
 },
 "parSeconds": 280,
 "defaultFloor": ":",
 "ambient": {
  "color": "#c47a78",
  "level": 0.11
 },
 "props": {
  "A": {
   "name": "Cabaret banquette",
   "short": "BOOTH",
   "height": "low"
  },
  "B": {
   "name": "Speaker stack",
   "short": "STACK",
   "height": "tall"
  },
  "C": {
   "name": "Velvet chair",
   "short": "CHAIR",
   "height": "low"
  },
  "E": {
   "name": "Backstage lift",
   "short": "LIFT",
   "height": "tall"
  },
  "G": {
   "name": "Grand piano",
   "short": "PIANO",
   "height": "tall"
  },
  "H": {
   "name": "Bar trolley",
   "short": "BAR",
   "height": "low"
  },
  "T": {
   "name": "Cocktail table",
   "short": "TABLE",
   "height": "low"
  }
 },
 "propNotes": [],
 "lights": [
  {
   "col": 4,
   "row": 2,
   "color": "#fff1c2",
   "radius": 5,
   "type": "spot",
   "flicker": true
  },
  {
   "col": 25,
   "row": 2,
   "color": "#ff7ab8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 4,
   "row": 4,
   "color": "#ffb35a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 4,
   "color": "#ff7ab8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 34,
   "row": 4,
   "color": "#ffb35a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 6,
   "color": "#fff1c2",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 16,
   "row": 8,
   "color": "#ffb35a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 31,
   "row": 8,
   "color": "#ff7ab8",
   "radius": 5,
   "type": "spot",
   "flicker": true
  },
  {
   "col": 10,
   "row": 10,
   "color": "#ffb35a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 25,
   "row": 10,
   "color": "#ff7ab8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 7,
   "row": 12,
   "color": "#fff1c2",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 12,
   "color": "#ff7ab8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 10,
   "row": 14,
   "color": "#ffb35a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 14,
   "color": "#ff7ab8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 34,
   "row": 14,
   "color": "#ffb35a",
   "radius": 5,
   "type": "spot",
   "flicker": true
  }
 ],
 "guards": [
  {
   "id": "quartet",
   "type": "security",
   "name": "Quartet",
   "facing": "east",
   "route": [
    {
     "col": 14,
     "row": 10,
     "wait": 2
    },
    {
     "col": 18,
     "row": 13,
     "wait": 2
    }
   ]
  },
  {
   "id": "mouse",
   "type": "bodyguard",
   "name": "Mouse",
   "facing": "south",
   "route": [
    {
     "col": 30,
     "row": 4,
     "wait": 2
    },
    {
     "col": 34,
     "row": 5,
     "wait": 2
    }
   ]
  },
  {
   "id": "velvet",
   "type": "security",
   "name": "Velvet",
   "facing": "west",
   "route": [
    {
     "col": 23,
     "row": 18,
     "wait": 2
    },
    {
     "col": 32,
     "row": 19,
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
     "col": 11,
     "row": 10,
     "wait": 2
    },
    {
     "col": 15,
     "row": 12,
     "wait": 2
    }
   ]
  },
  {
   "id": "marge",
   "type": "marge",
   "name": "Marge",
   "facing": "north",
   "route": [
    {
     "col": 10,
     "row": 17,
     "wait": 2
    },
    {
     "col": 13,
     "row": 18,
     "wait": 2
    }
   ]
  },
  {
   "id": "rigger",
   "type": "staff",
   "name": "Rigger",
   "facing": "west",
   "route": [
    {
     "col": 4,
     "row": 1,
     "wait": 2
    },
    {
     "col": 13,
     "row": 3,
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
     "col": 18,
     "row": 9,
     "wait": 4
    },
    {
     "col": 24,
     "row": 4,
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
     "col": 22,
     "row": 12,
     "wait": 4
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "evidence-13-1",
   "evidence": "E1",
   "label": "The toast behind the curtain",
   "col": 6,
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
   "id": "evidence-13-2",
   "evidence": "E2",
   "label": "A card passed in the booth",
   "col": 6,
   "row": 15,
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
   "name": "Brass quartet",
   "kind": "jazz",
   "col": 2,
   "row": 10,
   "on": 12,
   "off": 5,
   "radius": 8,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-1",
   "col": 22,
   "row": 5,
   "sweep": "south",
   "sweepHalf": 28,
   "period": 11,
   "cone": 44,
   "range": 5
  },
  {
   "id": "cam-2",
   "col": 30,
   "row": 17,
   "sweep": "west",
   "sweepHalf": 26,
   "period": 13,
   "cone": 42,
   "range": 5
  }
 ],
 "gags": [],
 "evidence": [
  {
   "id": "E1",
   "label": "The toast behind the curtain",
   "required": true
  },
  {
   "id": "E2",
   "label": "A card passed in the booth",
   "required": true
  }
 ],
 "triggers": [],
 "zones": [
  {
   "name": "STAGE",
   "col": 33,
   "row": 11
  },
  {
   "name": "BOOTH ROW",
   "col": 12,
   "row": 4
  },
  {
   "name": "BAR",
   "col": 31,
   "row": 18
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": true,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#dd#:::::::::::::::::::::::::::::::::::#",
  "#Sd#:::::########::::::::::::::::::::::#",
  "#dd#:::::#::w:::#::::#:::::::::::::::::#",
  "#dd#:::::#:CCC:::::o:#:::::::::::::::::#",
  "#dd#:::::#::::::#::::#:::::::::::::::::#",
  "#dd#####:#::::::#::::::::::######:####:#",
  "#ddDddd#:::::::::::::#:::::#:::::::::::#",
  "#dd#####::::::::::##:#:::::#::::::::l::#",
  "#dd#::::::::::::::::##::o::##::::::::::#",
  "#dd##::::::::::::::::###:::#::::GGG::::#",
  "#ddD:#:::::::::::::::#::###:::::GGG::::#",
  "#dd##::::::::::::::o:::::#:#:::::::::::#",
  "#dd#:::::::::::::::::#::#::#::::::TT:::#",
  "#dd#####:::::::::::::#:#:::#::::::::u::#",
  "#ddDddd#:::::::::::::#::o::#:::::::::::#",
  "#dd###########:####::#:::::####:######:#",
  "#dd#::::#::::::::::::::::::::::::::::::#",
  "#dd#::::#:TT:::::p:::#:::::::HHHH::::::#",
  "#dX#::::########:::::::::::::::::::::::#",
  "#dd#:::::::::::::::::::::::::::::::::::#",
  "########################################"
 ]
};
