import { readTeamWeight, suggestedScore, taskScore } from './task-grading';

const solo = (rating: number | null, weight: number | null = null) => ({
  weight,
  isShared: false,
  rating,
  teamRating: null,
});
const shared = (rating: number | null, teamRating: number | null) => ({
  weight: null,
  isShared: true,
  rating,
  teamRating,
});

describe('task grading', () => {
  it('turns stars into a score out of 100', () => {
    expect(taskScore(solo(4), 50)).toBe(80);
    expect(taskScore(solo(null), 50)).toBeNull();
  });

  it('blends a shared task by the company split', () => {
    expect(taskScore(shared(4, 5), 50)).toBe(90);
    expect(taskScore(shared(4, 5), 80)).toBe(96);
  });

  it('lets one half of a shared task stand alone', () => {
    expect(taskScore(shared(4, null), 50)).toBe(80);
    expect(taskScore(shared(null, 5), 50)).toBe(100);
    expect(taskScore(shared(null, null), 50)).toBeNull();
  });

  it('averages by weight, or evenly if nothing is weighted', () => {
    expect(suggestedScore([solo(5, 30), solo(3, 10)], 50)).toBe(90);
    expect(suggestedScore([solo(5), solo(3)], 50)).toBe(80);
    expect(suggestedScore([solo(null)], 50)).toBeNull();
  });

  it('reads the team share safely', () => {
    expect(readTeamWeight(undefined)).toBe(50);
    expect(readTeamWeight('70')).toBe(70);
    expect(readTeamWeight(150)).toBe(100);
    expect(readTeamWeight('junk')).toBe(50);
  });
});
