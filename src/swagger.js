const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'BFF Agendamentos API',
            version: '1.0.0',
            description: 'API para gerenciamento de agendamentos usando AWS S3 como banco de dados.',
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Servidor Local',
            },
        ],
        components: {
            schemas: {
                Agendamento: {
                    type: 'object',
                    required: ['idVoluntario', 'idEspecialidade', 'dataInicio'],
                    properties: {
                        id: {
                            type: 'string',
                            description: 'ID gerado automaticamente (UUID)',
                        },
                        idVoluntario: {
                            type: 'string',
                            description: 'ID do voluntário',
                        },
                        idEspecialidade: {
                            type: 'string',
                            description: 'ID da especialidade',
                        },
                        dataInicio: {
                            type: 'string',
                            format: 'date-time',
                            description: 'Data e hora do início do agendamento (ISO 8601)',
                        },
                    },
                    example: {
                        idVoluntario: 'vol123',
                        idEspecialidade: 'esp456',
                        dataInicio: '2023-10-27T14:00:00Z',
                    },
                },
            },
        },
    },
    apis: ['./src/routes.js'], // Path to the API docs
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };
