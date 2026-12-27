// 休閒遊戲的原創圖形。只有固定的遊戲圖形會以 SVG 標記插入，文字由 i18n 提供。
const gameArt = (() => {
  function svg(box, content) {
    return `<svg aria-hidden="true" focusable="false" viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
  }

  function macaque(king) {
    const crown = king ? `<g stroke="#a64f16" stroke-width="2.3" stroke-linejoin="round">
      <path d="M38 28 32 9 49 16 60 3 71 16 88 9 82 28Z" fill="#ffbf2c"/>
      <path d="M38 25H82V32H38Z" fill="#fff17a"/>
      <path d="M60 14 65 19 60 24 55 19Z" fill="#f15c43" stroke="none"/>
    </g>` : '';
    return `<g stroke="#4d3127" stroke-width="3.2" stroke-linejoin="round">
      <path fill="#975b40" d="M25 101Q19 74 41 66H79Q101 74 95 101Z"/>
      <ellipse cx="60" cy="95" rx="24" ry="18" stroke="none" fill="#f4bd81"/>
      <circle cx="20" cy="62" r="16" fill="#965539"/><circle cx="100" cy="62" r="16" fill="#965539"/>
      <g fill="#f48a76" stroke="none"><circle cx="20" cy="62" r="10"/><circle cx="100" cy="62" r="10"/></g>
      <path d="M18 62Q13 36 43 28L38 21 55 24 54 16Q66 17 74 26 104 30 102 62 102 90 60 93 18 90 18 62Z" fill="#935738"/>
      <path d="M33 65Q22 50 37 43 49 38 60 49 72 38 84 43 98 50 87 65 99 84 60 89 21 84 33 65Z" fill="#ffc18f" stroke="none"/>
      <ellipse cx="60" cy="73" rx="29" ry="15" fill="#ffab88" stroke="none"/>
      <g fill="#372622" stroke="none"><ellipse cx="44" cy="59" rx="5" ry="6.8"/><ellipse cx="76" cy="59" rx="5" ry="6.8"/></g>
      <g fill="white" stroke="none"><circle cx="45" cy="57" r="1.9"/><circle cx="77" cy="57" r="1.9"/></g>
      <g fill="#ee7661" stroke="none"><ellipse cx="36" cy="69" rx="6" ry="3.8"/><ellipse cx="84" cy="69" rx="6" ry="3.8"/></g>
      <path d="M56 66h1m6 0h1M50 75Q60 85 70 75" fill="none" stroke-linecap="round"/>
      <g fill="#ffba85"><rect x="14" y="90" width="27" height="17" rx="9"/><rect x="79" y="90" width="27" height="17" rx="9"/></g>
      <path d="M24 101v5m7-5v5m58-5v5m7-5v5" stroke-width="2" stroke-linecap="round"/>
    </g>${crown}`;
  }

  function monkey(king) {
    return svg('0 0 120 111', macaque(king));
  }

  // 西子灣海岸、山丘與校園樓群。
  function shore() {
    return svg('0 0 500 106', `<path fill="#99d9ec" d="M0 0H500V106H0Z"/>
      <circle cx="103" cy="40" r="25" fill="#ffec99"/>
      <path d="M0 59H500V106H0Z" fill="#38acbf"/>
      <path d="M0 62H200M32 77H98M7 70H60M110 71H141" stroke="#b1f2ed" stroke-width="3"/>
      <path d="M94 69 146 31 178 46 212 14 287 65 343 40 379 53 444 9 500 40V92H94Z" fill="#6eb592"/>
      <path d="M127 79 217 45 315 74 403 49 500 25V96H127Z" fill="#3c9277"/>
      <path d="M19 33Q19 26 29 26Q36 10 53 23Q67 20 71 33ZM259 22Q263 12 275 15Q285 0 299 13Q314 9 319 22Z" fill="#e9fbff"/>
      <g stroke="#337187" stroke-width="2" fill="none" stroke-linecap="round"><path d="M120 11q6 0 8 5 2-5 8-5M145 21q4 0 6 4 2-4 6-4"/></g>
      <path d="M206 50H419V88H206Z" fill="#ffe1ab"/><path d="M200 50 209 40H416L425 50Z" fill="#c95239"/>
      ${Array.from({length:15}, (_,i)=>`<path d="M${213+14*i} 56h8v9h-8z m0 14h8v9h-8z" fill="#467389"/>`).join('')}
      <path d="M268 35H358V91H268Z" fill="#fff3d5"/><path d="M257 35 268 24H358L369 35Z" fill="#d5533d"/>
      <path d="M278 58H348V87H278Z" fill="#336677"/>
      <path d="M313 58V86M290 58V86M336 58V86" stroke="#ffdaa9" stroke-width="6"/>
      <text x="313" y="51" text-anchor="middle" font-size="13" font-family="serif" font-weight="bold" letter-spacing="3" fill="#804339">中山大學</text>
      <path d="M0 92Q102 77 168 86 324 97 500 76V106H0Z" fill="#98cf7b"/>
      <g fill="#276c56"><circle cx="455" cy="64" r="25"/><circle cx="480" cy="65" r="31"/><circle cx="173" cy="78" r="15"/><circle cx="198" cy="71" r="21"/></g>
      <path d="M0 100Q133 82 301 95 426 101 500 86V106H0Z" fill="#badd89"/>`);
  }

  const flag = `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M13 36H32M17 36V8" stroke="#183859" stroke-width="4"/>
    <path d="M17 5 37 12 17 22Z" fill="#fc6349" stroke="#ad342c" stroke-width="1.8"/></g>`;
  const mine = `<g fill="#243b58">
    <path d="M22 4V40M4 22H40M9 9 35 35M35 9 9 35" stroke="#243b58" stroke-width="4" stroke-linecap="round"/>
    <circle cx="22" cy="22" r="13"/><circle cx="19" cy="18" r="4" fill="#e5f6ff"/></g>`;
  const spark = `<path fill="#fffdf1" d="M0 -10 3 -3 10 0 3 3 0 10 -3 3 -10 0 -3 -3Z"/>`;

  function poster(animal) {
    const tile = (x,y,body) => `<g transform="translate(${x} ${y})">
      <rect width="47" height="48" rx="9" y="4" fill="#417fa5" />
      <rect width="47" height="46" rx="9" fill="#f3fcff" stroke="#6badd2" stroke-width="2"/>
      ${body}</g>`;
    return svg('0 0 180 176', animal ?
      `<circle cx="93" cy="94" r="74" fill="#ffda85"/>
       <path d="M63 156Q6 146 1 91Q36 95 44 122Q24 76 40 61Q69 75 65 121ZM106 160Q126 97 175 80Q184 143 106 160Z" fill="#389375"/>
       <ellipse cx="91" cy="146" rx="76" ry="16" fill="#76ba75"/>
       <ellipse cx="91" cy="144" rx="64" ry="12" fill="#684632"/>
       <g transform="translate(15 15) scale(1.24)">${macaque(true)}</g>
       <g transform="translate(24 49)">${spark}</g><g transform="translate(154 55)">${spark}</g>` :
      `<circle cx="93" cy="88" r="74" fill="#9cdded"/>
       <g transform="rotate(12 90 90) translate(39 33) scale(1.04)">
         ${tile(0,0,'<path d="M19 16 25 11V35" stroke="#2b66cc" stroke-width="6" fill="none" stroke-linecap="round"/>')}
         ${tile(51,0,flag)}${tile(0,54,mine)}${tile(51,54,'<path d="M11 9h24" stroke="#c5eefc" stroke-width="4" stroke-linecap="round"/>')}
       </g><g transform="translate(22 102)">${spark}</g><g transform="translate(155 44)">${spark}</g>`);
  }
  return { monkey, shore, poster, flag: svg('0 0 44 44',flag), mine: svg('0 0 44 44',mine) };
})();
