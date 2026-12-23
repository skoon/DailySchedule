import React from 'react';

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const CalendarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

interface CurrentTimeProps {
  date: Date;
}

const CurrentTime: React.FC<CurrentTimeProps> = ({ date }) => {
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  };
  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };

  const formattedTime = date.toLocaleTimeString('en-US', timeOptions);
  const formattedDate = date.toLocaleDateString('en-US', dateOptions);

  return (
    <section className="panel current-time" aria-live="polite" aria-labelledby="current-time-heading">
        <div className="current-time__header">
            <span className="current-time__icon"><ClockIcon /></span>
            <h2 id="current-time-heading" className="current-time__title">Current Time</h2>
        </div>
        <div
            className="current-time__value"
            aria-label={`Current time is ${formattedTime}`}
        >
            {formattedTime}
        </div>
        <div className="current-time__date" aria-label={`Current date is ${formattedDate}`}>
            <CalendarIcon />
            <span>{formattedDate}</span>
        </div>
    </section>
  );
};

export default CurrentTime;
