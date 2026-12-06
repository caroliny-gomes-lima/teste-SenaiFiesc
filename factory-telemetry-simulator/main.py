import argparse
import logging
import os
import time
from pathlib import Path

from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient, ReplaceOne
from pymongo.errors import PyMongoError

from sensors import create_initial_state, generate_readings

INTERVAL_SECONDS = 2.0
logger = logging.getLogger(__name__)

def main():
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
    )

    parser = argparse.ArgumentParser(
        description="Simulador de telemetria para gerar dados e gravar leitura dos sensores no mongoDB"
    )
    parser.add_argument(
        "--scenario",
        choices=["overheat", "safety-breach"],
        action="append",
        default=[],
    )
    scenarios = set(parser.parse_args().scenario)

    load_dotenv(Path(__file__).resolve().with_name(".env"))

    client = MongoClient(
        os.getenv("MONGODB_URI", "mongodb://127.0.0.1:27018"),
        serverSelectionTimeoutMS=2000,
        connectTimeoutMS=2000,
        socketTimeoutMS=2000,
    )
    database_name = os.getenv("MONGODB_DATABASE", "telemetry")
    collection = client[database_name]["readings"]
    state = create_initial_state(scenarios)
    pending = []

    try:
        while True:
            cycle_started = time.monotonic()

            if not pending:
                pending = generate_readings(state, scenarios)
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

            try:
                collection.bulk_write(operations, ordered=False)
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
                    "Falha ao gravar no MongoDB. "
                    "O lote pendente será reenviado. %s",
                    error,
                )

            elapsed = time.monotonic() - cycle_started
            remaining = max(0.0, INTERVAL_SECONDS - elapsed)
            time.sleep(remaining)

    except KeyboardInterrupt:
        logger.info("Simulador encerrado pelo usuário.")
    finally:
        client.close()


if __name__ == "__main__":
    main()