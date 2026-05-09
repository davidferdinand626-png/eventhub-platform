import { format, isToday, isTomorrow, isThisWeek, formatDistanceToNow, isPast, differenceInMinutes } from 'date-fns';

export const formatEventTime = (startsAt, endsAt) => {
  const start = new Date(startsAt);

  if (isToday(start)) {
    return `Tonight ${format(start, 'h:mm a')}`;
  }
  if (isTomorrow(start)) {
    return `Tomorrow ${format(start, 'h:mm a')}`;
  }
  if (isThisWeek(start)) {
    return format(start, "EEE d MMM · h:mm a");
  }
  return format(start, 'd MMM · h:mm a');
};

export const formatStartedAgo = (startsAt) => {
  const diff = differenceInMinutes(new Date(), new Date(startsAt));
  if (diff < 1) return 'Just started';
  if (diff < 60) return `Started ${diff} min ago`;
  return `Started ${Math.floor(diff / 60)}h ago`;
};

export const formatTimeUntil = (startsAt) => {
  const diff = differenceInMinutes(new Date(startsAt), new Date());
  if (diff <= 0) return 'Starting now';
  if (diff < 60) return `Starts in ${diff} min`;
  if (diff < 1440) return `Starts in ${Math.floor(diff / 60)}h`;
  return formatEventTime(startsAt);
};

export const isLiveNow = (event) => event.status === 'live';

export const isStartingSoon = (event) => {
  const diff = differenceInMinutes(new Date(event.starts_at), new Date());
  return diff > 0 && diff <= 180;
};

export const formatShortDate = (date) => format(new Date(date), 'd MMM');

export const formatFullDate = (date) =>
  format(new Date(date), 'EEEE, d MMMM yyyy · h:mm a');
