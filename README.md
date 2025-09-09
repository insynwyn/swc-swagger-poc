# SWC Swagger POC

A proof of concept for generating Swagger/OpenAPI documentation from SWC compiler AST.

## Overview

This project explores using the SWC (Speedy Web Compiler) AST to automatically generate OpenAPI/Swagger documentation from TypeScript source code. By analyzing the AST, we can extract:

- API endpoint definitions
- Request/response types
- Parameter definitions
- Route handlers
- Type annotations

## Features

- Parse TypeScript files using SWC
- Extract API route information from AST
- Generate OpenAPI 3.0 compliant swagger.json
- Support for common frameworks (Express, Fastify, etc.)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

## Usage

```typescript
import { generateSwagger } from './src/swagger-generator';

const swaggerDoc = await generateSwagger('./src/api');
console.log(JSON.stringify(swaggerDoc, null, 2));
```

## Project Structure

```
src/
├── index.ts              # Main entry point
├── ast-parser.ts         # SWC AST parsing logic
├── swagger-generator.ts  # Swagger JSON generation
├── types.ts             # Type definitions
└── examples/            # Example API files for testing
```

## Contributing

This is a proof of concept project. Feel free to experiment and contribute ideas!

## License

MIT
