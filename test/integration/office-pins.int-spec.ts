import { startApp, type Harness } from './harness';

/** Where an office is pinned: from Google's search, by hand, and not at all. */
describe('office pins', () => {
  let h: Harness;
  let token: string;

  beforeAll(async () => {
    h = await startApp();
    const owner = await h.registerCompany('hr_manager');
    token = (await h.signIn(owner.email, owner.password)).token!;
  });
  afterAll(() => h?.stop());

  const offices = async () =>
    (await h.api('GET', '/api/locations', { token })).data as {
      id: string;
      name: string;
      latitude: number | null;
      googlePlaceId: string | null;
    }[];

  it("keeps Google's place ID, however long, until the pin is moved by hand", async () => {
    const googlePlaceId = 'E'.repeat(400);
    const made = await h.api('POST', '/api/locations', {
      token,
      body: {
        name: 'Lekki office',
        locationType: 'OFFICE',
        street: '5 Admiralty Way',
        latitude: 6.4391,
        longitude: 3.4532,
        googlePlaceId,
      },
    });
    expect(made.status).toBe(201);
    const { id } = made.data as { id: string };
    expect((await offices()).find((office) => office.id === id)).toMatchObject({
      latitude: 6.4391,
      googlePlaceId,
    });

    const moved = await h.api('PATCH', `/api/locations/${id}`, {
      token,
      body: { latitude: 6.4395, longitude: 3.4536, googlePlaceId: null },
    });
    expect(moved.status).toBe(200);
    expect((await offices()).find((office) => office.id === id)).toMatchObject({
      name: 'Lekki office',
      latitude: 6.4395,
      googlePlaceId: null,
    });
  });

  it('starts Head Office with no pin', async () => {
    const head = (await offices()).find(
      (office) => office.name === 'Head Office',
    );
    expect(head).toMatchObject({ latitude: null, googlePlaceId: null });
  });
});
