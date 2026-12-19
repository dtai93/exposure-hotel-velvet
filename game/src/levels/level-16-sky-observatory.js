/** Sky Observatory — Atrium. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 16,
 "name": "Sky Observatory — Atrium",
 "introHook": {
  "title": "Dawn is a long diagonal.",
  "sub": "Telescopes, wind chimes, the last roof."
 },
 "parSeconds": 270,
 "defaultFloor": "=",
 "ambient": {
  "color": "#b7c7d6",
  "level": 0.14
 },
 "props": {
  "A": {
   "name": "Star chart",
   "short": "CHART",
   "height": "low"
  },
  "B": {
   "name": "Dome pier",
   "short": "PIER",
   "height": "tall"
  },
  "C": {
   "name": "Planter",
   "short": "PLANT",
   "height": "low"
  },
  "E": {
   "name": "Roof lift",
   "short": "LIFT",
   "height": "tall"
  },
  "G": {
   "name": "Telescope",
   "short": "SCOPE",
   "height": "tall"
  },
  "H": {
   "name": "Blanket chest",
   "short": "CHEST",
   "height": "low"
  },
  "T": {
   "name": "Observatory bench",
   "short": "BENCH",
   "height": "low"
  }
 },
 "propNotes": [],
 "lights": [
  {
   "col": 4,
   "row": 4,
   "color": "#f4fbff",
   "radius": 5,
   "type": "spot",
   "flicker": true
  },
  {
   "col": 19,
   "row": 4,
   "color": "#ffe7a8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 34,
   "row": 4,
   "color": "#d6ecff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 16,
   "row": 6,
   "color": "#ffe7a8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 31,
   "row": 6,
   "color": "#d6ecff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 10,
   "row": 8,
   "color": "#f4fbff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 8,
   "color": "#d6ecff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 34,
   "row": 8,
   "color": "#ffe7a8",
   "radius": 5,
   "type": "spot",
   "flicker": true
  },
  {
   "col": 13,
   "row": 10,
   "color": "#d6ecff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 28,
   "row": 10,
   "color": "#ffe7a8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 7,
   "row": 12,
   "color": "#f4fbff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 19,
   "row": 12,
   "color": "#ffe7a8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 31,
   "row": 12,
   "color": "#d6ecff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 14,
   "color": "#ffe7a8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 4,
   "row": 16,
   "color": "#d6ecff",
   "radius": 5,
   "type": "spot",
   "flicker": true
  }
 ],
 "guards": [
  {
   "id": "lens",
   "type": "security",
   "name": "Lens",
   "facing": "south",
   "route": [
    {
     "col": 1,
     "row": 4,
     "wait": 2
    },
    {
     "col": 6,
     "row": 6,
     "wait": 2
    }
   ]
  },
  {
   "id": "wind",
   "type": "bodyguard",
   "name": "Wind",
   "facing": "east",
   "route": [
    {
     "col": 16,
     "row": 11,
     "wait": 2
    },
    {
     "col": 20,
     "row": 15,
     "wait": 2
    }
   ]
  },
  {
   "id": "astronomer",
   "type": "security",
   "name": "Astronomer",
   "facing": "north",
   "route": [
    {
     "col": 24,
     "row": 15,
     "wait": 2
    },
    {
     "col": 28,
     "row": 17,
     "wait": 2
    }
   ]
  },
  {
   "id": "nico",
   "type": "staff",
   "name": "Nico",
   "facing": "west",
   "route": [
    {
     "col": 1,
     "row": 4,
     "wait": 2
    },
    {
     "col": 6,
     "row": 6,
     "wait": 2
    }
   ]
  },
  {
   "id": "marge",
   "type": "marge",
   "name": "Marge",
   "facing": "south",
   "route": [
    {
     "col": 10,
     "row": 10,
     "wait": 2
    },
    {
     "col": 14,
     "row": 12,
     "wait": 2
    }
   ]
  },
  {
   "id": "nightwatch",
   "type": "staff",
   "name": "Nightwatch",
   "facing": "east",
   "route": [
    {
     "col": 30,
     "row": 16,
     "wait": 2
    },
    {
     "col": 32,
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
   "facing": "east",
   "path": [
    {
     "col": 18,
     "row": 15,
     "wait": 4
    },
    {
     "col": 24,
     "row": 17,
     "wait": 4
    }
   ]
  },
  {
   "id": "countess",
   "name": "The Countess",
   "facing": "north",
   "path": [
    {
     "col": 26,
     "row": 9,
     "wait": 4
    },
    {
     "col": 20,
     "row": 7,
     "wait": 4
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "evidence-16-1",
   "evidence": "E1",
   "label": "The lens cap comes off",
   "col": 11,
   "row": 6,
   "period": 45,
   "duration": 9,
   "static": true,
   "actors": [],
   "camera": {
    "maxTiles": 9
   }
  },
  {
   "id": "evidence-16-2",
   "evidence": "E2",
   "label": "A chart is folded shut",
   "col": 29,
   "row": 6,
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
   "name": "Rooftop chimes",
   "kind": "chime",
   "col": 20,
   "row": 2,
   "on": 10,
   "off": 5,
   "radius": 9,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-1",
   "col": 8,
   "row": 10,
   "sweep": "east",
   "sweepHalf": 24,
   "period": 12,
   "cone": 40,
   "range": 4.4
  },
  {
   "id": "cam-2",
   "col": 26,
   "row": 15,
   "sweep": "south",
   "sweepHalf": 28,
   "period": 14,
   "cone": 44,
   "range": 5
  }
 ],
 "gags": [],
 "evidence": [
  {
   "id": "E1",
   "label": "The lens cap comes off",
   "required": true
  },
  {
   "id": "E2",
   "label": "A chart is folded shut",
   "required": true
  }
 ],
 "triggers": [],
 "zones": [
  {
   "name": "TELESCOPES",
   "col": 7,
   "row": 17
  },
  {
   "name": "DIAGONAL",
   "col": 22,
   "row": 14
  },
  {
   "name": "PARAPET",
   "col": 35,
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
  "#dddddddddddddddddddddddddddddddddddddd#",
  "#dSddddddddddddddddddddddddddddddddddXd#",
  "###########D########D########D##########",
  "#=========#d#======#d#======#d#========#",
  "#=========#d#======#=#======#d#========#",
  "#=========#d#=======#=======#d#========#",
  "#====##===###===============###========#",
  "#=======##=============================#",
  "#==========##==========================#",
  "#=============#CC======================#",
  "#================##=======u==========#=#",
  "#================o==##===========#gggg=#",
  "#=====================CC#========#g====#",
  "#==###=######=============##=#====g====#",
  "#======w====#============#===##===g=D==#",
  "#====GG==============#===o=====l##g====#",
  "#=======GG==#====#p===============g====#",
  "#===========##=========================#",
  "#========#==#===TT==TT==TT==TT=========#",
  "#======================================#",
  "########################################"
 ]
};
