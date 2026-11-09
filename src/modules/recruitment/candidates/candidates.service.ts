import { Inject, Injectable } from '@nestjs/common';
import {
  applications,
  candidate_skills,
  candidates,
  job_postings,
  skills,
} from '../schema';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { and, asc, desc, eq, exists, ilike, inArray, or } from 'drizzle-orm';
import { CacheService } from 'src/common/cache/cache.service';

interface FindCandidatesOptions {
  search?: string;
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

@Injectable()
export class CandidatesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly cache: CacheService,
  ) {}

  private tags(companyId: string) {
    return [
      `company:${companyId}:candidates`,
      `company:${companyId}:candidates:list`,
    ];
  }

  /** Candidates have no company of their own: they belong to whoever they applied to. */
  async findAll(companyId: string, options: FindCandidatesOptions = {}) {
    const {
      search,
      limit = 10,
      offset = 0,
      sortBy = 'name',
      sortDirection = 'asc',
    } = options;

    const cacheKey = [
      'candidates',
      'list',
      JSON.stringify({
        search: search ?? '',
        limit,
        offset,
        sortBy,
        sortDirection,
      }),
    ];

    return this.cache.getOrSetVersioned(
      companyId,
      cacheKey,
      async () => {
        const sortColumnMap: Record<string, any> = {
          name: candidates.fullName,
          email: candidates.email,
          createdAt: candidates.createdAt,
        };
        const sortColumn = sortColumnMap[sortBy] || candidates.fullName;
        const sortFn = sortDirection === 'desc' ? desc : asc;
        const pattern = `%${search}%`;

        const appliedHere = this.db
          .select({ id: applications.candidateId })
          .from(applications)
          .innerJoin(job_postings, eq(applications.jobId, job_postings.id))
          .where(eq(job_postings.companyId, companyId));

        // Page over candidates first; joining skills here would make limit
        // count skill rows and return short pages.
        const page = await this.db
          .select({
            id: candidates.id,
            name: candidates.fullName,
            email: candidates.email,
            phone: candidates.phone,
            resumeUrl: candidates.resumeUrl,
            profile: candidates.profile,
          })
          .from(candidates)
          .where(
            and(
              inArray(candidates.id, appliedHere),
              search
                ? or(
                    ilike(candidates.fullName, pattern),
                    ilike(candidates.email, pattern),
                    exists(
                      this.db
                        .select({ id: candidate_skills.candidateId })
                        .from(candidate_skills)
                        .innerJoin(
                          skills,
                          eq(candidate_skills.skillId, skills.id),
                        )
                        .where(
                          and(
                            eq(candidate_skills.candidateId, candidates.id),
                            ilike(skills.name, pattern),
                          ),
                        ),
                    ),
                  )
                : undefined,
            ),
          )
          .orderBy(sortFn(sortColumn))
          .limit(limit)
          .offset(offset)
          .execute();

        if (page.length === 0) return [];

        const skillRows = await this.db
          .select({
            candidateId: candidate_skills.candidateId,
            name: skills.name,
          })
          .from(candidate_skills)
          .innerJoin(skills, eq(candidate_skills.skillId, skills.id))
          .where(
            inArray(
              candidate_skills.candidateId,
              page.map((candidate) => candidate.id),
            ),
          )
          .execute();

        return page.map((candidate) => ({
          ...candidate,
          skills: skillRows
            .filter((row) => row.candidateId === candidate.id)
            .map((row) => row.name),
        }));
      },
      { tags: this.tags(companyId) },
    );
  }
}
