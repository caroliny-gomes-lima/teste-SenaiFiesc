import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Request
from pymongo import MongoClient
from pymongo.errors import PyMongoError

from schemas import (
    AlertFilters,
    ReadingFilters,
    ReadingResponse,
    SimulationRequest,
    SimulationResponse,
)
from services import (
    get_alerts,
    get_latest_readings,
    get_readings,
    get_simulation,
    set_simulation,
)

from typing import Annotated
from fastapi.middleware.cors import CORSMiddleware

# Carrega as configurações do arquivo .env.
load_dotenv(Path(__file__).resolve().with_name(".env"))

# função assincrona que cria o cliente MongoDB, disponibiliza o banco e fecha o cliente ao encerrar a API
@asynccontextmanager
async def lifespan(app: FastAPI):
    mongo_uri = os.getenv(
        "MONGODB_URI",
        "mongodb://127.0.0.1:27018",
    )

    database_name = os.getenv("MONGODB_DATABASE", "telemetry")

# cria o cliente Python responsável pela comunicação com o servidor MongoDB que está executando no Docker.
    mongo_client = MongoClient(
        mongo_uri,
        serverSelectionTimeoutMS=2000,
        connectTimeoutMS=2000,
        socketTimeoutMS=2000,
        tz_aware=True,
    )

    # Disponibiliza o banco para as rotas da aplicação.
    app.state.database = mongo_client[database_name]

    try:
        yield
    finally:
        # Fecha o cliente quando a aplicação é encerrada.
        mongo_client.close()


app = FastAPI(
    title="API de Telemetria Industrial",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "PUT"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {
        "message": "API de monitoramento de sensores em execução"
    }


@app.get(
    "/api/health",
    responses={503: {"description": "MongoDB indisponível"}},
)
def health(request: Request):
    try:
        request.app.state.database.command("ping")
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail={
                "api": "online",
                "database": "offline",
                "status_code": "503",
                "message": (
                    "MongoDB indisponível. "
                    "Tente novamente em instantes."
                ),
            },
        ) from error

    return {
        "api": "online",
        "database": "online",
        "status_code": "200",
    }

@app.get(
    "/api/readings/latest",
    response_model=list[ReadingResponse],
    responses={503: {"description": "MongoDB indisponível"}},
)
def latest_readings(request: Request):
    try:
        return get_latest_readings(
            request.app.state.database
        )
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail=(
                "MongoDB indisponível. "
                "Tente novamente em instantes."
            ),
        ) from error



@app.get(
    "/api/readings",
    response_model=list[ReadingResponse],
    responses={503: {"description": "MongoDB indisponível"}},
)
def list_readings(
    request: Request,
    filters: Annotated[ReadingFilters, Query()],
):
    try:
        return get_readings(
            request.app.state.database,
            filters,
        )
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail=(
                "MongoDB indisponível. "
                "Tente novamente em instantes."
            ),
        ) from error

@app.get(
    "/api/alerts",
    response_model=list[ReadingResponse],
    responses={503: {"description": "MongoDB indisponível"}},
)
def list_alerts(
    request: Request,
    filters: Annotated[AlertFilters, Query()],
):
    try:
        return get_alerts(
            request.app.state.database,
            filters,
        )
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail=(
                "MongoDB indisponível. "
                "Tente novamente em instantes."
            ),
        ) from error

@app.get(
    "/api/simulation",
    response_model=SimulationResponse,
    responses={
        503: {
            "description": "MongoDB indisponível"
        }
    },
)
def simulation_status(request: Request):
    try:
        return get_simulation(
            request.app.state.database
        )
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail=(
                "MongoDB indisponível. "
                "Tente novamente em instantes."
            ),
        ) from error


@app.put(
    "/api/simulation",
    response_model=SimulationResponse,
    status_code=202,
    responses={
        503: {
            "description": "MongoDB indisponível"
        }
    },
)
def change_simulation(
    body: SimulationRequest,
    request: Request,
):
    try:
        return set_simulation(
            request.app.state.database,
            body.scenario,
        )
    except PyMongoError as error:
        raise HTTPException(
            status_code=503,
            detail=(
                "MongoDB indisponível. "
                "Tente novamente em instantes."
            ),
        ) from error