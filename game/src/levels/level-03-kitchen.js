/** Level 3 — Back of House — Kitchen & Laundry. Grid, props, lights, guards, targets and moments. Data only. */
export const level = {
  "id": 3,
  "name": "Back of House — Kitchen & Laundry",
  "introHook": {
    "title": "Steal a uniform.",
    "sub": "Staff never look twice — guards might."
  },
  "parSeconds": 210,
  "defaultFloor": "t",
  "ambient": {
    "color": "#c9d4dc",
    "level": 0.14
  },
  "props": {
    "A": {
      "name": "Prep counter",
      "short": "COUNTER",
      "height": "tall"
    },
    "B": {
      "name": "Walk-in fridge",
      "short": "FRIDGE",
      "height": "tall"
    },
    "C": {
      "name": "Washers",
      "short": "WASHERS",
      "height": "tall"
    },
    "H": {
      "name": "Shelving",
      "short": "SHELF",
      "height": "tall"
    }
  },
  "propNotes": [],
  "lights": [
    {
      "col": 6,
      "row": 3,
      "color": "#d5e4ff",
      "radius": 5,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 12,
      "row": 3,
      "color": "#d5e4ff",
      "radius": 5,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 6,
      "row": 9,
      "color": "#d5e4ff",
      "radius": 5,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 12,
      "row": 9,
      "color": "#d5e4ff",
      "radius": 5,
      "type": "fluorescent",
      "flicker": false
    },
    {
      "col": 13,
      "row": 2,
      "color": "#8ecbff",
      "radius": 2.4,
      "type": "fridge",
      "flicker": false
    },
    {
      "col": 25,
      "row": 3,
      "color": "#ffc48a",
      "radius": 3,
      "type": "lamp",
      "flicker": false
    },
    {
      "col": 34,
      "row": 6,
      "color": "#ffc48a",
      "radius": 3,
      "type": "lamp",
      "flicker": false
    },
    {
      "col": 35,
      "row": 13,
      "color": "#ffc48a",
      "radius": 2.2,
      "type": "lamp",
      "flicker": true,
      "broken": true
    },
    {
      "col": 26,
      "row": 13,
      "color": "#ffd8a8",
      "radius": 2,
      "type": "lamp",
      "flicker": false,
      "dim": true
    },
    {
      "col": 7,
      "row": 16,
      "color": "#ffd2a1",
      "radius": 4.8,
      "type": "chandelier",
      "flicker": false
    },
    {
      "col": 13,
      "row": 17,
      "color": "#ffd2a1",
      "radius": 4.6,
      "type": "chandelier",
      "flicker": false
    },
    {
      "col": 5,
      "row": 16,
      "color": "#ffb060",
      "radius": 2.2,
      "type": "candle",
      "flicker": false
    },
    {
      "col": 12,
      "row": 18,
      "color": "#ffb060",
      "radius": 2.2,
      "type": "candle",
      "flicker": false
    },
    {
      "col": 24,
      "row": 18,
      "color": "#ffd0c8",
      "radius": 2.4,
      "type": "emergency",
      "flicker": false,
      "dim": true
    },
    {
      "col": 30,
      "row": 18,
      "color": "#ffd0c8",
      "radius": 2.4,
      "type": "emergency",
      "flicker": false,
      "dim": true
    },
    {
      "col": 36,
      "row": 18,
      "color": "#ffd0c8",
      "radius": 2.4,
      "type": "emergency",
      "flicker": false,
      "dim": true
    }
  ],
  "guards": [
    {
      "id": "anton",
      "type": "staff",
      "name": "Chef Anton",
      "facing": "east",
      "route": [
        {
          "col": 3,
          "row": 4,
          "wait": 0
        },
        {
          "col": 12,
          "row": 4,
          "wait": 0
        },
        {
          "col": 12,
          "row": 8,
          "wait": 0
        },
        {
          "col": 3,
          "row": 8,
          "wait": 0
        }
      ]
    },
    {
      "id": "g1",
      "type": "security",
      "name": "Sal",
      "facing": "east",
      "route": [
        {
          "col": 22,
          "row": 4,
          "wait": 0
        },
        {
          "col": 37,
          "row": 4,
          "wait": 0
        },
        {
          "col": 37,
          "row": 9,
          "wait": 0
        },
        {
          "col": 22,
          "row": 9,
          "wait": 0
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
          "col": 20,
          "row": 17,
          "wait": 3
        },
        {
          "col": 36,
          "row": 17,
          "wait": 3
        }
      ]
    },
    {
      "id": "maid",
      "type": "staff",
      "name": "Maid",
      "facing": "east",
      "route": [
        {
          "col": 23,
          "row": 13,
          "wait": 0
        },
        {
          "col": 30,
          "row": 13,
          "wait": 0
        }
      ]
    },
    {
      "id": "moose",
      "type": "bodyguard",
      "name": "Moose",
      "facing": "east",
      "escort": "countess",
      "route": [
        {
          "col": 24,
          "row": 16,
          "wait": 0
        },
        {
          "col": 24,
          "row": 4,
          "wait": 8
        }
      ]
    }
  ],
  "targets": [
    {
      "id": "countess",
      "name": "The Countess",
      "facing": "east",
      "path": [
        {
          "col": 24,
          "row": 4,
          "wait": 0
        },
        {
          "col": 28,
          "row": 7,
          "wait": 8,
          "moment": "envelope"
        }
      ]
    },
    {
      "id": "nico",
      "name": "Nico Brass",
      "facing": "west",
      "path": [
        {
          "col": 34,
          "row": 7,
          "wait": 0
        },
        {
          "col": 29,
          "row": 7,
          "wait": 8,
          "moment": "envelope"
        }
      ]
    }
  ],
  "moments": [
    {
      "id": "ticket",
      "evidence": "E1",
      "label": "Room-service ticket",
      "static": true,
      "col": 9,
      "row": 7,
      "camera": {
        "maxTiles": 5
      }
    },
    {
      "id": "envelope",
      "evidence": "E2",
      "label": "Envelope handoff",
      "col": 28,
      "row": 7,
      "period": 45,
      "duration": 8,
      "actors": [
        "countess",
        "nico"
      ]
    }
  ],
  "npcs": [],
  "pickups": [
    {
      "id": "uniform",
      "kind": "uniform",
      "col": 30,
      "row": 6
    }
  ],
  "maskers": [
    {
      "id": "dishwasher",
      "name": "Dishwasher",
      "kind": "dishwasher",
      "col": 4,
      "row": 7,
      "on": 10,
      "off": 6,
      "radius": 7,
      "constant": false
    }
  ],
  "cctv": [
    {
      "id": "cam-laundry",
      "col": 20,
      "row": 11,
      "sweep": "south",
      "sweepHalf": 45,
      "period": 5,
      "cone": 40,
      "range": 9
    }
  ],
  "gags": [
    {
      "id": "anton-souffle",
      "label": "Anton cries into a soufflé",
      "col": 10,
      "row": 4,
      "period": 50,
      "duration": 6,
      "actor": "anton"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "label": "Suite 1201 room-service ticket",
      "required": true
    },
    {
      "id": "E2",
      "label": "Envelope handoff in the laundry",
      "required": true
    }
  ],
  "triggers": [
    {
      "id": "disguise",
      "on": "pickup-uniform"
    },
    {
      "id": "dishwasher-mask",
      "on": "masker-on"
    }
  ],
  "zones": [
    {
      "name": "KITCHEN",
      "col": 8,
      "row": 2
    },
    {
      "name": "LAUNDRY",
      "col": 30,
      "row": 4
    },
    {
      "name": "DINING",
      "col": 8,
      "row": 16
    }
  ],
  "gadgets": {
    "coins": 3,
    "bug": false,
    "cameraLoop": true
  },
  "rows": [
    "########################################",
    "#S=tttttttttt#BBBBBB#cccccccccccccccccc#",
    "#==ttttttttttDBBBBBB#cCCCCCCcccCCCCCCcc#",
    "#tttAAAAAAtttt#ttttt#cccccccccccccccccc#",
    "#tttttttttttttDttttDccccccccccccccccccl#",
    "#tttAAAAAAttttt#tttt#ccHHHHHccccHHHHHcc#",
    "#tttttttttttttt#tttt#cccccccccRcccccccc#",
    "#tttMttAAAAAAtttttttDcccccccccccccccccl#",
    "#tttttttttttttttttt#ccHHHHHccccHHHHHccc#",
    "#ttAAtttttttAAtttttt#cccccccccccccccccc#",
    "#ttAAtttttttAAttttttt#####D#######k#####",
    "#tttttttttttttttttttt#cccccccccc#tttttt#",
    "##########D#########t#ccwwwwwwcc#tttttt#",
    "#,,,,,,,,,,,,,,,,,,#tDccccYccccc#ttdttt#",
    "#,,,,,,,,,,,,,,,,,,#t#cccccccccc#tttttt#",
    "#,,,,,,,,,,,,,,,,,,#t######D#####tttttt#",
    "#,,,,,,,,,,,,,,,,,,Dttttttttttttttttttt#",
    "#,,,,,,,,,,,,,,,,,,#ttttttttttttttttttt#",
    "#,,,,,,,,,,,,,,,,,,#tttttttttttttttttXt#",
    "#,,,,,,,,,,,,,,,,,,#tttttdttttttttttttt#",
    "#,,,,,,,,,,,,,,,,,,#ttttttttttttttttttt#",
    "########################################"
  ]
};
