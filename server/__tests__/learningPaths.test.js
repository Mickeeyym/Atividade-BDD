import request from 'supertest';
import dotenv from 'dotenv';
import { pool } from '../db.js';

dotenv.config();

// URL base da API (assumindo que o servidor está rodando)
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:4000';

// Helper para fazer requisições
const apiRequest = (method, path, token = null, data = null) => {
  let req = request(API_BASE_URL)[method.toLowerCase()](path);
  
  if (token) {
    req = req.set('Authorization', `Bearer ${token}`);
  }
  
  if (data) {
    req = req.send(data);
  }
  
  return req;
};

afterAll(async () => {
  // Não fechar o pool aqui, pois pode estar sendo usado pelo servidor principal
  // Apenas limpar dados de teste
});

describe('BDD - CRUD de Trilhas de Aprendizado', () => {
  let authToken;
  let userId;
  let createdPathId;

  // Setup: Criar usuário de teste e obter token
  beforeAll(async () => {
    // Aguardar um pouco para garantir que o servidor está pronto
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Criar usuário de teste via API
    const testEmail = `professor.bdd.${Date.now()}@teste.com`;
    const userRes = await apiRequest('POST', '/api/auth/register', null, {
      name: 'Professor Teste BDD',
      email: testEmail,
      password: 'senha123'
    });

    if (userRes.status === 201) {
      authToken = userRes.body.token;
      userId = userRes.body.user.id;
    } else {
      // Se falhar, tentar login
      const loginRes = await apiRequest('POST', '/api/auth/login', null, {
        email: testEmail,
        password: 'senha123'
      });
      authToken = loginRes.body.token;
      userId = loginRes.body.user.id;
    }
  });

  // Cleanup: Limpar dados de teste
  afterAll(async () => {
    if (createdPathId) {
      await pool.query('DELETE FROM learning_paths WHERE id = $1', [createdPathId]);
    }
    if (userId) {
      await pool.query('DELETE FROM learning_paths WHERE creator_id = $1', [userId]);
      await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    }
  });

  describe('Cenário 1: Criar trilha com dados válidos', () => {
    test('Deve criar trilha com sucesso quando dados são válidos', async () => {
      const trilhaData = {
        code: `TRL-TEST-${Date.now()}`,
        name: 'Aventura Sustentável I',
        description: 'Trilha sobre sustentabilidade ambiental',
        targetAudience: 'Fundamental II',
        status: 'Rascunho',
        content: []
      };

      const response = await apiRequest('POST', '/api/learning-paths', authToken, trilhaData)
        .expect(201);

      // Then: Validações
      expect(response.body.path).toBeDefined();
      expect(response.body.path.code).toBe(trilhaData.code);
      expect(response.body.path.name).toBe('Aventura Sustentável I');
      expect(response.body.path.description).toBe('Trilha sobre sustentabilidade ambiental');
      expect(response.body.path.targetAudience).toBe('Fundamental II');
      expect(response.body.path.status).toBe('Rascunho');
      expect(response.body.path.creatorId).toBe(userId);

      createdPathId = response.body.path.id;
    });
  });

  describe('Cenário 2: Tentar criar trilha com código duplicado', () => {
    test('Deve retornar erro 409 quando código já existe', async () => {
      const code = `TRL-DUP-${Date.now()}`;
      
      // Criar primeira trilha
      await apiRequest('POST', '/api/learning-paths', authToken, {
        code,
        name: 'Trilha Original',
        status: 'Rascunho'
      }).expect(201);

      // Tentar criar segunda trilha com mesmo código
      const response = await apiRequest('POST', '/api/learning-paths', authToken, {
        code,
        name: 'Trilha Duplicada',
        status: 'Rascunho'
      }).expect(409);

      expect(response.body.error).toContain('já existe');
    });
  });

  describe('Cenário 3: Listar todas as trilhas', () => {
    test('Deve retornar lista de trilhas do usuário', async () => {
      const response = await apiRequest('GET', '/api/learning-paths', authToken)
        .expect(200);

      expect(response.body.paths).toBeDefined();
      expect(Array.isArray(response.body.paths)).toBe(true);
      
      // Verificar estrutura dos itens
      if (response.body.paths.length > 0) {
        const path = response.body.paths[0];
        expect(path).toHaveProperty('id');
        expect(path).toHaveProperty('code');
        expect(path).toHaveProperty('name');
        expect(path).toHaveProperty('status');
        expect(path).toHaveProperty('creatorId');
      }
    });
  });

  describe('Cenário 4: Filtrar trilhas por status', () => {
    test('Deve retornar apenas trilhas com status especificado', async () => {
      // Criar trilha com status Publicada
      await apiRequest('POST', '/api/learning-paths', authToken, {
        code: `TRL-PUB-${Date.now()}`,
        name: 'Trilha Publicada',
        status: 'Publicada'
      }).expect(201);

      // Filtrar por status Publicada
      const response = await apiRequest('GET', '/api/learning-paths?status=Publicada', authToken)
        .expect(200);

      expect(response.body.paths).toBeDefined();
      response.body.paths.forEach(path => {
        expect(path.status).toBe('Publicada');
      });
    });
  });

  describe('Cenário 5: Editar trilha existente', () => {
    test('Deve atualizar trilha com sucesso', async () => {
      // Criar trilha para editar
      const createRes = await apiRequest('POST', '/api/learning-paths', authToken, {
        code: `TRL-EDIT-${Date.now()}`,
        name: 'Trilha Original',
        status: 'Rascunho'
      }).expect(201);

      const pathId = createRes.body.path.id;

      // Editar trilha
      const updateRes = await apiRequest('PUT', `/api/learning-paths/${pathId}`, authToken, {
        name: 'Aventura Sustentável - Atualizada',
        status: 'Publicada'
      }).expect(200);

      expect(updateRes.body.path.name).toBe('Aventura Sustentável - Atualizada');
      expect(updateRes.body.path.status).toBe('Publicada');
    });
  });

  describe('Cenário 6: Tentar editar trilha de outro professor', () => {
    test('Deve retornar erro 403 quando tentar editar trilha de outro usuário', async () => {
      // Criar segundo usuário
      const user2Res = await apiRequest('POST', '/api/auth/register', null, {
        name: 'Professor 2',
        email: `professor2.bdd.${Date.now()}@teste.com`,
        password: 'senha123'
      });

      const token2 = user2Res.body.token;
      const userId2 = user2Res.body.user.id;

      // Criar trilha com segundo usuário
      const createRes = await apiRequest('POST', '/api/learning-paths', token2, {
        code: `TRL-OTHER-${Date.now()}`,
        name: 'Trilha do Outro',
        status: 'Rascunho'
      }).expect(201);

      const pathId = createRes.body.path.id;

      // Tentar editar com primeiro usuário
      const response = await apiRequest('PUT', `/api/learning-paths/${pathId}`, authToken, {
        name: 'Tentativa de Edição'
      }).expect(403);

      expect(response.body.error).toContain('permissão');

      // Cleanup
      await pool.query('DELETE FROM learning_paths WHERE id = $1', [pathId]);
      await pool.query('DELETE FROM users WHERE id = $1', [userId2]);
    });
  });

  describe('Cenário 7: Deletar trilha', () => {
    test('Deve deletar trilha com sucesso', async () => {
      // Criar trilha para deletar
      const createRes = await apiRequest('POST', '/api/learning-paths', authToken, {
        code: `TRL-DEL-${Date.now()}`,
        name: 'Trilha para Deletar',
        status: 'Rascunho'
      }).expect(201);

      const pathId = createRes.body.path.id;

      // Deletar trilha
      await apiRequest('DELETE', `/api/learning-paths/${pathId}`, authToken)
        .expect(200);

      // Verificar que foi deletada
      await apiRequest('GET', `/api/learning-paths/${pathId}`, authToken)
        .expect(404);
    });
  });

  describe('Cenário 9: Validar campos obrigatórios', () => {
    test('Deve retornar erro 400 quando campos obrigatórios estão faltando', async () => {
      const response = await apiRequest('POST', '/api/learning-paths', authToken, {
        // Sem código e nome
        description: 'Descrição sem campos obrigatórios'
      }).expect(400);

      expect(response.body.error).toBeDefined();
    });
  });
});

