import pytest

from sensors import classify_reading

@pytest.mark.parametrize(
    "sensor_id,value,expected",
    [
        ("S01", 850.0, "NORMAL"),
        ("S01", 850.01, "ATENÇÃO"),
        ("S02", 200.0, "NORMAL"),
        ("S02", 200.01, "CRÍTICO"),
        ("S03", [0.12, 0.45, 0.08], "NORMAL"),
        ("S04", "FALHA", "ATENÇÃO"),
        ("S04", "MANUTENÇÃO", "NORMAL"),
        ("S06", True, "NORMAL"),
        ("S06", False, "CRÍTICO"),
        ("S09", 3200, "NORMAL"),
        ("S09", 3201, "ATENÇÃO"),
    ],
)

def test_alert_rules(sensor_id, value, expected):
    assert classify_reading(sensor_id, value) == expected