/* Skills: every skill shown at once, grouped, with its level and where it is used
   (content lives in scripts/data.js) */
{
const LEVELS=['','Beginner','Developing','Capable','Strong','Advanced'];
const groups=[...new Set(SKILLS.map(s=>s.group))];
const card=s=>`<article class="skc glass">
  <h4>${esc(s.name)}</h4>
  <div class="lvl" role="img" aria-label="Level ${s.level} of 5">${[1,2,3,4,5].map(n=>`<i class="${n<=s.level?'on':''}"></i>`).join('')}</div>
  <span class="lvl-label">${esc(LEVELS[s.level]||'')} · ${s.level}/5</span>
  <p><span class="use">Where I use it</span>${esc(s.note)}</p>
</article>`;
$('#sgroups').innerHTML=groups.map(g=>`<section class="sgroup" aria-label="${esc(g)}">
  <h3>${esc(g)}</h3>
  <div class="skcards">${SKILLS.filter(s=>s.group===g).map(card).join('')}</div>
</section>`).join('');
}
