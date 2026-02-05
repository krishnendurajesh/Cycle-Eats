import { useMemo } from 'react';

/**
 * Custom hook for calculating menstrual cycle predictions and phases.
 * 
 * @param {Object} profile - User profile with cycle data
 * @param {string} profile.last_period_date - Last period start date (YYYY-MM-DD)
 * @param {number} profile.cycle_length - Average cycle length in days (default: 28)
 * @param {number} profile.period_length - Average period duration in days (default: 5)
 * @param {Array} cycleLogs - Optional array of logged cycle data to improve predictions
 * @returns {Object} Cycle calculations and predictions
 */
export function useCycleCalculations(profile, cycleLogs = []) {
    return useMemo(() => {
        // Default values
        const cycleLength = profile?.cycle_length || 28;
        const periodLength = profile?.period_length || 5;

        // Get last period date from profile or onboarding_data
        let lastPeriodDate = null;
        if (profile?.last_period_date) {
            lastPeriodDate = new Date(profile.last_period_date);
        } else if (profile?.onboarding_data?.lastPeriodStart) {
            lastPeriodDate = new Date(profile.onboarding_data.lastPeriodStart);
        }

        // If we have cycle logs with period starts, use the most recent one
        const periodLogs = cycleLogs
            .filter(log => log.flow_intensity && ['medium', 'heavy', 'light'].includes(log.flow_intensity))
            .sort((a, b) => new Date(b.log_date) - new Date(a.log_date));

        if (periodLogs.length > 0) {
            const mostRecentPeriodLog = new Date(periodLogs[0].log_date);
            if (!lastPeriodDate || mostRecentPeriodLog > lastPeriodDate) {
                lastPeriodDate = mostRecentPeriodLog;
            }
        }

        // Fallback if no date available
        if (!lastPeriodDate) {
            // Default to assuming day 1 was 14 days ago (mid-cycle)
            lastPeriodDate = new Date();
            lastPeriodDate.setDate(lastPeriodDate.getDate() - 14);
        }

        // Ensure lastPeriodDate is at midnight for accurate day calculation
        lastPeriodDate.setHours(0, 0, 0, 0);

        // Today at midnight
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Days since last period (0-indexed internally, displayed as 1-indexed)
        const msPerDay = 1000 * 60 * 60 * 24;
        const daysSinceLastPeriod = Math.floor((today - lastPeriodDate) / msPerDay);

        // Current cycle day (1-indexed)
        // Handle cycles that have gone past the expected length
        let currentCycleDay = (daysSinceLastPeriod % cycleLength) + 1;

        // Check if period is potentially late
        const isLate = daysSinceLastPeriod >= cycleLength;
        const daysLate = isLate ? daysSinceLastPeriod - cycleLength : 0;

        // Calculate ovulation day (typically 14 days before next period)
        const ovulationDay = Math.max(cycleLength - 14, periodLength + 3);

        // Fertile window (ovulation ± 2 days)
        const fertileWindowStart = ovulationDay - 2;
        const fertileWindowEnd = ovulationDay + 2;

        // Determine current phase
        let currentPhase = 'luteal';
        let phaseStartDay = 1;
        let phaseEndDay = cycleLength;

        if (currentCycleDay >= 1 && currentCycleDay <= periodLength) {
            currentPhase = 'menstrual';
            phaseStartDay = 1;
            phaseEndDay = periodLength;
        } else if (currentCycleDay > periodLength && currentCycleDay < fertileWindowStart) {
            currentPhase = 'follicular';
            phaseStartDay = periodLength + 1;
            phaseEndDay = fertileWindowStart - 1;
        } else if (currentCycleDay >= fertileWindowStart && currentCycleDay <= fertileWindowEnd) {
            currentPhase = 'ovulation';
            phaseStartDay = fertileWindowStart;
            phaseEndDay = fertileWindowEnd;
        } else {
            currentPhase = 'luteal';
            phaseStartDay = fertileWindowEnd + 1;
            phaseEndDay = cycleLength;
        }

        // Calculate next period date
        const nextPeriodDate = new Date(lastPeriodDate);
        if (isLate) {
            // If late, next period could be any day
            nextPeriodDate.setDate(nextPeriodDate.getDate() + daysSinceLastPeriod + 1);
        } else {
            nextPeriodDate.setDate(nextPeriodDate.getDate() + cycleLength);
        }

        // Days until next period
        const daysUntilPeriod = Math.max(0, Math.ceil((nextPeriodDate - today) / msPerDay));

        // Next ovulation date
        const nextOvulationDate = new Date(lastPeriodDate);
        nextOvulationDate.setDate(nextOvulationDate.getDate() + ovulationDay);
        // If ovulation has passed this cycle, calculate for next cycle
        if (nextOvulationDate < today) {
            nextOvulationDate.setDate(nextOvulationDate.getDate() + cycleLength);
        }
        const daysUntilOvulation = Math.max(0, Math.ceil((nextOvulationDate - today) / msPerDay));

        // Check if currently in fertile window
        const isInFertileWindow = currentCycleDay >= fertileWindowStart && currentCycleDay <= fertileWindowEnd;

        // Phase data with wellness info
        const phaseInfo = {
            menstrual: {
                name: 'Menstrual',
                emoji: '🌺',
                color: '#D99B8C',
                description: 'Your body is renewing. Be gentle with yourself.',
                message: "You're in your menstrual phase — rest and be gentle with yourself 🌺",
                tips: [
                    'Rest when you need to',
                    'Stay hydrated with warm drinks',
                    'Iron-rich foods help with energy',
                    'Gentle stretching can ease cramps'
                ]
            },
            follicular: {
                name: 'Follicular',
                emoji: '🌱',
                color: '#A3B89C',
                description: 'Rising energy! Great time for new beginnings.',
                message: "You're in your follicular phase — embrace fresh beginnings 🌱",
                tips: [
                    'Great time for challenging workouts',
                    'Start new projects',
                    'Socialize and network',
                    'Try new healthy foods'
                ]
            },
            ovulation: {
                name: 'Ovulation',
                emoji: '☀️',
                color: '#D4A574',
                description: 'Peak energy and confidence!',
                message: "You're in your ovulation phase — you're glowing today ☀️",
                tips: [
                    'Peak energy for workouts',
                    'Great for important conversations',
                    'You may feel more confident',
                    'Stay cool and hydrated'
                ]
            },
            luteal: {
                name: 'Luteal',
                emoji: '🌷',
                color: '#D4C5D8',
                description: 'Winding down. Focus on comfort.',
                message: "You're in your luteal phase — focus on rest and nourishing foods 🌷",
                tips: [
                    'Prioritize sleep',
                    'Reduce caffeine',
                    'Complex carbs can help mood',
                    'Light exercise like yoga'
                ]
            }
        };

        // Edge case messages
        let edgeCaseMessage = null;
        if (isLate && daysLate > 0) {
            edgeCaseMessage = {
                type: 'late',
                title: 'Period may be late',
                message: `Your period is ${daysLate} day${daysLate > 1 ? 's' : ''} past expected. This can be normal, but consider logging when it starts.`,
                severity: 'info'
            };
        }
        if (cycleLength < 21) {
            edgeCaseMessage = {
                type: 'short_cycle',
                title: 'Short cycle detected',
                message: 'Cycles under 21 days may indicate hormonal changes. Consider consulting a healthcare provider.',
                severity: 'warning'
            };
        }
        if (cycleLength > 35) {
            edgeCaseMessage = {
                type: 'long_cycle',
                title: 'Long cycle detected',
                message: 'Cycles over 35 days can be normal for some, but may indicate irregular ovulation.',
                severity: 'info'
            };
        }

        // Progress through current cycle (0-1)
        const cycleProgress = (currentCycleDay - 1) / cycleLength;

        // Progress through current phase (0-1)
        const phaseProgress = (currentCycleDay - phaseStartDay) / (phaseEndDay - phaseStartDay + 1);

        return {
            // Core cycle info
            currentCycleDay,
            currentPhase,
            cycleLength,
            periodLength,
            cycleProgress,

            // Phase info
            phaseData: phaseInfo[currentPhase],
            phaseMessage: phaseInfo[currentPhase].message,
            phaseProgress,

            // Predictions
            nextPeriodDate,
            daysUntilPeriod,
            nextOvulationDate,
            daysUntilOvulation,
            ovulationDay,

            // Fertility
            isInFertileWindow,
            fertileWindowStart,
            fertileWindowEnd,

            // Edge cases
            isLate,
            daysLate,
            edgeCaseMessage,

            // Raw date for debugging
            lastPeriodDate,

            // All phase info for reference
            allPhases: phaseInfo
        };
    }, [profile, cycleLogs]);
}

export default useCycleCalculations;
