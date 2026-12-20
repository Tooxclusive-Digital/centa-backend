import { ForbiddenException } from '@nestjs/common';

import type { User } from 'src/common/types/user.type';

import { ChatPeopleService } from './chat-people.service';
import { listNames } from './chat.service';

describe('ChatPeopleService.assertCanChat', () => {
  it('refuses a support session before looking anything up', async () => {
    const db = { select: jest.fn() };
    const service = new ChatPeopleService(db as never);
    const user = {
      id: 'u1',
      companyId: 'c1',
      impersonatedBy: 'platform-admin',
    } as User;

    await expect(service.assertCanChat(user)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(db.select).not.toHaveBeenCalled();
  });
});

describe('listNames', () => {
  it('joins names the way a sentence would', () => {
    expect(listNames([])).toBe('');
    expect(listNames(['Bola'])).toBe('Bola');
    expect(listNames(['Bola', 'Chidi'])).toBe('Bola and Chidi');
    expect(listNames(['Bola', 'Chidi', 'Dayo'])).toBe('Bola, Chidi and Dayo');
  });
});
