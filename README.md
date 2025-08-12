# Introdução

Esta aplicação é uma API RESTful que permite consultar os intervalos de prêmios consecutivos dos produtores vencedores do Golden Raspberry Awards.

## **Requisitos**

- Node.js (versão 18 ou superior)
- npm ou yarn
- Arquivo csv com os dados dos produtores e prêmios (data.csv)

## **Instalação**

1. Instale as dependências:

```bash
npm install
# ou
yarn install
```

2. Inicie o servidor:

```bash
npm start ou npm run start:dev
# ou
yarn start ou yarn run start:dev
```

3. Acesse a API em `http://localhost:3000`.

## **Endpoints**

### **GET /producers/award-intervals**

Retorna os produtores com os intervalos mínimos e máximos entre prêmios consecutivos.

## Rodando os Testes de Integração:

```bash
npm test
# ou
yarn test
```
