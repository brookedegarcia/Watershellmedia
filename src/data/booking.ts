/**
 * Google Calendar appointment schedule for the 30-minute discovery call
 * (supplied by the owner from Google Calendar's "Website embed" code).
 *
 * This is the only place the booking URL lives. It is public, not a secret.
 * - BOOKING_EMBED_URL: shown in the iframe on the questionnaire's
 *   confirmation step (`gv=true` is Google's embed mode).
 * - BOOKING_PAGE_URL: the same schedule as a full page, used as the
 *   fallback link when the embedded calendar can't load.
 */
export const BOOKING_PAGE_URL =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ0glegsWClkpvws9WoKJFRYkhuxyfGZADbPENnhHP0g-rDRSpF7loSByKCvl5xjjMmphY7qETgt';

export const BOOKING_EMBED_URL = `${BOOKING_PAGE_URL}?gv=true`;
