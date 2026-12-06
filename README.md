# Dashboard de telemetria para chão de fábrica

Projeto em desenvolvimento para o desafio técnico FIESC/SENAI.

A versão atual contém uma API inicial em Python com FastAPI, uma rota de
apresentação, integração com MongoDB, verificação de disponibilidade
do banco e documentação pelo Swagger

O objetivo é simular leituras de sensores em um chão de fabrica, armazená-las no MongoDB e disponibilizá-las por uma API para um dashboard em React.

## Estado atual

- API inicial em Python com FastAPI.
- Rota de apresentação e verificação de disponibilidade do MongoDB.
- Documentação automática pelo Swagger/OpenAPI.
- Simulador dos seis sensores com regras de alerta e cenários forçados.
- MongoDB e simulador executados pelo Docker Compose.
- 11 casos de testes unitários das regras de alerta.

A API executa localmente em um ambiente virtual Python. Os endpoints de consulta das leituras e o frontend estão previstos nas próximas etapas.

## Organização do projeto

| Pasta ou arquivo | Responsabilidade |
| --- | --- |
| `factory-telemetry-backend/` | API em FastAPI |
| `factory-telemetry-simulator/` | Geração das leituras, gravação no MongoDB e testes do simulador |
| `factory-telemetry-frontend/` | Pasta reservada para o dashboard em React |
| `docker-compose.yaml` | Configuração dos serviços MongoDB e simulador |

## Pré-requisitos

- Git.
- Python 3.12 para executar a API localmente.
- Docker Desktop em execução, com Docker Compose.
- Git Bash para seguir os comandos apresentados para Windows.

## 1. Clonar o repositório

```bash
git clone https://github.com/caroliny-gomes-lima/teste-SenaiFiesc.git
```

## 2. Iniciar o MongoDB e o simulador

Na raiz do projeto, execute.

```bash
docker compose up -d --build mongo simulator
```

Confira os serviços.

```bash
docker compose ps
```

Acompanhe as leituras geradas.

```bash
docker compose logs -f simulator
```

### Conexão com o MongoDB

| Local de acesso | Endereço |
| --- | --- |
| API executada no Windows | `mongodb://127.0.0.1:27018` |
| Simulador executado no Docker Compose | `mongodb://mongo:27017` |

O banco utilizado é `telemetry`, e as leituras são gravadas na coleção `readings`.

Os dados do MongoDB são armazenados no volume `mongo_data`.

## 3. Preparar o ambiente da API

Em um terminal na raiz do projeto, execute.

```bash
cd factory-telemetry-backend

py -3.12 -m venv .venv
source .venv/Scripts/activate

python -m pip install -r requirements.txt
cp .env.example .env
```

Confira se o arquivo `.env` contém a configuração para acesso local ao banco.

```env
MONGODB_URI=mongodb://127.0.0.1:27018
MONGODB_DATABASE=telemetry
```

## 4. Iniciar a API

Dentro de `factory-telemetry-backend`, com o ambiente virtual ativado, execute.

```bash
python -m uvicorn main:app --reload
```

Mantenha esse terminal aberto enquanto utilizar a API. Para outros comandos do Docker, utilize outro terminal na raiz do projeto.

| Endereço | Finalidade |
| --- | --- |
| [API](http://127.0.0.1:8000/) | Apresentação da aplicação |
| [Health check](http://127.0.0.1:8000/api/health) | Estado da API e da conexão com o MongoDB |
| [Swagger](http://127.0.0.1:8000/docs) | Documentação interativa dos endpoints |
| [OpenAPI](http://127.0.0.1:8000/openapi.json) | Especificação da API em JSON |

6. Teste a indisponibilidade e a recuperação do banco.

   Abra o terninal na raiz do projeto e execute comando.

   ```bash
   docker compose stop mongo
   ```

   Ao consultar `/api/health`, a resposta esperada é status 503,
   acompanhada de uma mensagem sobre a indisponibilidade do MongoDB.

   A rota `/` continua respondendo durante esse teste.

   Para iniciar novamente o banco, execute.

   ```bash
   docker compose start mongo
   ```

   Aguarde a inicialização do MongoDB e consulte `/api/health` novamente.
   A resposta deve voltar para HTTP 200.