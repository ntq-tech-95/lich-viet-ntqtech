import { useEffect, useState } from 'react';
import type { SolarDate } from '../core/lunar';

interface LiveClock {
  todaySolar: SolarDate;
  currentHour: number;
}

function readNow(): LiveClock {
  const now = new Date();
  return {
    todaySolar: {
      day: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    },
    currentHour: now.getHours(),
  };
}

/**
 * Tự động cập nhật ngày "Hôm nay" và giờ hiện tại mỗi phút hoặc khi cửa sổ được mở lại.
 * Giúp ứng dụng Desktop (Electron) và PWA mở lâu không bị lệch ngày khi qua 00:00.
 */
export function useLiveClock(): LiveClock {
  const [clock, setClock] = useState<LiveClock>(readNow);

  useEffect(() => {
    const sync = () => {
      const next = readNow();
      setClock((prev) =>
        prev.currentHour === next.currentHour &&
        prev.todaySolar.day === next.todaySolar.day &&
        prev.todaySolar.month === next.todaySolar.month &&
        prev.todaySolar.year === next.todaySolar.year
          ? prev
          : next,
      );
    };

    const timer = window.setInterval(sync, 60_000);
    window.addEventListener('focus', sync);
    document.addEventListener('visibilitychange', sync);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return clock;
}
