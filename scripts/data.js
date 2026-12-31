/* Site content: edit projects and skills here. */

/* ===== Edit your projects here ===== */
/* Fields: title · lang (shown on the card, and used for the filter chips) · year · blurb · stack (tags)
   · img + alt (screenshot in assets/projects/) · frame:'terminal' for a terminal capture, which is shown
   whole inside a frame of its own colour (other screenshots fill the picture area) · repo (link to the code)
   · live (optional link to the running site). */
const PROJECTS=[
  {title:'Multi-Variable Equity Scoring System',lang:'C',year:2026,
   blurb:'Scores community regions from 0 to 100 by weighing income, infrastructure access and population density, then ranks them so the regions most in need of resources come first.',
   stack:['Structs','CSV parsing','Weighted scoring','Unit tests'],
   img:'assets/projects/equity-scorer.png',frame:'terminal',
   alt:'Terminal output of the equity scorer: Kinangop Sector A scores 29 out of 100, Priority Allocation Required; Urban Hub Sector B scores 78, Resource Stable.',
   repo:'https://github.com/njoroge712/multi-variable-equity-system'},
  {title:'Personal Portfolio · Version 1',lang:'HTML, CSS & JavaScript',year:2026,
   blurb:'This site: my story told as a journey from Kiambu to Kigali, with sections that slide in as panoramic strips, a route line that draws as you scroll, and a mission, projects and skills to explore.',
   stack:['Responsive layout','Scroll animation','No frameworks'],
   img:'assets/projects/portfolio-v1.png',
   alt:'The portfolio’s landing screen: a photo of Njoroge in a grey shirt and tie in front of a hand-lettered map of Africa, with his name in large white letters.',
   repo:'https://github.com/njoroge712/My-Portfolio'},
  {title:'NTKT 1Africa Website',lang:'HTML, CSS & JavaScript',year:2026,
   blurb:'Website for NTKT 1Africa, an ALU E-Lab think tank working on cheaper, instant cross-border payments for Nigerian families and small businesses. It has a cost calculator, English and French versions, light and dark mode, and a clickable prototype of a send-abroad feature using live exchange rates.',
   stack:['Team project','Bilingual EN/FR','Light & dark mode','Live exchange rates'],
   img:'assets/projects/ntkt-website.png',
   alt:'The NTKT 1Africa home page: the headline “Transact money internationally with zero stress, zero trips and zero worries” over a map of Africa made of national flags.',
   repo:'https://github.com/njoroge712/NTKT1Africa-s-Website',
   live:'https://njoroge712.github.io/NTKT1Africa-s-Website/'}
];

/* ===== Edit your skills here (level 1–5) ===== */
const SKILLS=[
  {name:'Reflective thinking',group:'Leadership',level:4,note:'Turning past decisions into lessons, sharpened through ALU’s Reflective Thinking class.'},
  {name:'Decision making',group:'Leadership',level:4,note:'Weighing consequences before acting, small choices included.'},
  {name:'Community engagement',group:'Leadership',level:3,note:'Rooted in my Kinangop upbringing and my digital-inclusion mission.'},
  {name:'Storytelling',group:'Communication',level:4,note:'Personal essays and my mission video.'},
  {name:'HTML & CSS',group:'Tech',level:2,note:'Building web pages, including this one.'},
  {name:'JavaScript',group:'Tech',level:2,note:'Adding interactivity to the web.'},
  {name:'Cross-cultural teamwork',group:'Communication',level:4,note:'Working with peers from across Africa at ALU.'}
];
