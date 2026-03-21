import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const files = [
  'src/pages/AdminDashboard.tsx',
  'src/pages/EventRegistrationPage.tsx',
  'src/pages/VerifierDashboard.tsx',
  'src/pages/EventLandingPage.tsx',
  'src/pages/RegistrationSuccessPage.tsx',
  'src/components/UpcomingEvents.tsx',
  'src/components/EventCard.tsx',
  'src/components/HeroSection.tsx',
  'src/components/AboutSection.tsx'
];

const replacements = [
  { search: /rounded-\[4rem\]/g, replace: 'rounded-2xl' },
  { search: /rounded-\[3rem\]/g, replace: 'rounded-2xl' },
  { search: /rounded-\[2\.5rem\]/g, replace: 'rounded-2xl' }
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
      console.log(`Updated borders for ${file}`);
    } else {
      console.log(`No matching classes found in ${file}`);
    }
  } else {
    console.log(`File not found: ${file}`);
  }
});
