import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const YOUR_TIMEZONE = 'Asia/Tashkent'; // UTC+5 timezone

export const getCurrentTimeInTimezone = (): string => {
  try {
    return dayjs().tz(YOUR_TIMEZONE).format('HH:mm:ss');
  } catch (error) {
    // Fallback to manual UTC+5 calculation if timezone fails
    return dayjs().utc().add(5, 'hour').format('HH:mm:ss');
  }
};

export const getCurrentDateTimeInTimezone = (): string => {
  try {
    return dayjs().tz(YOUR_TIMEZONE).format('YYYY-MM-DD HH:mm:ss');
  } catch (error) {
    // Fallback to manual UTC+5 calculation if timezone fails
    return dayjs().utc().add(5, 'hour').format('YYYY-MM-DD HH:mm:ss');
  }
};
