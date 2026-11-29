import { AwsService } from 'src/common/aws/aws.service';
import { startApp, type Harness } from './harness';

const PHOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
const UPLOADED = 'https://dummy-bucket.s3.amazonaws.com/me/avatar?v=1';

describe('editing your own profile (PATCH /api/auth/profile)', () => {
  let h: Harness;
  let upload: jest.SpyInstance;

  beforeAll(async () => {
    h = await startApp();
    // Never reach S3 from a test. Several modules have their own AwsService,
    // so the stub goes on the class rather than on one instance.
    upload = jest
      .spyOn(AwsService.prototype, 'uploadImageToS3')
      .mockResolvedValue(UPLOADED);
  });
  afterAll(async () => {
    upload.mockRestore();
    await h?.stop();
  });
  beforeEach(() => upload.mockClear());

  const names = async (userId: string) => {
    const [user] = await h.sql<{ first_name: string; last_name: string }>(
      'select first_name, last_name from users where id = $1',
      [userId],
    );
    const [employee] = await h.sql<{ first_name: string; last_name: string }>(
      'select first_name, last_name from employees where user_id = $1',
      [userId],
    );
    return { user, employee };
  };

  it("changes just the photo, as the app's Change photo does", async () => {
    const { email, password, userId } = await h.registerCompany('hr_manager');
    const { token } = await h.signIn(email, password);
    const before = await names(userId);

    const res = await h.api('PATCH', '/api/auth/profile', {
      token,
      body: { avatar: PHOTO, email },
    });

    expect(res.status).toBe(200);
    expect(upload).toHaveBeenCalledWith(email, 'avatar', PHOTO);
    expect(res.data.avatar).toBe(UPLOADED);
    const [saved] = await h.sql<{ avatar: string }>(
      'select avatar from users where id = $1',
      [userId],
    );
    expect(saved.avatar).toBe(UPLOADED);
    expect(await names(userId)).toEqual(before);
  });

  it('names the photo after the account, not an email sent in the request', async () => {
    const { email, password } = await h.registerCompany('hr_manager');
    const { token } = await h.signIn(email, password);

    const res = await h.api('PATCH', '/api/auth/profile', {
      token,
      body: { avatar: PHOTO, email: 'someone-else@example.test' },
    });

    expect(res.status).toBe(200);
    expect(upload).toHaveBeenCalledTimes(1);
    expect(upload).toHaveBeenCalledWith(email, 'avatar', PHOTO);
  });

  it('changes the names in both tables and keeps the photo link as it is', async () => {
    const { email, password, userId } = await h.registerCompany('hr_manager');
    const { token } = await h.signIn(email, password);
    await h.sql('update users set avatar = $1 where id = $2', [
      UPLOADED,
      userId,
    ]);

    const res = await h.api('PATCH', '/api/auth/profile', {
      token,
      body: { first_name: 'Ada', last_name: 'Obi', email, avatar: UPLOADED },
    });

    expect(res.status).toBe(200);
    expect(upload).not.toHaveBeenCalled();
    expect(res.data).toMatchObject({
      first_name: 'Ada',
      last_name: 'Obi',
      avatar: UPLOADED,
    });
    expect(await names(userId)).toEqual({
      user: { first_name: 'Ada', last_name: 'Obi' },
      employee: { first_name: 'Ada', last_name: 'Obi' },
    });
  });
});
