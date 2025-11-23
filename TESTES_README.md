# Guia de Testes BDD - ECOEXPLORES

Este documento explica como executar os testes BDD implementados para o CRUD de Trilhas de Aprendizado.

## 📋 Estrutura de Testes

```
projeto/
├── server/
│   └── __tests__/
│       └── learningPaths.test.js    # Testes de API (Jest + Supertest)
├── cypress/
│   ├── e2e/
│   │   └── learning-paths.cy.js    # Testes E2E (Cypress)
│   └── support/
│       ├── e2e.js
│       └── commands.js
├── jest.config.js                   # Configuração Jest
└── cypress.config.js                # Configuração Cypress
```

## 🚀 Como Executar

### Pré-requisitos

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Configurar banco de dados:**
   - Certifique-se de que o PostgreSQL está rodando
   - Configure o `.env` com `DATABASE_URL`

3. **Iniciar servidores:**
   - Backend: `npm run server` (porta 4000)
   - Frontend: `npm run dev` (porta 5173) - necessário apenas para testes E2E

### Testes Backend (Jest)

Os testes backend testam a API diretamente, validando:
- Criação de trilhas
- Validações de negócio
- Autorizações
- Filtros e listagens

```bash
# Executar todos os testes
npm test

# Modo watch (re-executa ao salvar)
npm run test:watch

# Com cobertura de código
npm run test:coverage
```

**Nota:** Os testes backend assumem que o servidor está rodando em `http://localhost:4000`.

### Testes E2E (Cypress)

Os testes E2E testam o fluxo completo do usuário no navegador:

```bash
# Abrir interface gráfica do Cypress
npm run cypress:open

# Executar em modo headless (terminal)
npm run cypress:run
```

**Importante:** Para testes E2E, tanto o backend quanto o frontend devem estar rodando.

## 📝 Cenários Implementados

### Testes Backend (`learningPaths.test.js`)

1. ✅ **Cenário 1:** Criar trilha com dados válidos
2. ✅ **Cenário 2:** Tentar criar trilha com código duplicado
3. ✅ **Cenário 3:** Listar todas as trilhas
4. ✅ **Cenário 4:** Filtrar trilhas por status
5. ✅ **Cenário 5:** Editar trilha existente
6. ✅ **Cenário 6:** Tentar editar trilha de outro professor
7. ✅ **Cenário 7:** Deletar trilha
9. ✅ **Cenário 9:** Validar campos obrigatórios

### Testes E2E (`learning-paths.cy.js`)

1. ✅ **Cenário 1:** Criar trilha com dados válidos (fluxo completo)
2. ✅ **Cenário 3:** Listar todas as trilhas
3. ✅ **Cenário 4:** Filtrar trilhas por status
4. ✅ **Cenário 9:** Validar campos obrigatórios

## 🔧 Configuração

### Jest (`jest.config.js`)

- Ambiente: Node.js
- Cobertura: `server/**/*.js` (exceto testes e scripts)
- Timeout: 10 segundos

### Cypress (`cypress.config.js`)

- Base URL: `http://localhost:5173`
- Viewport: 1280x720
- Vídeos: Desabilitados
- Screenshots: Habilitados em falhas

## 📊 Resultados Esperados

### Testes Backend

Ao executar `npm test`, você deve ver:

```
PASS  server/__tests__/learningPaths.test.js
  BDD - CRUD de Trilhas de Aprendizado
    Cenário 1: Criar trilha com dados válidos
      ✓ Deve criar trilha com sucesso quando dados são válidos
    Cenário 2: Tentar criar trilha com código duplicado
      ✓ Deve retornar erro 409 quando código já existe
    ...
```

### Testes E2E

No Cypress, você verá os testes executando no navegador, com:
- Navegação automática
- Preenchimento de formulários
- Validação de elementos na tela

## 🐛 Troubleshooting

### Erro: "Cannot connect to server"

- Certifique-se de que o backend está rodando: `npm run server`
- Verifique se a porta 4000 está livre

### Erro: "Database connection failed"

- Verifique o `.env` com `DATABASE_URL` correto
- Certifique-se de que o PostgreSQL está rodando

### Erros nos testes E2E

- Certifique-se de que frontend está rodando: `npm run dev`
- Verifique se está na porta 5173

## 📚 Documentação Adicional

- Documentação BDD completa: `docs/BDD_Trilhas_Aprendizado.md`
- Respostas da atividade: `docs/Respostas_BDD_Atividade.md`

