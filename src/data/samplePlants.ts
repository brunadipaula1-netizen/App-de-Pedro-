import { SamplePlantPhoto } from '../types';

// High-quality botanical SVG illustrations encoded as Data URIs for instant testing
export const SAMPLE_PLANTS: SamplePlantPhoto[] = [
  {
    id: 'monstera-healthy',
    title: 'Costela-de-Adão (Monstera)',
    species: 'Monstera deliciosa',
    condition: 'Saudável com folhas perfuradas viçosas',
    category: 'healthy',
    dataUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ecfdf5"/>
            <stop offset="100%" stop-color="#d1fae5"/>
          </linearGradient>
          <linearGradient id="leaf1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#059669"/>
            <stop offset="100%" stop-color="#047857"/>
          </linearGradient>
          <linearGradient id="pot" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#d97706"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
        </defs>
        <rect width="600" height="600" fill="url(#bg)"/>
        <!-- Pot -->
        <path d="M 230 430 L 370 430 L 350 540 L 250 540 Z" fill="url(#pot)"/>
        <ellipse cx="300" cy="430" rx="75" ry="14" fill="#92400e"/>
        <!-- Stems -->
        <path d="M 300 430 Q 290 320 220 220" stroke="#047857" stroke-width="12" fill="none" stroke-linecap="round"/>
        <path d="M 300 430 Q 330 300 390 180" stroke="#047857" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M 300 430 Q 295 260 300 130" stroke="#059669" stroke-width="10" fill="none" stroke-linecap="round"/>
        <!-- Leaf 1 (Left) -->
        <path d="M 220 220 C 130 180 100 280 150 350 C 200 400 280 340 220 220 Z" fill="url(#leaf1)"/>
        <ellipse cx="160" cy="270" rx="14" ry="30" fill="#ecfdf5" transform="rotate(-25 160 270)"/>
        <ellipse cx="190" cy="310" rx="12" ry="24" fill="#ecfdf5" transform="rotate(-15 190 310)"/>
        <!-- Leaf 2 (Right Large) -->
        <path d="M 390 180 C 490 120 530 260 480 340 C 420 400 330 310 390 180 Z" fill="url(#leaf1)"/>
        <ellipse cx="440" cy="230" rx="16" ry="35" fill="#ecfdf5" transform="rotate(35 440 230)"/>
        <ellipse cx="450" cy="290" rx="14" ry="28" fill="#ecfdf5" transform="rotate(45 450 290)"/>
        <ellipse cx="400" cy="310" rx="12" ry="22" fill="#ecfdf5" transform="rotate(15 400 310)"/>
        <!-- Leaf 3 (Center Top) -->
        <path d="M 300 130 C 220 60 380 50 320 180 Z" fill="#10b981"/>
        <text x="300" y="575" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="16" fill="#065f46">Costela-de-Adão Saudável (Monstera deliciosa)</text>
      </svg>
    `)
  },
  {
    id: 'tomato-blight',
    title: 'Tomateiro com Pinta-Preta',
    species: 'Solanum lycopersicum',
    condition: 'Folhas inferiores com manchas concêntricas escuras e bordas amareladas',
    category: 'sick',
    dataUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
        <defs>
          <linearGradient id="bg2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fffbeb"/>
            <stop offset="100%" stop-color="#fef3c7"/>
          </linearGradient>
        </defs>
        <rect width="600" height="600" fill="url(#bg2)"/>
        <!-- Main Stem -->
        <path d="M 300 550 Q 290 350 310 120" stroke="#4d7c0f" stroke-width="16" fill="none"/>
        <!-- Branch 1 (Sick Leaf) -->
        <path d="M 298 420 Q 220 400 140 380" stroke="#4d7c0f" stroke-width="8" fill="none"/>
        <ellipse cx="130" cy="375" rx="70" ry="40" fill="#84cc16" transform="rotate(-15 130 375)"/>
        <!-- Necrotic spots (Alternaria / Pinta-Preta) -->
        <circle cx="110" cy="365" r="18" fill="#451a03"/>
        <circle cx="110" cy="365" r="24" fill="none" stroke="#eab308" stroke-width="4"/>
        <circle cx="150" cy="380" r="14" fill="#451a03"/>
        <circle cx="150" cy="380" r="19" fill="none" stroke="#eab308" stroke-width="3"/>
        <!-- Branch 2 (Sick Leaf Right) -->
        <path d="M 302 360 Q 390 340 460 320" stroke="#4d7c0f" stroke-width="8" fill="none"/>
        <ellipse cx="460" cy="320" rx="75" ry="42" fill="#84cc16" transform="rotate(15 460 320)"/>
        <circle cx="450" cy="315" r="20" fill="#451a03"/>
        <circle cx="450" cy="315" r="26" fill="none" stroke="#ca8a04" stroke-width="5"/>
        <circle cx="485" cy="335" r="12" fill="#451a03"/>
        <!-- Top Younger Leaf (Still healthy) -->
        <path d="M 305 220 Q 240 180 200 160" stroke="#65a30d" stroke-width="6" fill="none"/>
        <ellipse cx="190" cy="155" rx="50" ry="25" fill="#65a30d" transform="rotate(-20 190 155)"/>
        <!-- Green Tomato fruit -->
        <circle cx="360" cy="270" r="32" fill="#84cc16"/>
        <circle cx="370" cy="265" r="6" fill="#bef264"/>
        <text x="300" y="575" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="16" fill="#854d0e">Tomateiro com Pinta-Preta (Alternaria solani)</text>
      </svg>
    `)
  },
  {
    id: 'rose-mildew',
    title: 'Roseira com Oídio',
    species: 'Rosa grandiflora',
    condition: 'Pó branco/acinzentado cobrindo os brotos e folhas novas',
    category: 'sick',
    dataUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
        <rect width="600" height="600" fill="#f8fafc"/>
        <!-- Stem with thorns -->
        <path d="M 300 550 Q 320 360 280 180" stroke="#15803d" stroke-width="14" fill="none"/>
        <polygon points="305,450 325,445 305,438" fill="#15803d"/>
        <polygon points="295,370 275,365 295,358" fill="#15803d"/>
        <!-- Leaves -->
        <ellipse cx="230" cy="300" rx="55" ry="32" fill="#16a34a" transform="rotate(-30 230 300)"/>
        <!-- Powdery Mildew White haze -->
        <ellipse cx="230" cy="300" rx="42" ry="22" fill="#f1f5f9" opacity="0.85" transform="rotate(-30 230 300)"/>
        <ellipse cx="370" cy="260" rx="60" ry="35" fill="#16a34a" transform="rotate(25 370 260)"/>
        <ellipse cx="370" cy="260" rx="46" ry="24" fill="#f1f5f9" opacity="0.85" transform="rotate(25 370 260)"/>
        <!-- Rose Flower Bud with mildew -->
        <circle cx="280" cy="150" r="45" fill="#e11d48"/>
        <circle cx="270" cy="140" r="30" fill="#be123c"/>
        <circle cx="290" cy="140" r="24" fill="#f1f5f9" opacity="0.75"/>
        <text x="300" y="575" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="16" fill="#334155">Roseira com Oídio / Mofo Branco (Podosphaera pannosa)</text>
      </svg>
    `)
  },
  {
    id: 'succulent-overwater',
    title: 'Suculenta Echeveria',
    species: 'Echeveria elegans',
    condition: 'Folhas da base translúcidas, amareladas e moles por excesso de água',
    category: 'warning',
    dataUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
        <rect width="600" height="600" fill="#fafaf9"/>
        <!-- Clay bowl pot -->
        <ellipse cx="300" cy="440" rx="140" ry="50" fill="#c2410c"/>
        <path d="M 160 440 C 180 530 420 530 440 440 Z" fill="#9a3412"/>
        <ellipse cx="300" cy="430" rx="130" ry="40" fill="#44403c"/>
        <!-- Lower leaves (Waterlogged, translucent yellowish) -->
        <ellipse cx="230" cy="390" rx="45" ry="25" fill="#fef08a" opacity="0.9" transform="rotate(-30 230 390)"/>
        <ellipse cx="370" cy="390" rx="45" ry="25" fill="#fef08a" opacity="0.9" transform="rotate(30 370 390)"/>
        <ellipse cx="300" cy="415" rx="48" ry="26" fill="#fef08a" opacity="0.9"/>
        <!-- Healthy upper leaves (Blue-green rosette) -->
        <ellipse cx="260" cy="350" rx="40" ry="25" fill="#0d9488" transform="rotate(-20 260 350)"/>
        <ellipse cx="340" cy="350" rx="40" ry="25" fill="#0d9488" transform="rotate(20 340 350)"/>
        <ellipse cx="300" cy="320" rx="35" ry="30" fill="#14b8a6"/>
        <text x="300" y="575" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="16" fill="#78350f">Suculenta Echeveria com Excesso de Água</text>
      </svg>
    `)
  }
];

