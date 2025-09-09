import { SwaggerDocument, SwaggerPath, SwaggerSchema, RouteInfo, TypeInfo } from './types.js';

export class SwaggerGenerator {
  private document: SwaggerDocument;

  constructor(title: string = 'API Documentation', version: string = '1.0.0') {
    this.document = {
      openapi: '3.0.0',
      info: {
        title,
        version,
        description: 'Generated API documentation from SWC AST analysis'
      },
      paths: {},
      components: {
        schemas: {}
      }
    };
  }

  addRoutes(routes: RouteInfo[]): void {
    routes.forEach(route => this.addRoute(route));
  }

  addTypes(types: TypeInfo[]): void {
    types.forEach(type => this.addType(type));
  }

  private addRoute(route: RouteInfo): void {
    const { method, path, parameters, responseType, requestBodyType } = route;
    
    if (!this.document.paths[path]) {
      this.document.paths[path] = {};
    }

    const pathItem: any = {
      summary: `${method} ${path}`,
      description: `Auto-generated endpoint for ${method} ${path}`,
      parameters: [],
      responses: {
        '200': {
          description: 'Successful response',
          content: {
            'application/json': {
              schema: responseType ? this.getSchemaReference(responseType) : { type: 'object' }
            }
          }
        },
        '400': {
          description: 'Bad request'
        },
        '500': {
          description: 'Internal server error'
        }
      }
    };

    parameters.forEach(param => {
      if (param.location === 'path') {
        pathItem.parameters.push({
          name: param.name,
          in: 'path',
          required: param.required,
          schema: { type: param.type },
          description: `Path parameter: ${param.name}`
        });
      } else if (param.location === 'query') {
        pathItem.parameters.push({
          name: param.name,
          in: 'query',
          required: param.required,
          schema: { type: param.type },
          description: `Query parameter: ${param.name}`
        });
      }
    });

    if (['POST', 'PUT', 'PATCH'].includes(method) && requestBodyType) {
      pathItem.requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: this.getSchemaReference(requestBodyType)
          }
        }
      };
    }

    this.document.paths[path][method.toLowerCase()] = pathItem;
  }

  private addType(type: TypeInfo): void {
    if (!this.document.components) {
      this.document.components = { schemas: {} };
    }
    
    if (!this.document.components.schemas) {
      this.document.components.schemas = {};
    }

    const schema: SwaggerSchema = {
      type: 'object',
      properties: {},
      required: []
    };

    Object.entries(type.properties).forEach(([propName, propInfo]) => {
      if (schema.properties) {
        schema.properties[propName] = {
          type: this.mapTypeToSwagger(propInfo.type),
          description: propInfo.description
        };
      }
      
      if (propInfo.required && schema.required) {
        schema.required.push(propName);
      }
    });

    this.document.components.schemas[type.name] = schema;
  }

  private getSchemaReference(typeName: string): SwaggerSchema {
    const primitiveTypes = ['string', 'number', 'boolean', 'array', 'object'];
    if (primitiveTypes.includes(typeName.toLowerCase())) {
      return { type: typeName.toLowerCase() };
    }
    
    return { $ref: `#/components/schemas/${typeName}` };
  }

  private mapTypeToSwagger(type: string): string {
    switch (type.toLowerCase()) {
      case 'string':
        return 'string';
      case 'number':
      case 'int':
      case 'integer':
        return 'integer';
      case 'float':
      case 'double':
        return 'number';
      case 'boolean':
      case 'bool':
        return 'boolean';
      case 'array':
        return 'array';
      case 'date':
        return 'string';
      default:
        return 'object';
    }
  }

  generateSwagger(): SwaggerDocument {
    return this.document;
  }

  generateSwaggerJSON(): string {
    return JSON.stringify(this.document, null, 2);
  }
}
