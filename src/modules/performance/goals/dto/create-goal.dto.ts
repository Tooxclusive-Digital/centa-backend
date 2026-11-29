import {
  IsString,
  IsOptional,
  IsUUID,
  IsNumber,
  ValidateIf,
  IsBoolean,
  IsIn,
} from 'class-validator';
import {
  KPI_DIRECTIONS,
  KPI_UNITS,
  type KpiDirection,
  type KpiUnit,
} from '../kpi';

export class CreateGoalDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  // ✅ NEW: allow assigning directly to a cycle
  @IsOptional()
  @IsUUID()
  cycleId?: string;

  // ✅ if cycleId NOT provided -> startDate required
  @ValidateIf((o) => !o.cycleId)
  @IsString()
  @IsOptional()
  startDate?: string;

  // ✅ optional; if omitted, backend will default to cycle end
  @IsOptional()
  @IsString()
  dueDate?: string;

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsUUID()
  groupId?: string | null;

  /** The company or team objective this contributes to. */
  @IsOptional()
  @IsUUID()
  objectiveId?: string | null;

  /** For a team: one shared task, or a separate copy for each person. */
  @IsOptional()
  @IsIn(['shared', 'copies'])
  sharing?: 'shared' | 'copies';

  @IsOptional()
  @IsUUID()
  employeeId?: string | null;

  // ✅ NEW FLAG
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  /**
   * A measured task (a KPI): its unit, starting value, target, and whether
   * higher or lower is better. Leave the unit out, or send null, for a
   * milestone task tracked by its percentage.
   */
  @IsOptional()
  @IsIn([...KPI_UNITS, null])
  kpiUnit?: KpiUnit | null;

  @IsOptional()
  @IsNumber()
  kpiStart?: number | null;

  @IsOptional()
  @IsNumber()
  kpiTarget?: number | null;

  @IsOptional()
  @IsIn([...KPI_DIRECTIONS, null])
  kpiDirection?: KpiDirection | null;
}