export const INITIAL_SAMPLE_PHOTOS: Record<string, string> = {
  'garden-monstera': 'data:image/svg+xml;utf8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
      <defs>
        <linearGradient id="bg_mono_init" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fefce8"/>
          <stop offset="100%" stop-color="#fef3c7"/>
        </linearGradient>
        <linearGradient id="leaf_init" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#65a30d"/>
          <stop offset="100%" stop-color="#4d7c0f"/>
        </linearGradient>
        <linearGradient id="pot_init" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#b45309"/>
          <stop offset="100%" stop-color="#92400e"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#bg_mono_init)"/>
      <path d="M 230 430 L 370 430 L 350 540 L 250 540 Z" fill="url(#pot_init)"/>
      <ellipse cx="300" cy="430" rx="75" ry="14" fill="#78350f"/>
      <path d="M 300 430 Q 270 340 190 270" stroke="#4d7c0f" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M 300 430 Q 320 330 370 230" stroke="#4d7c0f" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M 190 270 C 110 240 90 330 140 380 C 180 410 240 360 190 270 Z" fill="url(#leaf_init)"/>
      <path d="M 110 270 C 95 300 115 340 140 380 C 130 360 120 330 125 300 Z" fill="#d97706"/>
      <path d="M 370 230 C 450 190 480 290 440 350 C 390 390 320 330 370 230 Z" fill="url(#leaf_init)"/>
      <ellipse cx="420" cy="270" rx="10" ry="22" fill="#fefce8" transform="rotate(30 420 270)"/>
      <path d="M 450 250 C 470 280 460 320 440 350 C 450 330 455 300 445 280 Z" fill="#d97706"/>
      <text x="300" y="575" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="16" fill="#854d0e">1º Diagnóstico: Pontas Ressecadas &amp; Folhas Cloróticas</text>
    </svg>
  `),
  'garden-tomato': 'data:image/svg+xml;utf8,' + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
      <defs>
        <linearGradient id="bg_tom_init" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="100%" stop-color="#f1f5f9"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#bg_tom_init)"/>
      <path d="M 300 550 Q 295 360 305 130" stroke="#65a30d" stroke-width="15" fill="none"/>
      <path d="M 298 420 Q 230 405 160 390" stroke="#65a30d" stroke-width="8" fill="none"/>
      <ellipse cx="150" cy="385" rx="65" ry="38" fill="#a3e635" transform="rotate(-15 150 385)"/>
      <circle cx="140" cy="380" r="10" fill="#713f12"/>
      <circle cx="140" cy="380" r="14" fill="none" stroke="#eab308" stroke-width="2"/>
      <path d="M 302 360 Q 380 345 440 330" stroke="#65a30d" stroke-width="8" fill="none"/>
      <ellipse cx="440" cy="330" rx="70" ry="38" fill="#a3e635" transform="rotate(15 440 330)"/>
      <circle cx="435" cy="325" r="8" fill="#713f12"/>
      <path d="M 305 230 Q 250 190 210 170" stroke="#4d7c0f" stroke-width="6" fill="none"/>
      <ellipse cx="200" cy="165" rx="45" ry="22" fill="#4d7c0f" transform="rotate(-20 200 165)"/>
      <circle cx="350" cy="280" r="28" fill="#a3e635"/>
      <text x="300" y="575" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="16" fill="#475569">1º Diagnóstico: Sintomas Iniciais de Amarelecimento</text>
    </svg>
  `)
};

