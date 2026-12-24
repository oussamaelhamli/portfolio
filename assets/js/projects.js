/* ═══ Projekte: Inhalte der Karten und Projektseiten ═══
   slug    → Adresse, z. B. oussamaelhamli.com/georgia/ (alte Links mit # gehen weiter)
   google  → eigener Titel für Google und Link-Vorschau (sonst title + sub)
   desc    → Text unter dem Link bei Google und in Link-Vorschauen
   Nach Änderungen an slug, title, sub, google, desc oder media: node tools/pages.mjs
   face    → was auf der Karte im Ring läuft: video | pairs (Bildpaare) | slides | still
   media   → Bilder/Videos der Projektseite (t = kleine Fassung für Karte und Handy)
   draft   → true: Projekt ist angelegt, aber nicht zu sehen */
const A = 'assets/images/';

const poster = (n, w, h, bg, alt) => { const f = (/^\d/.test(n) ? 'grafik_' : '') + n + '.webp'; return { type: 'img', src: A + 'web/' + f, t: A + 'web/t/' + f, w, h, bg, alt }; }; // bg: füllt den Rest, wenn der Nachbar höher ist
const page = n => ({ type: 'img', src: A + 'kalender/kalender_' + n + '.jpg', t: A + 'web/t/kalender_' + n + '.webp', w: 1132, h: 1600 });
const film = (src, ar, sound) => ({ type: 'video', src: A + src, ar, sound: !!sound });

