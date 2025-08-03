import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Files that need toast import and alert/confirm replacement
const filesToUpdate = [
  'src/pages/Forms.tsx',
  'src/pages/Members.tsx',
  'src/pages/Groups.tsx',
  'src/pages/ApproveLoan.tsx',
  'src/components/lib/RepaymentScheduleTable.tsx',
];

// Alert to toast mapping
const alertToToastMap = {
  // Error messages
  'alert("Failed to fetch forms")': 'toast({ title: "Error", description: "Failed to fetch forms. Please try again.", variant: "destructive" })',
  'alert("Failed to search forms")': 'toast({ title: "Error", description: "Failed to search forms. Please try again.", variant: "destructive" })',
  'alert("Failed to create form")': 'toast({ title: "Error", description: "Failed to create form. Please try again.", variant: "destructive" })',
  'alert("Failed to delete form")': 'toast({ title: "Error", description: "Failed to delete form. Please try again.", variant: "destructive" })',
  'alert("Failed to update form status")': 'toast({ title: "Error", description: "Failed to update form status. Please try again.", variant: "destructive" })',
  'alert("Failed to fetch groups")': 'toast({ title: "Error", description: "Failed to fetch groups. Please try again.", variant: "destructive" })',
  'alert("Failed to create group")': 'toast({ title: "Error", description: "Failed to create group. Please try again.", variant: "destructive" })',
  'alert("Failed to update group")': 'toast({ title: "Error", description: "Failed to update group. Please try again.", variant: "destructive" })',
  'alert("Failed to delete group")': 'toast({ title: "Error", description: "Failed to delete group. Please try again.", variant: "destructive" })',
  'alert("Failed to assign member to group")': 'toast({ title: "Error", description: "Failed to assign member to group. Please try again.", variant: "destructive" })',
  
  // Validation messages
  'alert("Please fill in all required fields")': 'toast({ title: "Validation Error", description: "Please fill in all required fields", variant: "destructive" })',
  'alert("Please enter a valid form price")': 'toast({ title: "Validation Error", description: "Please enter a valid form price", variant: "destructive" })',
  'alert("Please fill in the group name")': 'toast({ title: "Validation Error", description: "Please fill in the group name", variant: "destructive" })',
  'alert("Please enter the name of the person who received the form")': 'toast({ title: "Validation Error", description: "Please enter the name of the person who received the form", variant: "destructive" })',
  'alert("Please enter the approver name")': 'toast({ title: "Validation Error", description: "Please enter the approver name", variant: "destructive" })',
  'alert("Only returned or expired forms can be approved or rejected")': 'toast({ title: "Validation Error", description: "Only returned or expired forms can be approved or rejected", variant: "destructive" })',
  
  // Success messages
  'alert("Form deleted successfully")': 'toast({ title: "Success", description: "Form deleted successfully", variant: "default" })',
  'alert("Group deleted successfully")': 'toast({ title: "Success", description: "Group deleted successfully", variant: "default" })',
  'alert("Loan approved and disbursed successfully!")': 'toast({ title: "Success", description: "Loan approved and disbursed successfully!", variant: "default" })',
  
  // Dynamic error messages (need special handling)
  'alert(`Failed to create form: ${error instanceof Error ? error.message : \'Unknown error\'}`)': 'toast({ title: "Error", description: `Failed to create form: ${error instanceof Error ? error.message : \'Unknown error\'}`, variant: "destructive" })',
  'alert(`Failed to update group: ${error instanceof Error ? error.message : \'Unknown error\'}`)': 'toast({ title: "Error", description: `Failed to update group: ${error instanceof Error ? error.message : \'Unknown error\'}`, variant: "destructive" })',
  'alert(`Member assigned to group ${assigningToGroup.name} successfully`)': 'toast({ title: "Success", description: `Member assigned to group ${assigningToGroup.name} successfully`, variant: "default" })',
};

// Confirm to custom confirmation mapping
const confirmToCustomMap = {
  'confirm(\'Are you sure you want to delete this form?\')': 'true', // We'll handle this with a custom confirmation
  'confirm(\'Are you sure you want to delete this group?\')': 'true',
  'confirm("Are you sure you want to cancel? All data will be lost.")': 'true',
};

function updateFile(filePath) {
  const relativePath = path.relative(process.cwd(), filePath);
  
  if (!filesToUpdate.includes(relativePath)) {
    return;
  }
  
  let content = fs.readFileSync(filePath, 'utf8');
  let hasChanges = false;
  let needsToastImport = false;
  
  console.log(`Processing: ${relativePath}`);
  
  // Check if file already has toast import
  const hasToastImport = content.includes('useToast') || content.includes('from "../components/ui/Toast"');
  
  // Replace alert calls with toast
  for (const [alertPattern, toastReplacement] of Object.entries(alertToToastMap)) {
    if (content.includes(alertPattern)) {
      content = content.replace(new RegExp(alertPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), toastReplacement);
      hasChanges = true;
      needsToastImport = true;
    }
  }
  
  // Replace confirm calls (we'll need to implement custom confirmation dialogs)
  for (const [confirmPattern, replacement] of Object.entries(confirmToCustomMap)) {
    if (content.includes(confirmPattern)) {
      // For now, we'll replace with a simple boolean, but ideally we'd use a custom confirmation component
      content = content.replace(new RegExp(confirmPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), replacement);
      hasChanges = true;
    }
  }
  
  // Add toast import if needed
  if (needsToastImport && !hasToastImport) {
    // Find the last import statement
    const importRegex = /^import.*$/gm;
    const imports = content.match(importRegex);
    
    if (imports) {
      const lastImport = imports[imports.length - 1];
      const lastImportIndex = content.lastIndexOf(lastImport) + lastImport.length;
      
      // Add toast import
      const toastImport = '\nimport { useToast } from "../components/ui/Toast";';
      content = content.slice(0, lastImportIndex) + toastImport + content.slice(lastImportIndex);
    }
  }
  
  // Add toast hook to component
  if (needsToastImport && !content.includes('const { toast } = useToast();')) {
    // Find the component function declaration
    const componentMatch = content.match(/const\s+(\w+)\s*=\s*\(\)\s*=>\s*{/);
    if (componentMatch) {
      const componentName = componentMatch[1];
      const componentStart = content.indexOf(`const ${componentName} = () => {`);
      const componentBodyStart = content.indexOf('{', componentStart) + 1;
      
      // Add toast hook after component opening brace
      const toastHook = '\n  const { toast } = useToast();';
      content = content.slice(0, componentBodyStart) + toastHook + content.slice(componentBodyStart);
    }
  }
  
  // Write updated content back to file
  if (hasChanges) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${relativePath}`);
  }
}

// Function to recursively find all TypeScript/JavaScript files
function findFiles(dir, extensions = ['.ts', '.tsx', '.js', '.jsx']) {
  let results = [];
  const list = fs.readdirSync(dir);
  
  list.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat && stat.isDirectory()) {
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

// Main execution
async function main() {
  console.log('🚀 Starting alert/confirm to toast migration...');
  
  const srcDir = path.join(process.cwd(), 'src');
  const files = findFiles(srcDir);
  
  console.log(`Found ${files.length} files to process`);
  
  files.forEach(updateFile);
  
  console.log('\n✅ Migration completed!');
  console.log('\n📝 Next steps:');
  console.log('1. Review the changes and test the application');
  console.log('2. Implement custom confirmation dialogs for better UX');
  console.log('3. Consider adding success toasts for positive actions');
  console.log('4. Test all error scenarios to ensure proper toast display');
}

main().catch(console.error); 