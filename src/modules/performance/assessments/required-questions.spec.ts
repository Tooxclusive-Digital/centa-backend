import { hasAnswer, requiredQuestionsMessage } from './required-questions';

describe('required review questions', () => {
  it('treats empty editor markup as unanswered', () => {
    expect(hasAnswer('<p></p>')).toBe(false);
    expect(hasAnswer('<p>&nbsp;</p>')).toBe(false);
    expect(hasAnswer(null)).toBe(false);
    expect(hasAnswer('<p>Strong quarter</p>')).toBe(true);
    expect(hasAnswer(4)).toBe(true);
  });

  it('names up to three questions, then counts the rest', () => {
    expect(requiredQuestionsMessage(['A', 'B'])).toBe(
      'Answer the required questions first: “A”, “B”.',
    );
    expect(requiredQuestionsMessage(['A', 'B', 'C', 'D', 'E'])).toBe(
      'Answer the required questions first: “A”, “B”, “C” and 2 more.',
    );
  });
});
