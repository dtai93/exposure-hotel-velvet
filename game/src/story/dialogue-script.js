/** Every spoken line from spec section 3, verbatim. Cutscenes, barks and the earpiece read this. */

function beat(speaker, who, text, narration = false) {
  return { speaker, who, text, narration };
}

export const PROLOGUE = {
  id: 'prologue',
  title: 'The Client',
  panels: [
    [beat('RUBY', 'ruby', "Three weeks behind on rent. My landlord now leaves notes in Comic Sans. That's how you know it's serious.", true)],
    [
      beat('VICTORIA', 'victoria', "Miss Vance. My husband Richard is 'at a dog-food conference' tonight. At the Hotel Velvet. Again."),
      beat('RUBY', 'ruby', 'Dog food conferences. Notoriously glamorous.'),
    ],
    [
      beat('VICTORIA', 'victoria', 'Photographs. Clear faces. Fifty thousand dollars.'),
      beat('RUBY', 'ruby', "For fifty grand I'll photograph his soul."),
    ],
    [
      beat('TOFU', 'tofu', 'Earpiece check. Can you hear me, Auntie Ruby? Blink twice if yes.'),
      beat('RUBY', 'ruby', "It's an earpiece, Tofu. Not a hostage video."),
    ],
  ],
};

export const LEVELS = {
  1: {
    title: 'P2 — Sublevel Shadows',
    intro: [
      beat('TOFU', 'tofu', "I'm in the hotel's camera system. And by 'in' I mean I can see the parking garage and one very bored guard doing sudoku."),
      beat('RUBY', 'ruby', "Richard's limo?"),
      beat('TOFU', 'tofu', 'White stretch, plate KIBBLE-1. Subtle king.'),
    ],
    outro: [
      beat('RUBY', 'ruby', 'Hand-kissing. In a parking garage. Very 1890s.'),
      beat('TOFU', 'tofu', "They're heading for the lobby. So are you. Try to look like someone who can afford it."),
    ],
  },
  2: {
    title: 'The Lobby — Velvet Welcome',
    intro: [
      beat('TOFU', 'tofu', "Lobby's packed. A pianist, a bar, a fountain, and — is that a bride hiding in a fern?"),
      beat('BRENDA', 'brenda', "I'm not here. I'm a fern. Ferns don't get married."),
      beat('RUBY', 'ruby', 'Respect.'),
    ],
    outro: [
      beat('RICHARD', 'richard', 'Valentina, you make me feel like a puppy at a park.'),
      beat('COUNTESS', 'countess', 'Darlink, you are ze biggest puppy.'),
      beat('RUBY', 'ruby', "I need a shower and it's not even midnight."),
    ],
  },
  3: {
    title: 'Back of House — Kitchen & Laundry',
    intro: [
      beat('TOFU', 'tofu', 'The room-service order for Suite 1201 just went to the kitchen. Champagne, oysters and… a dog bowl?'),
      beat('RUBY', 'ruby', "I'm going backstage. Find me a disguise."),
      beat('TOFU', 'tofu', 'Laundry room, east side. Housekeeping uniforms. Fashion!'),
    ],
    disguise: [
      beat('RUBY', 'ruby', "Burgundy really isn't my colour."),
      beat('TOFU', 'tofu', 'You look like a very suspicious grape.'),
    ],
    outro: [
      beat('RUBY', 'ruby', "'He signs tonight.' Signs what?"),
      beat('TOFU', 'tofu', "Plot twist energy. I'm getting goosebumps. Or it's the van's AC."),
    ],
  },
  4: {
    title: 'Rooftop Pool — Neon & Chlorine',
    intro: [
      beat('TOFU', 'tofu', "Rooftop party. A karaoke group has taken the DJ booth hostage. It's beautiful."),
      beat('BACHELORETTES', 'bachelorette', '♪ Total eclipse of the bar-t ♪'),
      beat('RUBY', 'ruby', "That's not the lyric."),
      beat('TOFU', 'tofu', 'It is now.'),
    ],
    outro: [
      beat('RUBY', 'ruby', "Share transfer. She's not after his heart. She's after his company."),
      beat('TOFU', 'tofu', "So Victoria's husband is getting scammed by his girlfriend. Do we… tell Victoria?"),
      beat('RUBY', 'ruby', "Let's find out what Victoria already knows."),
    ],
  },
  5: {
    title: 'VIP Corridor — The Velvet Mile',
    intro: [
      beat('TOFU', 'tofu', "Weird. Victoria Sterling just checked in. Room 1207. Under the name 'Not Victoria'."),
      beat('RUBY', 'ruby', "Our client. Who's supposedly at home crying into her pearls."),
    ],
    outro: [
      beat('RUBY', 'ruby', 'So Victoria hired the Countess to set Richard up. And the Countess is setting both of them up.'),
      beat('TOFU', 'tofu', 'This is better than my true-crime podcast. Wait, I should start a true-crime podcast.'),
    ],
  },
  6: {
    title: 'The Presidential Suite — Final Exposure',
    intro: [
      beat('TOFU', 'tofu', "Presidential Suite. Aquarium wall. Private piano. Richard's lawyer just left with a pen the size of a baguette."),
      beat('RUBY', 'ruby', "Then the contract's on the desk. Time for the money shot. The legal kind."),
    ],
    outro: [],
  },
};

