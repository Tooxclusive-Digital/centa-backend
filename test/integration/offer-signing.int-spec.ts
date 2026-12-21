import { JwtService } from '@nestjs/jwt';

import { AwsService } from 'src/common/aws/aws.service';
import { startApp, type Harness } from './harness';

/*
 * A candidate returns their signed letter through the link they were emailed.
 * The link says which offer it is for, and an offer is signed once.
 */
describe('signing a job offer', () => {
  let h: Harness;
  let hr: { token: string; companyId: string; userId: string };
  let stored: jest.SpyInstance;

  const PDF = Buffer.from('%PDF-1.7\nsigned');
  const asFile = (contents: Buffer, type = 'application/pdf') => ({
    name: 'signed.pdf',
    type,
    base64: `data:${type};base64,${contents.toString('base64')}`,
  });

  /** An offer to a new candidate, not sent yet. */
  async function draftOffer(name: string) {
    const email = `${name.split(' ')[0].toLowerCase()}-${Date.now()}@example.test`;
    const [candidate] = await h.sql<{ id: string }>(
      'insert into candidates (full_name, email) values ($1, $2) returning id',
      [name, email],
    );
    const [job] = await h.sql<{ id: string }>(
      `insert into job_postings (company_id, created_by, title, job_type, employment_type)
       values ($1, $2, 'Engineer',
         (enum_range(null::job_type))[1], (enum_range(null::employment_type))[1])
       returning id`,
      [hr.companyId, hr.userId],
    );
    const [offer] = await h.sql<{ id: string }>(
      `with application as (
         insert into applications (job_id, candidate_id) values ($1, $2) returning id)
       insert into offers (company_id, application_id, pdf_data)
       select $3, id, '{}' from application returning id`,
      [job.id, candidate.id, hr.companyId],
    );
    return { id: offer.id, email, candidateId: candidate.id };
  }

  /** Sends the offer and returns the token in the emailed link. */
  async function send(offer: { id: string; email: string }) {
    const before = (await h.emailsTo(offer.email)).length;
    const res = await h.api('POST', `/api/offers/${offer.id}/send`, {
      token: hr.token,
      body: { email: offer.email },
    });
    expect(res.status).toBe(201);
    const email = (await h.emailsTo(offer.email))[before];
    return /\/offer\/([\w.-]+)/.exec(email.html!)![1];
  }

  const sign = (body: unknown) => h.api('POST', '/api/offers/signed', { body });

  const saved = async (id: string) =>
    (
      await h.sql<{
        status: string;
        signed_letter_url: string | null;
        signed_at: Date | null;
      }>(
        'select status, signed_letter_url, signed_at from offers where id = $1',
        [id],
      )
    )[0];

  /** The status HR sees in the offers list. */
  const listed = async (id: string) => {
    const res = await h.api('GET', '/api/offers', { token: hr.token });
    return res.data.find((offer: { id: string }) => offer.id === id)?.status;
  };

  beforeAll(async () => {
    h = await startApp();
    stored = jest
      .spyOn(AwsService.prototype, 'uploadPdfToS3')
      .mockImplementation(async (folder, name) => `https://files/${name}`);
    const company = await h.registerCompany('hr_manager');
    const { token } = await h.signIn(company.email, company.password);
    hr = { ...company, token: token! };
  });

  beforeEach(() => stored.mockClear());

  afterAll(async () => {
    stored?.mockRestore();
    await h?.stop();
  });

  it('saves the signed letter once, on the offer in the link', async () => {
    const offer = await draftOffer('Ada Obi');
    const other = await draftOffer('Bola Ade');
    expect(await listed(offer.id)).toBe('pending');
    const token = await send(offer);
    await send(other);
    expect(await listed(offer.id)).toBe('sent');

    const opened = await h.api('GET', `/api/offers/verify?token=${token}`);
    expect(opened.data).toMatchObject({
      id: offer.id,
      candidateName: 'Ada Obi',
      status: 'sent',
    });

    // Naming another offer changes nothing: the link decides.
    const signed = await sign({
      token,
      signedFile: asFile(PDF),
      offerId: other.id,
      candidateId: other.candidateId,
      candidateFullName: 'Bola Ade',
    });
    expect(signed.status).toBe(201);
    const [folder, name, contents] = stored.mock.calls[0];
    expect(folder).toBe('ada-obi');
    expect(name).toContain(offer.candidateId);
    expect(contents).toEqual(PDF);

    const first = await saved(offer.id);
    expect(first).toMatchObject({
      status: 'accepted',
      signed_letter_url: `https://files/${name}`,
      signed_at: expect.any(Date),
    });
    expect(await saved(other.id)).toMatchObject({
      status: 'sent',
      signed_letter_url: null,
    });
    expect(await listed(offer.id)).toBe('accepted');

    // The letter HR has can't be swapped for another afterwards.
    const again = await sign({
      token,
      signedFile: asFile(Buffer.from('%PDF-1.7\nanother')),
    });
    expect(again.status).toBe(400);
    expect(stored).toHaveBeenCalledTimes(1);
    expect(await saved(offer.id)).toEqual(first);
  });

  it('keeps one letter when the same link is used twice at once', async () => {
    const offer = await draftOffer('Chidi Eze');
    const token = await send(offer);
    const results = await Promise.all([
      sign({ token, signedFile: asFile(PDF) }),
      sign({ token, signedFile: asFile(PDF) }),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
  });

  it('needs the link that was emailed', async () => {
    const offer = await draftOffer('Dayo Bello');
    await send(offer);
    const jwt = new JwtService({ secret: process.env.JWT_SECRET });
    const link = { offerId: offer.id, email: offer.email };
    const signedFile = asFile(PDF);

    const refused = {
      'no token': [{ offerId: offer.id, signedFile }, 400],
      'not a token': [{ token: offer.id, signedFile }, 403],
      'signed by someone else': [
        { token: jwt.sign(link, { secret: 'another-secret' }), signedFile },
        403,
      ],
      expired: [
        { token: jwt.sign(link, { expiresIn: '-1s' }), signedFile },
        403,
      ],
      'a sign-in token': [{ token: hr.token, signedFile }, 403],
      'another email address': [
        {
          token: jwt.sign({ ...link, email: 'someone@example.test' }),
          signedFile,
        },
        400,
      ],
    } as const;
    for (const [why, [body, status]] of Object.entries(refused)) {
      expect([why, (await sign(body)).status]).toEqual([why, status]);
    }
    expect(stored).not.toHaveBeenCalled();
    expect(await saved(offer.id)).toMatchObject({
      status: 'sent',
      signed_letter_url: null,
    });
  });

  it('takes a PDF only, whatever the browser calls it', async () => {
    const offer = await draftOffer('Efe Udo');
    const token = await send(offer);
    const page = Buffer.from('<script>alert(1)</script>');

    for (const signedFile of [
      undefined,
      { name: 'signed.pdf', type: 'application/pdf', base64: 'nothing' },
      asFile(page),
      asFile(page, 'text/html'),
    ]) {
      expect((await sign({ token, signedFile })).status).toBe(400);
    }
    expect(stored).not.toHaveBeenCalled();

    const unnamed = await sign({
      token,
      signedFile: { ...asFile(PDF, 'application/octet-stream'), type: '' },
    });
    expect(unnamed.status).toBe(201);
  });

  it('waits for HR to send an offer they changed, and stays shut once closed', async () => {
    const offer = await draftOffer('Femi Ojo');
    const token = await send(offer);
    for (const status of ['pending', 'declined', 'expired']) {
      await h.sql('update offers set status = $2 where id = $1', [
        offer.id,
        status,
      ]);
      const res = await sign({ token, signedFile: asFile(PDF) });
      expect([status, res.status]).toEqual([status, 400]);
    }

    await send(offer);
    expect((await sign({ token, signedFile: asFile(PDF) })).status).toBe(201);
  });
});
