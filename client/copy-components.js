import fs from 'fs';
import path from 'path';

const sourceDir = path.resolve('../template-solar-main/src/components');
const targetDir = path.resolve('./src/components/solar');

function copyAndTransform(file, targetFile) {
    let content = fs.readFileSync(file, 'utf8');

    // Next.js specific mapping to Vite React
    content = content.replace(/import Link from ["']next\/link["']/g, 'import { Link } from "react-router-dom"');
    content = content.replace(/import Image from ["']next\/image["']/g, ''); // We'll just use <img> native
    content = content.replace(/<Image(.*?)src=\{([^}]+)\}(.*?)\/?>/g, '<img$1src={$2}$3/>');
    content = content.replace(/<Image(.*?)src=['"]([^'"]+)['"](.*?)\/?>/g, '<img$1src="$2"$3/>');
    content = content.replace(/href=/g, 'to=');
    // Handle absolute imports like `@/components/*`
    content = content.replace(/@\/components\//g, '@/components/solar/');

    // Transform "use client" as Vite doesn't need it, but it's fine. We'll strip it to prevent confusion.
    content = content.replace(/"use client"\r?\n?/g, '');

    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    fs.writeFileSync(targetFile, content, 'utf8');
}

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            const relPath = path.relative(sourceDir, fullPath);
            const targetPath = path.join(targetDir, relPath);
            copyAndTransform(fullPath, targetPath);
        }
    }
}

// Copy globals.css to index.css and adapt tailwind directives
let globalsCss = fs.readFileSync('../template-solar-main/src/app/globals.css', 'utf8');
// remove mask layer since it might conflict if it uses things we don't have, actually keep it as-is
fs.writeFileSync('./src/index.css', globalsCss, 'utf8');

// We also need public assets like SolarLogo
try {
    const publicDir = path.resolve('../template-solar-main/public');
    const files = fs.readdirSync(publicDir);
    for (const file of files) {
        if (file.endsWith('.tsx')) {
            let content = fs.readFileSync(path.join(publicDir, file), 'utf8');
            fs.writeFileSync(`./src/components/solar/${file}`, content, 'utf8');
        }
    }
} catch (e) {
    console.log("No public tsx files.");
}

processDir(sourceDir);
console.log('Successfully copied and transformed Solar template components into React Vite!');
