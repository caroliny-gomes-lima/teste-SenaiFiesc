from copy import deepcopy

import pytest

from control import (
    load_control,
    scenario_from_flags,
)


@pytest.mark.parametrize(
    "flags, expected",
    [
        (set(), "normal"),
        ({"overheat"}, "overheat"),
        ({"safety-breach"}, "safety-breach"),
        (
            {"overheat", "safety-breach"},
            "combined",
        ),
    ],
)
def test_cli_scenario_mapping(flags, expected):
    assert scenario_from_flags(flags) == expected


class ControlCollection:
    def __init__(self):
        self.document = {
            "_id": "main",
            "scenario": "safety-breach",
            "revision": "saved",
        }

    def find_one_and_update(
        self,
        query,
        update,
        **kwargs,
    ):
        if "$set" in update:
            self.document.update(update["$set"])

        return deepcopy(self.document)


def test_restart_preserves_saved_selection():
    control = load_control(ControlCollection())

    assert control["scenario"] == "safety-breach"
    assert control["revision"] == "saved"


def test_explicit_cli_overrides_saved_selection():
    control = load_control(
        ControlCollection(),
        {"overheat"},
    )

    assert control["scenario"] == "overheat"
    assert control["revision"] != "saved"