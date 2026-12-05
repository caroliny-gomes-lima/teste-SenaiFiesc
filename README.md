# Dashboard de telemetria para chão de fábrica

Projeto em desenvolvimento para o desafio técnico FIESC/SENAI.

A versão atual contém uma API inicial em Python com FastAPI,
uma rota de apresentação e documentação automática pelo Swagger.

O desenvolvimento contempla um simulador de sensores, armazenamento
no MongoDB e um painel de monitoramento em React.

Para executar a API no Windows com Git Bash, são necessários
Python 3.12 e Git.

Clone do repositório e comandos de inicialização do projeto:

```bash
git clone https://github.com/caroliny-gomes-lima/teste-SenaiFiesc.git
cd teste-SenaiFiesc/factory-telemetry-backend

py -3.12 -m venv .venv
source .venv/Scripts/activate

python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

Com o servidor em execução, acesse pelo navegador.

- [API](http://127.0.0.1:8000/)
- [Documentação Swagger](http://127.0.0.1:8000/docs)
