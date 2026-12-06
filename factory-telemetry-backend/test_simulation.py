from datetime import (
    datetime,
    timedelta,
    timezone,
)
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient
from pymongo.errors import PyMongoError

from main import app
from services import to_simulation_response


@pytest.fixture
def database(monkeypatch):
    database = MagicMock()

    monkeypatch.setattr(
        app.state,
        "database",
        database,
        raising=False,
    )

    return database


@pytest.fixture
def client(database):
    client = TestClient(app)
    yield client
    client.close()


def test_status_before_simulator_starts(
    client,
    database,
):
    database[
        "simulation_control"
    ].find_one.return_value = None

    response = client.get("/api/simulation")

    assert response.status_code == 200
    assert response.json()["simulator_online"] is False
    assert response.json()["pending"] is True


@pytest.mark.parametrize(
    "scenario",
    [
        "normal",
        "overheat",
        "safety-breach",
        "combined",
    ],
)
def test_request_scenario(
    client,
    database,
    scenario,
):
    collection = database["simulation_control"]

    collection.find_one_and_update.side_effect = (
        lambda query, update, **kwargs:
            update["$set"]
    )

    response = client.put(
        "/api/simulation",
        json={"scenario": scenario},
    )

    assert response.status_code == 202
    assert response.json()["scenario"] == scenario
    assert response.json()["pending"] is True

    operation = (
        collection.find_one_and_update
        .call_args.args[1]["$set"]
    )

    assert operation["revision"]
    assert "applied_revision" not in operation


@pytest.mark.parametrize(
    "body",
    [
        {"scenario": "invalid"},
        {
            "scenario": "normal",
            "command": "anything",
        },
    ],
)
def test_invalid_scenario(
    client,
    database,
    body,
):
    response = client.put(
        "/api/simulation",
        json=body,
    )

    assert response.status_code == 422

    database[
        "simulation_control"
    ].find_one_and_update.assert_not_called()


@pytest.mark.parametrize("method", ["get", "put"])
def test_database_unavailable(
    client,
    database,
    method,
):
    collection = database["simulation_control"]

    collection.find_one.side_effect = PyMongoError(
        "offline"
    )
    collection.find_one_and_update.side_effect = (
        PyMongoError("offline")
    )

    if method == "get":
        response = client.get("/api/simulation")
    else:
        response = client.put(
            "/api/simulation",
            json={"scenario": "overheat"},
        )

    assert response.status_code == 503


def test_old_confirmation_does_not_confirm_new_request():
    response = to_simulation_response({
        "scenario": "overheat",
        "revision": "new",
        "applied_scenario": "normal",
        "applied_revision": "old",
        "last_seen": datetime.now(timezone.utc),
    })

    assert response.pending is True
    assert response.simulator_online is True


def test_stale_heartbeat():
    response = to_simulation_response({
        "scenario": "normal",
        "revision": "same",
        "applied_scenario": "normal",
        "applied_revision": "same",
        "last_seen": (
            datetime.now(timezone.utc)
            - timedelta(seconds=30)
        ),
    })

    assert response.pending is False
    assert response.simulator_online is False


def test_put_cors_preflight(client):
    response = client.options(
        "/api/simulation",
        headers={
            "Origin": "http://127.0.0.1:5173",
            "Access-Control-Request-Method": "PUT",
            "Access-Control-Request-Headers":
                "content-type",
        },
    )

    assert response.status_code == 200

    assert "PUT" in response.headers[
        "access-control-allow-methods"
    ]