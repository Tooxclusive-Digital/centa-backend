import { competencyHeatmap } from './competency-heatmap';

describe('competency heatmap', () => {
  it('counts each person once per competency, at their average level', () => {
    const result = competencyHeatmap([
      { employeeId: 'a', competency: 'Teamwork', rating: 4 },
      { employeeId: 'a', competency: 'Teamwork', rating: 5 },
      { employeeId: 'b', competency: 'Teamwork', rating: 2 },
      { employeeId: 'b', competency: 'Leadership', rating: 3 },
    ]);
    expect(result).toEqual({
      Teamwork: { 'Level 5': 1, 'Level 2': 1 },
      Leadership: { 'Level 3': 1 },
    });
  });

  it('names levels when the company has them', () => {
    const names = new Map([[3, 'Proficient']]);
    expect(
      competencyHeatmap(
        [{ employeeId: 'a', competency: 'Skills', rating: 3 }],
        names,
      ),
    ).toEqual({ Skills: { Proficient: 1 } });
  });

  it('ignores answers that are not ratings', () => {
    expect(
      competencyHeatmap([
        { employeeId: 'a', competency: 'Skills', rating: Number('great') },
      ]),
    ).toEqual({});
  });
});
