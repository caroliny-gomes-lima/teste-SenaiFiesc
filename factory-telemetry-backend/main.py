import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from pymongo import MongoClient
from pymongo.errors import PyMongoError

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


@app.get("/")
def read_root():
    return {"message": "API de monitoramento de sensores em execução"}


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