/** Level 1 — P2 — Sublevel Shadows. Grid, props, lights, guards, targets and moments. Data only. */
export const level = {
  "id": 1,
  "name": "P2 — Sublevel Shadows",
  "introHook": {
    "title": "Shadows hide you.",
    "sub": "Light gives you away — stay in the dark."
  },
  "parSeconds": 150,
  "defaultFloor": "c",
  "ambient": {
    "color": "#8ea0b8",
    "level": 0.16
  },
  "props": {
    "A": {
      "name": "Parked car",
      "short": "CAR",
      "height": "tall"
    },
    "B": {
      "name": "Security booth",
      "short": "BOOTH",
      "height": "tall"
    },
    "C": {
      "name": "Crash barrier",
      "short": "BARRIER",
      "height": "low"
    },
    "E": {
      "name": "Elevator doors",
      "short": "LIFT",
      "height": "tall"
    }
  },
  "propNotes": [
    {
      "char": "A",
      "col": 29,
      "row": 10,
      "role": "limo",
      "label": "LIMO",
      "fill": "#f4f1ea",
      "plate": "KIBBLE-1"
    }
  ],
  "lights": [
    {
      "col": 6,
      "row": 4,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 14,
      "row": 4,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 22,
      "row": 4,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 6,
      "row": 9,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 14,
      "row": 9,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 22,
      "row": 9,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 6,
      "row": 14,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 14,
      "row": 14,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 30,
      "row": 14,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 6,
      "row": 19,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 22,
      "row": 19,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 30,
      "row": 19,
      "color": "#d5e4ff",
      "radius": 4,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 26,
      "row": 4,
      "color": "#d5e4ff",
      "radius": 1.5,
      "type": "fluorescent",
      "flicker": true,
      "broken": true
    },
    {
      "col": 37,
      "row": 4,
      "color": "#d5e4ff",
      "radius": 1.5,
      "type": "fluorescent",
      "flicker": true,
      "broken": true
    },
    {
      "col": 3,
      "row": 15,
      "color": "#d5e4ff",
      "radius": 1.5,
      "type": "fluorescent",
      "flicker": true,
      "broken": true
    },
    {
      "col": 37,
      "row": 18,
      "color": "#d5e4ff",
      "radius": 1.5,
      "type": "fluorescent",
      "flicker": true,
      "broken": true
    },
    {
      "col": 16,
      "row": 19,
      "color": "#d5e4ff",
      "radius": 1.5,
      "type": "fluorescent",
      "flicker": true,
      "broken": true
    },
    {
      "col": 3,
      "row": 12,
      "color": "#ffc48a",
      "radius": 2,
      "type": "lamp",
      "flicker": false
    },
    {
      "col": 32,
      "row": 2,
      "color": "#ffc48a",
      "radius": 3,
      "type": "downlight",
      "flicker": false
    },
    {
      "col": 36,
      "row": 4,
      "color": "#ffc48a",
      "radius": 3,
      "type": "downlight",
      "flicker": false
    },
    {
      "col": 33,
      "row": 10,
      "color": "#fff4d2",
      "radius": 5,
      "type": "headlight",
      "flicker": false,
      "cone": "east"
    },
    {
      "col": 33,
      "row": 11,
      "color": "#fff4d2",
      "radius": 5,
      "type": "headlight",
      "flicker": false,
      "cone": "east"
    },
    {
      "col": 38,
      "row": 2,
      "color": "#ff4040",
      "radius": 2.2,
      "type": "exit",
      "flicker": false
    }
  ],
  "guards": [
    {
      "id": "g1",
      "type": "security",
      "name": "Sal",
      "facing": "east",
      "route": [
        {
          "col": 8,
          "row": 8,
          "wait": 2
        },
        {
          "col": 26,
          "row": 8,
          "wait": 2
        },
        {
          "col": 26,
          "row": 13,
          "wait": 2
        },
        {
          "col": 8,
          "row": 13,
          "wait": 2
        }
      ]
    },
    {
      "id": "g2",
      "type": "security",
      "name": "Dee",
      "facing": "east",
      "route": [
        {
          "col": 6,
          "row": 15,
          "wait": 0
        },
        {
          "col": 34,
          "row": 15,
          "wait": 0
        },
        {
          "col": 34,
          "row": 19,
          "wait": 0
        },
        {
          "col": 6,
          "row": 19,
          "wait": 0
        }
      ]
    },
    {
      "id": "gus",
      "type": "seated",
      "name": "Gus",
      "facing": "east",
      "lookEvery": 8,
      "lookFor": 2.5,
      "route": [
        {
          "col": 3,
          "row": 11,
          "wait": 0
        }
      ]
    },
    {
      "id": "moose",
      "type": "bodyguard",
      "name": "Moose",
      "facing": "west",
      "turnPeriod": 6,
      "route": [
        {
          "col": 33,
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
      "facing": "north",
      "path": [
        {
          "col": 32,
          "row": 12,
          "wait": 0
        },
        {
          "col": 27,
          "row": 8,
          "wait": 0
        },
        {
          "col": 27,
          "row": 4,
          "wait": 0
        },
        {
          "col": 28,
          "row": 3,
          "wait": 0
        },
        {
          "col": 35,
          "row": 3,
          "wait": 0,
          "moment": "hand-kiss"
        },
        {
          "col": 37,
          "row": 1,
          "wait": 10,
          "enter": true
        }
      ],
      "respawn": {
        "col": 32,
        "row": 12
      }
    },
    {
      "id": "countess",
      "name": "The Countess",
      "facing": "north",
      "beside": "richard"
    }
  ],
  "moments": [
    {
      "id": "plate",
      "evidence": "E1",
      "label": "KIBBLE-1 plate",
      "static": true,
      "col": 29,
      "row": 10,
      "camera": {
        "maxTiles": 9,
        "withinDeg": 50,
        "from": "west"
      }
    },
    {
      "id": "hand-kiss",
      "evidence": "E2",
      "label": "Hand kiss",
      "col": 35,
      "row": 3,
      "period": 40,
      "duration": 8,
      "actors": [
        "richard",
        "countess"
      ],
      "bestFrom": {
        "cols": [
          34,
          37
        ],
        "rows": [
          7,
          9
        ]
      }
    }
  ],
  "npcs": [],
  "pickups": [
    {
      "id": "coins",
      "kind": "coins",
      "col": 38,
      "row": 8,
      "amount": 3
    }
  ],
  "maskers": [],
  "cctv": [
    {
      "id": "cam-north",
      "col": 20,
      "row": 1,
      "sweep": "south",
      "sweepHalf": 45,
      "period": 5,
      "cone": 40,
      "range": 9
    }
  ],
  "gags": [
    {
      "id": "gus-asleep",
      "label": "Gus asleep",
      "col": 3,
      "row": 11,
      "period": 60,
      "duration": 5,
      "actor": "gus"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "label": "Licence plate KIBBLE-1",
      "required": true
    },
    {
      "id": "E2",
      "label": "Hand kiss at the elevator",
      "required": true
    }
  ],
  "triggers": [
    {
      "id": "tutorial-move",
      "on": "start"
    },
    {
      "id": "tutorial-cone",
      "on": "first-cone"
    },
    {
      "id": "tutorial-dark",
      "on": "enter-shadow"
    },
    {
      "id": "tutorial-car",
      "on": "near-car"
    },
    {
      "id": "tutorial-camera",
      "on": "camera-ready"
    },
    {
      "id": "tutorial-noise",
      "on": "first-noise"
    },
    {
      "id": "tutorial-gus",
      "on": "see-gus"
    },
    {
      "id": "tutorial-plate",
      "on": "photo-e1"
    }
  ],
  "zones": [
    {
      "name": "GARAGE",
      "col": 18,
      "row": 8
    },
    {
      "name": "LIFT LOBBY",
      "col": 33,
      "row": 3
    }
  ],
  "gadgets": {
    "coins": 3,
    "bug": false,
    "cameraLoop": true
  },
  "rows": [
    "########################################",
    "#cccccccccc#cccccccccccccccc#ccccccccEE#",
    "#cAAAAccAAAAcccAAAAccAAAAccc#cccccccccX#",
    "#cAAAAccAAAAcccAAAAccAAAAcccDcccccccccc#",
    "#cccccccccc#ccccccccccccccdc#cccoccccdc#",
    "#ccccoccccc#cccccccocccccccc#cccccccccc#",
    "#cAAAAccAAAAcccAAAAccAAAAccc######gggg##",
    "#cAAAAccAAAAcccAAAAccAAAAcccccccccccccc#",
    "#cccccccccc#cccccccccccccccccccccccccc$#",
    "#ccccccocccDcccccccoccccccccccccocccccc#",
    "#BBBBBcccccccccccccccccccccccAAAAcccccc#",
    "#BcccDcccccccAAAAccAAAAccccccAAAAcccccc#",
    "#BcccBcccccccAAAAccAAAAcccccccccccccppc#",
    "#BBBBBccccccccccccccccccccccccccccccccc#",
    "#ccccccccccccccccCCCCCCCCcccccccccocccc#",
    "#ccdcccoccccccccccccccccccccccccccccccc#",
    "#cAAAAccAAAAcccAAAAccAAAAcccocccAAAAccc#",
    "#cAAAAccAAAAcccAAAAccAAAAcccccccAAAAccc#",
    "#ccccccccccccccccccccccccccccccccccccdc#",
    "#====cccccccccccdcccccccccccccccccccwwc#",
    "#S===cccccccccccccccccccccccccccccccccc#",
    "########################################"
  ]
};
