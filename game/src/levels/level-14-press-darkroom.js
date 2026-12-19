/** Press Gallery — Darkroom. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 14,
 "name": "Press Gallery — Darkroom",
 "introHook": {
  "title": "The enlarger hides the click.",
  "sub": "Hang the print. Leave no shadow."
 },
 "parSeconds": 290,
 "defaultFloor": "c",
 "ambient": {
  "color": "#a89088",
  "level": 0.08
 },
 "props": {
  "A": {
   "name": "Print table",
   "short": "PRINT",
   "height": "low"
  },
  "B": {
   "name": "Archive stack",
   "short": "STACK",
   "height": "tall"
  },
  "C": {
   "name": "Gallery bench",
   "short": "BENCH",
   "height": "low"
  },
  "E": {
   "name": "Service lift",
   "short": "LIFT",
   "height": "tall"
  },
  "G": {
   "name": "Light table",
   "short": "LIGHT",
   "height": "tall"
  },
  "H": {
   "name": "File cart",
   "short": "FILES",
   "height": "low"
  },
  "T": {
   "name": "Enlarger bench",
   "short": "ENLARGE",
   "height": "low"
  }
 },
 "propNotes": [],
 "lights": [
  {
   "col": 19,
   "row": 2,
   "color": "#ffb0a0",
   "radius": 5,
   "type": "spot",
   "flicker": true
  },
  {
   "col": 28,
   "row": 2,
   "color": "#d8d2c8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 7,
   "row": 4,
   "color": "#ff5a5a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 28,
   "row": 4,
   "color": "#d8d2c8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 19,
   "row": 6,
   "color": "#ff5a5a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 31,
   "row": 6,
   "color": "#ffb0a0",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 34,
   "row": 8,
   "color": "#ff5a5a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 28,
   "row": 10,
   "color": "#d8d2c8",
   "radius": 5,
   "type": "spot",
   "flicker": true
  },
  {
   "col": 4,
   "row": 12,
   "color": "#ff5a5a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 19,
   "row": 12,
   "color": "#d8d2c8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 28,
   "row": 12,
   "color": "#ffb0a0",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 4,
   "row": 14,
   "color": "#d8d2c8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 14,
   "color": "#ff5a5a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 31,
   "row": 14,
   "color": "#d8d2c8",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 13,
   "row": 16,
   "color": "#ff5a5a",
   "radius": 5,
   "type": "spot",
   "flicker": true
  }
 ],
 "guards": [
  {
   "id": "developer",
   "type": "security",
   "name": "Developer",
   "facing": "east",
   "route": [
    {
     "col": 1,
     "row": 1,
     "wait": 2
    },
    {
     "col": 9,
     "row": 4,
     "wait": 2
    }
   ]
  },
  {
   "id": "shutter",
   "type": "bodyguard",
   "name": "Shutter",
   "facing": "south",
   "route": [
    {
     "col": 1,
     "row": 1,
     "wait": 2
    },
    {
     "col": 9,
     "row": 4,
     "wait": 2
    }
   ]
  },
  {
   "id": "archivist",
   "type": "security",
   "name": "Archivist",
   "facing": "north",
   "route": [
    {
     "col": 1,
     "row": 1,
     "wait": 2
    },
    {
     "col": 9,
     "row": 4,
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
     "col": 24,
     "row": 15,
     "wait": 2
    },
    {
     "col": 29,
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
     "col": 21,
     "row": 11,
     "wait": 2
    },
    {
     "col": 26,
     "row": 11,
     "wait": 2
    }
   ]
  },
  {
   "id": "copyboy",
   "type": "staff",
   "name": "Copyboy",
   "facing": "south",
   "route": [
    {
     "col": 8,
     "row": 8,
     "wait": 2
    },
    {
     "col": 13,
     "row": 9,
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
     "col": 22,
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
   "facing": "south",
   "path": [
    {
     "col": 25,
     "row": 14,
     "wait": 4
    },
    {
     "col": 21,
     "row": 16,
     "wait": 4
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "evidence-14-1",
   "evidence": "E1",
   "label": "The negative is swapped",
   "col": 33,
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
   "id": "evidence-14-2",
   "evidence": "E2",
   "label": "A caption changes hands",
   "col": 33,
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
   "name": "Enlarger click",
   "kind": "click",
   "col": 37,
   "row": 10,
   "on": 9,
   "off": 6,
   "radius": 7,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-1",
   "col": 8,
   "row": 5,
   "sweep": "south",
   "sweepHalf": 24,
   "period": 10,
   "cone": 40,
   "range": 4.5
  },
  {
   "id": "cam-2",
   "col": 24,
   "row": 12,
   "sweep": "west",
   "sweepHalf": 30,
   "period": 12,
   "cone": 46,
   "range": 5
  }
 ],
 "gags": [],
 "evidence": [
  {
   "id": "E1",
   "label": "The negative is swapped",
   "required": true
  },
  {
   "id": "E2",
   "label": "A caption changes hands",
   "required": true
  }
 ],
 "triggers": [],
 "zones": [
  {
   "name": "DARKROOM",
   "col": 8,
   "row": 5
  },
  {
   "name": "ARCHIVE",
   "col": 8,
   "row": 16
  },
  {
   "name": "GALLERY",
   "col": 26,
   "row": 11
  }
 ],
 "gadgets": {
  "coins": 3,
  "bug": true,
  "cameraLoop": true
 },
 "rows": [
  "########################################",
  "#ccccccccccccccccccccccccccccccccccc#dd#",
  "#c###############ccccccccccccccccccc#dS#",
  "#ccccccccccccccc#ccccccccccccccccccc#dd#",
  "#cccTTccccTTcccc#c####c#####c###cccc#dd#",
  "#cccccpccccccccccccc#ccccccccccc#####dd#",
  "#cc####c####c##c#ccc#cocccccccuc#dddDdd#",
  "#ccccccccccccccc#ccc#ccccccccccc#####dd#",
  "#cccBBBBcccccccc#cc#####c#####c###cc#dd#",
  "#ccccccccccccccc#ccc#ccccccccccccccc#dd#",
  "#c######c########ccc#ccAAAcccccccccc#dd#",
  "#ccccccccccccccccccc#ccccccccccocccc#dd#",
  "#cc#ccc#cccc#ccc#ccc#ccccccccccccccc#dd#",
  "#cc#cBc#cccc#cHc#c###c#####c#########dd#",
  "#cc#cBc#cccc#wHc#ccccccccccccccc#dddDdd#",
  "#ccccccccccccccc#coc#cccccCCCccc#####dd#",
  "#cc#ccc#cccc#ccccccc#cccccccccccccc##dd#",
  "#cc#ccc#cBBc#ccc#ccc#####c#####ccc#cDdd#",
  "#cc#ccc#cccc#ccc#ccccccccccclcccccc##dd#",
  "#cc#ccc#cccc#ccc#ccccccccccccccccccc#Xd#",
  "#ccccccccccccccccccccccccccccccccccc#dd#",
  "########################################"
 ]
};
