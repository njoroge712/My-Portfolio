/* Site content: edit projects and skills here. */

/* ===== Edit your projects here ===== */
/* Fields: title · lang (shown on the card, and used for the filter chips) · year · blurb · stack (tags)
   · img + alt (screenshot in assets/projects/) · repo (link to the code). Newest first. */
const PROJECTS=[
  {title:'Multi-Variable Equity Scoring System',lang:'C',year:2026,
   blurb:'Scores community regions from 0 to 100 by weighing income, infrastructure access and population density, then ranks them so the regions most in need of resources come first.',
   stack:['Structs','CSV parsing','Weighted scoring','Unit tests'],
   img:'assets/projects/equity-scorer.png',
   alt:'Terminal output of the equity scorer: Kinangop Sector A scores 29 out of 100, Priority Allocation Required; Urban Hub Sector B scores 78, Resource Stable.',
   repo:'https://github.com/njoroge712/multi-variable-equity-system'}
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
