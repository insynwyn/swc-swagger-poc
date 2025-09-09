import { parseSync, transformSync } from '@swc/core';
import { RouteInfo, ParameterInfo, TypeInfo } from './types.js';

export class ASTParser {
  private routes: RouteInfo[] = [];
  private types: TypeInfo[] = [];

  async parseFile(filePath: string, content: string): Promise<{ routes: RouteInfo[], types: TypeInfo[] }> {
    try {
      const ast = parseSync(content, {
        syntax: 'typescript',
        tsx: false,
        decorators: true,
      });

      this.routes = [];
      this.types = [];
      
      console.log('AST root type:', ast.type);
      console.log('AST body length:', ast.body?.length || 'no body');
      
      this.visitNode(ast);
      
      console.log('Final routes found:', this.routes.length);
      console.log('Final types found:', this.types.length);
      
      return {
        routes: this.routes,
        types: this.types
      };
    } catch (error) {
      console.error(`Error parsing file ${filePath}:`, error);
      return { routes: [], types: [] };
    }
  }

  private visitNode(node: any): void {
    if (!node || !node.type) return;
    
    // console.log('Visiting node type:', node.type);
    
    switch (node.type) {
      case 'Module':
        this.visitModule(node);
        break;
      case 'ExpressionStatement':
        if (node.expression) {
          this.visitNode(node.expression);
        }
        break;
      case 'CallExpression':
        this.visitCallExpression(node);
        break;
      case 'MemberExpression':
        this.visitMemberExpression(node);
        break;
      case 'VariableDeclaration':
        node.declarations.forEach((decl: any) => {
          if (decl.init) {
            this.visitNode(decl.init);
          }
        });
        break;
      case 'FunctionDeclaration':
      case 'ArrowFunctionExpression':
      case 'FunctionExpression':
        if (node.body) {
          this.visitNode(node.body);
        }
        break;
      case 'BlockStatement':
        node.stmts.forEach((stmt: any) => this.visitNode(stmt));
        break;
      case 'TsInterfaceDeclaration':
        this.visitInterfaceDeclaration(node);
        break;
      case 'TsTypeAliasDeclaration':
        this.visitTypeAliasDeclaration(node);
        break;
    }

    this.visitChildren(node);
  }

  private visitModule(module: any): void {
    module.body.forEach((item: any) => this.visitNode(item));
  }

  private visitCallExpression(node: any): void {
    // console.log('CallExpression - callee type:', node.callee?.type);
    
    if (node.callee && node.callee.type === 'MemberExpression') {
      const memberExpr = node.callee;
      // console.log('MemberExpression - property type:', memberExpr.property?.type);
      // console.log('MemberExpression - property value:', memberExpr.property?.value);
      
      if (memberExpr.property && memberExpr.property.type === 'Identifier') {
        const method = memberExpr.property.value;
        const httpMethods = ['get', 'post', 'put', 'delete', 'patch', 'options', 'head'];
        
        // console.log('Found method call:', method);
        
        if (httpMethods.includes(method.toLowerCase()) && node.arguments && node.arguments.length >= 2) {
          const pathArg = node.arguments[0];
          
          const actualPathArg = pathArg.expression || pathArg;
          
          // console.log('Actual path argument type:', actualPathArg?.type);
          
          if (actualPathArg && (actualPathArg.type === 'StringLiteral' || actualPathArg.type === 'Str')) {
            const route: RouteInfo = {
              method: method.toUpperCase(),
              path: actualPathArg.value,
              handler: 'handler',
              parameters: this.extractParameters(pathArg.value),
              responseType: undefined,
              requestBodyType: undefined
            };
            
            const routeKey = `${route.method}:${route.path}`;
            const existingRoute = this.routes.find(r => `${r.method}:${r.path}` === routeKey);
            if (!existingRoute) {
              console.log('Adding route:', route.method, route.path);
              this.routes.push(route);
            }
          }
        }
      }
    }
  }

  private visitMemberExpression(node: any): void {
  }

  private visitInterfaceDeclaration(node: any): void {
    console.log('Processing interface declaration:', node.id?.value);
    
    if (node.id && node.id.type === 'Identifier') {
      const typeName = node.id.value;
      const properties: { [key: string]: any } = {};
      
      if (node.body && node.body.body) {
        node.body.body.forEach((member: any) => {
          if (member.type === 'TsPropertySignature' && member.key && member.key.type === 'Identifier') {
            const propName = member.key.value;
            properties[propName] = {
              type: this.extractTypeFromAnnotation(member.typeAnnotation),
              required: !member.optional,
              description: undefined
            };
          }
        });
      }
      
      console.log('Adding type:', typeName, 'with properties:', Object.keys(properties));
      this.types.push({
        name: typeName,
        properties
      });
    }
  }

  private visitTypeAliasDeclaration(node: any): void {
    if (node.id && node.id.type === 'Identifier') {
      const typeName = node.id.value;
      this.types.push({
        name: typeName,
        properties: {}
      });
    }
  }

  private extractParameters(path: string): ParameterInfo[] {
    const parameters: ParameterInfo[] = [];
    
    const pathParamRegex = /:([a-zA-Z_][a-zA-Z0-9_]*)/g;
    let match;
    
    while ((match = pathParamRegex.exec(path)) !== null) {
      parameters.push({
        name: match[1],
        type: 'string',
        required: true,
        location: 'path'
      });
    }
    
    return parameters;
  }

  private extractTypeFromAnnotation(typeAnnotation: any): string {
    if (!typeAnnotation || !typeAnnotation.typeAnnotation) {
      return 'any';
    }
    
    const type = typeAnnotation.typeAnnotation;
    
    switch (type.type) {
      case 'TsKeywordType':
        return type.kind;
      case 'TsStringKeyword':
        return 'string';
      case 'TsNumberKeyword':
        return 'number';
      case 'TsBooleanKeyword':
        return 'boolean';
      case 'TsArrayType':
        return 'array';
      case 'TsTypeReference':
        if (type.typeName && type.typeName.type === 'Identifier') {
          return type.typeName.value;
        }
        return 'object';
      default:
        return 'any';
    }
  }

  private visitChildren(node: any): void {
    for (const key in node) {
      if (node.hasOwnProperty(key)) {
        const child = node[key];
        if (Array.isArray(child)) {
          child.forEach(item => {
            if (item && typeof item === 'object' && item.type) {
              this.visitNode(item);
            }
          });
        } else if (child && typeof child === 'object' && child.type) {
          this.visitNode(child);
        }
      }
    }
  }
}
