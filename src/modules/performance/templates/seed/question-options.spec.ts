import { cleanQuestionOptions, MAX_QUESTION_OPTIONS } from './question-options';

describe('dropdown question choices', () => {
  it('trims, drops blanks and drops repeats', () => {
    expect(cleanQuestionOptions([' Yes ', '', 'yes', 'No', 3])).toEqual([
      'Yes',
      'No',
    ]);
  });

  it('caps the number of choices', () => {
    const many = Array.from({ length: 30 }, (_, i) => `Choice ${i}`);
    expect(cleanQuestionOptions(many)).toHaveLength(MAX_QUESTION_OPTIONS);
  });

  it('gives no choices for anything else', () => {
    expect(cleanQuestionOptions(undefined)).toEqual([]);
    expect(cleanQuestionOptions('Yes, No')).toEqual([]);
  });
});
