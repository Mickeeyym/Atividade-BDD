describe('BDD - Criar Trilha de Aprendizado', () => {
  const testEmail = `professor.cypress.${Date.now()}@teste.com`;
  const testPassword = 'senha123';

  before(() => {
    // Criar usuário de teste via API antes dos testes
    cy.request({
      method: 'POST',
      url: 'http://localhost:4000/api/auth/register',
      body: {
        name: 'Professor Cypress',
        email: testEmail,
        password: testPassword
      }
    }).then((response) => {
      expect(response.status).to.eq(201);
    });
  });

  beforeEach(() => {
    // Login antes de cada teste
    cy.visit('/login');
    cy.get('input[placeholder="E-mail"]').type(testEmail);
    cy.get('input[placeholder="Senha"]').type(testPassword);
    cy.get('button').contains('LOG IN').click();
    
    // Aguardar redirecionamento para home
    cy.url({ timeout: 10000 }).should('include', '/home');
  });

  it('Cenário 1: Deve criar trilha com dados válidos', () => {
    // Given: Estou autenticado e na página de criação
    cy.visit('/learning-paths/new');

    // When: Preencho o formulário
    const code = `TRL-E2E-${Date.now()}`;
    cy.get('input[name="code"]').type(code);
    cy.get('input[name="name"]').type('Aventura Sustentável I');
    cy.get('textarea[name="description"]').type('Trilha sobre sustentabilidade ambiental');
    cy.get('select[name="targetAudience"]').select('Fundamental II');
    cy.get('select[name="status"]').select('Rascunho');

    // E clico no botão Criar
    cy.get('button').contains('Criar').click();

    // Then: Verificações
    cy.url({ timeout: 10000 }).should('include', '/learning-paths');
    cy.contains(code, { timeout: 5000 }).should('be.visible');
    cy.contains('Aventura Sustentável I').should('be.visible');
    cy.contains('Rascunho').should('be.visible');
  });

  it('Cenário 3: Deve listar todas as trilhas criadas', () => {
    // Given: Estou autenticado
    // When: Acesso a página de trilhas
    cy.visit('/learning-paths');

    // Then: Devo ver a lista de trilhas
    cy.get('.paths-grid', { timeout: 5000 }).should('exist');
    
    // Verificar que cada card tem os campos necessários
    cy.get('.path-card').first().within(() => {
      cy.get('.path-code').should('exist');
      cy.get('.path-name').should('exist');
      cy.get('.path-status').should('exist');
      cy.contains('Editar').should('exist');
      cy.contains('Deletar').should('exist');
    });
  });

  it('Cenário 4: Deve filtrar trilhas por status', () => {
    // Given: Existem trilhas no sistema
    cy.visit('/learning-paths');
    
    // Criar uma trilha publicada primeiro
    cy.visit('/learning-paths/new');
    const code = `TRL-PUB-${Date.now()}`;
    cy.get('input[name="code"]').type(code);
    cy.get('input[name="name"]').type('Trilha Publicada');
    cy.get('select[name="status"]').select('Publicada');
    cy.get('button').contains('Criar').click();
    cy.url().should('include', '/learning-paths');

    // When: Seleciono o filtro de status
    cy.get('.filter-select').first().select('Publicada');

    // Then: Devo ver apenas trilhas publicadas
    cy.get('.path-card').each(($card) => {
      cy.wrap($card).within(() => {
        cy.get('.path-status').should('contain', 'Publicada');
      });
    });
  });

  it('Cenário 9: Deve validar campos obrigatórios', () => {
    // Given: Estou na página de criação
    cy.visit('/learning-paths/new');

    // When: Tento criar sem preencher campos obrigatórios
    cy.get('button').contains('Criar').click();

    // Then: Devo ver mensagens de erro
    // O HTML5 validation deve impedir o submit
    cy.get('input[name="code"]:invalid').should('exist');
    cy.get('input[name="name"]:invalid').should('exist');
  });
});

