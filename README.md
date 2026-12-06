# Dashboard de telemetria para chão de fábrica

Projeto em desenvolvimento para o desafio técnico FIESC/SENAI.

O objetivo é simular leituras de sensores industriais, armazená-las no MongoDB e disponibilizá-las por uma API para um dashboard em React.

## Estado atual

- Simulador dos seis sensores, com variação gradual, regras de alerta e cenários forçados.
- API em FastAPI com os quatro endpoints mínimos implementados.
- Validação dos filtros e tratamento de indisponibilidade do MongoDB.
- Documentação automática pelo Swagger/OpenAPI.
- CORS configurado para o frontend na porta 5173.
- MongoDB, simulador e API executados pelo Docker Compose.
- Testes automatizados das regras de alerta e dos endpoints.

O frontend em React será desenvolvido na próxima etapa.

## Arquitetura

O simulador grava as leituras no MongoDB. A API consulta esses dados e fornece os endpoints que serão consumidos pelo frontend.

| Pasta ou arquivo | Responsabilidade |
| --- | --- |
| `factory-telemetry-backend/` | API, schemas, serviços de consulta e testes dos endpoints |
| `factory-telemetry-simulator/` | Geração das leituras, classificação de alertas e gravação no MongoDB |
| `factory-telemetry-frontend/` | Pasta reservada para o dashboard em React |
| `docker-compose.yaml` | Configuração dos serviços MongoDB, simulador e API |

No backend, `main.py` configura a aplicação e suas rotas, `schemas.py` define os modelos de entrada e saída, e `services.py` implementa as consultas.

## Pré-requisitos

- Git.
- Docker com suporte a contêineres Linux e mecanismo em execução.
- Docker Compose disponível pelo comando `docker compose`.
- Portas 8000 e 27018 disponíveis.

No Windows e macOS, uma opção é utilizar Docker Desktop.
No Linux, pode-se utilizar Docker Engine com o plugin Docker Compose.

Python 3.12 é necessário apenas para executar a API localmente, fora do Docker. Os comandos dessa modalidade foram preparados para Windows com Git Bash.

## Executar pelo Docker Compose

### 1. Clonar o repositório

```bash
git clone https://github.com/caroliny-gomes-lima/teste-SenaiFiesc.git
cd teste-SenaiFiesc
```

### 2. Construir e iniciar os serviços

Na raiz do repositório, onde está o `docker-compose.yaml`, execute.

```bash
docker compose up -d --build
```

Nesta etapa, o comando inicia MongoDB, simulador e API.

Confira os serviços.

```bash
docker compose ps
```

Para acompanhar os logs da API e do simulador.

```bash
docker compose logs -f api simulator
```

Use `Ctrl + C` para sair do acompanhamento dos logs. Os serviços continuarão executando.

### 3. Acessar a API

