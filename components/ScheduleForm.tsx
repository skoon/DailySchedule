import React, { useState, useEffect } from 'react';
import type { Period } from '../types';

interface ScheduleFormProps {
  onAddPeriod: (period: Omit<Period, 'id'>) => void;
  onUpdatePeriod: (period: Period) => void;
  editingPeriod: Period | null;
  onCancelEdit: () => void;
  disabled?: boolean;
}

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);

const ScheduleForm: React.FC<ScheduleFormProps> = ({ onAddPeriod, onUpdatePeriod, editingPeriod, onCancelEdit, disabled = false }) => {
  const [name, setName] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:00');
  const [agenda, setAgenda] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingPeriod) {
      setName(editingPeriod.name);
      setStartTime(editingPeriod.startTime);
      setEndTime(editingPeriod.endTime);
      setAgenda(editingPeriod.agenda || '');
      setError(null);
    } else {
      setName('');
      setStartTime('08:00');
      setEndTime('09:00');
      setAgenda('');
      setError(null);
    }
  }, [editingPeriod]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;

    if (!name.trim() || !startTime || !endTime) {
      setError('All fields are required.');
      return;
    }
    if (startTime >= endTime) {
      setError('End time must be after start time.');
      return;
    }

    if (editingPeriod) {
      onUpdatePeriod({ ...editingPeriod, name, startTime, endTime, agenda });
    } else {
      onAddPeriod({ name, startTime, endTime, agenda });
      setName('');
      setAgenda('');
      // A simple logic to suggest next period time
      const [h, m] = endTime.split(':');
      const nextStartTime = `${h}:${m}`;
      const nextEndTime = `${String(parseInt(h, 10) + 1).padStart(2, '0')}:${m}`;
      setStartTime(nextStartTime);
      setEndTime(nextEndTime);
    }
    setError(null);
  };

  return (
    <section className={`panel schedule-form${disabled ? ' schedule-form--disabled' : ''}`} aria-labelledby="period-form-heading">
      <h2 id="period-form-heading" className="panel__title">{editingPeriod ? 'Edit Period' : 'Add a New Period'}</h2>
      <form onSubmit={handleSubmit} className="schedule-form__fields">
        <div className="field">
          <label htmlFor="period-name" className="field__label">Period Name</label>
          <input
            id="period-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Math, Science, Lunch"
            className="input"
            disabled={disabled}
          />
        </div>
        <div className="schedule-form__row">
          <div className="field">
            <label htmlFor="start-time" className="field__label">Start Time</label>
            <input
              id="start-time"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="input"
              disabled={disabled}
            />
          </div>
          <div className="field">
            <label htmlFor="end-time" className="field__label">End Time</label>
            <input
              id="end-time"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="input"
              disabled={disabled}
            />
          </div>
        </div>

        <div className="field">
            <label htmlFor="agenda" className="field__label">Agenda (Optional)</label>
            <textarea
                id="agenda"
                value={agenda}
                onChange={(e) => setAgenda(e.target.value)}
                placeholder="e.g., Chapter 5 review, Quiz, Group project work"
                className="input"
                rows={3}
                disabled={disabled}
            />
        </div>

        {error && <p className="schedule-form__error" role="alert">{error}</p>}

        <div className="schedule-form__actions">
            {editingPeriod && (
                <button
                    type="button"
                    onClick={onCancelEdit}
                    disabled={disabled}
                    className="button button--neutral"
                >
                    Cancel
                </button>
            )}
            <button
              type="submit"
              disabled={disabled}
              className="button button--primary"
            >
              <PlusIcon />
              {editingPeriod ? 'Save Changes' : 'Add Period'}
            </button>
        </div>
      </form>
    </section>
  );
};

export default ScheduleForm;
