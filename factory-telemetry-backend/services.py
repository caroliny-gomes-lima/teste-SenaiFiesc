from pymongo.database import Database
from datetime import datetime, timezone
from uuid import uuid4

from pymongo import ReturnDocument

from schemas import (
    AlertFilters,
    ReadingFilters,
    ReadingResponse,
    ScenarioName,
    SimulationResponse,
)

def to_reading_response(document: dict) -> ReadingResponse:
    return ReadingResponse(
        id=str(document["_id"]),
        sensor_id=document["sensor_id"],
        sensor_name=document["sensor_name"],
        value=document["value"],
        unit=document["unit"],
        timestamp=document["timestamp"],
        alert_level=document["alert_level"],
    )

def get_latest_readings(database: Database) -> list[ReadingResponse]:
    pipeline = [
        {
            "$sort": {
                "sensor_id": 1,
                "timestamp": -1,
                "_id": -1,
            }
        },
        {
            "$group": {
                "_id": "$sensor_id",
                "reading": {"$first": "$$ROOT"},
            }
        },
        {
            "$replaceRoot": {
                "newRoot": "$reading",
            }
        },
        {
            "$sort": {
                "sensor_id": 1,
            }
        },
    ]

    documents = database["readings"].aggregate(pipeline)

    return [
        to_reading_response(document)
        for document in documents
    ]


def get_readings(
    database: Database,
    filters: ReadingFilters,
    *,
    only_alerts: bool = False,
) -> list[ReadingResponse]:
    query: dict = {}

    if filters.sensor_id is not None:
        query["sensor_id"] = filters.sensor_id

    if filters.alert_level is not None:
        query["alert_level"] = filters.alert_level
    elif only_alerts:
        query["alert_level"] = {
            "$in": ["ATENÇÃO", "CRÍTICO"]
        }

    timestamp_filter: dict = {}

    if filters.from_date is not None:
        timestamp_filter["$gte"] = filters.from_date

    if filters.to_date is not None:
        timestamp_filter["$lte"] = filters.to_date

    if timestamp_filter:
        query["timestamp"] = timestamp_filter

    documents = (
        database["readings"]
        .find(query)
        .sort([
            ("timestamp", -1),
            ("_id", -1),
        ])
        .limit(filters.limit)
    )

    return [
        to_reading_response(document)
        for document in documents
    ]


def get_alerts(
    database: Database,
    filters: AlertFilters,
) -> list[ReadingResponse]:
    return get_readings(
        database,
        filters,
        only_alerts=True,
    )

def to_simulation_response(
    document: dict,
) -> SimulationResponse:
    last_seen = document.get("last_seen")

    online = (
        last_seen is not None
        and (
            datetime.now(timezone.utc) - last_seen
        ).total_seconds() <= 10
    )

    scenario = document.get("scenario", "normal")

    pending = (
        document.get("revision") is None
        or document.get("revision")
        != document.get("applied_revision")
        or document.get("applied_scenario")
        != scenario
    )

    return SimulationResponse(
        scenario=scenario,
        applied_scenario=document.get(
            "applied_scenario"
        ),
        pending=pending,
        simulator_online=online,
        updated_at=document.get("updated_at"),
        last_seen=last_seen,
    )


def get_simulation(
    database: Database,
) -> SimulationResponse:
    document = database[
        "simulation_control"
    ].find_one({"_id": "main"})

    return to_simulation_response(document or {})


def set_simulation(
    database: Database,
    scenario: ScenarioName,
) -> SimulationResponse:
    document = database[
        "simulation_control"
    ].find_one_and_update(
        {"_id": "main"},
        {
            "$set": {
                "scenario": scenario,
                "revision": uuid4().hex,
                "updated_at": datetime.now(
                    timezone.utc
                ),
            }
        },
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )

    return to_simulation_response(document)