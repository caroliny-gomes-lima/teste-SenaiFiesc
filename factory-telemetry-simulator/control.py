from datetime import datetime, timezone
from uuid import uuid4

from pymongo import ReturnDocument


SCENARIO_FLAGS = {
    "normal": (),
    "overheat": ("overheat",),
    "safety-breach": ("safety-breach",),
    "combined": (
        "overheat",
        "safety-breach",
    ),
}


def scenario_from_flags(flags):
    for name, values in SCENARIO_FLAGS.items():
        if set(values) == set(flags):
            return name

    raise ValueError(
        "Combinação de cenários inválida."
    )


def load_control(
    collection,
    initial_scenarios=None,
):
    initial = {
        "scenario": scenario_from_flags(
            initial_scenarios or set()
        ),
        "revision": uuid4().hex,
        "updated_at": datetime.now(timezone.utc),
    }

    # Argumentos explícitos da CLI têm prioridade
    # na primeira leitura.
    # Sem argumentos, preserva a seleção salva.
    operation = (
        "$set"
        if initial_scenarios
        else "$setOnInsert"
    )

    return collection.find_one_and_update(
        {"_id": "main"},
        {operation: initial},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )