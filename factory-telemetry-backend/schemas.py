from typing import Literal, Self

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    StrictBool,
    StrictFloat,
    StrictInt,
    StrictStr,
    model_validator,
)


SensorId = Literal[
    "S01", "S02", "S03", "S04", "S06", "S09"
]

AlertLevel = Literal["NORMAL", "ATENÇÃO", "CRÍTICO"]

ReadingValue = (
    StrictBool
    | StrictInt
    | StrictFloat
    | StrictStr
    | list[StrictFloat]
)


class ReadingResponse(BaseModel):
    id: str
    sensor_id: str
    sensor_name: str
    value: ReadingValue
    unit: str | None
    timestamp: AwareDatetime
    alert_level: AlertLevel


class ReadingFilters(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        extra="forbid",
    )

    sensor_id: SensorId | None = None

    from_date: AwareDatetime | None = Field(
        default=None,
        alias="from",
    )

    to_date: AwareDatetime | None = Field(
        default=None,
        alias="to",
    )

    limit: int = Field(
        default=100,
        ge=1,
        le=1000,
    )

    alert_level: AlertLevel | None = None

    @model_validator(mode="after")
    def validate_period(self) -> Self:
        if (
            self.from_date is not None
            and self.to_date is not None
            and self.from_date > self.to_date
        ):
            raise ValueError(
                "A data inicial (from) deve ser anterior "
                "ou igual à data final (to)."
            )

        return self


from typing import Literal, Self

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    Field,
    StrictBool,
    StrictFloat,
    StrictInt,
    StrictStr,
    model_validator,
)


SensorId = Literal[
    "S01", "S02", "S03", "S04", "S06", "S09"
]

AlertLevel = Literal["NORMAL", "ATENÇÃO", "CRÍTICO"]

ReadingValue = (
    StrictBool
    | StrictInt
    | StrictFloat
    | StrictStr
    | list[StrictFloat]
)


class ReadingResponse(BaseModel):
    id: str
    sensor_id: str
    sensor_name: str
    value: ReadingValue
    unit: str | None
    timestamp: AwareDatetime
    alert_level: AlertLevel


class ReadingFilters(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        extra="forbid",
    )

    sensor_id: SensorId | None = None

    from_date: AwareDatetime | None = Field(
        default=None,
        alias="from",
    )

    to_date: AwareDatetime | None = Field(
        default=None,
        alias="to",
    )

    limit: int = Field(
        default=100,
        ge=1,
        le=1000,
    )

    alert_level: AlertLevel | None = None

    @model_validator(mode="after")
    def validate_period(self) -> Self:
        if (
            self.from_date is not None
            and self.to_date is not None
            and self.from_date > self.to_date
        ):
            raise ValueError(
                "A data inicial (from) deve ser anterior "
                "ou igual à data final (to)."
            )

        return self


class AlertFilters(ReadingFilters):
    alert_level: Literal["ATENÇÃO", "CRÍTICO"] | None = None


ScenarioName = Literal[
    "normal",
    "overheat",
    "safety-breach",
    "combined",
]


class SimulationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    scenario: ScenarioName


class SimulationResponse(BaseModel):
    scenario: ScenarioName
    applied_scenario: ScenarioName | None
    pending: bool
    simulator_online: bool
    updated_at: AwareDatetime | None
    last_seen: AwareDatetime | None

