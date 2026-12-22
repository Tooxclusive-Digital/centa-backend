import { BadRequestException } from '@nestjs/common';

import { assertDecent, hasOffensiveWords } from './offensive-words';

describe('hasOffensiveWords', () => {
  it.each([
    'You are a bitch',
    'BASTARD!',
    'what a b1tch',
    'fuuuuck this',
    'You wh0re.',
    'stop fucking about',
    'olosho',
    'just kill yourself!',
    'Omo ale, come here',
  ])('stops “%s”', (text) => {
    expect(hasOffensiveWords(text)).toBe(true);
  });

  it.each([
    'Kike and Paki are on the late shift',
    'The office is in Scunthorpe',
    'This printer is damn slow',
    'Please assess the class before 5',
    'Room 455, floor 1',
    'He killed it at the pitch today!',
    'See you @ 7, bring $50',
    '',
  ])('lets “%s” through', (text) => {
    expect(hasOffensiveWords(text)).toBe(false);
  });

  it('says what to change', () => {
    expect(() => assertDecent('you bastard', 'Your comment')).toThrow(
      BadRequestException,
    );
    expect(() => assertDecent(undefined)).not.toThrow();
  });
});
