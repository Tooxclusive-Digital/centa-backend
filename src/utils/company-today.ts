/** Today's date where the companies are, yyyy-mm-dd. */
export const companyToday = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(now);
