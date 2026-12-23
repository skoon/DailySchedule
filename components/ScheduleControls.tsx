import React from 'react';
import type { Schedule } from '../types';

const CollectionIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v2m14 0h-2M5 11H3" />
    </svg>
);
const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);
const PencilIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
    </svg>
);
const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>
);


interface ScheduleControlsProps {
  schedules: Schedule[];
  selectedScheduleId: string | null;
  onSelectSchedule: (id: string) => void;
  onAddSchedule: () => void;
  onRenameSchedule: () => void;
  onDeleteSchedule: () => void;
  onExportSchedule?: () => void;
  onImportSchedule?: (file: File) => void;
}

const ScheduleControls: React.FC<ScheduleControlsProps> = ({
  schedules,
  selectedScheduleId,
  onSelectSchedule,
  onAddSchedule,
  onRenameSchedule,
  onDeleteSchedule,
  onExportSchedule,
  onImportSchedule,
}) => {
  
  const hasSchedules = schedules.length > 0;
  
  return (
    <section className="panel schedule-controls" aria-labelledby="schedule-controls-heading">
      <div className="panel__header">
        <span className="panel__icon"><CollectionIcon /></span>
        <h2 id="schedule-controls-heading" className="panel__title">Manage Schedules</h2>
      </div>

      <div className="schedule-controls__body">
        <div>
          <label htmlFor="schedule-select" className="sr-only">Select a schedule</label>
          <select
            id="schedule-select"
            value={selectedScheduleId || ''}
            onChange={(e) => onSelectSchedule(e.target.value)}
            className="select"
            disabled={!hasSchedules}
          >
            {hasSchedules ? (
                schedules.map(schedule => (
                    <option key={schedule.id} value={schedule.id}>
                        {schedule.name}
                    </option>
                ))
            ) : (
                <option>No schedules available</option>
            )}
          </select>
        </div>

        <div className="schedule-controls__actions">
          <button
            type="button"
            onClick={onAddSchedule}
            className="button button--primary schedule-controls__add"
          >
            <PlusIcon /> Add
          </button>
          <button
            type="button"
            onClick={onRenameSchedule}
            disabled={!selectedScheduleId}
            className="button button--neutral"
          >
            <PencilIcon /> Rename
          </button>
          <button
            type="button"
            onClick={onDeleteSchedule}
            disabled={!selectedScheduleId}
            className="button button--danger"
          >
            <TrashIcon /> Delete
          </button>
          <label className="button button--neutral button--file">
            <input
              type="file"
              accept="application/json,.json"
              className="file-input"
              onChange={(e) => {
                const files = e.target.files;
                if (files && files.length > 0) {
                  onImportSchedule && onImportSchedule(files[0]);
                  // clear the input so selecting the same file twice triggers change
                  e.currentTarget.value = '';
                }
              }}
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M3 3a2 2 0 012-2h6a1 1 0 010 2H5v12h10V7a1 1 0 112 0v8a2 2 0 01-2 2H5a2 2 0 01-2-2V3z" />
              <path d="M7 7l3-3 3 3" />
            </svg>
            Import
          </label>
          <button
            type="button"
            onClick={() => onExportSchedule && onExportSchedule()}
            disabled={!selectedScheduleId}
            className="button button--neutral"
            title="Export selected schedule as JSON"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M8 2a1 1 0 00-1 1v6H5l4 4 4-4h-2V3a1 1 0 00-1-1H8z" />
              <path d="M3 13a1 1 0 011-1h12a1 1 0 011 1v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3z" />
            </svg>
            Export
          </button>
        </div>
      </div>
    </section>
  );
};

export default ScheduleControls;
