// gen-icons.js
// Script pou kreye tout icones PWA ak favicon

const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

// Konfigirasyon
const SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

// Kreye dosye si yo pa egziste
function ensureDirectories() {
    const dirs = ['public/icons', 'images'];
    dirs.forEach(dir => {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
            console.log(`✅ Dosye kreye: ${dir}`);
        }
    });
}

// Jenere yon icon PWA
async function generatePWAIcon(size, outputPath) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Fond
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, size, size);
    
    // Kare enteryè
    const padding = size * 0.15;
    const innerSize = size - (padding * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(padding, padding, innerSize, innerSize);
    
    // Tèks "SH"
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${size * 0.4}px "Arial", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SH', size / 2, size / 2);
    
    // Sove imaj
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(outputPath, buffer);
    console.log(`✅ Icon PWA: ${size}x${size}`);
}

// Jenere favicon SVG ki konkare
function generateFavicon() {
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#0f172a;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#1e293b;stop-opacity:1" />
        </linearGradient>
    </defs>
    <rect width="100" height="100" rx="20" fill="url(#grad)"/>
    <rect x="12" y="12" width="76" height="76" rx="16" fill="#3b82f6"/>
    <text x="50" y="68" font-size="42" text-anchor="middle" fill="#ffffff" font-weight="bold" font-family="Arial, sans-serif">SH</text>
    <circle cx="28" cy="32" r="4" fill="#ffffff" opacity="0.8"/>
    <circle cx="72" cy="32" r="4" fill="#ffffff" opacity="0.8"/>
    <path d="M38 52 Q50 62 62 52" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;
    
    fs.writeFileSync('public/favicon.svg', svgContent);
    console.log('✅ Favicon SVG kreye: public/favicon.svg');
}

// Jenere icon default pou lojisyèl
async function generateSoftwareIcon(name, color, letter, outputPath) {
    const size = 256;
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Fond gradyan
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, '#3b82f6');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    
    // Sèk enteryè
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    // Tèks
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${size * 0.45}px "Arial", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, size / 2, size / 2);
    
    // Sove
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(outputPath, buffer);
    console.log(`✅ Icon lojisyèl: ${name} -> ${outputPath}`);
}

// Fonksyon prensipal
async function main() {
    console.log('🎨 Jenere icons pou Software Hub...\n');
    
    ensureDirectories();
    
    // 1. Jenere icons PWA
    console.log('📱 Icons PWA:');
    for (const size of SIZES) {
        await generatePWAIcon(size, `public/icons/icon-${size}x${size}.png`);
    }
    
    // 2. Jenere favicon SVG
    console.log('\n⭐ Favicon:');
    generateFavicon();
    
    // 3. Jenere icons lojisyèl yo
    console.log('\n💾 Icons lojisyèl:');
    
    const softwareIcons = [
        { name: 'lan-share', color: '#e94560', letter: 'LS', file: 'lan-share.png' },
        { name: 'expense', color: '#10b981', letter: 'EX', file: 'expense.png' },
        { name: 'photostudio', color: '#8b5cf6', letter: 'PS', file: 'photostudio.png' },
        { name: 'codemaster', color: '#f59e0b', letter: 'CM', file: 'codemaster.png' },
        { name: 'securevault', color: '#ef4444', letter: 'SV', file: 'securevault.png' },
        { name: 'videocutter', color: '#06b6d4', letter: 'VC', file: 'videocutter.png' },
        { name: 'default', color: '#64748b', letter: 'SW', file: 'default-software.png' }
    ];
    
    for (const icon of softwareIcons) {
        await generateSoftwareIcon(icon.name, icon.color, icon.letter, `images/${icon.file}`);
    }
    
    console.log('\n✨ Tout icons yo fini!');
    console.log('\n📂 Estrikti:');
    console.log('   ├── public/icons/ (8 icons PWA)');
    console.log('   ├── public/favicon.svg');
    console.log('   └── images/ (7 icons lojisyèl)');
}

// Kouri script la
main().catch(console.error);