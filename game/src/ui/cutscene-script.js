/** Comic pages for the prologue, the six intros and the six outros. Lines match the spec. */

function line(speaker, who, text, narration = false) {
  return { speaker, who, text, narration };
}

function page(id, kicker, title, panels) {
  return { id, kicker, title, panels };
}

const PROLOGUE = page('prologue', 'PROLOGUE', 'The Client', [
  {
    place: 'office', who: 'ruby',
    lines: [line('RUBY', 'ruby', "Three weeks behind on rent. My landlord now leaves notes in Comic Sans. That's how you know it's serious.", true)],
  },
  {
    place: 'doorway', who: 'victoria',
    lines: [
      line('VICTORIA', 'victoria', "Miss Vance. My husband Richard is 'at a dog-food conference' tonight. At the Hotel Velvet. Again."),
      line('RUBY', 'ruby', 'Dog food conferences. Notoriously glamorous.'),
    ],
  },
  {
    place: 'desk', who: 'victoria',
    lines: [
      line('VICTORIA', 'victoria', 'Photographs. Clear faces. Fifty thousand dollars.'),
      line('RUBY', 'ruby', "For fifty grand I'll photograph his soul."),
    ],
  },
  {
    place: 'van', who: 'tofu',
    lines: [
      line('TOFU', 'tofu', 'Earpiece check. Can you hear me, Auntie Ruby? Blink twice if yes.'),
      line('RUBY', 'ruby', "It's an earpiece, Tofu. Not a hostage video."),
    ],
  },
]);

const INTRO = {
  1: page('intro-1', 'LEVEL 1', 'P2 — Sublevel Shadows', [
    {
      place: 'parking', who: 'tofu',
      lines: [line('TOFU', 'tofu', "I'm in the hotel's camera system. And by 'in' I mean I can see the parking garage and one very bored guard doing sudoku.")],
    },
    {
      place: 'parking', who: 'ruby',
      lines: [
        line('RUBY', 'ruby', "Richard's limo?"),
        line('TOFU', 'tofu', 'White stretch, plate KIBBLE-1. Subtle king.'),
      ],
    },
  ]),
  2: page('intro-2', 'LEVEL 2', 'The Lobby — Velvet Welcome', [
    {
      place: 'lobby', who: 'tofu',
      lines: [line('TOFU', 'tofu', "Lobby's packed. A pianist, a bar, a fountain, and — is that a bride hiding in a fern?")],
    },
    {
      place: 'fern', who: 'brenda',
      lines: [line('BRENDA', 'brenda', "I'm not here. I'm a fern. Ferns don't get married.")],
    },
    {
      place: 'lobby', who: 'ruby',
      lines: [line('RUBY', 'ruby', 'Respect.')],
    },
  ]),
  3: page('intro-3', 'LEVEL 3', 'Back of House', [
    {
      place: 'kitchen', who: 'tofu',
      lines: [line('TOFU', 'tofu', 'The room-service order for Suite 1201 just went to the kitchen. Champagne, oysters and… a dog bowl?')],
    },
    {
      place: 'laundry', who: 'ruby',
      lines: [
        line('RUBY', 'ruby', "I'm going backstage. Find me a disguise."),
        line('TOFU', 'tofu', 'Laundry room, east side. Housekeeping uniforms. Fashion!'),
      ],
    },
  ]),
  4: page('intro-4', 'LEVEL 4', 'Neon & Chlorine', [
    {
      place: 'rooftop', who: 'tofu',
      lines: [line('TOFU', 'tofu', "Rooftop party. A karaoke group has taken the DJ booth hostage. It's beautiful.")],
    },
    {
      place: 'karaoke', who: 'bachelorette',
      lines: [line('BACHELORETTES', 'bachelorette', '♪ Total eclipse of the bar-t ♪')],
    },
    {
      place: 'rooftop', who: 'ruby',
      lines: [
        line('RUBY', 'ruby', "That's not the lyric."),
        line('TOFU', 'tofu', 'It is now.'),
      ],
    },
  ]),
  5: page('intro-5', 'LEVEL 5', 'The Velvet Mile', [
    {
      place: 'vip', who: 'tofu',
      lines: [line('TOFU', 'tofu', "Weird. Victoria Sterling just checked in. Room 1207. Under the name 'Not Victoria'.")],
    },
    {
      place: 'vip', who: 'ruby',
      lines: [line('RUBY', 'ruby', "Our client. Who's supposedly at home crying into her pearls.")],
    },
  ]),
  6: page('intro-6', 'LEVEL 6', 'Final Exposure', [
    {
      place: 'suite', who: 'tofu',
      lines: [line('TOFU', 'tofu', "Presidential Suite. Aquarium wall. Private piano. Richard's lawyer just left with a pen the size of a baguette.")],
    },
    {
      place: 'suite', who: 'ruby',
      lines: [line('RUBY', 'ruby', "Then the contract's on the desk. Time for the money shot. The legal kind.")],
    },
  ]),
};

