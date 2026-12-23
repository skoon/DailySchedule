import React, { useMemo } from 'react';
import type { Period } from '../types';

interface ActivePeriodDisplayProps {
    activePeriod: Period | null;
    nextPeriod: Period | null;
    currentTime: Date;
}

const formatTime = (time: string): string => {
    if (!time) return '';
    const [hourStr, minute] = time.split(':');
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12;
    hour = hour ? hour : 12;
    return `${hour}:${minute} ${ampm}`;
};

const getSecondsFromTimeString = (timeString: string): number => {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 3600 + minutes * 60;
};

const ActivePeriodDisplay: React.FC<ActivePeriodDisplayProps> = ({ activePeriod, nextPeriod, currentTime }) => {

    const progressData = useMemo(() => {
        if (!activePeriod) return null;

        const startTimeInSeconds = getSecondsFromTimeString(activePeriod.startTime);
        const endTimeInSeconds = getSecondsFromTimeString(activePeriod.endTime);
        const currentTimeInSeconds = currentTime.getHours() * 3600 + currentTime.getMinutes() * 60 + currentTime.getSeconds();
        
        const totalDuration = endTimeInSeconds - startTimeInSeconds;
        const elapsedSeconds = currentTimeInSeconds - startTimeInSeconds;
        
        const progress = Math.max(0, Math.min(100, (elapsedSeconds / totalDuration) * 100));

        const remainingSecondsTotal = Math.max(0, endTimeInSeconds - currentTimeInSeconds);
        const remainingMinutes = Math.floor(remainingSecondsTotal / 60);
        const remainingSeconds = remainingSecondsTotal % 60;
        
        return {
            progress,
            remainingMinutes,
            remainingSeconds,
        };
    }, [activePeriod, currentTime]);


    return (
        <section className={`live-status${activePeriod ? ' live-status--active' : ''}`} aria-labelledby="live-status-heading">
            <div className="live-status__header">
                {activePeriod && <span className="live-status__dot" aria-hidden="true" />}
                <h2 id="live-status-heading" className="live-status__heading">Live Status</h2>
            </div>
            {activePeriod && progressData ? (
                <div className="live-status__active">
                    <div>
                        <p className="live-status__label">Currently Active</p>
                        <h3 className="live-status__name">{activePeriod.name}</h3>
                        <p className="live-status__time">
                            {formatTime(activePeriod.startTime)} – {formatTime(activePeriod.endTime)}
                        </p>
                    </div>
                    <div className="live-status__progress">
                        <div className="live-status__progress-meta">
                            <span>Progress</span>
                            <span>
                                {progressData.remainingMinutes}m {progressData.remainingSeconds.toString().padStart(2, '0')}s remaining
                            </span>
                        </div>
                        <div className="live-status__track">
                            <div
                                className="live-status__bar"
                                style={{ width: `${progressData.progress}%` }}
                                role="progressbar"
                                aria-valuenow={progressData.progress}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label={`${activePeriod.name} progress`}
                            ></div>
                        </div>
                    </div>
                    {activePeriod.agenda && (
                        <div className="live-status__agenda">
                            <h4 className="live-status__agenda-title">Today's Agenda</h4>
                            <p className="live-status__agenda-text">{activePeriod.agenda}</p>
                        </div>
                    )}
                    {nextPeriod && (
                        <p className="live-status__next">
                            <strong>Up next:</strong> {nextPeriod.name} at {formatTime(nextPeriod.startTime)}
                        </p>
                    )}
                </div>
            ) : nextPeriod ? (
                <div className="live-status__empty">
                    <p className="live-status__empty-title">No active period right now.</p>
                    <p className="live-status__empty-text">
                        <strong>Up next:</strong> {nextPeriod.name} at {formatTime(nextPeriod.startTime)}
                    </p>
                </div>
            ) : (
                <div className="live-status__empty">
                    <p className="live-status__empty-title">No active or upcoming periods.</p>
                    <p className="live-status__empty-text">The school day may be over.</p>
                </div>
            )}
        </section>
    );
};

export default ActivePeriodDisplay;
