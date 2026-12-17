/** Level 5 — VIP Corridor — The Velvet Mile. Grid, props, lights, guards, targets and moments. Data only. */
export const level = {
  "id": 5,
  "name": "VIP Corridor — The Velvet Mile",
  "introHook": {
    "title": "Bug a door.",
    "sub": "Hear the plan before they move."
  },
  "parSeconds": 240,
  "defaultFloor": ",",
  "ambient": {
    "color": "#e7c9a0",
    "level": 0.12
  },
  "props": {
    "A": {
      "name": "Console table",
      "short": "CONSOLE",
      "height": "low"
    },
    "B": {
      "name": "Service cart",
      "short": "CART",
      "height": "low"
    },
    "E": {
      "name": "VIP elevator",
      "short": "LIFT",
      "height": "tall"
    },
    "H": {
      "name": "Ice machine",
      "short": "ICE",
      "height": "tall"
    }
  },
  "propNotes": [],
  "lights": [
    {
      "col": 2,
      "row": 6,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 6,
      "row": 6,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 10,
      "row": 6,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 14,
      "row": 6,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 18,
      "row": 6,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 22,
      "row": 6,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 26,
      "row": 6,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 30,
      "row": 6,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 34,
      "row": 6,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 38,
      "row": 6,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 2,
      "row": 18,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 6,
      "row": 18,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 10,
      "row": 18,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 14,
      "row": 18,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 18,
      "row": 18,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 22,
      "row": 18,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 26,
      "row": 18,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 30,
      "row": 18,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 34,
      "row": 18,
      "color": "#ffc48a",
      "radius": 3.1,
      "type": "sconce",
      "flicker": false,
      "dim": false
    },
    {
      "col": 38,
      "row": 18,
      "color": "#a86830",
      "radius": 2.1,
      "type": "sconce",
      "flicker": false,
      "dim": true
    },
    {
      "col": 24,
      "row": 11,
      "color": "#ffc48a",
      "radius": 5,
      "type": "chandelier",
      "flicker": false
    },
    {
      "col": 35,
      "row": 3,
      "color": "#fff0d0",
      "radius": 3.4,
      "type": "downlight",
      "flicker": false
    },
    {
      "col": 35,
      "row": 15,
      "color": "#fff0d0",
      "radius": 3.4,
      "type": "downlight",
      "flicker": false
    },
    {
      "col": 38,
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
      "name": "Marge",
      "facing": "east",
      "route": [
        {
          "col": 2,
          "row": 6,
          "wait": 4
        },
        {
          "col": 37,
          "row": 6,
          "wait": 4
        }
      ]
    },
    {
      "id": "g2",
      "type": "security",
      "name": "Sal",
      "facing": "east",
      "route": [
        {
          "col": 2,
          "row": 17,
          "wait": 0
        },
        {
          "col": 38,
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
      "facing": "west",
      "scan": 60,
      "route": [
        {
          "col": 26,
          "row": 12,
          "wait": 0
        }
      ],
      "note": "Spec (24,12) is the suite pool; he stands on the rim."
    },
    {
      "id": "maid",
      "type": "staff",
      "name": "Maid",
      "facing": "east",
      "pushes": "B",
      "route": [
        {
          "col": 2,
          "row": 16,
          "wait": 0
        },
        {
          "col": 32,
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
      "facing": "west",
      "path": [
        {
          "col": 35,
          "row": 3,
          "wait": 0
        },
        {
          "col": 35,
          "row": 6,
          "wait": 0
        },
        {
          "col": 23,
          "row": 7,
          "wait": 8,
          "moment": "handshake"
        }
      ]
    },
    {
      "id": "countess",
      "name": "The Countess",
      "facing": "north",
      "path": [
        {
          "col": 28,
          "row": 12,
          "wait": 0
        },
        {
          "col": 23,
          "row": 9,
          "wait": 8,
          "moment": "handshake"
        }
      ]
    }
  ],
  "moments": [
    {
      "id": "handshake",
      "evidence": "E1",
      "label": "Secret handshake",
      "col": 23,
      "row": 8,
      "period": 50,
      "duration": 8,
      "actors": [
        "victoria",
        "countess"
      ]
    },
    {
      "id": "audio",
      "evidence": "AUDIO",
      "label": "Bugged conversation",
      "optional": true,
      "col": 23,
      "row": 8,
      "doors": [
        {
          "col": 23,
          "row": 8
        },
        {
          "col": 32,
          "row": 12
        }
      ],
      "hearTiles": 8
    }
  ],
  "npcs": [
    {
      "id": "hollis",
      "name": "Mr. Hollis",
      "kind": "sleepwalker",
      "path": [
        {
          "col": 5,
          "row": 18,
          "wait": 0
        },
        {
          "col": 30,
          "row": 18,
          "wait": 0
        },
        {
          "col": 30,
          "row": 15,
          "wait": 0
        },
        {
          "col": 5,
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
      "col": 3,
      "row": 1,
      "ifNoDisguise": true
    }
  ],
  "maskers": [],
  "cctv": [
    {
      "id": "cam-east",
      "col": 37,
      "row": 5,
      "sweep": "west",
      "sweepHalf": 45,
      "period": 5,
      "cone": 40,
      "range": 9
    },
    {
      "id": "cam-west",
      "col": 1,
      "row": 15,
      "sweep": "east",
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
      "col": 34,
      "row": 10,
      "period": 55,
      "duration": 6,
      "actor": "hollis"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "label": "Handshake at room 1207",
      "required": true
    },
    {
      "id": "AUDIO",
      "label": "Bugged conversation",
      "required": false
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
      "name": "1201–1203",
      "col": 8,
      "row": 2
    },
    {
      "name": "SUITE 1207",
      "col": 26,
      "row": 10
    },
    {
      "name": "CORRIDOR",
      "col": 16,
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
    "#S,,,,,,#_______#_______#_______#EEEE,,#",
    "#,,,,,,,#__w____#____w__#__w____#,,,,,,#",
    "#,,,,,,,#_______#_______#_______#,,,,,,#",
    "#,,,,,,,###D#######D#######D#####,,,,,,#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#,,p,,,,,,,,A,,,,,,,A,,,,,,,A,,,,,,,p,,#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#######D#######D#######k#######D#####,,#",
    "#_______#_______#_______________#HHH#,,#",
    "#__w____#____w__#_______________#,,,,,,#",
    "#_______#_______#____~~~~_______#,,,,,,#",
    "#_______#_______#____~~~~_______D,,,,,,#",
    "#_______#_______#_______________#,,,,,,#",
    "###D#######D#####u____________u##,,,,,,#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#,,,,,B,,,,,,,,,,,,,,,,,,,,,,,,,,B,,,,,#",
    "#,,,p,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,p,#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,X#",
    "#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "########################################"
  ]
};
