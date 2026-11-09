"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.zonedTimeOn = zonedTimeOn;
exports.isWeekendKey = isWeekendKey;
exports.dayKeysBetween = dayKeysBetween;
exports.workingDayKeys = workingDayKeys;
const date_fns_1 = require("date-fns");
const date_fns_tz_1 = require("date-fns-tz");
function zonedTimeOn(dayKey, time, tz) {
    const withSeconds = time.length === 5 ? `${time}:00` : time;
    return (0, date_fns_tz_1.fromZonedTime)(`${dayKey}T${withSeconds}`, tz);
}
function isWeekendKey(dayKey, workingDaysPerWeek = 5) {
    if (workingDaysPerWeek >= 7)
        return false;
    const day = new Date(`${dayKey}T12:00:00Z`).getUTCDay();
    return day === 0 || day === 6;
}
function dayKeysBetween(fromKey, toKey) {
    if (fromKey > toKey)
        return [];
    return (0, date_fns_1.eachDayOfInterval)({
        start: (0, date_fns_1.parseISO)(fromKey),
        end: (0, date_fns_1.parseISO)(toKey),
    }).map((d) => (0, date_fns_1.format)(d, 'yyyy-MM-dd'));
}
function workingDayKeys(fromKey, toKey, options) {
    return dayKeysBetween(fromKey, toKey).filter((key) => !isWeekendKey(key, options.workingDaysPerWeek) &&
        !options.holidays.has(key));
}
//# sourceMappingURL=attendance-days.js.map