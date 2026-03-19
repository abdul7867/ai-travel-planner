const fs = require('fs');
const path = require('path');

const targetDir = './src/components/solar';

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // 1. Fix next/image -> img (handled partially, but double check)
    // Strip 'fill' from <img tags
    if (content.includes('fill')) {
        content = content.replace(/<img(.*?)fill(.*?)>/g, (match, p1, p2) => {
            return `<img${p1}${p2}>`;
        });
        changed = true;
    }

    // 2. Fix <a> to= -> <a> href=
    // If it's a native <a>, it should use href. If it's a Link, it should use to.
    // My previous broad replace did <a> to=. Let's fix it.
    content = content.replace(/<a(.*?)to={([^}]+)}(.*?)>/g, '<a$1href={$2}$3>');
    content = content.replace(/<a(.*?)to="([^"]+)"(.*?)>/g, '<a$1href="$2"$3>');

    // 3. Fix Logo Imports
    // In `ui/Navbar.tsx` and `ui/Footer.tsx`, fix the logo path
    if (filePath.includes('Navbar.tsx') || filePath.includes('Footer.tsx')) {
        content = content.replace(/import { SolarLogo } from ["'].*?public\/SolarLogo["']/g, 'import { SolarLogo } from "../SolarLogo"');
        content = content.replace(/import { SolarMark } from ["'].*?public\/SolarMark["']/g, 'import { SolarMark } from "../SolarMark"');
    }

    if (filePath.includes('Features.tsx')) {
        content = content.replace(/import { SolarMark } from ["'].*?public\/SolarMark["']/g, 'import { SolarMark } from "../SolarMark"');
    }

    // 4. Fix cx import location
    content = content.replace(/import { cx } from ["']@\/lib\/utils["']/g, 'import { cx } from "@/lib/utils"');

    // 5. Fix useScroll import location
    content = content.replace(/import useScroll from ["']@\/lib\/useScroll["']/g, 'import useScroll from "@/lib/useScroll"');

    // 6. Fix siteConfig import location
    content = content.replace(/import { siteConfig } from ["']@\/app\/siteConfig["']/g, 'import { siteConfig } from "@/app/siteConfig"');

    fs.writeFileSync(filePath, content, 'utf8');
}

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            walkDir(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            processFile(fullPath);
        }
    }
}

walkDir(targetDir);
console.log('Fixed component attributes and imports.');
