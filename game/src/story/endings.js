/** Who gets the photos. Three endings, one credits line. */

export const CREDITS_LINE = 'No dogs, billionaires or fake countesses were harmed. One fern was emotionally compromised.';

export const ENDINGS = [
  {
    id: 'paid',
    stack: 'Deliver to Victoria',
    title: 'Paid, Not Proud',
    need: 'Always open. She paid for a scandal, not a conscience.',
    blurb: 'Victoria wins the divorce. The Countess vanishes with half the company. Ruby pays rent.',
    beats: [
      { who: 'victoria', name: 'VICTORIA', text: 'The papers are filed. You may invoice.', caption: 'The client gets exactly what she ordered.' },
      { who: 'ruby', name: 'RUBY', text: "Rent's paid. I feel like a raccoon in a nice coat.", caption: 'The Countess leaves with half of Barkley\'s Best.' },
      { who: 'tofu', name: 'TOFU', text: 'We did a crime-adjacent good deed. I think.', caption: 'Ruby keeps the lights on. Nobody keeps the fern.' },
    ],
  },
  {
    id: 'picture',
    stack: 'Expose the Countess',
    title: 'The Whole Picture',
    need: 'Needs the signing, the Toledo licence, and the handshake at 1207.',
    blurb: 'Doris is arrested at the elevator. Richard keeps the company and pays double.',
    beats: [
      { who: 'marge', name: 'MARGE', text: 'Doris Pumphrey, you are not a countess. Elevator\'s closed.', caption: 'The licence ends the accent.' },
      { who: 'richard', name: 'RICHARD', text: "You saved Barkley's Best! Here, have a lifetime supply!", caption: 'Victoria\'s scheme folds. The cheque does not.' },
      { who: 'ruby', name: 'RUBY', text: "I don't have a dog.", reply: 'RICHARD', replyText: 'Get a dog!', caption: 'They name the puppy Betsy II.' },
    ],
  },
  {
    id: 'snoop',
    stack: 'Sell to The Daily Snoop',
    title: 'Front Page',
    need: 'Always open. Journalism, loosely defined.',
    blurb: 'Everybody sues everybody. Tofu\'s podcast hits number one.',
    beats: [
      { who: 'tofu', name: 'TOFU', text: "We're famous!", caption: 'The van has a tip jar now.' },
      { who: 'ruby', name: 'RUBY', text: "We're SUED.", caption: 'So is the hotel. And the fern, emotionally.' },
      { who: 'victoria', name: 'VICTORIA', text: 'I wanted a divorce, not a broadsheet.', caption: 'KIBBLE KING IN THE DOG HOUSE' },
    ],
  },
];

export function endingById(id) {
  return ENDINGS.find((ending) => ending.id === id) || ENDINGS[0];
}

function hasShot(album, levelId, evidenceId) {
  return (album || []).some((photo) => photo.levelId === levelId && photo.evidenceId === evidenceId && (photo.stars || 0) >= 3);
}

/** B needs level 6's two shots and the level 5 handshake. A and C are always open. */
export function endingAvailability(save) {
  const album = save?.album || [];
  const picture = hasShot(album, 6, 'E1') && hasShot(album, 6, 'E2') && hasShot(album, 5, 'E1');
  return { paid: true, picture, snoop: true };
}

export const SHOWCASE_ALBUM = [
  { levelId: 1, evidenceId: 'E1', label: 'Licence plate KIBBLE-1', caption: 'his real name', stars: 5, kind: 'plate', twist: true },
  { levelId: 1, evidenceId: 'E2', label: 'Hand kiss at the elevator', caption: 'manners, billionaire', stars: 4, kind: 'kiss' },
  { levelId: 2, evidenceId: 'E1', label: 'Mr. Bark signs the register', caption: 'he signed it', stars: 5, kind: 'sign', twist: true },
  { levelId: 2, evidenceId: 'fern', label: 'Veil in the fern', caption: 'the fern sees all', stars: 5, kind: 'fern', gag: true },
  { levelId: 3, evidenceId: 'E2', label: 'Envelope in the laundry', caption: 'hush money', stars: 4, kind: 'envelope', twist: true },
  { levelId: 4, evidenceId: 'E1', label: 'Hand-holding in the hot tub', caption: 'not swimming', stars: 5, kind: 'tub' },
  { levelId: 5, evidenceId: 'E1', label: 'Handshake at room 1207', caption: 'the other client', stars: 4, kind: 'shake', twist: true },
  { levelId: 6, evidenceId: 'E1', label: 'Richard signs the share transfer', caption: 'the whole company', stars: 5, kind: 'sign', twist: true },
  { levelId: 6, evidenceId: 'E2', label: 'Doris Pumphrey, Toledo OH', caption: 'not Monaco', stars: 5, kind: 'licence', twist: true },
];
