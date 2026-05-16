import swaggerJsdoc from 'swagger-jsdoc';
import { env } from '../config/env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Peblo AI Notes Workspace API',
      version: '1.0.0',
      description:
        'Production-grade REST API for Peblo — an AI-powered collaborative notes workspace.',
      contact: { name: 'Peblo Team', email: 'api@peblo.app' },
      license: { name: 'MIT' },
    },
    servers: [
      { url: `${env.APP_URL}${env.API_PREFIX}`, description: 'Active server' },
      { url: 'http://localhost:5000/api/v1', description: 'Local development' },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'object' },
            meta: { type: 'object' },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
            totalPages: { type: 'integer' },
            hasNextPage: { type: 'boolean' },
            hasPrevPage: { type: 'boolean' },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            username: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            avatar: { type: 'string', nullable: true },
            role: { type: 'string', enum: ['USER', 'ADMIN', 'SUPERADMIN'] },
            isVerified: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Note: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            content: { type: 'string' },
            summary: { type: 'string', nullable: true },
            status: { type: 'string', enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'DELETED'] },
            visibility: { type: 'string', enum: ['PRIVATE', 'PUBLIC', 'WORKSPACE'] },
            isFavorited: { type: 'boolean' },
            isPinned: { type: 'boolean' },
            isArchived: { type: 'boolean' },
            wordCount: { type: 'integer' },
            readTime: { type: 'integer' },
            tags: { type: 'array', items: { $ref: '#/components/schemas/Tag' } },
            category: { $ref: '#/components/schemas/Category' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Tag: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            color: { type: 'string' },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            color: { type: 'string' },
            icon: { type: 'string', nullable: true },
          },
        },
        ValidationError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
    security: [{ BearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Users', description: 'User profile management' },
      { name: 'Notes', description: 'Notes CRUD and management' },
      { name: 'AI', description: 'AI-powered features' },
      { name: 'Analytics', description: 'Dashboard analytics' },
      { name: 'Upload', description: 'File and image uploads' },
      { name: 'Share', description: 'Public note sharing' },
      { name: 'Notifications', description: 'User notifications' },
    ],
  },
  apis: ['./src/modules/**/*.route.ts', './src/modules/**/*.routes.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
