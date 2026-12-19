/** Security Annex — Control. Original handcrafted layout; ghost route proven by tools/ghost-route-check.mjs. */

export const level = {
 "id": 15,
 "name": "Security Annex — Control",
 "introHook": {
  "title": "Every camera ends here.",
  "sub": "Two desks. One breaker. No alarms."
 },
 "parSeconds": 300,
 "defaultFloor": "_",
 "ambient": {
  "color": "#9eb0c4",
  "level": 0.1
 },
 "props": {
  "A": {
   "name": "Security desk",
   "short": "DESK",
   "height": "low"
  },
  "B": {
   "name": "Server rack",
   "short": "RACK",
   "height": "tall"
  },
  "C": {
   "name": "Monitor bench",
   "short": "BENCH",
   "height": "low"
  },
  "E": {
   "name": "Vault cage",
   "short": "CAGE",
   "height": "tall"
  },
  "G": {
   "name": "Breaker cabinet",
   "short": "BREAKER",
   "height": "tall"
  },
  "H": {
   "name": "Log trolley",
   "short": "LOGS",
   "height": "low"
  },
  "T": {
   "name": "Duty table",
   "short": "TABLE",
   "height": "low"
  }
 },
 "propNotes": [],
 "lights": [
  {
   "col": 19,
   "row": 2,
   "color": "#d7e6ff",
   "radius": 5,
   "type": "spot",
   "flicker": true
  },
  {
   "col": 7,
   "row": 4,
   "color": "#ffd27a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 19,
   "row": 4,
   "color": "#9ecbff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 25,
   "row": 4,
   "color": "#ffd27a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 7,
   "row": 6,
   "color": "#9ecbff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 16,
   "row": 6,
   "color": "#d7e6ff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 6,
   "color": "#9ecbff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 28,
   "row": 6,
   "color": "#ffd27a",
   "radius": 5,
   "type": "spot",
   "flicker": true
  },
  {
   "col": 7,
   "row": 8,
   "color": "#9ecbff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 22,
   "row": 8,
   "color": "#ffd27a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 34,
   "row": 10,
   "color": "#d7e6ff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 4,
   "row": 14,
   "color": "#ffd27a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 13,
   "row": 14,
   "color": "#9ecbff",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 19,
   "row": 14,
   "color": "#ffd27a",
   "radius": 5,
   "type": "pendant",
   "flicker": false
  },
  {
   "col": 25,
   "row": 14,
   "color": "#9ecbff",
   "radius": 5,
   "type": "spot",
   "flicker": true
  }
 ],
 "guards": [
  {
   "id": "dispatch",
   "type": "security",
   "name": "Dispatch",
   "facing": "east",
   "route": [
    {
     "col": 4,
     "row": 5,
     "wait": 2
    },
    {
     "col": 7,
     "row": 6,
     "wait": 2
    }
   ]
  },
  {
   "id": "breaker",
   "type": "bodyguard",
   "name": "Breaker",
   "facing": "north",
   "route": [
    {
     "col": 13,
     "row": 5,
     "wait": 2
    },
    {
     "col": 16,
     "row": 6,
     "wait": 2
    }
   ]
  },
  {
   "id": "vault",
   "type": "security",
   "name": "Vault",
   "facing": "west",
   "route": [
    {
     "col": 27,
     "row": 5,
     "wait": 2
    },
    {
     "col": 29,
     "row": 4,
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
     "col": 8,
     "row": 11,
     "wait": 2
    },
    {
     "col": 18,
     "row": 11,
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
     "col": 14,
     "row": 13,
     "wait": 2
    },
    {
     "col": 26,
     "row": 13,
     "wait": 2
    }
   ]
  },
  {
   "id": "monitor",
   "type": "staff",
   "name": "Monitor",
   "facing": "west",
   "route": [
    {
     "col": 6,
     "row": 13,
     "wait": 2
    },
    {
     "col": 10,
     "row": 11,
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
     "col": 6,
     "row": 5,
     "wait": 4
    },
    {
     "col": 15,
     "row": 5,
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
     "row": 6,
     "wait": 4
    },
    {
     "col": 26,
     "row": 5,
     "wait": 4
    }
   ]
  }
 ],
 "moments": [
  {
   "id": "evidence-15-1",
   "evidence": "E1",
   "label": "The master tape is pulled",
   "col": 8,
   "row": 15,
   "period": 45,
   "duration": 9,
   "static": true,
   "actors": [],
   "camera": {
    "maxTiles": 9
   }
  },
  {
   "id": "evidence-15-2",
   "evidence": "E2",
   "label": "A breaker is thrown",
   "col": 28,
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
   "name": "Server hum",
   "kind": "hum",
   "col": 20,
   "row": 19,
   "on": 11,
   "off": 6,
   "radius": 8,
   "constant": false
  }
 ],
 "cctv": [
  {
   "id": "cam-1",
   "col": 6,
   "row": 5,
   "sweep": "east",
   "sweepHalf": 26,
   "period": 9,
   "cone": 42,
   "range": 4.5
  },
  {
   "id": "cam-2",
   "col": 28,
   "row": 6,
   "sweep": "west",
   "sweepHalf": 22,
   "period": 8,
   "cone": 40,
   "range": 4.2
  }
 ],
 "gags": [],
 "evidence": [
  {
   "id": "E1",
   "label": "The master tape is pulled",
   "required": true
  },
  {
   "id": "E2",
   "label": "A breaker is thrown",
   "required": true
  }
 ],
 "triggers": [],
 "zones": [
  {
   "name": "CCTV HUB",
   "col": 8,
   "row": 5
  },
  {
   "name": "BREAKER HALL",
   "col": 18,
   "row": 11
  },
  {
   "name": "VAULT",
   "col": 30,
   "row": 5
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
  "#_#################____###############_#",
  "#_________#_______#_#__##______#_______#",
  "#___AAA___#__AAA____#__##_BBB__#__l____#",
  "#____w____________#_#__________#_EE____#",
  "#____HH___#_______#_#__##________EEo___#",
  "#_________#_______#_#__##______#_______#",
  "#_#####_######_####____#######_#######_#",
  "#______________________________________#",
  "#_####_########_#########_########_###_#",
  "#_____u________________________________#",
  "#_#######_#########_#########_########_#",
  "#___________TT__p______________________#",
  "#______###_________________###_________#",
  "#______#d#_________________#d#_________#",
  "#______#d#__________#______#d#_________#",
  "#______#d#_________#_#_____#d#_________#",
  "########D###########D#######D###########",
  "#dddddddddddddddddddddddddddddddddddddd#",
  "#dSdddddddddddddddddddddddddddddddddXdd#",
  "########################################"
 ]
};
