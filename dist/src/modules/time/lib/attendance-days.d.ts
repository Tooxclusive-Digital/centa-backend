export declare function zonedTimeOn(dayKey: string, time: string, tz: string): Date;
export declare function isWeekendKey(dayKey: string, workingDaysPerWeek?: number): boolean;
export declare function dayKeysBetween(fromKey: string, toKey: string): string[];
export declare function workingDayKeys(fromKey: string, toKey: string, options: {
    holidays: Set<string>;
    workingDaysPerWeek: number;
}): string[];
