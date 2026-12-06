# Telemetria Industrial

Sistema desenvolvido para o desafio técnico FIESC/SENAI.

O simulador gera leituras de seis sensores e grava os dados no MongoDB. A API disponibiliza essas informações para um painel em React.

## Ferramentas utilizadas

| Área | Tecnologias |
| --- | --- |
| Backend | Python 3.12, FastAPI, Pydantic e PyMongo |
| Simulador | Python 3.12 e PyMongo |
| Banco de dados | MongoDB 8 |
| Frontend | React, TypeScript, Vite, Mantine e CSS Modules |
| Integração e navegação | Axios, TanStack Query e TanStack Router |
| Formulários | React Hook Form |
| Gráficos | D3.js |
| Testes e validação | Pytest |
| Infraestrutura e versionamento | Docker, Docker Compose, Git e GitHub |

## Requisitos para execução

- Git.
- Docker com suporte a contêineres Linux e mecanismo em execução.
- Docker Compose disponível pelo comando `docker compose`.
- Node.js 24 e npm para executar o frontend.
- Portas 5173, 8000 e 27018 disponíveis.

No Windows e macOS, pode-se utilizar Docker Desktop.
No Linux, pode-se utilizar Docker Engine com o plugin Docker Compose.

A instalação local do Python não é necessária para executar a API e o simulador pelo Docker.

## Organização do projeto

| Pasta ou arquivo | Responsabilidade |
| --- | --- |
| `factory-telemetry-backend/` | API, validações, consultas e testes |
| `factory-telemetry-simulator/` | Geração e gravação das leituras e testes do simulador |
| `factory-telemetry-frontend/` | Dashboard e histórico de leituras |
| `docker-compose.yaml` | Configuração do MongoDB, simulador e API |

## 1. Clonar o repositório

```bash
git clone https://github.com/caroliny-gomes-lima/teste-SenaiFiesc.git
cd teste-SenaiFiesc
```

## 2. Iniciar MongoDB, simulador e API

Com o Docker em execução, rode na raiz do repositório:

```bash
docker compose up -d --build
```

Confira os contêineres:

```bash
docker compose ps
```

Acompanhe os logs:

```bash
docker compose logs -f api simulator
```

Use `Ctrl + C` para sair dos logs. Os contêineres continuarão executando.
Aguarde alguns segundos para a inicialização do MongoDB.

## 3. Preparar e iniciar o frontend

Em outro terminal, a partir da raiz do repositório:

```bash
cd factory-telemetry-frontend

npm install
cp .env.example .env

npm run dev
```

O arquivo `.env` deve conter:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Acesse o sistema:

**http://127.0.0.1:5173**

Mantenha esse terminal aberto enquanto utilizar o frontend.

## API backend

A API executa na porta 8000.

| Endereço | Finalidade |
| --- | --- |
| http://127.0.0.1:8000/ | Apresentação da API |
| http://127.0.0.1:8000/api/health | Disponibilidade da API e do MongoDB |
| http://127.0.0.1:8000/docs | Documentação Swagger |
| http://127.0.0.1:8000/openapi.json | Especificação OpenAPI |

### Endpoints

| Método e rota | Finalidade |
| --- | --- |
| `GET /` | Apresentação da aplicação |
| `GET /api/health` | Verificação da conexão com o banco |
| `GET /api/readings/latest` | Última leitura de cada sensor |
| `GET /api/readings` | Histórico com filtros |
| `GET /api/alerts` | Leituras em ATENÇÃO ou CRÍTICO |
| `GET /api/simulation` | Consulta do cenário da simulação |
| `PUT /api/simulation` | Alteração do cenário da simulação |

As consultas de histórico e alertas aceitam os filtros `sensor_id`, `from`, `to`, `limit` e `alert_level`.

- O limite padrão é 100, com máximo de 1.000 registros por consulta.
- As datas devem incluir o fuso horário, por exemplo `2026-12-06T12:00:00Z`.
- Parâmetros inválidos retornam HTTP 422.
- A indisponibilidade do MongoDB retorna HTTP 503 com uma mensagem explicativa.

Para experimentar os endpoints, abra o Swagger, selecione uma operação e clique em **Try it out** e **Execute**.

## Frontend

O frontend possui duas telas:

- **Visão geral:** cards dos sensores, medidores, gráficos de temperatura e vibração, condições da operação e alertas recentes.
- **Histórico de leituras:** tabela com filtros por sensor, período e nível de alerta.

Os filtros da tabela são aplicados pelo botão **Aplicar**. O botão **Limpar** restaura os valores iniciais.
A ordenação e a paginação consideram os registros carregados na consulta, com dez registros por página.

O botão **Pausar** interrompe a atualização automática da tela. O simulador continua gerando dados.

### Selecionar cenários pelo painel

Utilize o campo **Experimente a simulação dos cenários**:

- Operação normal.
- Superaquecimento.
- Barreira violada.
- Superaquecimento e barreira.

O aquecimento e o retorno dos valores acontecem gradualmente.

## MongoDB e configurações

O banco utilizado é `telemetry`.

| Acesso | Endereço |
| --- | --- |
| Pelo computador local | `mongodb://127.0.0.1:27018` |
| Pelos serviços no Docker Compose | `mongodb://mongo:27017` |

As leituras ficam na coleção `readings`, e o controle dos cenários fica em `simulation_control`.

No Docker, as variáveis de conexão da API e do simulador já são fornecidas pelo Compose.

Os dados são armazenados no volume `mongo_data` e permanecem disponíveis após parar os contêineres.

## Testes e validações

### Backend

Na raiz do repositório, após construir as imagens:

```bash
docker compose run --rm --no-deps api python -m pytest -q
```

Os testes verificam endpoints, filtros, tipos das respostas, cenários e tratamento de erros.

### Simulador

Na raiz do repositório:

```bash
docker compose run --rm --no-deps simulator python -m pytest -q
```

Os testes verificam as regras de alerta e o controle dos cenários.

### Frontend

Dentro de `factory-telemetry-frontend`:

```bash
npm run build
npm run lint -- src
```

O build verifica o TypeScript e gera os arquivos de produção em `dist/`. O lint verifica o código.

## Testar a recuperação do banco

Com o sistema em execução, pare o MongoDB pela raiz do repositório:

```bash
docker compose stop mongo
```

A API deve retornar HTTP 503 nas operações que dependem do banco, e a interface deve apresentar um aviso.

Inicie o banco novamente:

```bash
docker compose start mongo
```

Aguarde a inicialização. O simulador deve retomar as gravações, e a interface deve recuperar as atualizações automaticamente.
