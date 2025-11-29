# BFF Agendamentos

Este projeto é um Backend For Frontend (BFF) para gerenciamento de agendamentos, utilizando Node.js, Express e AWS S3 como camada de persistência.

## Pré-requisitos

*   Node.js (versão 14 ou superior)
*   npm (gerenciador de pacotes do Node)
*   Uma conta AWS com um Bucket S3 criado e credenciais de acesso.

## Instalação

1.  Clone o repositório ou baixe o código fonte.
2.  Navegue até a pasta do projeto:
    ```bash
    cd bff
    ```
3.  Instale as dependências:
    ```bash
    npm install
    ```

## Configuração

Antes de rodar o projeto, é necessário configurar as credenciais da AWS.

1.  Abra o arquivo `src/config.js`.
2.  Substitua os valores de placeholder pelas suas credenciais reais da AWS:

    ```javascript
    module.exports = {
        aws: {
            region: 'us-east-1', // Sua região AWS
            accessKeyId: 'SUA_ACCESS_KEY_ID',
            secretAccessKey: 'SUA_SECRET_ACCESS_KEY',
            bucketName: 'NOME_DO_SEU_BUCKET',
        },
        port: 3000,
    };
    ```

    **Variáveis de Configuração:**

    *   `region`: A região onde seu bucket S3 está hospedado (ex: `us-east-1`, `sa-east-1`).
    *   `accessKeyId`: ID da chave de acesso do seu usuário IAM.
    *   `secretAccessKey`: Chave secreta de acesso do seu usuário IAM.
    *   `bucketName`: O nome exato do bucket S3 que será usado para armazenar os dados.

    > **Atenção:** Nunca comite suas credenciais reais em repositórios públicos.

## Como Rodar

Para iniciar o servidor em modo de desenvolvimento (com hot-reload):

```bash
npm run dev
```

Para iniciar em modo de produção:

```bash
npm start
```

O servidor estará rodando em `http://localhost:3000`.

## Documentação e Testes (Swagger)

O projeto inclui uma interface Swagger para documentação e teste interativo da API.

1.  Inicie o servidor (`npm run dev`).
2.  Acesse **[http://localhost:3000/api-docs](http://localhost:3000/api-docs)** no seu navegador.
3.  Você verá a lista de endpoints disponíveis.
4.  Clique em um endpoint, depois em "Try it out" para testar as requisições diretamente pelo navegador.

## Endpoints Principais

*   **POST /agendamentos**: Cria um novo agendamento.
*   **GET /agendamentos**: Lista agendamentos (suporta filtros por `id`, `idVoluntario`, `idEspecialidade`, `dataInicio`).
*   **PUT /agendamentos/{id}**: Atualiza um agendamento existente.
*   **DELETE /agendamentos/{id}**: Remove um agendamento.

## Estrutura do Projeto

*   `src/index.js`: Ponto de entrada da aplicação.
*   `src/routes.js`: Definição das rotas e documentação Swagger.
*   `src/controller.js`: Lógica de negócios e interação com o S3.
*   `src/s3Client.js`: Configuração do cliente AWS S3.
*   `src/config.js`: Arquivo de configuração (Credenciais).
