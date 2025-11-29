const express = require('express');
const router = express.Router();
const controller = require('./controller');

/**
 * @swagger
 * /agendamentos:
 *   post:
 *     summary: Cria um novo agendamento
 *     tags: [Agendamentos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Agendamento'
 *     responses:
 *       201:
 *         description: Agendamento criado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Agendamento'
 *       500:
 *         description: Erro no servidor
 */
router.post('/agendamentos', controller.createAgendamento);

/**
 * @swagger
 * /agendamentos:
 *   get:
 *     summary: Lista agendamentos
 *     tags: [Agendamentos]
 *     parameters:
 *       - in: query
 *         name: id
 *         schema:
 *           type: string
 *         description: ID do agendamento
 *       - in: query
 *         name: idVoluntario
 *         schema:
 *           type: string
 *         description: Filtrar por ID do voluntário
 *       - in: query
 *         name: idEspecialidade
 *         schema:
 *           type: string
 *         description: Filtrar por ID da especialidade
 *       - in: query
 *         name: dataInicio
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filtrar por data de início (ISO 8601)
 *     responses:
 *       200:
 *         description: Lista de agendamentos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Agendamento'
 *       404:
 *         description: Agendamento não encontrado (se busca por ID)
 *       500:
 *         description: Erro no servidor
 */
router.get('/agendamentos', controller.getAgendamentos);

/**
 * @swagger
 * /agendamentos/{id}:
 *   put:
 *     summary: Atualiza um agendamento existente
 *     tags: [Agendamentos]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID do agendamento
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Agendamento'
 *     responses:
 *       200:
 *         description: Agendamento atualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Agendamento'
 *       404:
 *         description: Agendamento não encontrado
 *       500:
 *         description: Erro no servidor
 */
router.put('/agendamentos/:id', controller.updateAgendamento);

/**
 * @swagger
 * /agendamentos/{id}:
 *   delete:
 *     summary: Remove um agendamento
 *     tags: [Agendamentos]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID do agendamento
 *     responses:
 *       204:
 *         description: Agendamento removido com sucesso
 *       404:
 *         description: Agendamento não encontrado
 *       500:
 *         description: Erro no servidor
 */
router.delete('/agendamentos/:id', controller.deleteAgendamento);

module.exports = router;
