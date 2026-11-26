import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateOffboardingBeginDto } from './create-offboarding.dto';

/** What HR can change once it has started. Not who is leaving. */
export class UpdateOffboardingDto extends PartialType(
  OmitType(CreateOffboardingBeginDto, [
    'employeeId',
    'checklistItemIds',
  ] as const),
) {}
