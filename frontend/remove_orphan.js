import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const file = path.join(__dirname, 'src/pages/AdminDashboard.tsx');
const content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');

// Lines 402 to 603 are orphaned (0-indexed: 401 to 602)
// Also remove the duplicate `/* ========== EVENTS TAB ========== */` comment on line 604 (0-indexed: 603)
// We want to KEEP line 604 (`function EventsTab...`) and beyond
const before = lines.slice(0, 401);   // lines 1-401 (0-indexed 0-400)
const after = lines.slice(604);       // lines 605+ (0-indexed 604+) - keep function EventsTab...
const result = [...before, ...after].join('\n');
fs.writeFileSync(file, result, 'utf8');
console.log(`Removed ${604 - 401} orphaned lines. Total lines now: ${[...before, ...after].length}`);
