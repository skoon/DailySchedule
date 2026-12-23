import React, { useState, useMemo, useEffect } from 'react';
import ScheduleForm from './components/ScheduleForm';
import CurrentTime from './components/CurrentTime';
import ScheduleControls from './components/ScheduleControls';
import ActivePeriodDisplay from './components/ActivePeriodDisplay';
import type { Period, Schedule } from './types';

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.415L11 9.586V6z" clipRule="evenodd" />
    </svg>
);

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
    </svg>
);

const EmptyPeriodsState = () => (
    <div className="panel empty-state">
        <svg className="empty-state__icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="empty-state__title">No periods added yet</h3>
        <p className="empty-state__text">
            Get started by adding a class period using the form.
        </p>
    </div>
);

const NoSchedulesState = () => (
    <div className="panel empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" className="empty-state__icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v2m14 0h-2M5 11H3" />
        </svg>
        <h3 className="empty-state__title">No Schedules Created</h3>
        <p className="empty-state__text">
            Click "Add New Schedule" to get started.
        </p>
    </div>
);

function uuidv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'
    .replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0, 
            v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

const formatTime = (time: string): string => {
    if (!time) return '';
    const [hourStr, minute] = time.split(':');
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12;
    hour = hour ? hour : 12; // the hour '0' should be '12'
    return `${hour}:${minute} ${ampm}`;
};

const formatDuration = (start: string, end: string): string => {
    const toMinutes = (time: string): number => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    };
    const totalMinutes = toMinutes(end) - toMinutes(start);
    if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return '';
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    if (hours && minutes) return `${hours}h ${minutes}m`;
    if (hours) return `${hours}h`;
    return `${minutes}m`;
};

