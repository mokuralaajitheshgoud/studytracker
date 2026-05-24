# Unit Tests for Study Logic (Prompt 9)
import pytest
from datetime import datetime
from sm2 import calculate_sm2

def test_sm2_first_repetition_perfect():
    result = calculate_sm2(quality=5, repetitions=0, ease_factor=2.5, interval=0)
    assert result["interval"] == 1
    assert result["repetitions"] == 1
    assert result["ease_factor"] == 2.6
    assert isinstance(result["next_review_date"], datetime)

def test_sm2_second_repetition():
    result = calculate_sm2(quality=4, repetitions=1, ease_factor=2.5, interval=1)
    assert result["interval"] == 6
    assert result["repetitions"] == 2
    assert result["ease_factor"] == 2.5  # 2.5 + (0.1 - (5-4)*(0.08 + (5-4)*0.02)) = 2.5 + (0.1 - 0.1) = 2.5

def test_sm2_failed_recall():
    result = calculate_sm2(quality=0, repetitions=5, ease_factor=2.5, interval=20)
    assert result["interval"] == 1
    assert result["repetitions"] == 0
    # EF':=EF+(0.1-(5-0)*(0.08+(5-0)*0.02)) = EF + (0.1 - 5*(0.18)) = EF - 0.8
    assert result["ease_factor"] == 1.7

def test_sm2_invalid_quality():
    with pytest.raises(ValueError):
        calculate_sm2(quality=6, repetitions=0, ease_factor=2.5, interval=0)
