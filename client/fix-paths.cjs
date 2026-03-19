const fs = require('fs');
const path = require('path');

fs.mkdirSync('./src/app', { recursive: true });
fs.copyFileSync('../template-solar-main/src/app/siteConfig.ts', './src/app/siteConfig.ts');
fs.copyFileSync('../template-solar-main/public/SolarLogo.tsx', './src/components/solar/SolarLogo.tsx');
fs.copyFileSync('../template-solar-main/public/SolarMark.tsx', './src/components/solar/SolarMark.tsx');
fs.mkdirSync('./public/images', { recursive: true });
fs.copyFileSync('../template-solar-main/public/images/dashboard-light.png', './public/images/dashboard-light.png');
fs.copyFileSync('../template-solar-main/public/images/dashboard-dark.png', './public/images/dashboard-dark.png');

function fixPaths(file) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/import \{ SolarLogo \} from (.*?|)public\/SolarLogo["']/g, 'import { SolarLogo } from "../SolarLogo"');
    fs.writeFileSync(file, content, 'utf8');
}
fixPaths('./src/components/solar/ui/Navbar.tsx');
fixPaths('./src/components/solar/ui/Footer.tsx');
console.log('Fixed public components and images.');
