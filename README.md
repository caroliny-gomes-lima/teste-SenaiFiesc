# Dashboard de telemetria para chão de fábrica

Projeto em desenvolvimento para o desafio técnico FIESC/SENAI.

A versão atual contém uma API inicial em Python com FastAPI, uma rota de
apresentação, integração com MongoDB, verificação de disponibilidade
do banco e documentação pelo Swagger

O desenvolvimento contempla um simulador de sensores, armazenamento
no MongoDB e um painel de monitoramento em React.

Nesta etapa, o MongoDB executa em um contêiner Docker e a API executa
localmente em um ambiente virtual Python.

Para executar a API no Windows com Git Bash, são necessários
Python 3.12 e Git.

1. Clone o repositório e entre na pasta principal.

   ```bash
   git clone https://github.com/caroliny-gomes-lima/teste-SenaiFiesc.git
   ```

2. Inicie o MongoDB usando o arquivo `docker-compose.yaml`.

   ```bash
   docker compose up -d mongo
   ```

   Confira o serviço.

   ```bash
   docker compose ps
   ```

O MongoDB fica disponível no computador em `127.0.0.1:27018`.

3. Prepare o ambiente da API.

   ```bash
   cd factory-telemetry-backend

   py -3.12 -m venv .venv
   source .venv/Scripts/activate

   python -m pip install -r requirements.txt
   cp .env.example .env
   ```
   
4. Inicie a API.

   ```bash
   python -m uvicorn main:app --reload
   ```

5. Acesse os endereços pelo navegador.

   | Endereço | Finalidade |
   |---|---|
   | [API](http://127.0.0.1:8000/) | Apresentação da aplicação |
   | [aplicação online](http://127.0.0.1:8000/api/health) | Estado da API e da conexão com MongoDB |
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