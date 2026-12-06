from datetime import datetime, timezone
from unittest.mock import MagicMock

import pytest
from bson import ObjectId
from fastapi.testclient import TestClient
from pymongo.errors import PyMongoError

from main import app


@pytest.fixture
def database(monkeypatch):
    mock_database = MagicMock()

    monkeypatch.setattr(
        app.state,
        "database",
        mock_database,
        raising=False,
    )

    return mock_database


@pytest.fixture
def client(database):
    test_client = TestClient(app)
    yield test_client
    test_client.close()


@pytest.mark.parametrize(
    "sensor_id,value,unit",
    [
        ("S01", 650.0, "°C"),
        ("S03", [0.12, 0.45, 0.08], "RMS"),
        ("S04", "OPERANDO", None),
        ("S06", False, None),
        ("S09", 2200, "RPM"),
    ],
)
def test_latest_preserves_value_types(
    client,
    database,
    sensor_id,
    value,
    unit,
):
    reading_id = ObjectId()

    document = {
        "_id": reading_id,
        "sensor_id": sensor_id,
        "sensor_name": "Sensor de teste",
        "value": value,
        "unit": unit,
        "timestamp": datetime(
            2026, 12, 6, 12, 0,
            tzinfo=timezone.utc,
        ),
        "alert_level": (
            "CRÍTICO" if value is False else "NORMAL"
        ),
    }

    database["readings"].aggregate.return_value = [document]

    response = client.get("/api/readings/latest")

    assert response.status_code == 200

    readings = response.json()

    assert len(readings) == 1
    assert readings[0]["id"] == str(reading_id)
    assert readings[0]["sensor_id"] == sensor_id
    assert readings[0]["value"] == value
    assert type(readings[0]["value"]) is type(value)
    assert readings[0]["timestamp"].endswith("Z")


def test_latest_without_readings(client, database):
    database["readings"].aggregate.return_value = []

    response = client.get("/api/readings/latest")

    assert response.status_code == 200
    assert response.json() == []


def test_latest_with_database_unavailable(client, database):
    database["readings"].aggregate.side_effect = PyMongoError(
        "Falha de conexão"
    )

    response = client.get("/api/readings/latest")

    assert response.status_code == 503
    assert "MongoDB indisponível" in response.json()["detail"]