/** Level 1 earpiece lessons. Each fires once, from the event named on the key. */
export const TUTORIAL = {
  start: 'WASD to move. Hold Shift to sneak — quieter, slower, very dramatic.',
  cone: "Red cones are eyeballs. Don't be in the eyeballs.",
  shadow: 'Shadows are your friend. Your only friend. Sorry.',
  car: "Cars block sight. Hide behind them like it's 1998 and you owe someone money.",
  camera: 'Hold right mouse to raise Betsy. Left click to shoot. More stars, more money.',
  noise: "Concrete's loud. Every step makes a ring — guards inside it will hear you.",
  gus: "That's Gus. Gus looks up from his sudoku every eight seconds. Gus has a system.",
  photo: "Ooh, four stars. The plate's crisp. Victoria's lawyer is going to frame that.",
};

export const BUG_INTRO = "Stick the bug on a door and I'll tell you who's coming out and where they'll walk. Spy stuff!";

export const BUG_CONVERSATION = [
  beat('VICTORIA', 'victoria', 'You were supposed to seduce him, not marry him into the company.'),
  beat('COUNTESS', 'countess', "Plans change, darlink. Tonight he signs Barkley's Best to my 'charity'."),
  beat('VICTORIA', 'victoria', 'And my divorce photos? I hired a PI for proof.'),
  beat('COUNTESS', 'countess', "Oh, honey, that's adorable. By morning there won't be a company left to divorce."),
];

export const NPC_LINES = {
  brenda: "I'm not here. I'm a fern. Ferns don't get married.",
  pierre: 'I see nothing. I am a bellhop of no eyes.',
  pianist: "This one's called 'Nocturne for a Nosy Night'.",
  marge: 'Someone parked in my spot. Someone will pay.',
  chef: 'WHO TOUCHED MY SOUFFLÉ? I will find you and I will… make you a very nice dinner, but ANGRILY.',
  nico: 'Mmf. Relax, cuz. He signs tonight.',
  mouse: 'Boss said nobody near the hot tub. That includes ducks. Especially ducks.',
  moose: '…Duck.',
  bachelorettes: '♪ Total eclipse of the bar-t ♪',
  hollis: 'Mother, the geese are in the stock market again…',
  hollisBump: 'Sir? SIR. Again with the geese?',
  countessPhone: "Yeah, Ma, I'll be home for Thanksgiving, I'm a Countess now.",
  richardTrust: 'Should I read it first? Nah. Trust is pawsome.',
  margeLock: 'Pruitt to all units: lock the floor. Nobody leaves this suite with a camera.',
  rubyLyric: "That's not the lyric.",
  tofuLyric: 'It is now.',
  rubyRespect: 'Respect.',
};

export const TOFU_WORLD = {
  piano: "Piano's on — your footsteps are basically invisible near it. Go go go.",
  marge: "That's Marge Pruitt, head of security. Her LinkedIn says 'I don't do mercy'.",
  dishwasher: "Dishwasher's roaring. Use it.",
  chorus: "Chorus incoming — they're SO loud, nobody can hear you for 6 seconds.",
  splash: "Did you just— okay, you're wet AND suspicious now.",
  disguise: "Burgundy really isn't my colour.",
  grape: 'You look like a very suspicious grape.',
  noEvidence: 'No evidence, no rent. Get the shot first.',
};

/** Guard barks. Callers must not repeat the same line back to back. */
export const GUARD_BARKS = {
  patrol: [
    'Quiet night.',
    "Who puts a fountain in a lobby? Rich people, that's who.",
    "My feet hurt in places I didn't know were feet.",
    'Eleven more hours. Eleven.',
    "Did I leave the stove on? I don't own a stove.",
  ],
  suspicious: [
    'Hm?',
    'Was that a trench coat?',
    'Someone there?',
    "Pierre, is that you? …No, Pierre's taller.",
  ],
  investigating: [
    'Checking it out.',
    'If this is a raccoon again…',
    'Coins? Who throws coins?',
  ],
  alert: [
    'HEY! Camera lady!',
    'Stop right there!',
    'Pruitt, we got a photographer!',
  ],
  radio: [
    'All units, intruder with a camera, north side.',
    'Copy, eyes open.',
  ],
  lostSight: [
    "Where'd she go?",
    'She was just here…',
  ],
  searching: [
    'Come out, come out.',
    "I know you're in here. Probably.",
    "I'm checking every plant. Every. Plant.",
  ],
  givingUp: [
    "Must've been the champagne.",
    'Nobody. Back to the route.',
    "I'm not paid enough for ghosts.",
  ],
  caught: [
    'Smile for MY camera.',
    'Gotcha, shutterbug.',
  ],
  coin: [
    'Ooh, a quarter.',
    'Free money? In THIS economy?',
  ],
  gus: [
    "Seven across: 'sneaky'… S-N-E-…",
    'Nothing ever happens in P2.',
  ],
};

