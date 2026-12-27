import { SubscriptionsService } from 'src/modules/billing/subscriptions.service';
import { TRIAL_DAYS } from 'src/modules/billing/subscription-rules';
// user.service.ts
import {
  Injectable,
  Inject,
  Logger,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { eq, not, and } from 'drizzle-orm';
import { VerificationService } from './verification.service';
import { JwtService } from '@nestjs/jwt';
import { InviteUserDto } from '../dto/invite-user.dto';
import { ConfigService } from '@nestjs/config';
import { AwsService } from 'src/common/aws/aws.service';
import { UpdateProfileDto } from '../dto/update-profile.dto';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import {
  companies,
  companyFileFolders,
  companyLocations,
  companyRoles,
  companySignupSources,
  employees,
  users,
} from 'src/drizzle/schema';
import { RegisterDto } from '../dto/register-user.dto';
import { InvitationService } from 'src/modules/notification/services/invitation.service';
import { SignupAlertEmailService } from 'src/modules/notification/services/signup-alert-email.service';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { PermissionsService } from '../permissions/permissions.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PerformanceTemplatesService } from 'src/modules/performance/templates/templates.service';
import { FeedbackQuestionService } from 'src/modules/performance/feedback/feedback-questions/feedback-question.service';
import { FeedbackSettingsService } from 'src/modules/performance/feedback/feedback-settings/feedback-settings.service';
import { CacheService } from 'src/common/cache/cache.service';
import { decodeInviteToken } from './invite-token';
import { readSignupSource, type SignupSource } from './signup-source';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @Inject(DRIZZLE) private db: db,
    private readonly verificationService: VerificationService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private awsService: AwsService,
    private readonly invitation: InvitationService,
    private readonly companySettingsService: CompanySettingsService,
    private readonly permissionService: PermissionsService,
    private readonly subscriptions: SubscriptionsService,
    @InjectQueue('permission-seed-queue') private permissionSeedQueue: Queue,
    private readonly performance: PerformanceTemplatesService,
    private readonly feedbackQuestionService: FeedbackQuestionService,
    private readonly feedbackSettingService: FeedbackSettingsService,
    private readonly cacheService: CacheService,
    private readonly signupAlert: SignupAlertEmailService,
  ) {}

  private async checkCompanyExists(domain: string): Promise<void> {
    const existingCompany = await this.db
      .select()
      .from(companies)
      .where(eq(companies.domain, domain.toLowerCase()))
      .execute();

    if (existingCompany.length > 0) {
      throw new BadRequestException('Company already exists.');
    }
  }

  private async checkUserExists(email: string): Promise<void> {
    const existingUser = await this.findUserByEmail(email.toLowerCase());
    if (existingUser) {
      throw new BadRequestException('User already exists.');
    }
  }

  private async createCompany(
    dto: RegisterDto,
  ): Promise<{ id: string; name: string }> {
    const trialEndsAt = new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
    const [company] = await this.db
      .insert(companies)
      .values({
        name: dto.companyName,
        country: dto.country,
        domain: dto.domain.toLowerCase(),
        trialEndsAt,
      })
      .returning({ id: companies.id, name: companies.name })
      .execute();

    // Every new company starts on a trial, on the starting plan.
    await this.subscriptions.startTrial(company.id, trialEndsAt);

    return company;
  }

  private async createUserAndSetup(
    trx: any,
    company: { id: string; name: string },
    dto: RegisterDto,
  ) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const roles = await this.permissionService.createDefaultRoles(company.id);
    const role = roles.find((role) => role.name === dto.role);

    if (!role) {
      throw new BadRequestException('Role not found.');
    }

    const [user] = await trx
      .insert(users)
      .values({
        email: dto.email.toLowerCase(),
        firstName: dto.firstName,
        lastName: dto.lastName,
        password: hashedPassword,
        companyId: company.id,
        companyRoleId: role.id,
      })
      .returning({ id: users.id, email: users.email })
      .execute();

    if (!user) {
      throw new BadRequestException('User creation failed.');
    }

    await this.ensureEmployeeRecord(trx, company.id, {
      id: user.id,
      email: user.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
    });

    await Promise.all([
      trx.insert(companyFileFolders).values({
        companyId: company.id,
        name: 'Account Documents',
        isSystem: true,
      }),

      trx.insert(companyLocations).values({
        name: 'Head Office',
        country: dto.country,
        companyId: company.id,
        isPrimary: true,
      }),
      this.companySettingsService.setSettings(company.id),
      this.performance.seedDefaultTemplate(company.id),
      this.feedbackQuestionService.seedFeedbackQuestions(company.id),
      this.feedbackSettingService.create(company.id),
    ]);

    return user;
  }

  private async postRegistration(
    company: { id: string; name: string },
    user: { id: string },
  ): Promise<void> {
    await this.permissionSeedQueue.add(
      'seed-permissions',
      { companyId: company.id },
      { delay: 3000 },
    );

    await this.permissionSeedQueue.add(
      'seed-permissions',
      { companyId: company.id },
      { delay: 3000 },
    );

    await this.verificationService.sendVerificationCode(user.id, company.name);
  }

  /** Which ad or link brought the company. Never throws: it mustn't cost a sign-up. */
  private async saveSignupSource(
    companyId: string,
    signup: SignupSource,
  ): Promise<void> {
    try {
      await this.db
        .insert(companySignupSources)
        .values({ companyId, ...signup });
    } catch (error) {
      this.logger.error('Could not save where a sign-up came from', error);
    }
  }

  async register(dto: RegisterDto) {
    await this.checkCompanyExists(dto.domain);
    await this.checkUserExists(dto.email);

    const company = await this.createCompany(dto);

    const user = await this.db.transaction(async (trx) => {
      return await this.createUserAndSetup(trx, company, dto);
    });

    await this.postRegistration(company, user);

    const signup = readSignupSource(dto.arrival);
    if (signup) await this.saveSignupSource(company.id, signup);

    // Tell CentaHR. In the background: it never fails or slows the sign-up.
    void this.signupAlert.send({
      companyName: company.name,
      domain: dto.domain,
      country: dto.country,
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      cameFrom: signup,
    });

    return { user, company: { id: company.id, domain: dto.domain } };
  }

  /** The role must be one of this company's, and only a super admin grants super admin. */
  private async assertAssignableRole(
    companyId: string,
    wanted: { companyRoleId?: string; role?: string },
    actor: { role: string },
  ) {
    if (!wanted.companyRoleId && !wanted.role) {
      throw new BadRequestException('Choose a role.');
    }
    const [role] = await this.db
      .select({ id: companyRoles.id, name: companyRoles.name })
      .from(companyRoles)
      .where(
        and(
          wanted.companyRoleId
            ? eq(companyRoles.id, wanted.companyRoleId)
            : eq(companyRoles.name, wanted.role as string),
          eq(companyRoles.companyId, companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!role) throw new BadRequestException('Role not found.');
    if (role.name === 'super_admin' && actor.role !== 'super_admin') {
      throw new ForbiddenException(
        'Only a super admin can make a super admin.',
      );
    }
    return role;
  }

  /** One of this company's logins, with their role name. */
  private async companyUser(
    companyId: string,
    by: { id: string } | { email: string },
  ) {
    const [found] = await this.db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        isVerified: users.isVerified,
        role: companyRoles.name,
      })
      .from(users)
      .innerJoin(companyRoles, eq(users.companyRoleId, companyRoles.id))
      .where(
        and(
          eq(users.companyId, companyId),
          'id' in by ? eq(users.id, by.id) : eq(users.email, by.email),
        ),
      )
      .limit(1)
      .execute();
    return found;
  }

  /** Nobody changes their own role, and only a super admin changes a super admin. */
  private assertCanChangeRoleOf(
    actor: { id: string; role: string },
    target: { id: string; role: string },
  ) {
    if (target.id === actor.id) {
      throw new ForbiddenException('You can’t change your own role.');
    }
    if (target.role === 'super_admin' && actor.role !== 'super_admin') {
      throw new ForbiddenException(
        'Only a super admin can change a super admin.',
      );
    }
  }

  /**
   * Every login has an employee record: sign-in needs one for most roles,
   * and the portal uses it for everyone. `tx` is the database or a transaction.
   */
  private async ensureEmployeeRecord(
    tx: Pick<db, 'select' | 'insert'>,
    companyId: string,
    user: {
      id: string;
      email: string;
      firstName?: string | null;
      lastName?: string | null;
    },
  ) {
    const [own] = await tx
      .select({ id: employees.id })
      .from(employees)
      .where(eq(employees.userId, user.id))
      .limit(1)
      .execute();
    if (own) return;

    const email = user.email.toLowerCase();
    await this.assertEmailFreeForEmployee(tx, email, user.id);

    await tx
      .insert(employees)
      .values({
        companyId,
        userId: user.id,
        employeeNumber: 'EMP-TEMP',
        email,
        firstName: user.firstName?.trim() || email.split('@')[0],
        lastName: user.lastName?.trim() || '',
        managerId: null,
        confirmed: true,
        employmentStartDate: new Date().toISOString().split('T')[0],
      })
      .execute();
  }

  /** Employee emails are unique; one held by someone else can't be reused. */
  private async assertEmailFreeForEmployee(
    tx: Pick<db, 'select'>,
    email: string,
    userId: string | undefined,
  ) {
    const [taken] = await tx
      .select({ userId: employees.userId })
      .from(employees)
      .where(eq(employees.email, email))
      .limit(1)
      .execute();
    if (taken && taken.userId !== userId) {
      throw new BadRequestException(
        'That email is already used by another employee record.',
      );
    }
  }

  /**
   * Invites someone to a role. A new person gets a link to set up their
   * account. Someone who already has a login here gets the role straight
   * away, so an old link can never change a role later.
   */
  async inviteUser(
    dto: InviteUserDto,
    actor: { id: string; companyId: string; role: string },
  ) {
    const company_id = actor.companyId;
    const email = dto.email.toLowerCase();
    const role = await this.assertAssignableRole(company_id, dto, actor);

    const anywhere = await this.findUserByEmail(email);
    if (anywhere && anywhere.companyId !== company_id) {
      throw new BadRequestException('That email belongs to another company.');
    }
    const existing = anywhere
      ? await this.companyUser(company_id, { id: anywhere.id })
      : undefined;
    await this.assertEmailFreeForEmployee(this.db, email, existing?.id);

    if (existing) {
      this.assertCanChangeRoleOf(actor, existing);
      await this.db.transaction(async (trx) => {
        await trx
          .update(users)
          .set({ companyRoleId: role.id })
          .where(eq(users.id, existing.id))
          .execute();
        await this.ensureEmployeeRecord(trx, company_id, existing);
      });
      await this.cacheService.bumpCompanyVersion(company_id);
    }

    const company = await this.db
      .select({
        name: companies.name,
      })
      .from(companies)
      .where(eq(companies.id, company_id))
      .execute();

    // Someone who has already set a password just signs in.
    const signInOnly = !!existing?.isVerified;
    const clientUrl = this.configService.get('CLIENT_URL');
    const link = signInOnly
      ? `${clientUrl}/login`
      : `${clientUrl}/invite/${this.jwtService.sign(
          {
            purpose: 'invite',
            email,
            name: dto.name,
            companyRoleId: role.id,
            company_id,
          },
          { expiresIn: '7d' },
        )}`;

    await this.invitation.sendInvitationEmail(
      dto.email,
      dto.name,
      company[0].name,
      role.name.replace(/_/g, ' '),
      link,
      signInOnly,
    );

    // The link goes only to the invitee's inbox: whoever holds it sets the password.
    return {
      email,
      company_name: company[0].name,
      existingAccount: !!existing,
    };
  }

  /**
   * Opens an invite link: creates the login and its employee record together.
   * It never changes the role of an account that already exists.
   */
  async verifyInvite(token: string) {
    const { email, company_id, companyRoleId, name } = decodeInviteToken(
      this.jwtService,
      token,
    );

    const existing = await this.findUserByEmail(email);
    if (existing && existing.companyId !== company_id) {
      throw new BadRequestException('Invalid or expired invitation.');
    }

    if (existing) {
      await this.ensureEmployeeRecord(this.db, company_id, existing);
    } else {
      const [role] = await this.db
        .select({ id: companyRoles.id })
        .from(companyRoles)
        .where(
          and(
            eq(companyRoles.id, companyRoleId),
            eq(companyRoles.companyId, company_id),
          ),
        )
        .limit(1)
        .execute();
      if (!role) {
        throw new BadRequestException('Invalid or expired invitation.');
      }

      const [first, ...rest] = (name ?? '').trim().split(/\s+/);
      // Unusable until the invitee sets their own on the next screen.
      const password = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
      await this.db.transaction(async (trx) => {
        const [created] = await trx
          .insert(users)
          .values({
            email,
            password,
            companyRoleId: role.id,
            companyId: company_id,
            firstName: first || null,
            lastName: rest.join(' ') || null,
            isVerified: false,
          })
          .returning()
          .execute();
        await this.ensureEmployeeRecord(trx, company_id, created);
      });
    }

    await this.cacheService.bumpCompanyVersion(company_id);

    return { message: 'Invitation accepted', email };
  }

  /**
   * Finds a user by their email address.
   *
   * @param email - The email address of the user to find.
   * @returns A promise that resolves to the user object if found, or undefined if not found.
   *
   */
  async findUserByEmail(email: string) {
    return this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)
      .execute()
      .then((res) => res[0]);
  }

  async companyUsers(company_id: string) {
    const allUsers = await this.db
      .select({
        id: users.id,
        email: users.email,
        role: companyRoles.name,
        first_name: users.firstName,
        last_name: users.lastName,
        avatar: users.avatar,
        lastLogin: users.lastLogin,
      })
      .from(users)
      .innerJoin(companyRoles, eq(users.companyRoleId, companyRoles.id))
      .where(
        and(
          eq(users.companyId, company_id),
          not(eq(companyRoles.name, 'employee')),
        ),
      )
      .execute();

    if (allUsers.length === 0) {
      new BadRequestException('No users found for this company.');
    }

    return allUsers;
  }

  // edit user role by super admin
  async editUserRole(
    user_id: string,
    dto: InviteUserDto,
    actor: { id: string; companyId: string; role: string },
  ) {
    const target = await this.companyUser(actor.companyId, { id: user_id });
    if (!target) throw new BadRequestException('User not found.');
    this.assertCanChangeRoleOf(actor, target);
    const role = await this.assertAssignableRole(actor.companyId, dto, actor);

    // The form has one name box; the whole name used to land in firstName.
    const [firstName, ...rest] = dto.name.trim().split(/\s+/);
    await this.db.transaction(async (trx) => {
      await trx
        .update(users)
        .set({
          companyRoleId: role.id,
          firstName,
          lastName: rest.join(' ') || null,
        })
        .where(eq(users.id, user_id))
        .execute();
      // Older logins may have no employee record yet.
      await this.ensureEmployeeRecord(trx, actor.companyId, target);
    });
    await this.cacheService.bumpCompanyVersion(actor.companyId);
  }

  async getUserProfile(user_id: string) {
    const user = await this.db
      .select({
        id: users.id,
        email: users.email,
        role: companyRoles.name,
        first_name: users.firstName,
        last_name: users.lastName,
        avatar: users.avatar,
      })
      .from(users)
      .innerJoin(companyRoles, eq(users.companyRoleId, companyRoles.id))
      .where(eq(users.id, user_id))
      .execute();

    if (user.length === 0) {
      new BadRequestException('User not found.');
    }

    return user[0];
  }

  /**
   * A PATCH: changes only what was sent. The app's "Change photo" sends just
   * the picture, and Drizzle throws "No values to set" on an update with
   * nothing in it, so each update runs only when it has something to change.
   */
  async UpdateUserProfile(user_id: string, dto: UpdateProfileDto) {
    const profile = {
      id: users.id,
      email: users.email,
      first_name: users.firstName,
      last_name: users.lastName,
      avatar: users.avatar,
      companyId: users.companyId,
    };

    // Only a newly picked image arrives as a data URL. Anything else is the
    // current avatar's link sent back with the form, which must not be
    // uploaded: it would be written over the picture as junk bytes.
    // The file is named after the account's own email, never the email in
    // the request, so nobody can overwrite someone else's picture.
    let userAvatar: string | undefined;
    if (typeof dto.avatar === 'string' && dto.avatar.startsWith('data:image')) {
      const [me] = await this.db
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, user_id))
        .execute();
      if (!me) throw new NotFoundException('User not found');
      userAvatar = await this.awsService.uploadImageToS3(
        me.email,
        'avatar',
        dto.avatar,
      );
    }

    const names: { firstName?: string; lastName?: string } = {};
    if (dto.first_name !== undefined) names.firstName = dto.first_name;
    if (dto.last_name !== undefined) names.lastName = dto.last_name;
    const userChanges = {
      ...names,
      ...(userAvatar ? { avatar: userAvatar } : {}),
    };

    return await this.db.transaction(async (tx) => {
      const [userRow] = Object.keys(userChanges).length
        ? await tx
            .update(users)
            .set(userChanges)
            .where(eq(users.id, user_id))
            .returning(profile)
            .execute()
        : await tx
            .select(profile)
            .from(users)
            .where(eq(users.id, user_id))
            .execute();
      if (!userRow) throw new NotFoundException('User not found');

      // Employees keep a copy of the names.
      if (Object.keys(names).length) {
        await tx
          .update(employees)
          .set(names)
          .where(eq(employees.userId, user_id))
          .execute();
      }

      // Cached employee lookups include the name and photo.
      await this.cacheService.bumpCompanyVersion(userRow.companyId);

      return userRow;
    });
  }
}
