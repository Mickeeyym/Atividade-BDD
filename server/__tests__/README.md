# Testes BDD - Trilhas de Aprendizado

## Como Executar os Testes

### Pré-requisitos

1. Certifique-se de que o PostgreSQL está rodando
2. Configure o arquivo `.env` com as credenciais do banco
3. O servidor backend deve estar rodando na porta 4000

### Instalar Dependências

```bash
npm install
```

### Executar Testes Backend (Jest)

```bash
# Executar todos os testes
npm test

# Executar em modo watch (re-executa ao salvar arquivos)
npm run test:watch

# Executar com cobertura de código
npm run test:coverage
```

### Executar Testes E2E (Cypress)

**Importante**: Antes de executar os testes E2E, certifique-se de que:
- O backend está rodando: `npm run server`
- O frontend está rodando: `npm run dev`

```bash
# Abrir interface gráfica do Cypress
npm run cypress:open

# Executar testes em modo headless (terminal)
npm run cypress:run
```

## Estrutura dos Testes

### Testes Backend (`server/__tests__/`)

- `learningPaths.test.js` - Testa todos os cenários BDD do CRUD de trilhas

### Testes E2E (`cypress/e2e/`)

- `learning-paths.cy.js` - Testa o fluxo completo do usuário no frontend

## Cenários Testados

1. ✅ Criar trilha com dados válidos
2. ✅ Tentar criar trilha com código duplicado
3. ✅ Listar todas as trilhas
4. ✅ Filtrar trilhas por status
5. ✅ Editar trilha existente
6. ✅ Tentar editar trilha de outro professor
7. ✅ Deletar trilha
9. ✅ Validar campos obrigatórios

## Notas

- Os testes criam dados de teste que são limpos automaticamente após a execução
- Cada teste usa emails únicos baseados em timestamp para evitar conflitos
- Os testes E2E requerem que o servidor e frontend estejam rodando

