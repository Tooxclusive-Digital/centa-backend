import { customerServiceDifficult } from './customer-service-difficult';
import { customerServiceEssentials } from './customer-service-essentials';
import { salescentaInventory } from './salescenta-inventory';
import { salescentaSales } from './salescenta-sales';
import { salescentaSalesLead } from './salescenta-sales-lead';
import { salescentaTill } from './salescenta-till';
import type { CourseSource } from '../src/modules/learning/content/types';

/** Every course, in the order the library shows them. */
export const COURSES: readonly CourseSource[] = [
  salescentaSales,
  salescentaTill,
  salescentaSalesLead,
  salescentaInventory,
  customerServiceEssentials,
  customerServiceDifficult,
];
