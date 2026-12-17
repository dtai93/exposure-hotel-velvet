/** Level 6 — The Presidential Suite — Final Exposure. Grid, props, lights, guards, targets and moments. Data only. */
export const level = {
  "id": 6,
  "name": "The Presidential Suite — Final Exposure",
  "introHook": {
    "title": "One last exposure.",
    "sub": "Get the proof. Get out unseen."
  },
  "parSeconds": 270,
  "defaultFloor": "_",
  "ambient": {
    "color": "#9eb6d4",
    "level": 0.1
  },
  "props": {
    "A": {
      "name": "King bed",
      "short": "BED",
      "height": "low"
    },
    "B": {
      "name": "Marble bar",
      "short": "BAR",
      "height": "tall"
    },
    "C": {
      "name": "Sofa",
      "short": "SOFA",
      "height": "low"
    },
    "E": {
      "name": "Private elevator",
      "short": "LIFT",
      "height": "tall"
    },
    "G": {
      "name": "Grand piano",
      "short": "PIANO",
      "height": "tall"
    },
    "H": {
      "name": "Office desk",
      "short": "DESK",
      "height": "low"
    },
    "T": {
      "name": "Aquarium wall",
      "short": "AQUARIUM",
      "height": "tall"
    }
  },
  "propNotes": [],
  "lights": [
    {
      "col": 21,
      "row": 10,
      "color": "#3de2ff",
      "radius": 6,
      "type": "aquarium",
      "flicker": false
    },
    {
      "col": 25,
      "row": 14,
      "color": "#ffc48a",
      "radius": 7.2,
      "type": "chandelier",
      "flicker": false
    },
    {
      "col": 14,
      "row": 17,
      "color": "#ffcf8a",
      "radius": 6.6,
      "type": "chandelier",
      "flicker": false
    },
    {
      "col": 31,
      "row": 13,
      "color": "#d6ff8a",
      "radius": 2.5,
      "type": "banker",
      "flicker": false
    },
    {
      "col": 28,
      "row": 3,
      "color": "#ffc48a",
      "radius": 2.2,
      "type": "lamp",
      "flicker": false
    },
    {
      "col": 36,
      "row": 3,
      "color": "#ffc48a",
      "radius": 2.2,
      "type": "lamp",
      "flicker": false
    },
    {
      "col": 6,
      "row": 12,
      "color": "#ffc48a",
      "radius": 2.4,
      "type": "lamp",
      "flicker": false
    },
    {
      "col": 15,
      "row": 1,
      "color": "#ffc48a",
      "radius": 2.4,
      "type": "pendant",
      "flicker": false
    },
    {
      "col": 19,
      "row": 1,
      "color": "#ffc48a",
      "radius": 2.4,
      "type": "pendant",
      "flicker": false
    },
    {
      "col": 34,
      "row": 7,
      "color": "#9ec4ff",
      "radius": 3.5,
      "type": "city",
      "flicker": false
    },
    {
      "col": 10,
      "row": 18,
      "color": "#7ee0ff",
      "radius": 4,
      "type": "underwater",
      "flicker": false
    },
    {
      "col": 5,
      "row": 18,
      "color": "#7ee0ff",
      "radius": 4,
      "type": "underwater",
      "flicker": false
    },
    {
      "col": 38,
      "row": 20,
      "color": "#ff4040",
      "radius": 2.2,
      "type": "exit",
      "flicker": false
    }
  ],
  "guards": [
    {
      "id": "moose",
      "type": "bodyguard",
      "name": "Moose",
      "facing": "west",
      "scan": 60,
      "route": [
        {
          "col": 34,
          "row": 9,
          "wait": 0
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
          "col": 12,
          "row": 18,
          "wait": 0
        },
        {
          "col": 36,
          "row": 18,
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
          "col": 12,
          "row": 8,
          "wait": 0
        },
        {
          "col": 37,
          "row": 8,
          "wait": 0
        },
        {
          "col": 37,
          "row": 11,
          "wait": 0
        },
        {
          "col": 12,
          "row": 11,
          "wait": 0
        }
      ]
    },
    {
      "id": "nico",
      "type": "staff",
      "name": "Nico",
      "facing": "south",
      "cone": 70,
      "range": 6,
      "route": [
        {
          "col": 15,
          "row": 3,
          "wait": 0
        }
      ],
      "note": "Eats at the bar. Cone 70° / 6 tiles."
    },
    {
      "id": "butler",
      "type": "staff",
      "name": "Butler",
      "facing": "south",
      "route": [
        {
          "col": 2,
          "row": 8,
          "wait": 0
        },
        {
          "col": 8,
          "row": 14,
          "wait": 0
        }
      ]
    },
    {
      "id": "marge",
      "type": "marge",
      "name": "Marge",
      "facing": "south",
      "activeWhen": "alert>=1",
      "spawn": {
        "col": 2,
        "row": 2
      },
      "route": [
        {
          "col": 2,
          "row": 2,
          "wait": 0
        },
        {
          "col": 20,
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
      "facing": "south",
      "path": [
        {
          "col": 31,
          "row": 12,
          "wait": 9,
          "moment": "signing"
        }
      ]
    },
    {
      "id": "countess",
      "name": "The Countess",
      "facing": "west",
      "path": [
        {
          "col": 33,
          "row": 12,
          "wait": 9,
          "moment": "signing"
        },
        {
          "col": 17,
          "row": 3,
          "wait": 10,
          "moment": "licence"
        }
      ]
    }
  ],
  "moments": [
    {
      "id": "signing",
      "evidence": "E1",
      "label": "The signing",
      "col": 31,
      "row": 12,
      "period": 45,
      "duration": 9,
      "actors": [
        "richard",
        "countess"
      ],
      "bestFrom": {
        "cols": [
          31,
          31
        ],
        "rows": [
          16,
          19
        ]
      }
    },
    {
      "id": "licence",
      "evidence": "E2",
      "label": "Doris Pumphrey licence",
      "col": 17,
      "row": 3,
      "period": 40,
      "duration": 10,
      "camera": {
        "maxTiles": 5
      }
    }
  ],
  "npcs": [],
  "pickups": [
    {
      "id": "uniform",
      "kind": "uniform",
      "col": 4,
      "row": 2,
      "ifNoDisguise": true
    }
  ],
  "maskers": [
    {
      "id": "piano",
      "name": "Chopsticks",
      "kind": "piano",
      "col": 7,
      "row": 13,
      "on": 8,
      "off": 10,
      "radius": 7,
      "constant": false
    }
  ],
  "cctv": [
    {
      "id": "cam-suite",
      "col": 11,
      "row": 7,
      "sweep": "south-east",
      "sweepHalf": 45,
      "period": 5,
      "cone": 40,
      "range": 9
    }
  ],
  "gags": [],
  "evidence": [
    {
      "id": "E1",
      "label": "Richard signs the share transfer",
      "required": true
    },
    {
      "id": "E2",
      "label": "Doris Pumphrey, Toledo OH",
      "required": true
    }
  ],
  "triggers": [
    {
      "id": "countess-phone",
      "on": "near-bar"
    },
    {
      "id": "ending",
      "on": "exit"
    }
  ],
  "zones": [
    {
      "name": "BAR",
      "col": 16,
      "row": 4
    },
    {
      "name": "LIVING ROOM",
      "col": 22,
      "row": 15
    },
    {
      "name": "POOL",
      "col": 5,
      "row": 19
    }
  ],
  "gadgets": {
    "coins": 3,
    "bug": true,
    "cameraLoop": true
  },
  "elevator": {
    "col": 2,
    "row": 2,
    "note": "Private elevator. Marge enters here when the alert is at least 1."
  },
  "rows": [
    "########################################",
    "#S,,,,,,,,#:::::::::::::::#____________#",
    "#,,,,,,,,,#:::BBBBBBB:::::#__AAAAAA____#",
    "#,,w,,,,w,#:::::::::::::::#__AAAAAA____#",
    "#,,,,,,,,,D:::::::::::::::#__AAAAAA__w_#",
    "#,,,,,,,,,#:::::::o:::::::D____________#",
    "#####D#####:::::::::::::::#u__________u#",
    "#_________#####D###########gggggDgggggg#",
    "#__CCCC___#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#__C______D,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#__C___p__#,,,,,TTTTTTTTTT,,,,,,,,,,,,,#",
    "#_________#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#___GGG___#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#___GGGM__#,,,,,,,,,,,,,,,,,,,HHHH,,,,,#",
    "#_________D,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#_________#,,,,,,,CCCCCC,,,,,,,,,,,,,,,#",
    "#####D#####,,,,,,,C,,,,,,,,,,,,,,,,,,,,#",
    "#~~~~~~~~~g,,,,,,,,,,,,,,,,,,,,,,,,,,p,#",
    "#~~~~~~~~~g,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#~~~~~~~~~g,,,,,,,,,,,,,,,,,,,,,,,,,,,,#",
    "#~~~~~~~~~guu,,,,,,,,,,,,,,,,,,,,,,,,,X#",
    "########################################"
  ]
};
