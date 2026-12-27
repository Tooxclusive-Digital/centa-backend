import { AwsService } from 'src/common/aws/aws.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Two promises the forms make. Booking an interview sends the candidate the
 * email chosen for it, once. A restricted folder opens only for the roles,
 * departments and offices it was given, whoever made it, and the owner.
 */
describe('interview emails and restricted folders', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let owner: string;
  let hr: string;
  let hrUserId: string;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const company = await h.registerCompany('super_admin');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    owner = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, owner, run);
    await h.sql(
      `update company_locations set time_zone = 'Africa/Lagos', street = '12 Allen Avenue', city = 'Ikeja', state = 'Lagos', is_primary = true
       where company_id = $1`,
      [companyId],
    );
    hr = await as('ifeoma.nnaji', 'hr_manager');
    [{ id: hrUserId }] = await h.sql<{ id: string }>(
      'select id from users where email = $1',
      [emailOf('ifeoma.nnaji')],
    );
  });
  afterAll(() => h?.stop());

  const emailOf = (name: string) => `${name}@${run}.example.com`;

  /** Gives someone a role and signs them in. */
  async function as(name: string, role: string) {
    const password = 'Password123!';
    await h.sql(
      `update users set company_role_id = (select id from company_roles where company_id = $2 and name = $3),
         password = (select password from users where company_id = $2 and email like 'super_admin-%')
       where email = $1`,
      [emailOf(name), companyId, role],
    );
    return (await h.signIn(emailOf(name), password)).token!;
  }

  describe('interview emails', () => {
    const candidate = () => `ada.${run}@example.com`;
    let applicationId: string;
    let candidateId: string;
    let scorecardTemplateId: string;
    let templateId: string;

    beforeAll(async () => {
      const [job] = await h.sql<{ id: string }>(
        `insert into job_postings (company_id, created_by, title, job_type, employment_type)
         values ($1, $2, 'Driver', 'onsite', 'permanent') returning id`,
        [companyId, hrUserId],
      );
      [{ id: candidateId }] = await h.sql<{ id: string }>(
        `insert into candidates (full_name, email) values ('Ada Obi', $1) returning id`,
        [candidate()],
      );
      [{ id: applicationId }] = await h.sql<{ id: string }>(
        `insert into applications (job_id, candidate_id) values ($1, $2) returning id`,
        [job.id, candidateId],
      );
      [{ id: scorecardTemplateId }] = await h.sql<{ id: string }>(
        `insert into scorecard_templates (company_id, name) values ($1, 'Drivers') returning id`,
        [companyId],
      );
      [{ id: templateId }] = await h.sql<{ id: string }>(
        `insert into interview_email_templates (company_id, name, subject, body)
         values ($1, 'Invite', 'Your interview for {{jobTitle}}',
           'Hi {{candidateName}},' || chr(10) || chr(10) || '{{interviewDate}}, {{interviewTime}}' || chr(10) ||
           '{{interviewMode}}' || chr(10) || 'Link: {{meetingLink}}' || chr(10) || chr(10) || '{{recruiterName}}')
         returning id`,
        [companyId],
      );
    });

    const booking = (extra = {}) => ({
      applicationId,
      stage: 'tech',
      scheduledFor: '2027-01-14T09:00:00.000Z',
      durationMins: 45,
      interviewerIds: [hrUserId],
      scorecardTemplateId,
      emailTemplateId: templateId,
      mode: 'onsite',
      ...extra,
    });
    const messages = async () =>
      (
        await h.api('GET', `/api/candidates/${candidateId}/messages`, {
          token: hr,
        })
      ).json as { subject: string; body: string; status: string }[];

    it('sends the chosen email once, and again only when the interview moves', async () => {
      const booked = await h.api('POST', '/api/interviews/schedule', {
        token: hr,
        body: booking(),
      });
      expect(booked.status).toBe(201);
      expect(booked.data.candidateTold).toBe('email');
      const sent = await messages();
      expect(sent).toHaveLength(1);
      expect(sent[0]).toMatchObject({
        subject: 'Your interview for Driver',
        status: 'sent',
      });
      expect(sent[0].body).toBe(
        `Hi Ada Obi,

Thursday, 14 January 2027, 10:00 AM (Lagos time)
In person, 12 Allen Avenue, Ikeja, Lagos

Ifeoma Nnaji`,
      );
      expect(await h.emailsTo(candidate())).toHaveLength(1);

      const move = (body: object) =>
        h.api('PATCH', `/api/interviews/${booked.data.id}/reschedule`, {
          token: hr,
          body,
        });
      // A different length isn't worth an email.
      expect(
        (await move(booking({ durationMins: 60 }))).data.candidateTold,
      ).toBe('no');
      const moved = await move(
        booking({ scheduledFor: '2027-01-15T13:30:00.000Z' }),
      );
      expect(moved.data.candidateTold).toBe('email');
      const both = await messages();
      expect(both).toHaveLength(2);
      expect(both[0].body).toContain('Friday, 15 January 2027, 2:30 PM');
    });

    it('books without an email when none is chosen', async () => {
      const booked = await h.api('POST', '/api/interviews/schedule', {
        token: hr,
        body: booking({ emailTemplateId: undefined }),
      });
      expect(booked.status).toBe(201);
      expect(booked.data.candidateTold).toBe('no');
      expect(await messages()).toHaveLength(2);
    });
  });

  describe('restricted folders', () => {
    type Folder = { id: string; name: string; children: Folder[] };
    const names = (folders: Folder[]): string[] =>
      folders.flatMap((f) => [f.name, ...names(f.children)]);
    const seen = async (token: string) => {
      const res = await h.api('GET', '/api/documents/folders', { token });
      expect(res.status).toBe(200);
      return names(res.data);
    };
    const make = async (token: string, body: object) => {
      const res = await h.api('POST', '/api/documents/folders', {
        token,
        body: { parentId: null, ...body },
      });
      expect(res.status).toBe(201);
      return res.data.id as string;
    };
    let admin: string;
    const ids: Record<string, string> = {};

    beforeAll(async () => {
      admin = await as('chidi.nwosu', 'admin');
      const [role] = await h.sql<{ id: string }>(
        `select id from company_roles where company_id = $1 and name = 'admin'`,
        [companyId],
      );
      const [{ department_id: departmentId }] = await h.sql<{
        department_id: string;
      }>('select department_id from employees where email = $1', [
        emailOf('chidi.nwosu'),
      ]);
      ids.open = await make(owner, { name: 'Open' });
      ids.closed = await make(owner, {
        name: 'Closed',
        permissionControlled: true,
      });
      ids.inside = await make(owner, { name: 'Inside', parentId: ids.closed });
      ids.byRole = await make(owner, {
        name: 'By role',
        permissionControlled: true,
        roleIds: [role.id],
      });
      ids.byDepartment = await make(owner, {
        name: 'By department',
        permissionControlled: true,
        departmentIds: [departmentId],
      });
      jest
        .spyOn(AwsService.prototype, 'uploadPrivateFile')
        .mockResolvedValue(undefined as never);
    });

    it('show only to the people chosen, and the owner', async () => {
      const all = ['Open', 'Closed', 'Inside', 'By role', 'By department'];
      expect(await seen(owner)).toEqual(expect.arrayContaining(all));
      const theirs = await seen(admin);
      expect(theirs).toEqual(
        expect.arrayContaining(['Open', 'By role', 'By department']),
      );
      expect(theirs).not.toContain('Closed');
      expect(theirs).not.toContain('Inside');
      expect(await seen(hr)).not.toContain('By role');
    });

    it('stay shut when asked for directly', async () => {
      const calls: [string, string, object?][] = [
        ['GET', `/api/documents/folders/${ids.closed}`],
        ['GET', `/api/documents/folders/${ids.inside}`],
        ['PATCH', `/api/documents/folders/${ids.closed}`, { name: 'Mine now' }],
        ['DELETE', `/api/documents/folders/${ids.inside}`],
        [
          'POST',
          '/api/documents',
          {
            folderId: ids.closed,
            type: 'other',
            category: 'other',
            file: {
              name: 'a.txt',
              type: 'text/plain',
              base64: 'data:text/plain;base64,YQ==',
            },
          },
        ],
      ];
      for (const [method, path, body] of calls) {
        const res = await h.api(method, path, { token: admin, body });
        expect([method, path, res.status]).toEqual([method, path, 404]);
      }
      const [file] = await h.sql<{ id: string }>(
        `insert into company_files (company_id, folder_id, name, url, type, category)
         values ($1, $2, 'Plan.pdf', 'https://example.com/plan.pdf', 'pdf', 'other') returning id`,
        [companyId, ids.closed],
      );
      const res = await h.api('DELETE', `/api/documents/files/${file.id}`, {
        token: admin,
      });
      expect(res.status).toBe(404);
    });

    it('stay open to whoever made them, and keep their people on a rename', async () => {
      const mine = await make(admin, {
        name: 'Mine',
        permissionControlled: true,
      });
      expect(await seen(admin)).toContain('Mine');
      expect(await seen(hr)).not.toContain('Mine');
      const renamed = await h.api('PATCH', `/api/documents/folders/${mine}`, {
        token: admin,
        body: { name: 'Still mine' },
      });
      expect(renamed.status).toBe(200);

      await h.api('PATCH', `/api/documents/folders/${ids.byRole}`, {
        token: owner,
        body: { name: 'By role, renamed' },
      });
      expect(await seen(admin)).toContain('By role, renamed');
      expect(await seen(hr)).not.toContain('By role, renamed');
    });
  });
});
