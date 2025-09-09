import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';
import { ASTParser } from './ast-parser.js';
import { SwaggerGenerator } from './swagger-generator.js';

export async function generateSwagger(
  inputPath: string,
  outputPath: string = './swagger.json',
  options: {
    title?: string;
    version?: string;
    description?: string;
  } = {}
): Promise<void> {
  const parser = new ASTParser();
  const generator = new SwaggerGenerator(
    options.title || 'API Documentation',
    options.version || '1.0.0'
  );

  const files = getTypeScriptFiles(inputPath);
  
  console.log(`Found ${files.length} TypeScript files to analyze...`);

  for (const file of files) {
    console.log(`Parsing: ${file}`);
    try {
      const content = readFileSync(file, 'utf-8');
      const { routes, types } = await parser.parseFile(file, content);
      
      console.log(`  - Found ${routes.length} routes`);
      console.log(`  - Found ${types.length} types`);
      
      generator.addRoutes(routes);
      generator.addTypes(types);
    } catch (error) {
      console.error(`Error processing file ${file}:`, error);
    }
  }

  const swaggerDoc = generator.generateSwagger();
  const swaggerJSON = generator.generateSwaggerJSON();
  
  writeFileSync(outputPath, swaggerJSON);
  console.log(`\nSwagger documentation generated: ${outputPath}`);
  console.log(`Total paths: ${Object.keys(swaggerDoc.paths).length}`);
  console.log(`Total schemas: ${Object.keys(swaggerDoc.components?.schemas || {}).length}`);
}

function getTypeScriptFiles(inputPath: string): string[] {
  const files: string[] = [];
  
  try {
    const stat = statSync(inputPath);
    
    if (stat.isFile()) {
      if (extname(inputPath) === '.ts' || extname(inputPath) === '.tsx') {
        files.push(inputPath);
      }
    } else if (stat.isDirectory()) {
      const entries = readdirSync(inputPath);
      
      for (const entry of entries) {
        const fullPath = join(inputPath, entry);
        const entryStat = statSync(fullPath);
        
        if (entryStat.isDirectory() && !entry.startsWith('.') && entry !== 'node_modules') {
          files.push(...getTypeScriptFiles(fullPath));
        } else if (entryStat.isFile() && (extname(entry) === '.ts' || extname(entry) === '.tsx')) {
          files.push(fullPath);
        }
      }
    }
  } catch (error) {
    console.error(`Error reading path ${inputPath}:`, error);
  }
  
  return files;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const inputPath = process.argv[2] || './src/examples';
  const outputPath = process.argv[3] || './swagger.json';
  
  console.log('SWC Swagger POC - Generating API documentation...');
  console.log(`Input: ${inputPath}`);
  console.log(`Output: ${outputPath}`);
  
  generateSwagger(inputPath, outputPath)
    .then(() => {
      console.log('✅ Generation completed successfully!');
    })
    .catch((error) => {
      console.error('❌ Generation failed:', error);
      process.exit(1);
    });
}

export { ASTParser, SwaggerGenerator };
