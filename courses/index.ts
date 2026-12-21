import { customerServiceDifficult } from './customer-service-difficult';
import { customerServiceEssentials } from './customer-service-essentials';
import { customerServiceLeading } from './customer-service-leading';
import { dataProtection } from './data-protection';
import { disciplineAndGrievances } from './discipline-and-grievances';
import { foodHygiene } from './food-hygiene';
import { fraudTheftAndCash } from './fraud-theft-and-cash';
import { healthAndSafety } from './health-and-safety';
import { hiringAndInterviewing } from './hiring-and-interviewing';
import { newManagerEssentials } from './new-manager-essentials';
import { onboardingNewStarters } from './onboarding-new-starters';
import { payrollCompliance } from './payroll-compliance';
import { professionalCommunication } from './professional-communication';
import { respectAtWork } from './respect-at-work';
import { roadSafety } from './road-safety';
import { salescentaInventory } from './salescenta-inventory';
import { salescentaSales } from './salescenta-sales';
import { salescentaSalesLead } from './salescenta-sales-lead';
import { salescentaTill } from './salescenta-till';
import { sellingInStore } from './selling-in-store';
import { usingCentaHr } from './using-centa-hr';
import { wellbeingAndStress } from './wellbeing-and-stress';
import type { CourseSource } from '../src/modules/learning/content/types';

/** Every course, in the order the library shows them. */
export const COURSES: readonly CourseSource[] = [
  salescentaSales,
  salescentaTill,
  salescentaSalesLead,
  salescentaInventory,
  customerServiceEssentials,
  customerServiceDifficult,
  customerServiceLeading,
  professionalCommunication,
  newManagerEssentials,
  respectAtWork,
  dataProtection,
  fraudTheftAndCash,
  healthAndSafety,
  usingCentaHr,
  hiringAndInterviewing,
  onboardingNewStarters,
  disciplineAndGrievances,
  payrollCompliance,
  sellingInStore,
  wellbeingAndStress,
  roadSafety,
  foodHygiene,
];
