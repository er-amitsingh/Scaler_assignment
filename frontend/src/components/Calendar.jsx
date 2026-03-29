import { useState } from 'react';
import { getDaysInMonth, getFirstDayOfMonth, isToday, isPast, toDateString, DAY_NAMES_SHORT } from '../utils/dateUtils';

export default function Calendar({ selectedDate, onSelectDate, availableDays }) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  function prevMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  }

  function nextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  }

  const canGoPrev = currentYear > today.getFullYear() || currentMonth > today.getMonth();

  const monthName = new Date(currentYear, currentMonth).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  function isDayAvailable(day) {
    const date = new Date(currentYear, currentMonth, day);
    const dateStr = toDateString(date);
    if (isPast(dateStr)) return false;
    if (!availableDays) return true;
    const dayOfWeek = date.getDay();
    return availableDays.has(dayOfWeek);
  }

  function handleDayClick(day) {
    if (!isDayAvailable(day)) return;
    const date = new Date(currentYear, currentMonth, day);
    onSelectDate(toDateString(date));
  }

  return (
    <div>
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">{monthName}</h2>
        <div className="flex gap-1">
          <button
            onClick={prevMonth}
            disabled={!canGoPrev}
            className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </button>
          <button
            onClick={nextMonth}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 mb-2">
        {DAY_NAMES_SHORT.map((name) => (
          <div key={name} className="text-center text-xs font-medium text-gray-500 py-2">
            {name}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Empty cells for days before the first day of the month */}
        {Array.from({ length: firstDay }, (_, i) => (
          <div key={`empty-${i}`} className="h-10" />
        ))}

        {/* Day cells */}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const date = new Date(currentYear, currentMonth, day);
          const dateStr = toDateString(date);
          const available = isDayAvailable(day);
          const selected = selectedDate === dateStr;
          const todayDate = isToday(dateStr);

          return (
            <button
              key={day}
              onClick={() => handleDayClick(day)}
              disabled={!available}
              className={`h-10 w-10 mx-auto rounded-full text-sm font-medium transition-all ${
                selected
                  ? 'bg-calendly-blue text-white'
                  : available
                    ? todayDate
                      ? 'text-calendly-blue font-bold hover:bg-calendly-blue-light'
                      : 'text-gray-900 hover:bg-calendly-blue-light'
                    : 'text-gray-300 cursor-not-allowed'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