- [Apresentação da API](http://127.0.0.1:8000/)
- [Verificação de disponibilidade](http://127.0.0.1:8000/api/health)
- [Documentação Swagger](http://127.0.0.1:8000/docs)
- [Especificação OpenAPI](http://127.0.0.1:8000/openapi.json)

No Swagger, selecione uma operação, clique em **Try it out** e depois em **Execute**. O resultado real aparece em **Server response**.

## Endpoints

| Método e rota | Finalidade |
| --- | --- |
| `GET /` | Apresentação da aplicação |
| `GET /api/health` | Verifica a API e a comunicação com o MongoDB |
| `GET /api/readings/latest` | Retorna a leitura mais recente de cada sensor |
| `GET /api/readings` | Consulta o histórico com filtros |
| `GET /api/alerts` | Consulta somente leituras em ATENÇÃO ou CRÍTICO |

### Filtros do histórico e dos alertas

Os endpoints `/api/readings` e `/api/alerts` aceitam os seguintes parâmetros opcionais.

| Parâmetro | Descrição |
| --- | --- |
| `sensor_id` | Identificador S01, S02, S03, S04, S06 ou S09 |
| `from` | Data e hora inicial, incluindo fuso horário |
| `to` | Data e hora final, incluindo fuso horário |
| `limit` | Quantidade máxima de registros, entre 1 e 1000. Padrão 100 |
| `alert_level` | Nível de alerta |

Em `/api/readings`, os níveis permitidos são NORMAL, ATENÇÃO e CRÍTICO.

Em `/api/alerts`, os níveis permitidos são ATENÇÃO e CRÍTICO. Quando nenhum nível é informado, os dois são considerados.

As consultas de histórico e alertas retornam os registros mais recentes primeiro. Os limites do período são inclusivos.

Exemplos de datas aceitas.

```text
2026-12-06T12:00:00Z
2026-12-06T09:00:00-03:00
```

O `Z` representa UTC. O deslocamento `-03:00` informa explicitamente o fuso do horário enviado.

Exemplos de consultas.

```text
GET /api/readings?sensor_id=S01&limit=10
GET /api/alerts?alert_level=CRÍTICO&limit=10
```

### Respostas HTTP

- **200** — Consulta realizada com sucesso. Pode retornar uma lista vazia.
- **422** — Parâmetros inválidos, como sensor desconhecido, limite fora da faixa ou período invertido.
- **503** — Falha na operação com o MongoDB, acompanhada de uma mensagem clara.

Os filtros também rejeitam datas sem informação de fuso e parâmetros desconhecidos.

## Conexão com o MongoDB

| Local de acesso | Endereço |
| --- | --- |
| API ou simulador executado no Windows | `mongodb://127.0.0.1:27018` |
| API ou simulador executado no Compose | `mongodb://mongo:27017` |

Dentro do Compose, a configuração é fornecida pelas variáveis de ambiente dos serviços.

O banco utilizado é `telemetry`, e as leituras são gravadas na coleção `readings`.

Os dados do MongoDB são armazenados no volume `mongo_data`.

## Sensores e regras de alerta

| Sensor | Tipo e faixa | Regra de alerta |
| --- | --- | --- |
| S01 — Temperatura | Decimal entre 20 e 1000 °C | Acima de 850 °C → ATENÇÃO |
| S02 — Pressão | Decimal entre 0 e 250 Bar | Acima de 200 Bar → CRÍTICO |
| S03 — Vibração | Lista de números decimais, em RMS | Informativo, classificado como NORMAL |
| S04 — Status da máquina | OPERANDO, AGUARDANDO, FALHA ou MANUTENÇÃO | FALHA → ATENÇÃO |
| S06 — Barreira de segurança | Booleano | Barreira desativada → CRÍTICO |
| S09 — Rotação | Inteiro entre 0 e 3600 RPM | Acima de 3200 RPM → ATENÇÃO |

As comparações numéricas são estritas. Uma temperatura de exatamente 850 °C permanece classificada como NORMAL.

## Funcionamento do simulador

Durante a operação normal, o simulador gera um lote com as leituras dos seis sensores aproximadamente a cada dois segundos.

Cada leitura contém identificador do sensor, nome, valor, unidade, horário em UTC e classificação de alerta.

Os comportamentos implementados incluem:

- Variação gradual dos valores a partir da leitura anterior.
- Influência da rotação sobre temperatura, pressão e vibração.
- Transições controladas entre os estados da máquina.
- Rotação zero nos estados AGUARDANDO, FALHA e MANUTENÇÃO.
- Registro de falhas de gravação e novas tentativas após indisponibilidade do banco.

O simulador calcula o nível de alerta antes da gravação. A API consulta essa classificação armazenada.

## Cenários forçados

Os cenários disponíveis são:

| Argumento | Comportamento |
| --- | --- |
| `--scenario overheat` | Eleva o alvo de temperatura e, enquanto a máquina opera, o alvo de rotação |
| `--scenario safety-breach` | Mantém a barreira desativada, gerando alerta CRÍTICO |

Com MongoDB e API iniciados, pare o simulador normal.

```bash
docker compose stop simulator
```

O exemplo abaixo ativa os dois cenários.

```bash
docker compose run --rm --no-deps simulator python -u main.py --scenario overheat --scenario safety-breach
```

Para ativar somente um cenário, informe apenas o argumento correspondente.

Durante a execução, consulte `/api/alerts` pelo Swagger para observar os registros classificados.

Encerre o simulador temporário com `Ctrl + C`. Depois, retome a simulação normal.

```bash
docker compose up -d simulator
```

## Testes automatizados

Após construir as imagens, execute os comandos na raiz do projeto.

### API

```bash
docker compose run --rm --no-deps api python -m pytest test_api.py -q
```

A suíte atual define 33 casos, cobrindo respostas dos endpoints, preservação dos tipos, filtros, parâmetros inválidos, listas vazias, indisponibilidade do banco e CORS.

Os testes da API utilizam um banco simulado para controlar os resultados das consultas.

### Simulador

```bash
docker compose run --rm --no-deps simulator python -m pytest test_sensors.py -q
```

A suíte atual define 11 casos das regras de alerta, incluindo valores nos limites e acima deles.

## Demonstrar indisponibilidade e recuperação

Com os serviços em execução, pare o MongoDB.

```bash
docker compose stop mongo
```

Após a tentativa de conexão, os comportamentos esperados são:

- `/api/health` retorna HTTP 503.
- Os endpoints de leituras e alertas retornam HTTP 503.
- A rota `/` continua respondendo.
- O simulador registra a falha e tenta reenviar o lote pendente.

Inicie o banco novamente.

```bash
docker compose start mongo
```

Aguarde a inicialização e repita as consultas. Elas devem voltar a responder HTTP 200, e o simulador deve retomar a gravação.

## CORS

A API permite consultas GET a partir das origens previstas para o frontend.

- `http://localhost:5173`
- `http://127.0.0.1:5173`

A configuração inclui os cabeçalhos de CORS nas respostas de indisponibilidade, permitindo que o frontend apresente o erro ao usuário.

## Desenvolvimento local da API

Esta modalidade é opcional e utiliza Python 3.12 no Windows com Git Bash.

Primeiro, na raiz do projeto, pare a API em Docker para liberar a porta 8000 e mantenha os outros serviços iniciados.

```bash
docker compose stop api
docker compose up -d mongo simulator
```

Prepare o ambiente local.

```bash
cd factory-telemetry-backend

py -3.12 -m venv .venv
source .venv/Scripts/activate

python -m pip install -r requirements.txt
cp .env.example .env
```

Confira a configuração do `.env`.

```env
MONGODB_URI=mongodb://127.0.0.1:27018
MONGODB_DATABASE=telemetry
```

Inicie a API.

```bash
python -m uvicorn main:app --reload
```

Para encerrar essa execução, utilize `Ctrl + C`.

Para voltar à execução em Docker, retorne à raiz e inicie o serviço.

```bash
cd ..
docker compose up -d --build api
```

## Aplicar alterações e parar os serviços

Após alterar o código da API, reconstrua sua imagem.

```bash
docker compose up -d --build api
```

Após alterar o simulador, reconstrua sua imagem.

```bash
docker compose up -d --build simulator
```

Para parar os serviços.

```bash
docker compose stop
```

## Decisões e limitações atuais

- As leituras utilizam horários em UTC.
- Os valores dos sensores mantêm seus tipos na resposta da API.
- Os identificadores do MongoDB são convertidos para texto nas respostas JSON.
- Cada leitura recebe seu identificador antes da gravação. As novas tentativas reutilizam esse identificador para evitar duplicação do mesmo registro.
- Durante uma indisponibilidade do MongoDB, a geração de novas leituras fica pausada até a gravação do lote pendente.
- O lote pendente fica em memória e pode ser perdido se o processo for encerrado antes da gravação.
- As consultas de histórico e alertas retornam até 1000 registros por chamada.
- Os passos de variação, alvos e probabilidades são parâmetros escolhidos para a simulação.
- O frontend será integrado na próxima etapa.

## Desenvolvimento local do frontend

Pré-requisitos: Node.js 24 e npm.

Com o MongoDB e a API em execução, abra um terminal na raiz do repositório:

```bash
cd factory-telemetry-frontend

npm ci
cp .env.example .env

npm run dev
```

O arquivo `.env` utiliza:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Acesse http://127.0.0.1:5173.

Para verificar o TypeScript e gerar o build:

```bash
npm run build
```