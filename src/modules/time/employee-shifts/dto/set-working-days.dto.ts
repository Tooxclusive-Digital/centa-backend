import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsInt,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

/** The days someone works, on one shift, for one or more weeks. */
export class SetWorkingDaysDto {
  @IsUUID()
  shiftId: string;

  /** 0 is Sunday, 6 Saturday. An empty list takes them off every day. */
  @IsArray()
  @ArrayMaxSize(7)
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  weekdays: number[];

  /** The first day to set, "yyyy-mm-dd": usually the Monday shown. */
  @IsDateString()
  weekStart: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  weeks: number;
}
