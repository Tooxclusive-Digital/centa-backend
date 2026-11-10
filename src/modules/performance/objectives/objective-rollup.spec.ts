import { rollupObjectives } from './objective-rollup';

describe('objective roll-up', () => {
  const objectives = [
    { id: 'company', parentId: null },
    { id: 'team', parentId: 'company' },
    { id: 'empty', parentId: 'company' },
  ];

  it('averages tasks, counting a team task once, and rolls up', () => {
    const result = rollupObjectives(objectives, [
      { id: 'a', objectiveId: 'team', sharedTaskId: 'shared', progress: 55 },
      { id: 'b', objectiveId: 'team', sharedTaskId: 'shared', progress: 55 },
      { id: 'c', objectiveId: 'team', sharedTaskId: null, progress: 15 },
    ]);
    expect(result.get('team')).toEqual({ progress: 35, taskCount: 2 });
    expect(result.get('company')).toEqual({ progress: 35, taskCount: 2 });
  });

  it('leaves an objective with no tasks without a score', () => {
    expect(rollupObjectives(objectives, []).get('empty')).toEqual({
      progress: null,
      taskCount: 0,
    });
  });

  it('survives a loop in the data', () => {
    const loop = [
      { id: 'x', parentId: 'y' },
      { id: 'y', parentId: 'x' },
    ];
    expect(() => rollupObjectives(loop, [])).not.toThrow();
  });
});
