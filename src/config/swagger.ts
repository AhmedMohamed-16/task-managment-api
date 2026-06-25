import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import type { Express } from 'express';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Task Management API',
      version: '1.0.0',
      description:
        'A production-grade REST API for managing projects and tasks. Built with Express.js, TypeScript, Sequelize ORM, and PostgreSQL.',
      contact: {
        name: 'Ahmed Mohamed',
        email: 'ahmedmo567765@gmail.com'
      },
      license: {
        name: 'ISC'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token obtained from /api/auth/login'
        }
      },
      schemas: {
        // ─── Auth ───────────────────────────────────────────────
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              maxLength: 100,
              example: 'Ahmed Mohamed'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'ahmed@example.com'
            },
            password: {
              type: 'string',
              minLength: 8,
              example: 'securePassword123'
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'ahmed@example.com'
            },
            password: {
              type: 'string',
              example: 'securePassword123'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/UserSafe' },
            token: {
              type: 'string',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
            }
          }
        },

        // ─── User ────────────────────────────────────────────────
        UserSafe: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Ahmed Mohamed' },
            email: { type: 'string', format: 'email', example: 'ahmed@example.com' },
            createdAt: { type: 'string', format: 'date-time', example: '2026-06-25T10:00:00.000Z' },
            updatedAt: { type: 'string', format: 'date-time', example: '2026-06-25T10:00:00.000Z' }
          }
        },

        // ─── Project ─────────────────────────────────────────────
        Project: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', maxLength: 150, example: 'My Awesome Project' },
            description: { type: 'string', nullable: true, example: 'This project does amazing things.' },
            status: {
              type: 'string',
              enum: ['active', 'completed', 'archived'],
              example: 'active'
            },
            ownerId: { type: 'integer', example: 1 },
            createdAt: { type: 'string', format: 'date-time', example: '2026-06-25T10:00:00.000Z' },
            updatedAt: { type: 'string', format: 'date-time', example: '2026-06-25T10:00:00.000Z' }
          }
        },
        CreateProjectRequest: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', minLength: 3, maxLength: 150, example: 'My Awesome Project' },
            description: { type: 'string', maxLength: 2000, example: 'A project for managing tasks.' },
            status: {
              type: 'string',
              enum: ['active', 'completed', 'archived'],
              default: 'active',
              example: 'active'
            }
          }
        },
        UpdateProjectRequest: {
          type: 'object',
          description: 'At least one field must be provided.',
          properties: {
            title: { type: 'string', minLength: 3, maxLength: 150, example: 'Updated Project Title' },
            description: { type: 'string', maxLength: 2000, example: 'Updated description.' },
            status: {
              type: 'string',
              enum: ['active', 'completed', 'archived'],
              example: 'completed'
            }
          }
        },

        // ─── Task ─────────────────────────────────────────────────
        Task: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', maxLength: 150, example: 'Implement login feature' },
            description: { type: 'string', nullable: true, example: 'JWT-based auth using bcrypt.' },
            status: {
              type: 'string',
              enum: ['pending', 'in_progress', 'done'],
              example: 'pending'
            },
            priority: {
              type: 'string',
              enum: ['low', 'medium', 'high'],
              example: 'high'
            },
            dueDate: { type: 'string', format: 'date-time', nullable: true, example: '2026-07-01T00:00:00.000Z' },
            projectId: { type: 'integer', example: 1 },
            createdAt: { type: 'string', format: 'date-time', example: '2026-06-25T10:00:00.000Z' },
            updatedAt: { type: 'string', format: 'date-time', example: '2026-06-25T10:00:00.000Z' }
          }
        },
        CreateTaskRequest: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', minLength: 3, maxLength: 150, example: 'Implement login feature' },
            description: { type: 'string', maxLength: 2000, example: 'JWT-based auth.' },
            status: { type: 'string', enum: ['pending', 'in_progress', 'done'], default: 'pending' },
            priority: { type: 'string', enum: ['low', 'medium', 'high'], default: 'medium' },
            dueDate: { type: 'string', format: 'date-time', example: '2026-07-01T00:00:00.000Z' }
          }
        },
        UpdateTaskRequest: {
          type: 'object',
          description: 'At least one field must be provided.',
          properties: {
            title: { type: 'string', minLength: 3, maxLength: 150, example: 'Updated task title' },
            description: { type: 'string', maxLength: 2000 },
            status: { type: 'string', enum: ['pending', 'in_progress', 'done'] },
            priority: { type: 'string', enum: ['low', 'medium', 'high'] },
            dueDate: { type: 'string', format: 'date-time' }
          }
        },

        // ─── Common / Pagination ─────────────────────────────────
        PaginationMeta: {
          type: 'object',
          properties: {
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 10 },
            totalItems: { type: 'integer', example: 42 },
            totalPages: { type: 'integer', example: 5 }
          }
        },
        ProjectListResponse: {
          type: 'object',
          properties: {
            data: { type: 'array', items: { $ref: '#/components/schemas/Project' } },
            meta: { $ref: '#/components/schemas/PaginationMeta' }
          }
        },
        TaskListResponse: {
          type: 'object',
          properties: {
            data: { type: 'array', items: { $ref: '#/components/schemas/Task' } },
            meta: { $ref: '#/components/schemas/PaginationMeta' }
          }
        },

        // ─── Errors ───────────────────────────────────────────────
        ErrorResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'fail' },
            message: { type: 'string', example: 'An error occurred.' }
          }
        },
        ValidationErrorResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'fail' },
            message: {
              type: 'string',
              example: 'body.title: String must contain at least 3 character(s)'
            }
          }
        }
      },
      responses: {
        Unauthorized: {
          description: 'Authentication required or token is invalid/expired.',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: { status: 'fail', message: 'Authentication required' }
            }
          }
        },
        Forbidden: {
          description: 'You do not have permission to perform this action.',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: { status: 'fail', message: 'You do not have access to this project' }
            }
          }
        },
        NotFound: {
          description: 'The requested resource was not found.',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: { status: 'fail', message: 'Project not found' }
            }
          }
        },
        ValidationError: {
          description: 'Request validation failed.',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ValidationErrorResponse' }
            }
          }
        },
        InternalError: {
          description: 'Internal server error.',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: { status: 'error', message: 'Something went wrong!' }
            }
          }
        }
      }
    },
    // Global security — individual public endpoints can override with security: []
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Registration and authentication' },
      { name: 'Projects', description: 'CRUD operations for projects (protected)' },
      { name: 'Tasks', description: 'CRUD operations for tasks within a project (protected)' },
      { name: 'Health', description: 'Server health check' }
    ],
    paths: {
      // ═══════════════════════════════════════════════════════════
      // HEALTH
      // ═══════════════════════════════════════════════════════════
      '/health': {
        get: {
          tags: ['Health'],
          summary: 'Health check',
          description: 'Returns 200 OK when the server is running.',
          security: [],
          responses: {
            '200': {
              description: 'Server is healthy.',
              content: {
                'application/json': {
                  schema: { type: 'object', properties: { status: { type: 'string', example: 'ok' } } }
                }
              }
            }
          }
        }
      },

      // ═══════════════════════════════════════════════════════════
      // AUTH
      // ═══════════════════════════════════════════════════════════
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          description: 'Creates a new user account and returns a JWT access token.',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RegisterRequest' },
                examples: {
                  default: {
                    summary: 'Standard registration',
                    value: { name: 'Ahmed Mohamed', email: 'ahmed@example.com', password: 'securePass123' }
                  }
                }
              }
            }
          },
          responses: {
            '201': {
              description: 'User registered successfully.',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthResponse' }
                }
              }
            },
            '400': {
              description: 'Validation error (missing fields or password too short).',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                  example: { status: 'fail', message: 'password must be at least 8 characters' }
                }
              }
            },
            '409': {
              description: 'Email is already registered.',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                  example: { status: 'fail', message: 'Email already registered' }
                }
              }
            },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        }
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login',
          description:
            'Authenticates a user with email and password. Returns a JWT access token. Rate-limited to **5 attempts per 15 minutes** per IP.',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginRequest' },
                examples: {
                  default: {
                    summary: 'Standard login',
                    value: { email: 'ahmed@example.com', password: 'securePass123' }
                  }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Login successful.',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthResponse' }
                }
              }
            },
            '400': {
              description: 'Missing email or password.',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                  example: { status: 'fail', message: 'email and password are required' }
                }
              }
            },
            '401': {
              description: 'Invalid credentials.',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                  example: { status: 'fail', message: 'Invalid email or password' }
                }
              }
            },
            '429': {
              description: 'Too many login attempts.',
              content: {
                'application/json': {
                  schema: { type: 'object', properties: { message: { type: 'string' } } },
                  example: { message: 'Too many login attempts, please try again later' }
                }
              }
            },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        }
      },

      // ═══════════════════════════════════════════════════════════
      // PROJECTS
      // ═══════════════════════════════════════════════════════════
      '/api/projects': {
        get: {
          tags: ['Projects'],
          summary: 'List projects',
          description:
            'Returns a paginated list of projects owned by the authenticated user. Admins receive all projects.',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1, minimum: 1 }, description: 'Page number.' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 100 }, description: 'Items per page.' },
            { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['title', 'status', 'createdAt', 'updatedAt'] }, description: 'Sort field.' },
            { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' }, description: 'Sort direction.' },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'completed', 'archived'] }, description: 'Filter by status.' }
          ],
          responses: {
            '200': {
              description: 'Paginated list of projects.',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ProjectListResponse' }
                }
              }
            },
            '400': { $ref: '#/components/responses/ValidationError' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        },
        post: {
          tags: ['Projects'],
          summary: 'Create a project',
          description: 'Creates a new project owned by the authenticated user.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateProjectRequest' },
                examples: {
                  minimal: { summary: 'Minimal', value: { title: 'My New Project' } },
                  full: { summary: 'Full', value: { title: 'My New Project', description: 'Detailed description here.', status: 'active' } }
                }
              }
            }
          },
          responses: {
            '201': {
              description: 'Project created successfully.',
              content: {
                'application/json': {
                  schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Project' } } }
                }
              }
            },
            '400': { $ref: '#/components/responses/ValidationError' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        }
      },
      '/api/projects/{id}': {
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 }, description: 'Project ID.' }
        ],
        get: {
          tags: ['Projects'],
          summary: 'Get a project',
          description: 'Returns a single project by ID. Only the owner (or an admin) can access it.',
          responses: {
            '200': {
              description: 'Project found.',
              content: {
                'application/json': {
                  schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Project' } } }
                }
              }
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '404': { $ref: '#/components/responses/NotFound' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        },
        patch: {
          tags: ['Projects'],
          summary: 'Update a project',
          description: 'Partially updates a project. At least one field is required. Only the owner (or admin) can update.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateProjectRequest' },
                examples: {
                  statusChange: { summary: 'Change status', value: { status: 'completed' } },
                  titleChange: { summary: 'Rename', value: { title: 'Renamed Project' } }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Project updated successfully.',
              content: {
                'application/json': {
                  schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Project' } } }
                }
              }
            },
            '400': { $ref: '#/components/responses/ValidationError' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '404': { $ref: '#/components/responses/NotFound' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        },
        delete: {
          tags: ['Projects'],
          summary: 'Delete a project',
          description: 'Permanently deletes a project and **all its tasks** (CASCADE). Only the owner (or admin) can delete.',
          responses: {
            '204': { description: 'Project deleted. No content returned.' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '404': { $ref: '#/components/responses/NotFound' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        }
      },

      // ═══════════════════════════════════════════════════════════
      // TASKS
      // ═══════════════════════════════════════════════════════════
      '/api/projects/{projectId}/tasks': {
        parameters: [
          { name: 'projectId', in: 'path', required: true, schema: { type: 'integer', minimum: 1 }, description: 'Parent project ID.' }
        ],
        get: {
          tags: ['Tasks'],
          summary: 'List tasks',
          description: 'Returns a paginated list of tasks belonging to the specified project. Only the project owner (or admin) can list tasks.',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1, minimum: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 100 } },
            { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['dueDate', 'priority', 'status', 'createdAt'] } },
            { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' } },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['pending', 'in_progress', 'done'] }, description: 'Filter by status.' },
            { name: 'priority', in: 'query', schema: { type: 'string', enum: ['low', 'medium', 'high'] }, description: 'Filter by priority.' }
          ],
          responses: {
            '200': {
              description: 'Paginated list of tasks.',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/TaskListResponse' }
                }
              }
            },
            '400': { $ref: '#/components/responses/ValidationError' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '404': { $ref: '#/components/responses/NotFound' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        },
        post: {
          tags: ['Tasks'],
          summary: 'Create a task',
          description: 'Creates a new task inside the specified project. The authenticated user must own the project.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateTaskRequest' },
                examples: {
                  minimal: { summary: 'Minimal', value: { title: 'Write unit tests' } },
                  full: {
                    summary: 'Full',
                    value: { title: 'Write unit tests', description: 'Cover all service methods.', status: 'pending', priority: 'high', dueDate: '2026-07-10T00:00:00.000Z' }
                  }
                }
              }
            }
          },
          responses: {
            '201': {
              description: 'Task created successfully.',
              content: {
                'application/json': {
                  schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Task' } } }
                }
              }
            },
            '400': { $ref: '#/components/responses/ValidationError' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '404': { $ref: '#/components/responses/NotFound' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        }
      },
      '/api/projects/{projectId}/tasks/{id}': {
        parameters: [
          { name: 'projectId', in: 'path', required: true, schema: { type: 'integer', minimum: 1 }, description: 'Parent project ID.' },
          { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 }, description: 'Task ID.' }
        ],
        get: {
          tags: ['Tasks'],
          summary: 'Get a task',
          description: 'Returns a single task by ID within a project.',
          responses: {
            '200': {
              description: 'Task found.',
              content: {
                'application/json': {
                  schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Task' } } }
                }
              }
            },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '404': { $ref: '#/components/responses/NotFound' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        },
        patch: {
          tags: ['Tasks'],
          summary: 'Update a task',
          description: 'Partially updates a task. At least one field must be provided.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateTaskRequest' },
                examples: {
                  statusUpdate: { summary: 'Mark done', value: { status: 'done' } },
                  priorityUpdate: { summary: 'Change priority', value: { priority: 'low' } }
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Task updated successfully.',
              content: {
                'application/json': {
                  schema: { type: 'object', properties: { data: { $ref: '#/components/schemas/Task' } } }
                }
              }
            },
            '400': { $ref: '#/components/responses/ValidationError' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '404': { $ref: '#/components/responses/NotFound' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        },
        delete: {
          tags: ['Tasks'],
          summary: 'Delete a task',
          description: 'Permanently deletes a single task.',
          responses: {
            '204': { description: 'Task deleted. No content returned.' },
            '401': { $ref: '#/components/responses/Unauthorized' },
            '403': { $ref: '#/components/responses/Forbidden' },
            '404': { $ref: '#/components/responses/NotFound' },
            '500': { $ref: '#/components/responses/InternalError' }
          }
        }
      }
    }
  },
  // No JSDoc route scanning needed — spec is fully defined above
  apis: []
};

export const swaggerSpec = swaggerJsdoc(options);

export function setupSwagger(app: Express): void {
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: 'Task Management API Docs',
      customCss: `
        .swagger-ui .topbar { display: none; }
        .swagger-ui .info hgroup.main h2.title { color: #2563eb; }
      `,
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'list',
        filter: true,
        displayRequestDuration: true
      }
    })
  );

  // Expose the raw JSON spec for external tooling (Postman, Insomnia, etc.)
  app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
}
