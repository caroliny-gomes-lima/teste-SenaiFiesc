import argparse
import logging
import os
import time

from datetime import datetime, timezone
from pathlib import Path

from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient, ReplaceOne
from pymongo.errors import PyMongoError

from control import (
    SCENARIO_FLAGS,
    load_control,
)
from sensors import (
    create_initial_state,
    generate_readings,
)


INTERVAL_SECONDS = 2.0
logger = logging.getLogger(__name__)


def main():
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
    )

    parser = argparse.ArgumentParser(
        description="Simulador de telemetria industrial"
    )

    parser.add_argument(
        "--scenario",
        choices=["overheat", "safety-breach"],
        action="append",
        default=[],
    )

    cli_scenarios = set(
        parser.parse_args().scenario
    )

    load_dotenv(
        Path(__file__).resolve().with_name(".env")
    )

    client = MongoClient(
        os.getenv(
            "MONGODB_URI",
            "mongodb://127.0.0.1:27018",
        ),
        serverSelectionTimeoutMS=2000,
        connectTimeoutMS=2000,
        socketTimeoutMS=2000,
        tz_aware=True,
    )

    database = client[
        os.getenv(
            "MONGODB_DATABASE",
            "telemetry",
        )
    ]

    collection = database["readings"]

    control_collection = database[
        "simulation_control"
    ]

    state = create_initial_state(cli_scenarios)

    first_control_read = True
    active_control = None
    pending = []

    try:
        while True:
            cycle_started = time.monotonic()

            try:
                if not pending:
                    active_control = load_control(
                        control_collection,
                        (
                            cli_scenarios
                            if first_control_read
                            else None
                        ),
                    )

                    first_control_read = False

                    scenarios = set(
                        SCENARIO_FLAGS[
                            active_control["scenario"]
                        ]
                    )

                    pending = generate_readings(
                        state,
                        scenarios,
                    )

                    for reading in pending:
                        reading["_id"] = ObjectId()

                operations = [
                    ReplaceOne(
                        {"_id": reading["_id"]},
                        reading,
                        upsert=True,
                    )
                    for reading in pending
                ]

                collection.bulk_write(
                    operations,
                    ordered=False,
                )

                # Confirma depois de gravar o lote.
                control_collection.update_one(
                    {"_id": "main"},
                    {
                        "$set": {
                            "applied_scenario":
                                active_control["scenario"],
                            "applied_revision":
                                active_control["revision"],
                            "last_seen":
                                datetime.now(timezone.utc),
                        }
                    },
                )

                for reading in pending:
                    logger.info(
                        "%s valor=%s alerta=%s",
                        reading["sensor_id"],
                        reading["value"],
                        reading["alert_level"],
                    )

                pending = []

            except PyMongoError as error:
                logger.warning(
                    "Falha de comunicação com MongoDB. "
                    "O lote pendente será reenviado. %s",
                    error,
                )

            remaining = max(
                0.0,
                INTERVAL_SECONDS
                - (
                    time.monotonic()
                    - cycle_started
                ),
            )

            time.sleep(remaining)

    except KeyboardInterrupt:
        logger.info(
            "Simulador encerrado pelo usuário."
        )

    finally:
        client.close()


if __name__ == "__main__":
    main()