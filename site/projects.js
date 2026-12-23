/* Every project on the page, in one place.
   Change words and links here. In the short list, show: false takes a project off the page. */
const PROJECTS = {
  flight: {
    name: 'Still Here: Flight 73',
    line: 'NASA’s Mars helicopter flew 72 times. This is the flight it never got to make.',
    more: 'Flight 73 is imagined. Every machine, place and date on the way is real.',
    made: 'A team project for the NASA Space Apps Challenge 2026, built with React, TypeScript and Three.js.',
    links: [['Fly it on a computer', 'https://nwchang.tech/still-here/'], ['Source code', 'https://github.com/nwchang123/Nasa-Space-Hackathon']]
  },
  waydaz: {
    name: 'WAYDAZ',
    line: 'Meet RAWRK™, a dinosaur who works nine to nine.',
    more: 'An original character I am building with a friend. Still at the concept stage.',
    links: [['Follow his Tuesday', 'https://waydaz.com/']]
  },
  reel: {
    name: 'Next Reel',
    line: 'Fifteen ways to film it. Next Reel rules them out until a creator knows what to film next.',
    more: 'A startup project, in progress.',
    /* the ways of filming, from top to bottom; the one in the middle is the one that stays */
    ways: ['Hours later', 'Change one condition', 'Explain how to choose', 'Answer one question', 'Three side by side', 'Fix one common mistake', 'Off-camera story', 'Hands-only demo', 'One decision of yours', 'Behind one post', 'Then and now', 'Part of a normal day', 'What I actually use', 'Is it worth it', 'After a week of use']
  },
  clinic: {
    name: 'Clinic records',
    line: 'The doctor writes the prescription. The stock counts itself down.',
    more: 'Freelance work for a clinic in Malaysia. The numbers here are made up.',
    /* medicine, grams taken, grams in stock */
    takes: [['Dang gui', 10, 480], ['Chuan xiong', 6, 320], ['Bai shao', 12, 260], ['Shu di', 15, 540]]
  },
  short: [
    { show: true, name: 'JagaAI', line: 'Watches over a housing estate from one local computer, with no face recognition. A hackathon team project; I redesigned the residents’ app and the estate map.' },
    { show: true, name: 'MedContinuity AI', line: 'Reads a patient’s discharge papers and points out orders that disagree. A team project, ranked 7th in stage 2 of AWS CendekiAwan 2026.' },
    { show: true, name: 'AmanSite', line: 'Checks a website’s public health every day. I built it for fun.', links: [['amansite.tech', 'https://amansite.tech']] }
  ]
};
/* write them into the page */
{
  const put = (e, links) => { for (const [t, u] of links || []) { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t; e.append(a); } }, el = (n, t) => { const e = document.createElement(n); if (t !== undefined) e.textContent = t; return e; };
  for (const e of document.querySelectorAll('[data-t]')) { const [p, k] = e.dataset.t.split('.'); e.textContent = PROJECTS[p][k]; }
  for (const e of document.querySelectorAll('[data-l]')) put(e, PROJECTS[e.dataset.l].links);
  for (const w of PROJECTS.reel.ways) document.getElementById('lanes').append(el('li', w));
  for (const [n, g, s] of PROJECTS.clinic.takes) { const li = el('li'); li.append(el('b', `${n} ${g} g`), el('span', `${s} g`)); document.getElementById('rx').append(li); }
  for (const p of PROJECTS.short) if (p.show) { const li = el('li'), d = el('div'); d.append(el('p', p.line)); put(d, p.links); li.append(el('h3', p.name), d); document.getElementById('also').append(li); }
}
