import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const files = [
  'src/pages/AdminDashboard.tsx',
  'src/pages/EventRegistrationPage.tsx',
  'src/pages/VerifierDashboard.tsx',
  'src/pages/EventLandingPage.tsx'
];

const replacements = [
  { search: /bg-\[#0A0F14\]/g, replace: 'bg-[#F8F9FC]' },
  { search: /bg-\[#04070A\]/g, replace: 'bg-[#F8F9FC]' },
  { search: /bg-black/g, replace: 'bg-white' },
  { search: /text-white\/10/g, replace: 'text-gray-400' },
  { search: /text-white\/20/g, replace: 'text-gray-500' },
  { search: /text-white\/30/g, replace: 'text-gray-500' },
  { search: /text-white\/40/g, replace: 'text-gray-600' },
  { search: /text-white\/60/g, replace: 'text-gray-700' },
  { search: /text-white/g, replace: 'text-gray-900' },
  { search: /border-white\/5/g, replace: 'border-gray-200' },
  { search: /border-white\/10/g, replace: 'border-gray-200' },
  { search: /border-white\/20/g, replace: 'border-gray-300' },
  { search: /bg-white\/\[0\.01\]/g, replace: 'bg-white' },
  { search: /bg-white\/\[0\.02\]/g, replace: 'bg-white' },
  { search: /bg-white\/\[0\.03\]/g, replace: 'bg-white' },
  { search: /bg-white\/\[0\.05\]/g, replace: 'bg-gray-50' },
  { search: /bg-white\/\[0\.08\]/g, replace: 'bg-gray-100' },
  { search: /bg-white\/5/g, replace: 'bg-white' },
  { search: /bg-white\/10/g, replace: 'bg-gray-50' },
  { search: /bg-white\/20/g, replace: 'bg-gray-100' },
  { search: /text-\[#1A1A1A\]/g, replace: 'text-gray-900' }
];

files.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    replacements.forEach(({ search, replace }) => {
      if (search.test(content)) {
        content = content.replace(search, replace);
        modified = true;
      }
    });

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated theme for ${file}`);
    } else {
      console.log(`No matching classes found in ${file}`);
    }
  } else {
    console.log(`File not found: ${file}`);
  }
});