def test_readings_with_filters(client, database):
    reading_id = ObjectId()

    document = {
        "_id": reading_id,
        "sensor_id": "S01",
        "sensor_name": "Temperatura",
        "value": 900.0,
        "unit": "°C",
        "timestamp": datetime(
            2026, 12, 6, 12, 0,
            tzinfo=timezone.utc,
        ),
        "alert_level": "ATENÇÃO",
    }

    cursor = (
        database["readings"]
        .find.return_value
        .sort.return_value
    )

    cursor.limit.return_value = [document]

    response = client.get(
        "/api/readings",
        params={
            "sensor_id": "S01",
            "from": "2026-12-06T11:00:00Z",
            "to": "2026-12-06T13:00:00Z",
            "limit": 2,
            "alert_level": "ATENÇÃO",
        },
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == str(reading_id)

    database["readings"].find.assert_called_once_with({
        "sensor_id": "S01",
        "alert_level": "ATENÇÃO",
        "timestamp": {
            "$gte": datetime(
                2026, 12, 6, 11, 0,
                tzinfo=timezone.utc,
            ),
            "$lte": datetime(
                2026, 12, 6, 13, 0,
                tzinfo=timezone.utc,
            ),
        },
    })

    cursor.limit.assert_called_once_with(2)


def test_readings_without_results(client, database):
    cursor = (
        database["readings"]
        .find.return_value
        .sort.return_value
    )

    cursor.limit.return_value = []

    response = client.get("/api/readings")

    assert response.status_code == 200
    assert response.json() == []

    database["readings"].find.assert_called_once_with({})
    cursor.limit.assert_called_once_with(100)


@pytest.mark.parametrize(
    "params",
    [
        {"sensor_id": "S99"},
        {"limit": 0},
        {"limit": 1001},
        {"limit": "abc"},
        {"from": "data-invalida"},
        {"from": "2026-12-06T12:00:00"},
        {
            "from": "2026-12-06T12:00:00Z",
            "to": "2026-12-06T11:00:00Z",
        },
        {"alert_level": "URGENTE"},
    ],
)
def test_readings_rejects_invalid_filters(
    client,
    database,
    params,
):
    response = client.get(
        "/api/readings",
        params=params,
    )

    assert response.status_code == 422
    database["readings"].find.assert_not_called()


def test_readings_with_database_unavailable(
    client,
    database,
):
    database["readings"].find.side_effect = PyMongoError(
        "Falha de conexão"
    )

    response = client.get("/api/readings")

    assert response.status_code == 503
    assert "MongoDB indisponível" in response.json()["detail"]

@pytest.mark.parametrize(
    "level",
    [
        None,
        "ATENÇÃO",
        "CRÍTICO",
    ],
)
def test_alerts_filters_levels(client, database, level):
    reading_level = level or "CRÍTICO"
    is_attention = reading_level == "ATENÇÃO"

    document = {
        "_id": ObjectId(),
        "sensor_id": "S01" if is_attention else "S02",
        "sensor_name": (
            "Temperatura" if is_attention else "Pressão"
        ),
        "value": 900.0 if is_attention else 225.0,
        "unit": "°C" if is_attention else "Bar",
        "timestamp": datetime(
            2026, 12, 6, 12, 0,
            tzinfo=timezone.utc,
        ),
        "alert_level": reading_level,
    }

    cursor = (
        database["readings"]
        .find.return_value
        .sort.return_value
    )

    cursor.limit.return_value = [document]

    params = (
        {} if level is None
        else {"alert_level": level}
    )

    response = client.get(
        "/api/alerts",
        params=params,
    )

    assert response.status_code == 200

    readings = response.json()

    assert len(readings) == 1
    assert readings[0]["alert_level"] == reading_level

    expected_level = (
        {"$in": ["ATENÇÃO", "CRÍTICO"]}
        if level is None
        else level
    )

    database["readings"].find.assert_called_once_with({
        "alert_level": expected_level,
    })


def test_alerts_with_period(client, database):
    cursor = (
        database["readings"]
        .find.return_value
        .sort.return_value
    )

    cursor.limit.return_value = []

    response = client.get(
        "/api/alerts",
        params={
            "sensor_id": "S01",
            "from": "2026-12-06T11:00:00Z",
            "to": "2026-12-06T13:00:00Z",
            "limit": 5,
        },
    )

    assert response.status_code == 200

    database["readings"].find.assert_called_once_with({
        "sensor_id": "S01",
        "alert_level": {
            "$in": ["ATENÇÃO", "CRÍTICO"]
        },
        "timestamp": {
            "$gte": datetime(
                2026, 12, 6, 11, 0,
                tzinfo=timezone.utc,
            ),
            "$lte": datetime(
                2026, 12, 6, 13, 0,
                tzinfo=timezone.utc,
            ),
        },
    })

    cursor.limit.assert_called_once_with(5)


def test_alerts_without_results(client, database):
    cursor = (
        database["readings"]
        .find.return_value
        .sort.return_value
    )

    cursor.limit.return_value = []

    response = client.get("/api/alerts")

    assert response.status_code == 200
    assert response.json() == []


@pytest.mark.parametrize(
    "params",
    [
        {"alert_level": "NORMAL"},
        {"alert_level": "URGENTE"},
        {"from": "2026-12-06T12:00:00"},
        {
            "from": "2026-12-06T12:00:00Z",
            "to": "2026-12-06T11:00:00Z",
        },
    ],
)
def test_alerts_rejects_invalid_filters(
    client,
    database,
    params,
):
    response = client.get(
        "/api/alerts",
        params=params,
    )

    assert response.status_code == 422
    database["readings"].find.assert_not_called()


def test_alerts_with_database_unavailable(
    client,
    database,
):
    database["readings"].find.side_effect = PyMongoError(
        "Falha de conexão"
    )

    response = client.get("/api/alerts")

    assert response.status_code == 503
    assert "MongoDB indisponível" in response.json()["detail"]


def test_health_with_database_available(client, database):
    database.command.return_value = {"ok": 1}

    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["api"] == "online"
    assert response.json()["database"] == "online"


def test_health_with_database_unavailable(client, database):
    database.command.side_effect = PyMongoError(
        "Falha de conexão"
    )

    response = client.get("/api/health")

    assert response.status_code == 503
    assert response.json()["detail"]["database"] == "offline"

@pytest.mark.parametrize(
    "origin",
    [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
)
def test_cors_accepts_frontend_origin(client, origin):
    response = client.options(
        "/api/readings",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code == 200
    assert (
        response.headers["access-control-allow-origin"]
        == origin
    )


def test_cors_on_database_error(client, database):
    database["readings"].find.side_effect = PyMongoError(
        "Falha de conexão"
    )

    origin = "http://localhost:5173"

    response = client.get(
        "/api/readings",
        headers={"Origin": origin},
    )

    assert response.status_code == 503
    assert (
        response.headers["access-control-allow-origin"]
        == origin
    )