const App: React.FC = () => {
    const [schedules, setSchedules] = useState<Schedule[]>(() => {
        try {
            const saved = localStorage.getItem('classSchedules');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error("Could not load schedules from local storage", e);
            return [];
        }
    });

    const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(() => {
        return localStorage.getItem('selectedScheduleId');
    });

    const [currentTime, setCurrentTime] = useState(new Date());
    const [expandedPeriods, setExpandedPeriods] = useState<Record<string, boolean>>({});
    const [editingPeriod, setEditingPeriod] = useState<Period | null>(null);

     useEffect(() => {
        const timerId = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timerId);
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('classSchedules', JSON.stringify(schedules));
            if (selectedScheduleId) {
                localStorage.setItem('selectedScheduleId', selectedScheduleId);
            } else {
                localStorage.removeItem('selectedScheduleId');
            }
        } catch (e) {
            console.error("Could not save schedules to local storage", e);
        }
    }, [schedules, selectedScheduleId]);


    useEffect(() => {
        // On initial load, if there are no schedules, create a default one.
        if (schedules.length === 0) {
            const defaultScheduleId = uuidv4();
            const defaultSchedule: Schedule = {
                id: defaultScheduleId,
                name: "My First Schedule",
                periods: []
            };
            setSchedules([defaultSchedule]);
            setSelectedScheduleId(defaultScheduleId);
            return;
        }

        // If a schedule ID is selected, check if it's still valid in the current schedules list.
        const isSelectedIdValid = schedules.some(s => s.id === selectedScheduleId);

        // If the selected ID is invalid (e.g., stale from localStorage or schedule was deleted)
        // or no schedule is selected, default to the first schedule in the list.
        if (!isSelectedIdValid) {
            setSelectedScheduleId(schedules[0].id);
        }
    }, [schedules, selectedScheduleId]);


    const selectedSchedule = useMemo(() => {
        return schedules.find(s => s.id === selectedScheduleId);
    }, [schedules, selectedScheduleId]);

    const sortedPeriods = useMemo(() => {
        if (!selectedSchedule) return [];
        return [...selectedSchedule.periods].sort((a, b) => a.startTime.localeCompare(b.startTime));
    }, [selectedSchedule]);
    
    const { activePeriod, nextPeriod } = useMemo(() => {
        if (!selectedSchedule || sortedPeriods.length === 0) {
            return { activePeriod: null, nextPeriod: null };
        }

        const now = new Date(currentTime);
        const currentTimeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        let active: Period | null = null;
        let next: Period | null = null;

        for (let i = 0; i < sortedPeriods.length; i++) {
            const period = sortedPeriods[i];
            if (currentTimeString >= period.startTime && currentTimeString < period.endTime) {
                active = period;
                if (i + 1 < sortedPeriods.length) {
                    next = sortedPeriods[i+1];
                }
                break;
            }
        }

        if (!active) {
            for (const period of sortedPeriods) {
                if (currentTimeString < period.startTime) {
                    next = period;
                    break;
                }
            }
        }

        return { activePeriod: active, nextPeriod: next };

    }, [currentTime, sortedPeriods, selectedSchedule]);

    const addPeriod = (newPeriod: Omit<Period, 'id'>) => {
        if (!selectedScheduleId) return;
        setSchedules(prevSchedules => 
            prevSchedules.map(schedule => {
                if (schedule.id === selectedScheduleId) {
                    return {
                        ...schedule,
                        periods: [...schedule.periods, { ...newPeriod, id: uuidv4() }]
                    };
                }
                return schedule;
            })
        );
    };

    const deletePeriod = (id: string) => {
        if (!selectedScheduleId) return;
        setSchedules(prevSchedules =>
            prevSchedules.map(schedule => {
                if (schedule.id === selectedScheduleId) {
                    return {
                        ...schedule,
                        periods: schedule.periods.filter(p => p.id !== id)
                    };
                }
                return schedule;
            })
        );
    };

    const updatePeriod = (updatedPeriod: Period) => {
        if (!selectedScheduleId) return;
        setSchedules(prevSchedules =>
            prevSchedules.map(schedule => {
                if (schedule.id === selectedScheduleId) {
                    return {
                        ...schedule,
                        periods: schedule.periods.map(period =>
                            period.id === updatedPeriod.id ? updatedPeriod : period
                        )
                    };
                }
                return schedule;
            })
        );
        setEditingPeriod(null); // Exit edit mode after updating
    };

    const togglePeriodExpansion = (periodId: string) => {
        setExpandedPeriods(prev => ({
            ...prev,
            [periodId]: !prev[periodId]
        }));
    };
    
    const handleAddSchedule = () => {
        const name = prompt("Enter a name for the new schedule:", "New Schedule");
        if (name && name.trim()) {
            const newScheduleId = uuidv4();
            const newSchedule: Schedule = {
                id: newScheduleId,
                name: name.trim(),
                periods: []
            };
            setSchedules(prev => [...prev, newSchedule]);
            setSelectedScheduleId(newScheduleId);
        }
    };

    const handleRenameSchedule = () => {
        if (!selectedScheduleId) return;
        const currentSchedule = schedules.find(s => s.id === selectedScheduleId);
        if (!currentSchedule) return;

        const newName = prompt("Enter a new name for the schedule:", currentSchedule.name);
        if (newName && newName.trim() && newName.trim() !== currentSchedule.name) {
            setSchedules(prev => prev.map(s => s.id === selectedScheduleId ? { ...s, name: newName.trim() } : s));
        }
    };

    const handleDeleteSchedule = () => {
        if (!selectedScheduleId) return;
        const currentSchedule = schedules.find(s => s.id === selectedScheduleId);
        if (!currentSchedule) return;

        if (confirm(`Are you sure you want to delete the "${currentSchedule.name}" schedule? This action cannot be undone.`)) {
            const idToDelete = selectedScheduleId;
            setSchedules(prev => {
                const remaining = prev.filter(s => s.id !== idToDelete);
                if (selectedScheduleId === idToDelete) {
                    setSelectedScheduleId(remaining.length > 0 ? remaining[0].id : null);
                }
                return remaining;
            });
        }
    };

    const sanitizeFileName = (name: string) => {
        return name.replace(/[^a-z0-9\-_. ]/gi, '_');
    };

    const exportSchedule = (scheduleId?: string | null) => {
        const id = scheduleId ?? selectedScheduleId;
        if (!id) {
            alert('No schedule selected to export.');
            return;
        }

        const schedule = schedules.find(s => s.id === id);
        if (!schedule) {
            alert('Selected schedule not found.');
            return;
        }

        try {
            const dataStr = JSON.stringify(schedule, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const fileName = `${sanitizeFileName(schedule.name)}_${schedule.id}.json`;
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        } catch (e) {
            console.error('Failed to export schedule', e);
            alert('Failed to export schedule. See console for details.');
        }
    };

    const isValidScheduleShape = (obj: any): obj is Schedule => {
        return obj && typeof obj === 'object' && typeof obj.id === 'string' && typeof obj.name === 'string' && Array.isArray(obj.periods);
    };

    const importSchedule = async (file?: File) => {
        if (!file) {
            alert('No file selected for import.');
            return;
        }

        try {
            const text = await file.text();
            const parsed = JSON.parse(text);

            if (!isValidScheduleShape(parsed)) {
                alert('The selected file does not appear to be a valid schedule JSON.');
                return;
            }

            // If the id already exists, generate a new one to avoid collisions
            const idExists = schedules.some(s => s.id === parsed.id);
            const newSchedule: Schedule = {
                ...parsed,
                id: idExists ? uuidv4() : parsed.id,
                // Ensure periods are well-formed
                periods: Array.isArray(parsed.periods) ? parsed.periods.map((p: any) => ({
                    id: typeof p.id === 'string' ? p.id : uuidv4(),
                    name: typeof p.name === 'string' ? p.name : 'Imported Period',
                    startTime: typeof p.startTime === 'string' ? p.startTime : '08:00',
                    endTime: typeof p.endTime === 'string' ? p.endTime : '09:00',
                })) : []
            };

            if (idExists) {
                newSchedule.name = `${newSchedule.name} (imported)`;
            }

            setSchedules(prev => [...prev, newSchedule]);
            setSelectedScheduleId(newSchedule.id);
            alert(`Imported schedule "${newSchedule.name}" successfully.`);
        } catch (e) {
            console.error('Failed to import schedule', e);
            alert('Failed to import schedule. See console for details.');
        }
    };

    const scheduleControls = (
        <ScheduleControls
            schedules={schedules}
            selectedScheduleId={selectedScheduleId}
            onSelectSchedule={setSelectedScheduleId}
            onAddSchedule={handleAddSchedule}
            onRenameSchedule={handleRenameSchedule}
            onDeleteSchedule={handleDeleteSchedule}
            onExportSchedule={exportSchedule}
            onImportSchedule={importSchedule}
        />
    );

    return (
        <div className="app">
            <div className="app__container">
                <header className="app-header">
                    <p className="app-header__eyebrow">Daily Planner</p>
                    <h1 className="app-header__title">Class Schedule Builder</h1>
                    <p className="app-header__subtitle">
                        Organize your school day with ease.
                    </p>
                </header>

                <div className="app-layout">
                    <main className="app-main">
                        {schedules.length > 0 ? (
                            <>
                                <ActivePeriodDisplay
                                    activePeriod={activePeriod}
                                    nextPeriod={nextPeriod}
                                    currentTime={currentTime}
                                />

                                <section className="schedule-section" aria-labelledby="schedule-heading">
                                    <div className="schedule-section__header">
                                        <h2 id="schedule-heading" className="schedule-section__title">{selectedSchedule?.name || 'Schedule'}</h2>
                                        {sortedPeriods.length > 0 && (
                                            <span className="schedule-section__count">
                                                {sortedPeriods.length} {sortedPeriods.length === 1 ? 'period' : 'periods'}
                                            </span>
                                        )}
                                    </div>
                                    <div className="period-list">
                                        {sortedPeriods.length > 0 ? (
                                            sortedPeriods.map((period, index) => {
                                                const isActive = activePeriod?.id === period.id;
                                                const isExpanded = Boolean(expandedPeriods[period.id]);
                                                const duration = formatDuration(period.startTime, period.endTime);
                                                return (
                                                    <article key={period.id} className={`period-card${isActive ? ' period-card--active' : ''}`}>
                                                        <div className="period-card__row">
                                                            <div className="period-card__index" aria-hidden="true">{index + 1}</div>
                                                            <div className="period-card__info">
                                                                <div className="period-card__title-row">
                                                                    <h3 className="period-card__name">{period.name}</h3>
                                                                    {isActive && <span className="period-card__badge">Now</span>}
                                                                </div>
                                                                <div className="period-card__meta">
                                                                    <ClockIcon />
                                                                    <span>{formatTime(period.startTime)} – {formatTime(period.endTime)}</span>
                                                                    {duration && <span className="period-card__duration">{duration}</span>}
                                                                </div>
                                                            </div>
                                                            <div className="period-card__actions">
                                                                {period.agenda && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => togglePeriodExpansion(period.id)}
                                                                        className="icon-button"
                                                                        aria-label="Toggle agenda"
                                                                        aria-expanded={isExpanded}
                                                                    >
                                                                        <svg xmlns="http://www.w3.org/2000/svg" className={`icon icon--sm period-card__chevron${isExpanded ? ' period-card__chevron--open' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                                                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                        </svg>
                                                                    </button>
                                                                )}
                                                                {selectedSchedule && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setEditingPeriod(period)}
                                                                        className="icon-button icon-button--primary"
                                                                        aria-label={`Edit ${period.name} period`}
                                                                    >
                                                                        <svg xmlns="http://www.w3.org/2000/svg" className="icon icon--sm" viewBox="0 0 20 20" fill="currentColor">
                                                                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                                                        </svg>
                                                                    </button>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => deletePeriod(period.id)}
                                                                    className="icon-button icon-button--danger"
                                                                    aria-label={`Delete ${period.name} period`}
                                                                >
                                                                    <TrashIcon />
                                                                </button>
                                                            </div>
                                                        </div>
                                                        {isExpanded && period.agenda && (
                                                            <div className="period-card__agenda">
                                                                <h4 className="period-card__agenda-title">Agenda</h4>
                                                                <p className="period-card__agenda-text">{period.agenda}</p>
                                                            </div>
                                                        )}
                                                    </article>
                                                );
                                            })
                                        ) : (
                                            <EmptyPeriodsState />
                                        )}
                                    </div>
                                </section>

                                <ScheduleForm
                                    onAddPeriod={addPeriod}
                                    onUpdatePeriod={updatePeriod}
                                    editingPeriod={editingPeriod}
                                    onCancelEdit={() => setEditingPeriod(null)}
                                    disabled={!selectedSchedule}
                                />
                            </>
                        ) : (
                            <NoSchedulesState />
                        )}
                    </main>
                    <aside className="app-sidebar">
                        <CurrentTime date={currentTime} />
                        {scheduleControls}
                    </aside>
                </div>

                <footer className="app-footer">
                    <p>&copy; {new Date().getFullYear()} Class Schedule Builder. Happy teaching!</p>
                </footer>
            </div>
        </div>
    );
};

export default App;