const PROJECTS = [
  {
    id: 'visual', slug: 'visual', title: 'Visual\nExperience', sub: 'LED Loops', bg: '#080408',
    desc: 'Fluid simulation loops for LED walls in bars: immersive but never distracting, between abstract art and interior design. By Oussama El Hamli, Berlin.',
    face: 'video', preview: A + 'visual/visual_preview.mp4', still: A + 'web/t/visual_preview.webp',
    client: '0049x, De10', year: '2025',
    body: 'The goal of these loops was to bridge the gap between abstract art and functional interior design. Through the use of fluid simulations, a dynamic was created that establishes an immersive but non-distracting atmosphere on LED walls in bars.',
    media: [
      { type: 'img', src: A + 'web/visual_05.webp', w: 2720, h: 1568 },
      film('visual/visual_01_1.mp4', '1920/784'), film('visual/visual_02_4.mp4', '1920/784'),
      film('visual/visual_03_1.mp4', '1920/338'), film('visual/visual_04_1.mp4', '1920/338')
    ]
  },
  {
    id: 'grafik', slug: 'graphic', title: 'Graphic\nSelection', sub: 'Poster & Awards', bg: '#1a1a1a',
    desc: 'Selected posters and print by Oussama El Hamli, including “Under Construction: Tomorrow”, selected and exhibited at the BIAH poster competition 2026.',
    face: 'pairs', still: A + 'web/t/grafik_02.webp',
    client: 'Various', year: '2020 –',
    body: 'A curated selection of posters that engage with visual communication, social criticism, and speculative aesthetics. Each poster is understood as a visual statement—partly political, partly poetic—reflecting themes such as perception, control, and emotion. The collection combines competition entries, client commissions, and personal works. All works share an interest in composition, materiality, and the tension between analog and digital formal languages.',
    media: [
      poster('02', 1024, 1536), poster('03', 800, 1133),
      poster('poster_construction', 1638, 2379, '', 'Poster “Under Construction: Tomorrow” by Oussama El Hamli, BIAH 2026'), poster('poster_mend', 1400, 1980, '#a7712f', 'Poster “Mend, don’t end” by Oussama El Hamli'), // BIAH 2026
      poster('04', 1024, 1536), poster('05', 1024, 1536),
      poster('06', 1701, 2401), poster('07', 1701, 2401), poster('14', 975, 1476), poster('15', 1200, 1546),
      poster('16', 564, 879), poster('17', 558, 792), poster('18', 528, 653), poster('26', 1800, 2540),
      poster('27', 1800, 2477), poster('28', 1024, 1536), poster('29', 859, 1209), poster('33', 864, 1184),
      poster('34', 864, 1184), poster('35', 864, 1184), poster('36', 864, 1184),
      poster('pera_02', 1700, 2079, '#c32d02', 'Boozy Brunch menu for Pera Maison, Berlin'), poster('pera_03', 1700, 2385, '', 'Menu design for Pera Maison, Berlin'),
      poster('pera_04', 1700, 2385, '', 'Drinks menu for Pera Maison, Berlin') // Pera Maison
    ]
  },
  {
    id: 'georgia', slug: 'georgia', title: 'Georgia\nBar', sub: 'Brand Identity & Social Content', bg: '#0e0e0e',
    google: 'Georgia Bar Berlin: Branding & Design — Oussama El Hamli',
    desc: 'Georgia Bar Berlin: logo, patterns, menu, print, website and weekly social content. Branding and design by Oussama El Hamli.',
    face: 'slides', still: A + 'web/t/georgia-bar_07.webp',
    client: 'Georgia Bar', year: '2024 –',
    body: 'The redesign of this bar aimed to combine modern aesthetics with luxurious elegance and create an inviting yet exclusive atmosphere. A central element of the redesign was the further development of the logo, which served as inspiration for abstract shapes and patterns, giving the space a mysterious and elegant effect. The redesign honors the history of the bar while simultaneously appealing to a new generation of guests. The collaboration continues as an ongoing content practice—each week\'s line-up translated into a consistent rhythm of stories and feed posts, keeping the bar\'s presence online as composed as the space itself.',
    media: [
      { type: 'img', t: A + 'web/t/georgia-bar_07.webp' }, { type: 'img', t: A + 'web/t/georgia-bar_08.webp' }
    ]
  },
  {
    id: 'dangerous-web', draft: true, slug: 'dangerous', title: 'Dangerous\nWebsite', sub: 'Web Design — in progress', bg: '#f7f7f7',
    face: 'still', still: A + 'dangerous/cover.jpg',
    client: 'DANGEROUS Werbeagentur', year: '2026',
    body: 'The new website for DANGEROUS Werbeagentur, Berlin.', media: []
  },
  {
    id: 'kalender', slug: 'calendar', title: 'Calendar\n2025', sub: 'Kleine Brüder', bg: '#e8d4c0',
    desc: 'A team calendar in 80s portrait style for Kleine Brüder, made as a branding and giveaway product. By Oussama El Hamli, Berlin.',
    face: 'pairs', still: A + 'web/t/kalender_01.webp',
    client: 'Kleine Brüder', year: '2025',
    body: 'Development of a calendar in an 80s portrait style. A visual staging of the team as a high-character series with strong recognition value. The calendar was designed as a branding and giveaway product for customers.',
    media: ['01', '02', '03', '04', '05', '06', '07', '08', '9', '10'].map(page)
  },
  {
    id: 'little-game', slug: 'little-game', title: 'Little\nGame', sub: 'Do not click', bg: '#f0ebe3',
    desc: 'A small experiment by Oussama El Hamli: an endless zoom through the work, and one card you should not click.',
    face: 'video', preview: A + 'little-game/zoom_preview.mp4', still: A + 'web/t/zoom_preview.webp',
    client: 'Personal', year: '2026', body: '', media: []
  },
  {
    id: 'tiktok', slug: 'tiktok', title: 'TikTok\nPresence', sub: 'Content Strategy', bg: '#0a0a0a',
    desc: 'Content strategy for a personal TikTok channel: 15 million video views and 320,000 likes. By Oussama El Hamli, Berlin.',
    face: 'video', preview: A + 'tiktok/tiktok_preview.mp4', still: A + 'web/t/tiktok_preview.webp',
    client: 'Personal', year: '2024',
    stats: [[15132386, 'Video views'], [320517, 'Likes'], [81466, 'Shares'], [66034, 'Profile views'], [7155, 'Comments']],
    media: ['02', '03', '04', '05', '06', '07', '08', '09', '10', '11'].map(n => film('tiktok/tiktok_' + n + '.mp4', '480/854', true))
  },
  {
    id: 'animation', slug: 'animation', title: 'Animation', sub: 'Motion & Loops', bg: '#0f0f0f',
    desc: 'Selected motion design, from short loops to narrative sequences. By Oussama El Hamli, Berlin.',
    face: 'video', preview: A + 'animation/animation_preview.mp4', still: A + 'web/t/animation_preview.webp',
    client: 'Various', year: '2025 –',
    body: 'A curated selection of animated works from the field of motion design. The projects range from short loops to narrative sequences and examine movement as a creative tool to enhance mood, rhythm, and meaning. The focus lies on the connection of clear design, time-based dramaturgy, and digital aesthetics.',
    media: [
      { type: 'img', src: A + 'web/animation_01.webp', w: 2720, h: 1518 },
      film('animation/animation_02.mp4', '1280/720', true), film('animation/animation_03.mp4', '1280/720', true),
      film('animation/animation_04.mp4', '1280/720', true)
    ]
  }
].filter(p => !p.draft);

const pageTitle = p => p.google || p.title.replace('\n', ' ') + ': ' + p.sub + ' — Oussama El Hamli';
