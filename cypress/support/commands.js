// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

Cypress.Commands.add('login', (email, password) => {
  cy.visit('/login');
  cy.get('input[placeholder="E-mail"]').type(email);
  cy.get('input[placeholder="Senha"]').type(password);
  cy.get('button').contains('LOG IN').click();
  cy.url({ timeout: 10000 }).should('include', '/home');
});

