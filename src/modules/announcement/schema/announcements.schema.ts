import {
  pgTable,
  varchar,
  text,
  timestamp,
  boolean,
  uuid,
  index,
  uniqueIndex,
  date,
  integer,
} from 'drizzle-orm/pg-core';
import {
  companies,
  companyLocations,
  departments,
  employees,
  users,
} from 'src/drizzle/schema';
import { performanceFeedback } from 'src/modules/performance/feedback/schema/performance-feedback.schema';

/**
 * What a feed post is. HR's own posts are 'announcement'; the rest are made
 * by the system (birthdays, work anniversaries, welcomes) or by a colleague
 * thanking someone (shoutouts).
 */
export const ANNOUNCEMENT_KINDS = [
  'announcement',
  'birthday',
  'anniversary',
  'welcome',
  'shoutout',
] as const;
export type AnnouncementKind = (typeof ANNOUNCEMENT_KINDS)[number];

/** Posts the system makes about one person on one day. */
export const CELEBRATION_KINDS = [
  'birthday',
  'anniversary',
  'welcome',
] as const;

/** What a company stands for. A shoutout can name one. */
export const companyValues = pgTable(
  'company_values',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    name: varchar('name', { length: 60 }).notNull(),
    description: varchar('description', { length: 200 }),
    sortOrder: integer('sort_order').notNull().default(0),
    // Archived values stay on the shoutouts that named them.
    archivedAt: timestamp('archived_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('company_values_company_id_idx').on(t.companyId)],
);

export const announcementCategories = pgTable(
  'announcement_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    name: varchar('name', { length: 100 }).notNull(),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (t) => [
    index('announcement_categories_company_id_idx').on(t.companyId),
    index('announcement_categories_id_idx').on(t.id),
  ],
);

export const announcements = pgTable(
  'announcements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: varchar('title', { length: 255 }).notNull(),
    body: text('body').notNull(),
    image: varchar('image', { length: 255 }).default(''),
    link: varchar('link', { length: 255 }).default(''),
    publishedAt: timestamp('published_at'),
    expiresAt: timestamp('expires_at'),
    isPublished: boolean('is_published').default(false),
    createdBy: uuid('created_by').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),

    departmentId: uuid('department_id').references(() => departments.id),
    locationId: uuid('location_id').references(() => companyLocations.id),
    categoryId: uuid('category_id')
      .references(() => announcementCategories.id)
      .notNull(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),

    kind: varchar('kind', { length: 20 })
      .$type<AnnouncementKind>()
      .notNull()
      .default('announcement'),
    // Who a celebration or shoutout is about.
    subjectEmployeeId: uuid('subject_employee_id').references(
      () => employees.id,
      { onDelete: 'cascade' },
    ),
    // The company value a shoutout names, if any.
    valueId: uuid('value_id').references(() => companyValues.id, {
      onDelete: 'set null',
    }),
    // The praise a shoutout also left in the person's feedback.
    feedbackId: uuid('feedback_id').references(() => performanceFeedback.id, {
      onDelete: 'set null',
    }),
    // The day a celebration is for. One post per person, kind and day.
    celebratedOn: date('celebrated_on'),
  },
  (t) => [
    index('announcements_company_id_idx').on(t.companyId),
    index('announcements_company_kind_idx').on(t.companyId, t.kind),
    index('announcements_subject_employee_id_idx').on(t.subjectEmployeeId),
    uniqueIndex('announcements_celebration_once_idx').on(
      t.companyId,
      t.kind,
      t.subjectEmployeeId,
      t.celebratedOn,
    ),
    index('announcements_category_id_idx').on(t.categoryId),
    index('announcements_department_id_idx').on(t.departmentId),
    index('announcements_location_id_idx').on(t.locationId),
    index('announcements_published_at_idx').on(t.publishedAt),
    index('announcements_is_published_idx').on(t.isPublished),
    index('announcements_created_by_idx').on(t.createdBy),
  ],
);

export const announcementComments = pgTable(
  'announcement_comments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    announcementId: uuid('announcement_id')
      .references(() => announcements.id, { onDelete: 'cascade' })
      .notNull(),
    createdBy: uuid('created_by')
      .references(() => users.id)
      .notNull(),
    comment: text('comment').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (t) => [
    index('announcement_comments_announcement_id_idx').on(t.announcementId),
    index('announcement_comments_created_by_idx').on(t.createdBy),
    index('announcement_comments_created_at_idx').on(t.createdAt),
  ],
);

export const announcementReactions = pgTable(
  'announcement_reactions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    announcementId: uuid('announcement_id')
      .references(() => announcements.id, { onDelete: 'cascade' })
      .notNull(),
    createdBy: uuid('created_by')
      .references(() => users.id)
      .notNull(),
    reactionType: varchar('reaction_type', { length: 20 }).notNull(),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (t) => [
    index('announcement_reactions_announcement_id_idx').on(t.announcementId),
    index('announcement_reactions_created_by_idx').on(t.createdBy),
    index('announcement_reactions_reaction_type_idx').on(t.reactionType),
  ],
);

export const commentReactions = pgTable(
  'comment_reactions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    commentId: uuid('comment_id')
      .references(() => announcementComments.id, { onDelete: 'cascade' })
      .notNull(),
    createdBy: uuid('created_by')
      .references(() => users.id)
      .notNull(),
    reactionType: varchar('reaction_type', { length: 20 }).notNull(),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (t) => [
    index('comment_reactions_comment_id_idx').on(t.commentId),
    index('comment_reactions_created_by_idx').on(t.createdBy),
    index('comment_reactions_reaction_type_idx').on(t.reactionType),
  ],
);
