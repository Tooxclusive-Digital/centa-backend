// What a new company starts with. Companies from before a key existed have
// no row for it, so they get the fallback in FeedSettingsService instead.
export const announcements = [
  // Auto-post a birthday announcement each morning for staff celebrating that
  // day. Off by default: an unwanted post about someone's birthday can't be
  // un-seen, and DOBs are often imported or entered as placeholders.
  { key: 'announcements.birthday_enabled', value: false },
  // Work anniversaries and welcomes for new joiners come from work dates,
  // not personal ones, so a new company starts with them on.
  { key: 'announcements.anniversaries_enabled', value: true },
  { key: 'announcements.welcomes_enabled', value: true },
  // Colleagues thanking each other in the feed.
  { key: 'announcements.shoutouts_enabled', value: true },
];
