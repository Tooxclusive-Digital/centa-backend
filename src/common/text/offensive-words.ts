import { BadRequestException } from '@nestjs/common';

/**
 * Words staff can't post in chats, comments and shoutouts: slurs, and abuse
 * aimed at someone. Milder swearing is left alone, and so is anything that's
 * also a name or a place in Nigeria (Kike, Paki), whatever it means elsewhere.
 */
const WORDS = [
  'fuck',
  'fuckin',
  'motherfuck',
  'motherfucker',
  'cunt',
  'bitch',
  'bastard',
  'asshole',
  'arsehole',
  'dickhead',
  'cocksucker',
  'whore',
  'slut',
  'slutty',
  'twat',
  'wanker',
  'pussy',
  'pussies',
  'faggot',
  'tranny',
  'nigger',
  'nigga',
  'niggaz',
  'wetback',
  'raghead',
  'retard',
  'retarded',
  'nyamiri',
  'nyanmiri',
  'ashewo',
  'ashawo',
  'olosho',
];

const PHRASES = [
  'kill yourself',
  'go and die',
  'omo ale',
  'ofe mmanu',
  'son of a bitch',
];

const ENDINGS = ['', 's', 'es', 'ed', 'er', 'ers', 'ing', 'in'];

const BLOCKED = new Set(
  WORDS.flatMap((word) => ENDINGS.map((ending) => word + ending)),
);

const LOOKALIKES: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
  $: 's',
  '!': 'i',
};

/** "Sh1rt" as people mean it: figures standing in for letters, put back. */
function asLetters(token: string) {
  // A figure is a figure: 455 isn't a word.
  if (!/\p{L}/u.test(token)) return token;
  return token.replace(/[013457@$!]/g, (c) => LOOKALIKES[c]);
}

/** A word as typed, and with stretched letters pulled in ("nooo"). */
function readings(token: string) {
  const inner = token.replace(/^[@$!]+|[@$!]+$/g, '');
  return [token, inner].flatMap((t) => {
    const word = asLetters(t);
    return [
      word,
      word.replace(/(\p{L})\1{2,}/gu, '$1'),
      word.replace(/(\p{L})\1{2,}/gu, '$1$1'),
    ];
  });
}

export function hasOffensiveWords(text: string): boolean {
  const tokens = text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}@$!]+/u)
    .filter(Boolean);
  if (tokens.some((t) => readings(t).some((word) => BLOCKED.has(word)))) {
    return true;
  }
  const line = ` ${tokens.map((t) => asLetters(t.replace(/[@$!]+$/, ''))).join(' ')} `;
  return PHRASES.some((phrase) => line.includes(` ${phrase} `));
}

/** Stops a post with a word that isn't allowed, and says so plainly. */
export function assertDecent(
  text: string | null | undefined,
  what = 'Your message',
) {
  if (text && hasOffensiveWords(text)) {
    throw new BadRequestException(
      `${what} has a word that isn’t allowed here. Please change it and try again.`,
    );
  }
}
