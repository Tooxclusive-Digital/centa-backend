import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

/*
 * The guard reads permission keys. Routes name the permission they need, not
 * the roles that have it.
 */
describe('route guards', () => {
  const src = join(__dirname, '../../..');

  it('never relies on role metadata', () => {
    const controllers = readdirSync(src, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.controller.ts'))
      .map((file) => join(src, file));
    expect(controllers.length).toBeGreaterThan(50);
    const offenders = controllers.filter((file) =>
      /SetMetadata\(\s*['"]roles['"]/.test(readFileSync(file, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});