const OUTRO = {
  1: page('outro-1', 'LEVEL 1', 'Upstairs', [
    {
      place: 'parking', who: 'ruby',
      lines: [line('RUBY', 'ruby', 'Hand-kissing. In a parking garage. Very 1890s.')],
    },
    {
      place: 'lobby', who: 'tofu',
      lines: [line('TOFU', 'tofu', "They're heading for the lobby. So are you. Try to look like someone who can afford it.")],
    },
  ]),
  2: page('outro-2', 'LEVEL 2', 'Not Even Midnight', [
    {
      place: 'lobby', who: 'richard',
      lines: [
        line('RICHARD', 'richard', 'Valentina, you make me feel like a puppy at a park.'),
        line('COUNTESS', 'countess', 'Darlink, you are ze biggest puppy.'),
      ],
    },
    {
      place: 'lobby', who: 'ruby',
      lines: [line('RUBY', 'ruby', "I need a shower and it's not even midnight.")],
    },
  ]),
  3: page('outro-3', 'LEVEL 3', 'He Signs Tonight', [
    {
      place: 'laundry', who: 'ruby',
      lines: [line('RUBY', 'ruby', "'He signs tonight.' Signs what?")],
    },
    {
      place: 'van', who: 'tofu',
      lines: [line('TOFU', 'tofu', "Plot twist energy. I'm getting goosebumps. Or it's the van's AC.")],
    },
  ]),
  4: page('outro-4', 'LEVEL 4', 'Not His Heart', [
    {
      place: 'rooftop', who: 'ruby',
      lines: [line('RUBY', 'ruby', "Share transfer. She's not after his heart. She's after his company.")],
    },
    {
      place: 'van', who: 'tofu',
      lines: [
        line('TOFU', 'tofu', "So Victoria's husband is getting scammed by his girlfriend. Do we… tell Victoria?"),
        line('RUBY', 'ruby', "Let's find out what Victoria already knows."),
      ],
    },
  ]),
  5: page('outro-5', 'LEVEL 5', 'Both of Them', [
    {
      place: 'vip', who: 'ruby',
      lines: [line('RUBY', 'ruby', 'So Victoria hired the Countess to set Richard up. And the Countess is setting both of them up.')],
    },
    {
      place: 'van', who: 'tofu',
      lines: [line('TOFU', 'tofu', 'This is better than my true-crime podcast. Wait, I should start a true-crime podcast.')],
    },
  ]),
  6: page('outro-6', 'LEVEL 6', 'Who Gets the Photos', [
    {
      place: 'suite', who: 'ruby',
      lines: [line('RUBY', 'ruby', 'Fire stairs. We made it out with the pictures.')],
    },
    {
      place: 'van', who: 'tofu',
      lines: [
        line('TOFU', 'tofu', 'So who gets them? Victoria, the truth, or the front page?'),
        line('RUBY', 'ruby', "Not in the stairwell. Let's look at what we've got."),
      ],
    },
  ]),
};

export function resolveCutscene(params) {
  if (!params) return PROLOGUE;
  if (params.scene === 'intro') return INTRO[params.levelId] || INTRO[1];
  if (params.scene === 'outro') return OUTRO[params.levelId] || OUTRO[1];
  return PROLOGUE;
}

export const FLOORS = [
  { id: 1, code: 'P2', name: 'P2 — Sublevel Shadows', blurb: 'Fluorescent light, a sudoku booth, one white limo.' },
  { id: 2, code: 'LB', name: 'The Lobby — Velvet Welcome', blurb: 'Marble, a piano, and a fern with a secret.' },
  { id: 3, code: 'BH', name: 'Back of House — Kitchen & Laundry', blurb: 'Steam, starch, and an angry soufflé.' },
  { id: 4, code: 'RF', name: 'Rooftop Pool — Neon & Chlorine', blurb: 'A hostage DJ booth and a glowing pool.' },
  { id: 5, code: 'VIP', name: 'VIP Corridor — The Velvet Mile', blurb: 'Brass sconces. Room 1207. Geese.' },
  { id: 6, code: 'PH', name: 'The Presidential Suite — Final Exposure', blurb: 'Aquarium glass and a very large pen.' },
  { id: 7, code: 'WC', name: 'Wine Cellar — Vintage Secrets', blurb: 'Barrel racks, shadow rows, dripping pipes.' },
  { id: 8, code: 'CS', name: 'Velvet Casino — High Rollers', blurb: 'Gaming tables and a slot-machine chorus.' },
  { id: 9, code: 'SP', name: 'Spa & Sauna — Steam & Silence', blurb: 'Steam vents, glass walls, wet tile.' },
  { id: 10, code: 'GB', name: 'Grand Ballroom — The Midnight Waltz', blurb: 'Columns, orchestra cover, two cameras.' },
  { id: 11, code: 'HP', name: 'Helipad Deck — Rooftop Departure', blurb: 'Open sightlines and an idling rotor.' },
  { id: 12, code: 'PV', name: 'Penthouse Vault — Final Ledger', blurb: 'A keycard, a keydoor, the final ledger.' },
  { id: 13, code: 'JC', name: 'Jazz Cabaret — Backstage', blurb: 'Velvet curtains, spotlights, a brass quartet.' },
  { id: 14, code: 'PR', name: 'Press Gallery — Darkroom', blurb: 'Red safelight, enlargers, the archive stacks.' },
  { id: 15, code: 'SA', name: 'Security Annex — Control', blurb: 'CCTV wall, breaker hall, the vault door.' },
  { id: 16, code: 'SK', name: 'Sky Observatory — Atrium', blurb: 'Glass roof, telescopes, wind on the parapet.' },
];
