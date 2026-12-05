from fastapi import FastAPI

#cria a aplicação e define o titulo dela
app = FastAPI()

@app.get("/")
def read_root():
    return {"message": "API de monitoramento de sensores em execução"}