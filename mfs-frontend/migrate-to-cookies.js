import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Files that have already been updated
const updatedFiles = [
  'src/App.tsx',
  'src/components/lib/utils.tsx',
  'src/components/auth/SignIn.jsx',
  'src/components/common/Header.tsx',
  'src/components/common/Sidebar.tsx',
  'src/components/hooks/useApiError.ts',
  'src/utils/cookieUtils.ts',
  'src/config/security.ts',
  'src/hooks/useAuth.ts'
];

// Mapping of localStorage methods to cookie utility functions
const localStorageToCookieMap = {
  'localStorage.getItem("token")': 'getToken()',
  'localStorage.getItem("refreshToken")': 'getRefreshToken()',
  'localStorage.getItem("user")': 'getUser()',
  'localStorage.getItem("userRole")': 'getUserRole()',
  'localStorage.getItem("userName")': 'getUserName()',
  'localStorage.getItem("isAuthenticated")': 'getIsAuthenticated()',
  
  'localStorage.setItem("token"': 'setToken(',
  'localStorage.setItem("refreshToken"': 'setRefreshToken(',
  'localStorage.setItem("user"': 'setUser(',
  'localStorage.setItem("userRole"': 'setUserRole(',
  'localStorage.setItem("userName"': 'setUserName(',
  'localStorage.setItem("isAuthenticated"': 'setIsAuthenticated(',
  
  'localStorage.removeItem("token")': 'clearAuthData()',
  'localStorage.removeItem("refreshToken")': 'clearAuthData()',
  'localStorage.removeItem("user")': 'clearAuthData()',
  'localStorage.removeItem("userRole")': 'clearAuthData()',
  'localStorage.removeItem("userName")': 'clearAuthData()',
  'localStorage.removeItem("isAuthenticated")': 'clearAuthData()',
  'localStorage.clear()': 'clearAuthData()',
};

// Function to recursively find all TypeScript/JavaScript files
function findFiles(dir, extensions = ['.ts', '.tsx', '.js', '.jsx']) {
  let results = [];
  const list = fs.readdirSync(dir);
  
  list.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat && stat.isDirectory()) {
      // Skip node_modules and .git
      if (file !== 'node_modules' && file !== '.git') {
        results = results.concat(findFiles(filePath, extensions));
      }
    } else {
      const ext = path.extname(file);
      if (extensions.includes(ext)) {
        results.push(filePath);
      }
    }
  });
  
  return results;
}

// Function to update a file
function updateFile(filePath) {
  const relativePath = path.relative(process.cwd(), filePath);
  
  // Skip already updated files
  if (updatedFiles.includes(relativePath)) {
    console.log(`Skipping already updated file: ${relativePath}`);
    return;
  }
  
  let content = fs.readFileSync(filePath, 'utf8');
  let hasChanges = false;
  let needsCookieImport = false;
  
  // Check if file uses localStorage
  if (!content.includes('localStorage')) {
    return;
  }
  
  console.log(`Processing: ${relativePath}`);
  
  // Replace localStorage usage
  for (const [localStoragePattern, cookieReplacement] of Object.entries(localStorageToCookieMap)) {
    if (content.includes(localStoragePattern)) {
      content = content.replace(new RegExp(localStoragePattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), cookieReplacement);
      hasChanges = true;
      needsCookieImport = true;
    }
  }
  
  // Add cookie utility import if needed
  if (needsCookieImport && !content.includes('from "../utils/cookieUtils"') && !content.includes('from "../../utils/cookieUtils"') && !content.includes('from "../../../utils/cookieUtils"')) {
    // Determine the relative path to cookieUtils
    const relativeToCookieUtils = path.relative(path.dirname(filePath), path.join(process.cwd(), 'src/utils/cookieUtils'));
    const importPath = relativeToCookieUtils.startsWith('.') ? relativeToCookieUtils : `./${relativeToCookieUtils}`;
    
    // Add import statement
    const importStatement = `import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "${importPath}";\n`;
    
    // Find the last import statement and add after it
    const importRegex = /^import.*$/gm;
    const imports = content.match(importRegex);
    
    if (imports) {
      const lastImport = imports[imports.length - 1];
      const lastImportIndex = content.lastIndexOf(lastImport) + lastImport.length;
      content = content.slice(0, lastImportIndex) + '\n' + importStatement + content.slice(lastImportIndex);
    } else {
      // No imports found, add at the beginning
      content = importStatement + content;
    }
  }
  
  // Write updated content back to file
  if (hasChanges) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${relativePath}`);
  }
}

// Main execution
async function main() {
  console.log('Starting localStorage to cookies migration...');
  
  const srcDir = path.join(process.cwd(), 'src');
  const files = findFiles(srcDir);
  
  console.log(`Found ${files.length} files to process`);
  
  files.forEach(updateFile);
  
  console.log('Migration completed!');
  console.log('\nNext steps:');
  console.log('1. Test the application to ensure all functionality works');
  console.log('2. Update any remaining localStorage usage manually if needed');
  console.log('3. Consider implementing the useAuth hook in components for better security');
}

main().catch(console.error); 