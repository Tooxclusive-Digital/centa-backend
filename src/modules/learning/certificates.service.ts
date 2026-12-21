import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomInt } from 'crypto';
import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import { chromium } from 'playwright-chromium';

import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companies } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';

import { CourseLibrary } from './course-library.service';
import { LearningRecordsService } from './learning-records.service';
import { learningEnrolments } from './schema/learning.schema';

type Certificate = {
  name: string;
  course: string;
  lessons: number;
  company: string;
  finishedOn: string;
  number: string;
};

/** No letters or numbers that look alike. */
const LETTERS = 'ACDEFGHJKMNPQRTUVWXY34679';
const newNumber = () =>
  'CL-' +
  Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join('');

/** Kept with the company's settings. Not there until HR changes it. */
const settingOf = (slug: string) => `learning.certificates.${slug}`;

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ]!,
  );

/** One landscape page each. */
export const certificateHtml = (certificates: Certificate[]) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Certificates</title><style>
@page { size: A4 landscape; margin: 0 }
* { box-sizing: border-box; margin: 0 }
body { font-family: "Helvetica Neue", Helvetica, Arial, "Liberation Sans", "Noto Sans", sans-serif; color: #14212b }
section { width: 297mm; height: 209mm; padding: 14mm; page-break-after: always; break-after: page }
section:last-child { page-break-after: auto; break-after: auto }
.sheet { height: 100%; border: 0.6mm solid #00626f; border-radius: 6mm; padding: 20mm 24mm 16mm; display: flex; flex-direction: column }
.company { font-size: 13pt; font-weight: 600; color: #00626f }
h1 { margin-top: 20mm; font-size: 15pt; font-weight: 400; color: #4a5866 }
.name { margin-top: 3mm; font-size: 34pt; font-weight: 700; line-height: 1.15; overflow-wrap: anywhere }
.line { margin-top: 9mm; font-size: 15pt; color: #4a5866 }
.course { margin-top: 2mm; font-size: 22pt; font-weight: 700 }
.lessons { margin-top: 2mm; font-size: 12pt; color: #4a5866 }
footer { margin-top: auto; display: flex; justify-content: space-between; align-items: flex-end; font-size: 11pt; color: #4a5866 }
footer strong { display: block; margin-top: 1mm; font-size: 13pt; color: #14212b }
</style></head><body>${certificates
  .map(
    (c) => `<section><div class="sheet">
<p class="company">${escapeHtml(c.company)}</p>
<h1>Certificate of completion</h1>
<p class="name">${escapeHtml(c.name)}</p>
<p class="line">has finished</p>
<p class="course">${escapeHtml(c.course)}</p>
<p class="lessons">${c.lessons} lessons, with every question answered</p>
<footer><span>Finished<strong>${escapeHtml(c.finishedOn)}</strong></span><span>Certificate number<strong>${escapeHtml(c.number)}</strong></span><span>Course by<strong>Centa</strong></span></footer>
</div></section>`,
  )
  .join('')}</body></html>`;

/** Certificates as a PDF: your own, or for HR, everyone's on a course. */
@Injectable()
export class CertificatesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly courses: CourseLibrary,
    private readonly scope: TeamScopeService,
    private readonly records: LearningRecordsService,
    private readonly settings: CompanySettingsService,
    private readonly audit: AuditService,
  ) {}

  /** Whether finishing a course earns a certificate here. It does unless HR says not. */
  async areGiven(companyId: string, slug: string): Promise<boolean> {
    return (
      (await this.settings.getSetting(companyId, settingOf(slug))) !== false
    );
  }

  /** A number for someone who has just finished, if they get a certificate. */
  async numberFor(companyId: string, slug: string) {
    return (await this.areGiven(companyId, slug)) ? newNumber() : null;
  }

  /**
   * Turned off, people who have a certificate keep it. Turned on, so does
   * everyone who finished in the meantime.
   */
  async setGiven(slug: string, on: boolean, user: User) {
    const course = this.courses.orNotFound(slug);
    const { companyId } = user;
    if (on === (await this.areGiven(companyId, slug))) return { on };
    await this.settings.setSetting(companyId, settingOf(slug), on);
    if (on) {
      const without = await this.db
        .select({ id: learningEnrolments.id })
        .from(learningEnrolments)
        .where(
          and(
            eq(learningEnrolments.companyId, companyId),
            eq(learningEnrolments.courseSlug, slug),
            isNotNull(learningEnrolments.completedAt),
            isNull(learningEnrolments.certificateNumber),
          ),
        )
        .execute();
      for (const { id } of without) {
        await this.db
          .update(learningEnrolments)
          .set({ certificateNumber: newNumber() })
          .where(eq(learningEnrolments.id, id))
          .execute();
      }
    }
    await this.audit.logAction({
      action: 'update',
      entity: 'learning_certificates',
      userId: user.id,
      details: `Certificates for ${course.title} turned ${on ? 'on' : 'off'}`,
      changes: { slug, on },
    });
    return { on };
  }

  async mine(slug: string, user: User) {
    const employeeId = await this.scope.employeeIdOf(user);
    if (!employeeId) throw new NotFoundException('You don’t have this course.');
    return this.forCourse(slug, user.companyId, employeeId);
  }

  async forCourse(slug: string, companyId: string, employeeId?: string) {
    const course = this.courses.orNotFound(slug);
    const [[company], rows] = await Promise.all([
      this.db
        .select({ name: companies.name })
        .from(companies)
        .where(eq(companies.id, companyId))
        .execute(),
      this.records.list(companyId, { slug, employeeId }),
    ]);
    const certificates = rows.flatMap(({ enrolment, person }) =>
      enrolment.certificateNumber && enrolment.completedAt
        ? [
            {
              name: person.name,
              course: course.title,
              lessons: course.lessons.length,
              company: company.name,
              finishedOn: enrolment.completedAt.toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              }),
              number: enrolment.certificateNumber,
            },
          ]
        : [],
    );
    if (!certificates.length) {
      throw new NotFoundException(
        employeeId
          ? 'There’s no certificate for this course.'
          : 'Nobody has a certificate for this course yet.',
      );
    }
    return {
      filename:
        certificates.length === 1
          ? `certificate-${course.slug}-${certificates[0].number}.pdf`
          : `certificates-${course.slug}.pdf`,
      pdf: await this.render(certificateHtml(certificates)),
    };
  }

  /** HTML to PDF, in Chromium, as payslips are. */
  async render(html: string): Promise<Buffer> {
    const browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });
      return await page.pdf({
        format: 'A4',
        landscape: true,
        printBackground: true,
      });
    } finally {
      await browser.close();
    }
  }
}
