import { describe, expect, it } from 'vitest';
import {
  buildUpcomingReminders,
  DEFAULT_NOTIFICATION_SETTINGS,
  getTodaysDueReminders,
} from '../notifications';
import { convertSolar2Lunar, type PersonalEvent } from '../../core/lunar';
import { matchesPersonalEventOnDay } from '../../hooks/useEvents';

describe('Reminder Scheduling (Mùng 1, Rằm & Giỗ chạp)', () => {
  it('generates upcoming Mùng 1 and Rằm reminders chronologically', () => {
    const now = new Date(2026, 10, 24, 6, 0, 0); // 24/11/2026 06:00 (16/10 Âm lịch)
    const reminders = buildUpcomingReminders([], DEFAULT_NOTIFICATION_SETTINGS, now);

    expect(reminders.length).toBeGreaterThanOrEqual(10);
    // Ngày 16/10 Âm lịch -> Mùng 1/11 ÂL là 09/12/2026 Dương lịch
    expect(reminders[0].title).toContain('Mùng 1');
    expect(reminders[0].solar).toEqual({ day: 9, month: 12, year: 2026 });
    expect(reminders[0].at.getHours()).toBe(7);
    expect(reminders[0].at.getMinutes()).toBe(30);
  });

  it('schedules yearly lunar personal events accurately', () => {
    const now = new Date(2026, 10, 24, 6, 0, 0); // 24/11/2026
    const events: PersonalEvent[] = [
      {
        id: 'gio-1',
        title: 'Giỗ Ông Nội',
        calendarType: 'lunar',
        day: 20,
        month: 10,
        repeatYearly: true,
        category: 'gio-chap',
        createdAt: '2026-01-01T00:00:00Z',
      },
    ];
    const reminders = buildUpcomingReminders(
      events,
      { ...DEFAULT_NOTIFICATION_SETTINGS, includeMung1AndRam: false },
      now,
    );

    expect(reminders).toHaveLength(1);
    expect(reminders[0].title).toBe('Nhắc lịch: Giỗ Ông Nội');
    // 24/11/2026 là 16/10 ÂL -> 20/10 ÂL là 28/11/2026
    expect(reminders[0].solar).toEqual({ day: 28, month: 11, year: 2026 });
  });

  it('falls back day-30 lunar events to day 29 in short months and supports advance reminders', () => {
    const gio30Tet: PersonalEvent = {
      id: 'gio-30',
      title: 'Cúng Tất niên 30 Tết',
      calendarType: 'lunar',
      day: 30,
      month: 12,
      repeatYearly: true,
      category: 'gio-chap',
      createdAt: '2026-01-01T00:00:00Z',
    };

    // Tháng Chạp năm 2025 chỉ có 29 ngày (ngày 29/12 ÂL = 16/02/2026 Dương lịch)
    const eveSolar = { day: 16, month: 2, year: 2026 };
    const eveLunar = convertSolar2Lunar(eveSolar.day, eveSolar.month, eveSolar.year);
    expect(matchesPersonalEventOnDay(gio30Tet, eveSolar, eveLunar)).toBe(true);

    // Kiểm tra nhắc trước 1 ngày (15/02/2026) và đúng ngày (16/02/2026)
    const now = new Date(2026, 1, 10, 6, 0, 0); // 10/02/2026
    const reminders = buildUpcomingReminders(
      [gio30Tet],
      {
        ...DEFAULT_NOTIFICATION_SETTINGS,
        includeMung1AndRam: false,
        remindBeforeDays: 1,
      },
      now,
    );
    expect(reminders).toHaveLength(2);
    expect(reminders[0].title).toBe('Ngày mai: Cúng Tất niên 30 Tết');
    expect(reminders[0].at.getDate()).toBe(15);
    expect(reminders[1].title).toBe('Nhắc lịch: Cúng Tất niên 30 Tết');
    expect(reminders[1].at.getDate()).toBe(16);

    const dueTomorrow = getTodaysDueReminders(
      [gio30Tet],
      {
        ...DEFAULT_NOTIFICATION_SETTINGS,
        includeMung1AndRam: false,
        remindBeforeDays: 1,
      },
      { day: 15, month: 2, year: 2026 },
    );
    expect(dueTomorrow).toContain('Ngày mai: Cúng Tất niên 30 Tết');
  });
});
