import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

import { startApp, type Harness } from './harness';

const inviteToken = (html: string | undefined) =>
  /\/invite\/([A-Za-z0-9_.-]+)/.exec(html ?? '')?.[1];

describe('inviting people from Settings', () => {
  let h: Harness;
  let hr: {
    email: string;
    password: string;
    companyId: string;
    userId: string;
  };
  let hrToken: string;
  const roleId = async (name: string, companyId = hr.companyId) =>
    (
      await h.sql<{ id: string }>(
        'select id from company_roles where company_id = $1 and name = $2',
        [companyId, name],
      )
    )[0].id;

  beforeAll(async () => {
    h = await startApp();
    hr = await h.registerCompany('hr_manager');
    hrToken = (await h.signIn(hr.email, hr.password)).token!;
  });
  afterAll(() => h?.stop());

  it('creates a working account: employee record, own password, set once', async () => {
    const email = `manager-${h.unique()}@example.test`;
    const invite = await h.api('POST', '/api/auth/invite', {
      token: hrToken,
      body: {
        email,
        name: 'Mira Manager',
        companyRoleId: await roleId('manager'),
      },
    });
    expect(invite.status).toBe(201);
    // The link only goes to the invitee's inbox.
    expect(JSON.stringify(invite.json)).not.toMatch(/eyJ/);

    const [email1] = await h.emailsTo(email);
    const token = inviteToken(email1?.html);
    expect(token).toBeDefined();

    expect((await h.api('POST', `/api/auth/invite/${token}`)).status).toBe(201);
    const [user] = await h.sql<{
      id: string;
      is_verified: boolean;
      password: string;
    }>('select id, is_verified, password from users where email = $1', [email]);
    expect(user.is_verified).toBe(false);
    expect(await bcrypt.compare('defaultPassword123', user.password)).toBe(
      false,
    );
    const employees = await h.sql(
      'select id from employees where user_id = $1',
      [user.id],
    );
    expect(employees.length).toBe(1);

    // Exactly what the dashboard's form sends.
    const body = {
      email,
      password: 'NewPass123!',
      password_confirmation: 'NewPass123!',
    };
    expect(
      (
        await h.api('POST', `/api/auth/invite-password-reset/${token}`, {
          body,
        })
      ).status,
    ).toBe(200);
    // The link can't set it again.
    expect(
      (
        await h.api('POST', `/api/auth/invite-password-reset/${token}`, {
          body: {
            ...body,
            password: 'Other1234!',
            password_confirmation: 'Other1234!',
          },
        })
      ).status,
    ).toBe(400);

    const session = await h.signIn(email, 'NewPass123!');
    expect(session.status).toBe(200);
    expect(session.user?.employeeId).toBe(employees[0].id);
  });

  it('accepts a link sent before this change', async () => {
    const email = `older-${h.unique()}@example.test`;
    const token = new JwtService({ secret: process.env.JWT_SECRET }).sign(
      {
        email,
        companyRoleId: await roleId('employee'),
        company_id: hr.companyId,
      },
      { expiresIn: '1h' },
    );
    expect((await h.api('POST', `/api/auth/invite/${token}`)).status).toBe(201);
    const [user] = await h.sql<{ id: string }>(
      'select id from users where email = $1',
      [email],
    );
    expect(
      (await h.sql('select id from employees where user_id = $1', [user.id]))
        .length,
    ).toBe(1);
  });

  it('takes the role by name, as the dashboard form sends it', async () => {
    const email = `byname-${h.unique()}@example.test`;
    const invite = await h.api('POST', '/api/auth/invite', {
      token: hrToken,
      body: { email, name: 'Ade Admin', role: 'admin' },
    });
    expect(invite.status).toBe(201);
    const token = inviteToken((await h.emailsTo(email))[0]?.html);
    expect((await h.api('POST', `/api/auth/invite/${token}`)).status).toBe(201);
    const [user] = await h.sql<{
      role: string;
      first_name: string;
      last_name: string;
    }>(
      `select r.name as role, u.first_name, u.last_name from users u
       join company_roles r on r.id = u.company_role_id where u.email = $1`,
      [email],
    );
    expect(user).toEqual({
      role: 'admin',
      first_name: 'Ade',
      last_name: 'Admin',
    });
    // Every login gets an employee record, admins included.
    const records = await h.sql(
      'select e.id from employees e join users u on u.id = e.user_id where u.email = $1',
      [email],
    );
    expect(records.length).toBe(1);

    const noRole = await h.api('POST', '/api/auth/invite', {
      token: hrToken,
      body: { email: `norole-${h.unique()}@example.test`, name: 'No Role' },
    });
    expect(noRole.status).toBe(400);
  });

  it('gives someone with an account the role at once, and old links change nothing', async () => {
    // A new person, invited as admin, sets up their account.
    const email = `promote-${h.unique()}@example.test`;
    await h.api('POST', '/api/auth/invite', {
      token: hrToken,
      body: { email, name: 'Pat Promoted', role: 'admin' },
    });
    const firstLink = inviteToken((await h.emailsTo(email))[0]?.html);
    await h.api('POST', `/api/auth/invite/${firstLink}`);
    await h.api('POST', `/api/auth/invite-password-reset/${firstLink}`, {
      body: {
        email,
        password: 'Promoted123!',
        password_confirmation: 'Promoted123!',
      },
    });
    const roleOf = async () =>
      (
        await h.sql<{ role: string }>(
          `select r.name as role from users u join company_roles r on r.id = u.company_role_id
           where u.email = $1`,
          [email],
        )
      )[0].role;
    expect(await roleOf()).toBe('admin');

    // Inviting them again to another role applies it straight away, and the
    // email links to sign-in, not to a new set-up link.
    const again = await h.api('POST', '/api/auth/invite', {
      token: hrToken,
      body: { email, name: 'Pat Promoted', role: 'hr_manager' },
    });
    expect(again.status).toBe(201);
    expect(again.data.existingAccount).toBe(true);
    expect(await roleOf()).toBe('hr_manager');
    const mails = await h.emailsTo(email);
    expect(mails[mails.length - 1].html).toContain('/login');
    expect(inviteToken(mails[mails.length - 1].html)).toBeUndefined();

    // Reopening the first link (admin) must not hand the old role back.
    expect((await h.api('POST', `/api/auth/invite/${firstLink}`)).status).toBe(
      201,
    );
    expect(await roleOf()).toBe('hr_manager');
    expect((await h.signIn(email, 'Promoted123!')).status).toBe(200);
  });

  it('refuses mismatched or short passwords', async () => {
    const email = `typo-${h.unique()}@example.test`;
    await h.api('POST', '/api/auth/invite', {
      token: hrToken,
      body: {
        email,
        name: 'Tia Typo',
        companyRoleId: await roleId('employee'),
      },
    });
    const token = inviteToken((await h.emailsTo(email))[0]?.html);
    await h.api('POST', `/api/auth/invite/${token}`);
    const set = (password: string, password_confirmation: string) =>
      h.api('POST', `/api/auth/invite-password-reset/${token}`, {
        body: { email, password, password_confirmation },
      });
    expect((await set('Password1!', 'Password2!')).status).toBe(400);
    expect((await set('short', 'short')).status).toBe(400);
    expect((await set('Password1!', 'Password1!')).status).toBe(200);
  });

  it('refuses a sign-in token in place of an invite link', async () => {
    const res = await h.api(
      'POST',
      `/api/auth/invite-password-reset/${hrToken}`,
      {
        body: {
          email: hr.email,
          password: 'Hijack123!',
          password_confirmation: 'Hijack123!',
        },
      },
    );
    expect(res.status).toBe(400);
    expect((await h.signIn(hr.email, hr.password)).status).toBe(200);
  });

  it('only lets a super admin make a super admin', async () => {
    const res = await h.api('POST', '/api/auth/invite', {
      token: hrToken,
      body: {
        email: `boss-${h.unique()}@example.test`,
        name: 'Not Allowed',
        companyRoleId: await roleId('super_admin'),
      },
    });
    expect(res.status).toBe(403);
  });

  it('refuses a role from another company', async () => {
    const other = await h.registerCompany('super_admin');
    const res = await h.api('POST', '/api/auth/invite', {
      token: hrToken,
      body: {
        email: `x-${h.unique()}@example.test`,
        name: 'Wrong Company',
        companyRoleId: await roleId('manager', other.companyId),
      },
    });
    expect(res.status).toBe(400);
  });

  describe('changing roles', () => {
    let staff: { email: string; id: string; token: string };

    beforeAll(async () => {
      // A plain employee, invited and set up.
      const email = `staff-${h.unique()}@example.test`;
      await h.api('POST', '/api/auth/invite', {
        token: hrToken,
        body: {
          email,
          name: 'Sam Staff',
          companyRoleId: await roleId('employee'),
        },
      });
      const token = inviteToken((await h.emailsTo(email))[0]?.html);
      await h.api('POST', `/api/auth/invite/${token}`);
      await h.api('POST', `/api/auth/invite-password-reset/${token}`, {
        body: {
          email,
          password: 'Staff1234!',
          passwordConfirmation: 'Staff1234!',
        },
      });
      const session = await h.signIn(email, 'Staff1234!');
      expect(session.status).toBe(200);
      const [row] = await h.sql<{ id: string }>(
        'select id from users where email = $1',
        [email],
      );
      staff = { email, id: row.id, token: session.token! };
    });

    it('stops an employee inviting anyone or promoting themselves', async () => {
      const invite = await h.api('POST', '/api/auth/invite', {
        token: staff.token,
        body: {
          email: `sneaky-${h.unique()}@example.test`,
          name: 'Sneaky',
          companyRoleId: await roleId('super_admin'),
        },
      });
      expect(invite.status).toBe(403);
      const promote = await h.api(
        'PATCH',
        `/api/auth/edit-user-role/${staff.id}`,
        {
          token: staff.token,
          body: {
            email: staff.email,
            name: 'Sam Staff',
            companyRoleId: await roleId('super_admin'),
          },
        },
      );
      expect(promote.status).toBe(403);
    });

    it('stops anyone changing their own role', async () => {
      const res = await h.api(
        'PATCH',
        `/api/auth/edit-user-role/${hr.userId}`,
        {
          token: hrToken,
          body: {
            email: hr.email,
            name: 'Test Hr',
            companyRoleId: await roleId('admin'),
          },
        },
      );
      expect(res.status).toBe(403);
    });

    it('lets HR change someone in their own company, not elsewhere', async () => {
      const ok = await h.api('PATCH', `/api/auth/edit-user-role/${staff.id}`, {
        token: hrToken,
        body: {
          email: staff.email,
          name: 'Sam Staff',
          companyRoleId: await roleId('manager'),
        },
      });
      expect(ok.status).toBe(200);
      const [saved] = await h.sql<{ first_name: string; last_name: string }>(
        'select first_name, last_name from users where id = $1',
        [staff.id],
      );
      expect(saved).toEqual({ first_name: 'Sam', last_name: 'Staff' });

      const other = await h.registerCompany('hr_manager');
      const elsewhere = await h.api(
        'PATCH',
        `/api/auth/edit-user-role/${other.userId}`,
        {
          token: hrToken,
          body: {
            email: other.email,
            name: 'X',
            companyRoleId: await roleId('manager'),
          },
        },
      );
      expect(elsewhere.status).toBe(400);
    });
  });
});
