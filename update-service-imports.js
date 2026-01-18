import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const servicesDir = path.join(__dirname, 'services');

// Function to update imports in a file
function updateImports(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let updated = false;
  const originalContent = content;

  // Track changes for logging
  const changes = [];

  // Replace relative imports with path aliases
  const replacements = [
    // Services imports - handle multiple levels of ../
    {
      pattern: /from\s+['"]((?:\.\.\/)+)services\/([^'"]+)\.js['"]/g,
      replacement: `from '#services/$2'`,
      description: 'services'
    },
    // Middleware imports
    {
      pattern: /from\s+['"]((?:\.\.\/)+)middleware\/([^'"]+)\.js['"]/g,
      replacement: `from '#middleware/$2'`,
      description: 'middleware'
    },
    // Middlewares imports
    {
      pattern: /from\s+['"]((?:\.\.\/)+)middlewares\/([^'"]+)\.js['"]/g,
      replacement: `from '#middlewares/$2'`,
      description: 'middlewares'
    },
    // Utils imports
    {
      pattern: /from\s+['"]((?:\.\.\/)+)utils\/([^'"]+)\.js['"]/g,
      replacement: `from '#utils/$2'`,
      description: 'utils'
    },
    // Prisma imports
    {
      pattern: /from\s+['"]((?:\.\.\/)+)prisma\/([^'"]+)\.js['"]/g,
      replacement: `from '#prisma/$2'`,
      description: 'prisma'
    },
    // Errors imports
    {
      pattern: /from\s+['"]((?:\.\.\/)+)errors\/([^'"]+)\.js['"]/g,
      replacement: `from '#errors/$2'`,
      description: 'errors'
    },
    // Config imports
    {
      pattern: /from\s+['"]((?:\.\.\/)+)config\/([^'"]+)\.js['"]/g,
      replacement: `from '#config/$2'`,
      description: 'config'
    },
    // Serializers imports
    {
      pattern: /from\s+['"]((?:\.\.\/)+)serializers\/([^'"]+)\.js['"]/g,
      replacement: `from '#serializers/$2'`,
      description: 'serializers'
    }
  ];

  // Apply replacements
  replacements.forEach(({ pattern, replacement, description }) => {
    const matches = content.match(pattern);
    if (matches) {
      content = content.replace(pattern, replacement);
      changes.push({ type: description, count: matches.length });
      updated = true;
    }
  });

  // Handle same-directory service imports in different subdirectories
  // Example: './loginService' when in services/auth/ -> '#services/auth/loginService'
  const relativePath = path.relative(servicesDir, path.dirname(filePath));
  const serviceSubPath = relativePath.replace(/\\/g, '/');

  if (serviceSubPath && serviceSubPath !== '.') {
    // Replace ./filename.js with #services/subpath/filename
    const sameDirectoryPattern = /from\s+['"]\.\/([^'"]+)\.js['"]/g;
    const matches = content.match(sameDirectoryPattern);
    if (matches) {
      content = content.replace(
        sameDirectoryPattern,
        `from '#services/${serviceSubPath}/$1'`
      );
      changes.push({ type: 'same-directory services', count: matches.length });
      updated = true;
    }
  }

  // Write back if updated
  if (updated && content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✓ Updated: ${path.relative(__dirname, filePath)}`);
    if (changes.length > 0) {
      changes.forEach(change => {
        console.log(`  - ${change.type}: ${change.count} import(s)`);
      });
    }
    return true;
  }

  return false;
}

// Recursively find all .js files in services directory
function getAllJsFiles(dir) {
  const files = [];
  const items = fs.readdirSync(dir);

  items.forEach(item => {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      files.push(...getAllJsFiles(fullPath));
    } else if (stat.isFile() && item.endsWith('')) {
      files.push(fullPath);
    }
  });

  return files;
}

// Main execution
console.log('Starting service import updates...\n');

const allServiceFiles = getAllJsFiles(servicesDir);
console.log(`Found ${allServiceFiles.length} service files\n`);

let updatedCount = 0;
let skippedCount = 0;

allServiceFiles.forEach(filePath => {
  const wasUpdated = updateImports(filePath);
  if (wasUpdated) {
    updatedCount++;
  } else {
    skippedCount++;
  }
});

console.log('\n' + '='.repeat(50));
console.log(`Summary:`);
console.log(`  Total files: ${allServiceFiles.length}`);
console.log(`  Updated: ${updatedCount}`);
console.log(`  Skipped (no changes): ${skippedCount}`);
console.log('='.repeat(50));
