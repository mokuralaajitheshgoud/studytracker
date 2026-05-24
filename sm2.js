/**
 * sm2.js
 * Implementation of the SuperMemo-2 (SM-2) Spaced Repetition Algorithm.
 */

class SM2 {
    /**
     * Calculate next review parameters based on SM-2.
     * @param {number} quality - Quality of response (0-5)
     *        0: Complete blackout
     *        1: Incorrect response; remembered upon seeing the correct answer
     *        2: Incorrect response; where the correct one seemed easy to recall
     *        3: Correct response recalled with serious difficulty
     *        4: Correct response after a hesitation
     *        5: Perfect response
     * @param {number} repetitions - Number of successful repetitions in a row
     * @param {number} easeFactor - Current ease factor (default 2.5)
     * @param {number} interval - Current interval in days
     * @returns {Object} { newInterval, newRepetitions, newEaseFactor, nextReviewDate }
     */
    static calculate(quality, repetitions, easeFactor, interval) {
        let newInterval;
        let newRepetitions;
        let newEaseFactor;

        // If quality is less than 3, the user failed to recall the item correctly.
        if (quality < 3) {
            newRepetitions = 0;
            newInterval = 1;
        } else {
            newRepetitions = repetitions + 1;
            
            if (newRepetitions === 1) {
                newInterval = 1;
            } else if (newRepetitions === 2) {
                newInterval = 6;
            } else {
                newInterval = Math.round(interval * easeFactor);
            }
        }

        // Calculate new Ease Factor
        // EF':=EF+(0.1-(5-q)*(0.08+(5-q)*0.02))
        newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
        
        // EF cannot be lower than 1.3
        if (newEaseFactor < 1.3) {
            newEaseFactor = 1.3;
        }

        // Calculate Next Review Date
        const nextReviewDate = new Date();
        nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);

        return {
            interval: newInterval,
            repetitions: newRepetitions,
            easeFactor: newEaseFactor,
            nextReview: nextReviewDate.toISOString()
        };
    }
}