/** Reactive earpiece lines. Throttled to one every six seconds. */
export const TOFU_REACT = {
  star: [
    "That's mostly elbow.",
    'Blurry. Like Bigfoot.',
    'Usable. Lawyer-acceptable.',
    'Crisp! Frame it.',
    'FIVE STARS. Pulitzer. Pulitzer!',
  ],
  flash: 'FLASH! Everyone saw that. Including space.',
  nearMiss: 'Ooh, that was close. My snack fell.',
  seen: 'They saw you! Break line of sight — hide, NOW!',
  lost: "You're clear. My heart rate is not.",
  disguiseBlown: "Moose is squinting at you. Moose doesn't squint at housekeeping.",
  evidence: "That's all the evidence. Fire stairs, go!",
  film: "Two shots left. Make them count. Or don't, I'm not your mom. Your mom's my grandma, it's complicated.",
};

export const ENDINGS = {
  prompt: 'Who gets the photos?',
  paid: {
    id: 'A',
    choice: 'Deliver to Victoria',
    title: 'Paid, Not Proud',
    lines: [beat('RUBY', 'ruby', "Rent's paid. I feel like a raccoon in a nice coat.")],
  },
  whole: {
    id: 'B',
    choice: 'Expose the Countess',
    title: 'The Whole Picture',
    needs: ['handshake', 'signing', 'licence'],
    bestWith: 'AUDIO',
    lines: [
      beat('RICHARD', 'richard', "You saved Barkley's Best! Here, have a lifetime supply!"),
      beat('RUBY', 'ruby', "I don't have a dog."),
      beat('RICHARD', 'richard', 'Get a dog!'),
    ],
  },
  snoop: {
    id: 'C',
    choice: 'Sell to The Daily Snoop',
    title: 'Front Page',
    headline: 'KIBBLE KING IN THE DOG HOUSE',
    lines: [
      beat('TOFU', 'tofu', "We're famous!"),
      beat('RUBY', 'ruby', "We're SUED."),
    ],
  },
  credits: 'No dogs, billionaires or fake countesses were harmed. One fern was emotionally compromised.',
};

/** Labels the story also prints on props and evidence, kept so the script owns section 3. */
export const STORY_LABELS = {
  register: 'Mr. Bark',
  ticket: "Suite 1201 — 2 glasses — 'NO DOG FOOD'",
  folder: "BARKLEY'S BEST — SHARE TRANSFER",
  audio: 'AUDIO',
  licence: 'DORIS PUMPHREY — TOLEDO, OH',
};

/** Next pool entry, skipping the one just used. Deterministic: no Math.random. */
export function pickFresh(pool, salt, lastIndex) {
  if (!pool?.length) return { text: '', index: -1 };
  let index = Math.abs(Math.floor(salt)) % pool.length;
  if (pool.length > 1 && index === lastIndex) index = (index + 1) % pool.length;
  return { text: pool[index], index };
}

/** Lines that name a place. Missing key means the line is safe on every floor. */
export const BARK_AREAS = {
  "Who puts a fountain in a lobby? Rich people, that's who.": [2],
  "Pierre, is that you? …No, Pierre's taller.": [2],
  "I'm checking every plant. Every. Plant.": [2, 6],
};

export function linesForLevel(pool, levelId) {
  const id = Number(levelId);
  return (pool || []).filter((text) => {
    const areas = BARK_AREAS[text];
    return !areas || areas.includes(id);
  });
}

export function barkBlocked(session, text) {
  if (!session || !text) return false;
  const now = session.time || 0;
  return (session.barkRecent || []).some((item) => item.text === text && now - item.at < 30);
}

export function rememberBark(session, text) {
  if (!session || !text) return;
  const now = session.time || 0;
  const list = (session.barkRecent || []).filter((item) => now - item.at < 30 && item.text !== text);
  list.push({ text, at: now });
  session.barkRecent = list;
}

/** Level-legal line that nobody has used in the last 30 seconds. */
export function pickBarkLine(pool, levelId, salt, lastText, session) {
  let open = linesForLevel(pool, levelId).filter((text) => !barkBlocked(session, text));
  if (open.length > 1 && lastText) open = open.filter((text) => text !== lastText);
  if (!open.length) return { text: '', index: -1 };
  return pickFresh(open, salt, -1);
}

function walk(value, out) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => walk(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => walk(item, out));
}

/** Flat list of every string in the script, for the verbatim check. */
export function allDialogueLines() {
  const out = [];
  walk({
    PROLOGUE, LEVELS, TUTORIAL, BUG_INTRO, BUG_CONVERSATION, NPC_LINES,
    TOFU_WORLD, GUARD_BARKS, TOFU_REACT, ENDINGS, STORY_LABELS,
  }, out);
  return out;
}

