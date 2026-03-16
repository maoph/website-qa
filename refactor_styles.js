import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const appsPath = join(__dirname, 'src', 'App.jsx');

let content = fs.readFileSync(appsPath, 'utf8');

const replacements = [
  // Backgrounds: Level 0 base
  { regex: /bg-black\/[0-9]+/g, replacement: 'bg-zinc-950' },
  { regex: /bg-black/g, replacement: 'bg-zinc-950' },
  
  // Backgrounds: Level 1 (cards, over app bg)
  { regex: /bg-zinc-900\/[0-9]+/g, replacement: 'bg-zinc-900' },
  
  // Level 1 and 2 hover/modals
  { regex: /bg-zinc-800\/[0-9]+/g, replacement: 'bg-zinc-800' },
  { regex: /hover:bg-white\/[0-9]+/g, replacement: 'hover:bg-zinc-800' },
  { regex: /bg-white\/[0-9]+/g, replacement: 'bg-zinc-800' },
  { regex: /bg-zinc-700\/[0-9]+/g, replacement: 'bg-zinc-800' },
  { regex: /bg-zinc-700/g, replacement: 'bg-zinc-800' },
  
  // Text primary
  { regex: /text-white/g, replacement: 'text-zinc-100' },
  
  // Text secondary
  // Keeping zinc-500, zinc-400 as is for now unless they are explicitly pure white.
  
  // Borders
  { regex: /border-white\/[0-9]+/g, replacement: 'border-zinc-800' },
  { regex: /border-zinc-700/g, replacement: 'border-zinc-800' },
  
  // Accents (Primary -> indigo, Success -> emerald, Error -> rose)
  { regex: /bg-blue-600/g, replacement: 'bg-indigo-500' },
  { regex: /hover:bg-blue-500/g, replacement: 'hover:bg-indigo-400' },
  { regex: /text-blue-500/g, replacement: 'text-indigo-400' },
  { regex: /text-blue-400/g, replacement: 'text-indigo-400' },
  { regex: /border-blue-500\/[0-9]+/g, replacement: 'border-indigo-500/50' },
  { regex: /border-blue-500/g, replacement: 'border-indigo-500' },
  { regex: /text-green-500/g, replacement: 'text-emerald-500' },
  { regex: /text-green-400/g, replacement: 'text-emerald-500' },
  { regex: /bg-green-500\/[0-9]+/g, replacement: 'bg-emerald-500/20' },
  { regex: /text-amber-400/g, replacement: 'text-violet-500' }, // For mutations, if user wants primary colors
  { regex: /bg-amber-600/g, replacement: 'bg-violet-600' },
  { regex: /text-red-500/g, replacement: 'text-rose-500' },
  { regex: /text-red-400/g, replacement: 'text-rose-500' },
  { regex: /bg-red-500\/[0-9]+/g, replacement: 'bg-rose-500/20' }
];

replacements.forEach(({ regex, replacement }) => {
  content = content.replace(regex, replacement);
});

fs.writeFileSync(appsPath, content, 'utf8');
console.log('App.jsx styles replaced!');
