# SM-2 Spaced Repetition Algorithm (Prompt 3)
from datetime import datetime, timedelta

def calculate_sm2(quality: int, repetitions: int, ease_factor: float, interval: int) -> dict:
    """
    Implements the SuperMemo-2 algorithm for spaced repetition.
    
    Args:
        quality: User quality score (0-5)
        repetitions: Number of successful repetitions in a row
        ease_factor: Current ease factor (default 2.5)
        interval: Current interval in days
        
    Returns:
        dict containing new_interval, new_repetitions, new_ease_factor, and next_review_date
    """
    if quality < 0 or quality > 5:
        raise ValueError("Quality must be between 0 and 5")

    if quality < 3:
        # Failed to recall correctly
        new_repetitions = 0
        new_interval = 1
    else:
        new_repetitions = repetitions + 1
        
        if new_repetitions == 1:
            new_interval = 1
        elif new_repetitions == 2:
            new_interval = 6
        else:
            new_interval = round(interval * ease_factor)

    # Calculate new Ease Factor
    new_ease_factor = ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    
    # EF cannot be lower than 1.3
    new_ease_factor = max(1.3, new_ease_factor)

    # Calculate Next Review Date
    next_review_date = datetime.utcnow() + timedelta(days=new_interval)

    return {
        "interval": new_interval,
        "repetitions": new_repetitions,
        "ease_factor": round(new_ease_factor, 2),
        "next_review_date": next_review_date
    }
