/** Level 2 — The Lobby — Velvet Welcome. Grid, props, lights, guards, targets and moments. Data only. */
export const level = {
  "id": 2,
  "name": "The Lobby — Velvet Welcome",
  "introHook": {
    "title": "Learn the patrols.",
    "sub": "Every floor has an unseen route to the EXIT."
  },
  "parSeconds": 180,
  "defaultFloor": ":",
  "ambient": {
    "color": "#f0d8b0",
    "level": 0.14
  },
  "props": {
    "A": {
      "name": "Reception desk",
      "short": "DESK",
      "height": "low"
    },
    "B": {
      "name": "Bar counter",
      "short": "BAR",
      "height": "tall"
    },
    "C": {
      "name": "Velvet sofa",
      "short": "SOFA",
      "height": "low"
    },
    "E": {
      "name": "Elevator bank",
      "short": "LIFT",
      "height": "tall"
    },
    "G": {
      "name": "Grand piano",
      "short": "PIANO",
      "height": "tall"
    },
    "H": {
      "name": "Luggage trolley",
      "short": "BAGS",
      "height": "low"
    }
  },
  "propNotes": [],
  "lights": [
    {
      "col": 9,
      "row": 7,
      "color": "#ffc48a",
      "radius": 6,
      "type": "chandelier",
      "flicker": false
    },
    {
      "col": 21,
      "row": 12,
      "color": "#ffc48a",
      "radius": 6,
      "type": "chandelier",
      "flicker": false
    },
    {
      "col": 31,
      "row": 16,
      "color": "#ffc48a",
      "radius": 6,
      "type": "chandelier",
      "flicker": false
    },
    {
      "col": 31,
      "row": 2,
      "color": "#ffc48a",
      "radius": 2.4,
      "type": "pendant",
      "flicker": false
    },
    {
      "col": 34,
      "row": 2,
      "color": "#ffc48a",
      "radius": 2.4,
      "type": "pendant",
      "flicker": false
    },
    {
      "col": 37,
      "row": 2,
      "color": "#ffc48a",
      "radius": 2.4,
      "type": "pendant",
      "flicker": false
    },
    {
      "col": 7,
      "row": 2,
      "color": "#ffc48a",
      "radius": 2.6,
      "type": "lamp",
      "flicker": false
    },
    {
      "col": 14,
      "row": 2,
      "color": "#ffc48a",
      "radius": 2.6,
      "type": "lamp",
      "flicker": false
    },
    {
      "col": 22,
      "row": 7,
      "color": "#7ee7ff",
      "radius": 3.5,
      "type": "underwater",
      "flicker": false
    },
    {
      "col": 1,
      "row": 17,
      "color": "#ffc48a",
      "radius": 2,
      "type": "lamp",
      "flicker": false,
      "dim": true
    },
    {
      "col": 38,
      "row": 17,
      "color": "#ffc48a",
      "radius": 2,
      "type": "lamp",
      "flicker": false,
      "dim": true
    },
    {
      "col": 12,
      "row": 20,
      "color": "#b7d4ff",
      "radius": 3.2,
      "type": "street",
      "flicker": false
    },
    {
      "col": 22,
      "row": 20,
      "color": "#b7d4ff",
      "radius": 3.2,
      "type": "street",
      "flicker": false
    },
    {
      "col": 32,
      "row": 20,
      "color": "#b7d4ff",
      "radius": 3.2,
      "type": "street",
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
          "col": 12,
          "row": 13,
          "wait": 3
        },
        {
          "col": 30,
          "row": 13,
          "wait": 3
        },
        {
          "col": 30,
          "row": 19,
          "wait": 3
        },
        {
          "col": 12,
          "row": 19,
          "wait": 3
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
          "col": 17,
          "row": 1,
          "wait": 0
        },
        {
          "col": 27,
          "row": 1,
          "wait": 0
        },
        {
          "col": 27,
          "row": 7,
          "wait": 0
        },
        {
          "col": 17,
          "row": 7,
          "wait": 0
        }
      ]
    },
    {
      "id": "mouse",
      "type": "bodyguard",
      "name": "Mouse",
      "facing": "south",
      "scan": 60,
      "route": [
        {
          "col": 30,
          "row": 4,
          "wait": 0
        }
      ],
      "note": "Spec (30,5) is a sofa; he stands on the floor just north."
    },
    {
      "id": "receptionist",
      "type": "staff",
      "name": "Receptionist",
      "facing": "north",
      "route": [
        {
          "col": 5,
          "row": 11,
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
          "col": 5,
          "row": 9,
          "wait": 8,
          "moment": "register"
        },
        {
          "col": 16,
          "row": 9,
          "wait": 0
        },
        {
          "col": 27,
          "row": 9,
          "wait": 0
        },
        {
          "col": 31,
          "row": 8,
          "wait": 0
        },
        {
          "col": 32,
          "row": 3,
          "wait": 7,
          "moment": "toast"
        }
      ]
    },
    {
      "id": "countess",
      "name": "The Countess",
      "facing": "west",
      "path": [
        {
          "col": 6,
          "row": 9,
          "wait": 0
        },
        {
          "col": 17,
          "row": 9,
          "wait": 0
        },
        {
          "col": 28,
          "row": 9,
          "wait": 0
        },
        {
          "col": 31,
          "row": 8,
          "wait": 0
        },
        {
          "col": 33,
          "row": 3,
          "wait": 7,
          "moment": "toast"
        }
      ]
    }
  ],
  "moments": [
    {
      "id": "register",
      "evidence": "E1",
      "label": "Mr. Bark signs",
      "col": 5,
      "row": 9,
      "period": 45,
      "duration": 8,
      "facing": "south",
      "actors": [
        "richard"
      ]
    },
    {
      "id": "toast",
      "evidence": "E2",
      "label": "Champagne toast",
      "col": 32,
      "row": 3,
      "period": 40,
      "duration": 7,
      "actors": [
        "richard",
        "countess"
      ]
    }
  ],
  "npcs": [
    {
      "id": "brenda",
      "name": "Brenda",
      "kind": "bride",
      "col": 11,
      "row": 3,
      "hiding": "plant"
    },
    {
      "id": "pianist",
      "name": "Pianist",
      "kind": "pianist",
      "col": 37,
      "row": 12
    },
    {
      "id": "pierre",
      "name": "Pierre",
      "kind": "bellhop",
      "reports": false,
      "pushes": "H",
      "path": [
        {
          "col": 8,
          "row": 13,
          "wait": 0
        },
        {
          "col": 18,
          "row": 16,
          "wait": 0
        },
        {
          "col": 30,
          "row": 16,
          "wait": 0
        },
        {
          "col": 20,
          "row": 19,
          "wait": 0
        },
        {
          "col": 8,
          "row": 19,
          "wait": 0
        }
      ]
    }
  ],
  "pickups": [],
  "maskers": [
    {
      "id": "fountain",
      "name": "Fountain",
      "kind": "fountain",
      "col": 21,
      "row": 9,
      "on": 1,
      "off": 0,
      "radius": 4,
      "constant": true
    },
    {
      "id": "piano",
      "name": "Grand piano",
      "kind": "piano",
      "col": 37,
      "row": 12,
      "on": 12,
      "off": 8,
      "radius": 7,
      "constant": false
    }
  ],
  "cctv": [
    {
      "id": "cam-atrium",
      "col": 1,
      "row": 9,
      "sweep": "east",
      "sweepHalf": 45,
      "period": 5,
      "cone": 40,
      "range": 9
    }
  ],
  "gags": [
    {
      "id": "brenda-veil",
      "label": "Veil in the fern",
      "col": 11,
      "row": 3,
      "period": 30,
      "duration": 4,
      "actor": "brenda"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "label": "Mr. Bark signs the register",
      "required": true
    },
    {
      "id": "E2",
      "label": "Champagne toast at the bar",
      "required": true
    }
  ],
  "triggers": [
    {
      "id": "brenda-fern",
      "on": "near-brenda"
    },
    {
      "id": "piano-mask",
      "on": "masker-on"
    },
    {
      "id": "marge-intro",
      "on": "see-marge"
    }
  ],
  "zones": [
    {
      "name": "LIBRARY",
      "col": 10,
      "row": 2
    },
    {
      "name": "ATRIUM",
      "col": 20,
      "row": 16
    },
    {
      "name": "BAR",
      "col": 34,
      "row": 4
    }
  ],
  "gadgets": {
    "coins": 3,
    "bug": false,
    "cameraLoop": true
  },
  "rows": [
    "########################################",
    "#EEEE#,,,,,,,,,,#:::::::::::#__________#",
    "#::::#,CC,,,,CC,#:::::::::::#__BBBBBB__#",
    "#::::D,CC,,p,CC,D:::::o:::::D__________#",
    "#::::#,,,,,,,,,,#:::::::::::#__________#",
    "#::::#####D######:::::::::::#_CC___CC__#",
    "#:::::::::::::::::::~~~~~:::#_CC___CC__#",
    "#::o:::::::::o::::::~~~~~:::#____p_____#",
    "#:::::::::::::::::::~~~~~:::###D########",
    "#::::::::::::::::::::M::::::::::::::::X#",
    "#::AAAAAAA:::::::::::::::::::::::::::::#",
    "#::A:::::A::::::o:::::::o:::::::::GGG::#",
    "#::A:::::A::::::::::::::::::::::::GGGM:#",
    "#::::::::::::::::::::::::::::::::::::::#",
    "#:::::::::::,,,,,,,,,,,,,,,,:::::::::::#",
    "#::p::::::::,CC,,,,,,,,,,CC,:::::::::p:#",
    "#:::::::::::,,,,,,,,,,,,,,,,::::HH:::::#",
    "#u::::::::::::::::::::::::::::::::::::u#",
    "#u:::o:::::::::o:::::::::o::::::::o:::u#",
    "#::::::::::::::::::::::::::::::::::::::#",
    "#:S::::::::::::::::::::::::::::::::::::#",
    "######gggggggggggggggggggggggggggg######"
  ]
};
