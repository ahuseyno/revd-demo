const paths={
 today:'M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9',plan:'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 4h2',
 help:'M13 2 4 14h7l-1 8 10-13h-7Z',insights:'M4 20h16M6 16v-4m6 4V4m6 12V8',journey:'M12 2 15 8l7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',settings:'M4 7h16M8 4v6m-4 7h16m-5-3v6',journal:'M5 3h14v18H5ZM9 8h6m-6 4h6m-6 4h4',plus:'M12 5v14M5 12h14',check:'m4 12 5 5L20 6',close:'m5 5 14 14M19 5 5 19',heart:'M12 21 4 13C-2 6 7 0 12 6c5-6 14 0 8 7Z',bell:'M4 18h16l-2-4V9a6 6 0 0 0-12 0v5Zm6 3h4',clock:'M12 7v6l4 2M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0',shield:'M12 3 4 6v6q0 6 8 10 8-4 8-10V6Zm-4 9 3 3 5-6'
};
export const icon=k=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
export function landscape(e={}){
 const night=e.scene==='cabin',garden=e.scene==='garden';
 return `<svg class="landscape" viewBox="0 0 640 320" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
 <rect width="640" height="320" fill="${night?'#b4ccc9':garden?'#e3ecca':'#f9e5ab'}"/>
 <circle cx="480" cy="108" r="80" fill="${night?'#fff9e7':'#ffbd59'}"/>
 <path d="M0 202Q145 170 212 196L350 102l71 57 84-47 84 62 51-65v211H0" fill="#c7d8b0"/>
 <path d="M0 253Q150 220 233 226Q338 204 405 169T640 130V320H0" fill="#83b39b"/>
 <path d="M0 294Q130 250 264 256T492 237Q570 213 640 193V320H0" fill="#398378"/>
 <path d="M371 207Q475 200 458 222T430 251Q432 262 530 275L605 320H411Q357 275 408 245T371 207" fill="#fbeac2"/>
 <g fill="none" stroke="#386659" stroke-width="3" stroke-linecap="round"><path d="M302 61q10-2 16 7 5-11 15-12m-64 27q7-2 13 4 4-8 11-9m239-36q8-2 13 5 4-10 14-10"/></g>
 ${[220,252,285,542,588,620].map((x,i)=>`<g transform="translate(${x} ${i<3?245:235}) scale(${[.45,.8,.6,.65,.95,1.35][i]})"><path d="M0 0v-106" stroke="#275d52" stroke-width="6"/><path d="M0-130-32-62h14l-23 39h82L18-62h14Z" fill="#235f53"/></g>`).join('')}
 ${night?'<path d="M260 236v-51h60v51" fill="#aa7651"/><path d="m248 188 43-38 43 38" fill="#693c34"/><path d="M270 200h16v16h-16" fill="#ffda76"/>':''}
 ${garden?Array.from({length:12},(_,i)=>`<circle cx="${50+i*27}" cy="${292+Math.sin(i)*10}" r="7" fill="${i%2?'#ffd964':'#ffb1a1'}"/>`).join(''):''}
 </svg>`
}
export function future(e,level){
 return `<svg viewBox="0 0 180 200" class="person" role="img" aria-label="Future You, level ${level}">
 <g stroke="#223f3c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 <path d="M69 138v42h-17q-7 9 14 9h16l8-40 9 40h32q4-10-18-11v-40" fill="#334d5f"/>
 <path d="M70 92Q41 96 31 144l15 6 14-23-2 30h65l-2-30 16 22 14-8q-11-44-43-49" fill="${e.outfit==='ocean'?'#55aec7':e.outfit==='berry'?'#d77580':'#f4bc56'}"/>
 <path d="M58 103q32 31 64 0" fill="none"/>
 <rect x="42" y="26" width="96" height="79" rx="38" fill="#ffdeaf"/>
 <path d="M41 68Q25 5 87 16q55-14 53 53L111 41Q83 64 41 68" fill="#284f4a"/>
 <path d="M72 73v3m37-3v3M83 87q7 7 15 0" fill="none"/>
 ${e.eyes?'<g fill="none" stroke-width="3"><circle cx="72" cy="74" r="13"/><circle cx="109" cy="74" r="13"/><path d="M85 74h11"/></g>':''}
 ${e.hat?'<path d="M38 47q3-41 51-40t48 36l20 9H39Z" fill="#df623e"/>':''}
 ${level>=3?'<path d="m64 111 25 17 31-18-6 18-25 13-20-14Z" fill="#f9f1d9" stroke-width="2"/>':''}
 </g></svg>`
}
