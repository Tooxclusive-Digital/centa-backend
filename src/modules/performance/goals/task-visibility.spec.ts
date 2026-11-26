import { canSeeTask } from './task-visibility';

const viewer = {
  userId: 'u-viewer',
  employeeId: 'e-viewer',
  seesEveryone: false,
  inLine: false,
  isLineManager: false,
};

describe('task visibility', () => {
  it('shows Company tasks to anyone', () => {
    expect(
      canSeeTask({ visibility: 'company', employeeId: 'e-other' }, viewer),
    ).toBe(true);
  });

  it('shows Manager tasks only down the reporting line', () => {
    const task = { visibility: 'manager' as const, employeeId: 'e-report' };
    expect(canSeeTask(task, viewer)).toBe(false);
    expect(canSeeTask(task, { ...viewer, inLine: true })).toBe(true);
  });

  it('keeps Private tasks to the owner and HR', () => {
    const task = { visibility: 'private' as const, employeeId: 'e-report' };
    expect(canSeeTask(task, { ...viewer, inLine: true })).toBe(false);
    expect(canSeeTask(task, { ...viewer, seesEveryone: true })).toBe(true);
    expect(canSeeTask(task, { ...viewer, employeeId: 'e-report' })).toBe(true);
  });

  it('lets the line manager approve a private task', () => {
    const task = {
      visibility: 'private' as const,
      employeeId: 'e-report',
      status: 'pending_approval',
    };
    expect(canSeeTask(task, { ...viewer, isLineManager: true })).toBe(true);
  });

  it('always shows a task to whoever assigned it', () => {
    expect(
      canSeeTask(
        {
          visibility: 'private',
          employeeId: 'e-report',
          assignedBy: 'u-viewer',
        },
        viewer,
      ),
    ).toBe(true);
  });

  it('treats older tasks like Manager', () => {
    expect(
      canSeeTask(
        { visibility: null, employeeId: 'e-report' },
        { ...viewer, inLine: true },
      ),
    ).toBe(true);
    expect(
      canSeeTask({ visibility: null, employeeId: 'e-report' }, viewer),
    ).toBe(false);
  });
});
