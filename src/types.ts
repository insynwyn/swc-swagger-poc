export interface SwaggerInfo {
  title: string;
  version: string;
  description?: string;
}

export interface SwaggerPath {
  [method: string]: {
    summary?: string;
    description?: string;
    parameters?: SwaggerParameter[];
    requestBody?: SwaggerRequestBody;
    responses: SwaggerResponses;
    tags?: string[];
  };
}

export interface SwaggerParameter {
  name: string;
  in: 'path' | 'query' | 'header' | 'cookie';
  required?: boolean;
  schema: SwaggerSchema;
  description?: string;
}

export interface SwaggerRequestBody {
  required?: boolean;
  content: {
    [mediaType: string]: {
      schema: SwaggerSchema;
    };
  };
}

export interface SwaggerResponses {
  [statusCode: string]: {
    description: string;
    content?: {
      [mediaType: string]: {
        schema: SwaggerSchema;
      };
    };
  };
}

export interface SwaggerSchema {
  type?: string;
  properties?: { [key: string]: SwaggerSchema };
  items?: SwaggerSchema;
  required?: string[];
  example?: any;
  description?: string;
  $ref?: string;
}

export interface SwaggerDocument {
  openapi: string;
  info: SwaggerInfo;
  paths: { [path: string]: SwaggerPath };
  components?: {
    schemas?: { [name: string]: SwaggerSchema };
  };
}

export interface RouteInfo {
  method: string;
  path: string;
  handler: string;
  parameters: ParameterInfo[];
  responseType?: string;
  requestBodyType?: string;
}

export interface ParameterInfo {
  name: string;
  type: string;
  required: boolean;
  location: 'path' | 'query' | 'body' | 'header';
}

export interface TypeInfo {
  name: string;
  properties: { [key: string]: PropertyInfo };
}

export interface PropertyInfo {
  type: string;
  required: boolean;
  description?: string;
}
