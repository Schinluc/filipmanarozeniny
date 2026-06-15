const screen = document.getElementById("screen");

let state = {
  current: 0,
  lives: 3,
  wrongCount: 0,
  dateMissingStep: 0
};

const questions = [
  {
    type: "text",
    question: "Jaké je moje oblíbené číslo?",
    answers: ["7", "sedm"],
    success: "Dobře.\n\nPokračuj."
  },
  {
    type: "text",
    question: "Jaká je moje oblíbená barva?",
    answers: ["ruzova", "růžová", "pink"],
    success: "Hm.\n\nJakoby to nebylo těžký, co?"
  },
  {
    type: "choice",
    question: "Co je pravděpodobnější?",
    options: ["že se ztratím", "že přijdu pozdě", "že něco zapomenu"],
    answer: "že se ztratím",
    success: "Bingo!\n\nSebereflexe bolí, ale je důležitá."
  },
  {
    type: "text",
    question: "Kolik pokusů jsem potřebovala na řidičák?",
    answers: ["3", "tri", "tři"],
    success: "Chápu, že nechceš, abych řídila Artíka..."
  },
  {
    type: "text",
    question: "Jaké je moje nejoblíbenější víno?",
    answers: ["primitivo"],
    success: "Hmm, musela jsem sama přemýšlet!"
  },
  {
    type: "text",
    question: "Kde jsem se narodila?",
    answers: ["turnov", "v turnově", "turnove"],
    success: "Anoooo!"
  },
  {
    type: "text",
    question: "Jak se jmenuje moje postavička ve Skyrimu?",
    answers: ["cecilia", "cecílie", "cecilie"],
    success: "Lásko pásko, děláš mi radost!"
  },
  {
    type: "text",
    question: "Jak se jmenoval můj křeček, kterého jsem dostala v šesti letech?",
    answers: ["snupalek", "šňupálek", "snupálek", "šňupalek"],
    success: "Wau.\n\nTy mě vážně posloucháš a i si ty věci pamatuješ."
  },
  {
    type: "text",
    question: "Z jakého sportu mám svoji jedinou medaili?",
    answers: ["volejbal", "volleyball"],
    success: "Smutný, co?"
  },
  {
    type: "text",
    question: "Kde jsem si uvědomila, že bych s tebou chtěla být napořád?",
    answers: ["triglav", "na triglavu"],
    success: "Správně.\n\nA to byla ta nejdůležitější otázka."
  }
];

const wrongMessages = [
  "Ne.\n\nJo, tak to jsi pokadil!\n\nTak tady vyber, co bych si koupila. A můžeš se inspirovat.",
  "Hm.\n\nZačínám být lehce nervózní.\n\nJo hochu, tak teď obměkči moje srdíčko a alespoň odpověz, jaký data jsou pro nás důležitý.",
  "Třikrát špatně.\n\nNo dobře, nooo..."
];

const captcha1 = {
  title: "Tak tady alespoň ukaž, že mě trochu znáš...",
  text: "Vyber všechno, co bych si dobrovolně koupila.",
  success: "SLÁVA!\n\nPokračuj.",
  items: [
    ["Boty", true, "shoe"],
    ["Lyže", true, "skis"],
    ["Knížku", true, "book"],
    ["Výtvarné potřeby", true, "art"],
    ["Jídlo", true, "food"],
    ["Rybářské potřeby", false, "fishing"],
    ["Hada", false, "snake"],
    ["Pneumatiku", false, "tire"],
    ["Řetězovou převodovku", false, "gear"],
    ["Traktor", false, "tractor"]
  ]
};

const dateCaptcha = {
  correct: ["1.8.", "4.7.", "11.7.", "30.9.", "7.7.", "16.6."],
  items: [
    ["1.8.", true],
    ["4.7.", true],
    ["11.7.", true],
    ["30.9.", true],
    ["7.7.", true],
    ["16.6.", true],
    ["2.8.", false],
    ["5.7.", false],
    ["12.3.", false],
    ["18.8.", false],
    ["21.9.", false],
    ["27.2.", false]
  ]
};

function normalize(value) {
  return value
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ");
}

function wrap(html) {
  screen.innerHTML = `<div class="content">${html}</div>`;
}

function decorativeLine() {
  return ``;
}

function livesHtml() {
  let html = `<div class="lives">`;
  for (let i = 0; i < 3; i++) {
    html += `<svg class="life-heart ${i >= state.lives ? "lost" : ""}" viewBox="0 0 32 32">
      <path d="M16 27C4 19 5 8 12 7c3-.4 5 1.3 6 4 1-2.7 3-4.4 6-4 7 1 8 12-6 20Z"/>
    </svg>`;
  }
  html += `</div>`;
  return html;
}

function renderStart() {
  wrap(`
    <div class="decor">♡ ♡ ♡</div>
    <h1>Zdárek párek!</h1>
    ${decorativeLine()}
    <p>Jelikož to nejsou naše první narozeniny, tak asi tušíš, jak to bude vypadat...</p>
    <p>Někde na tebe čekám s překvapením! (pokud se cestou teda neztratím)</p>
    <p>Nejdřív ale musíš dokázat, že mě po těch letech skutečně znáš.</p>
    <p>Čeká tě 10 otázek.</p>
    <p>Máš 3 životy.</p>
    <p>A ano, všechno se zapisuje do tvého trvalého partnerského hodnocení.</p>
    <p>Hodně štěstí.</p>
    <p>Budeš ho potřebovat.</p>
    <button class="btn" onclick="renderQuestion()">Tak se ukaž</button>
  `);
}

function renderQuestion() {
  const q = questions[state.current];
  let answerHtml = "";

  if (q.type === "choice") {
    answerHtml = `<div class="answers">` + q.options.map(opt =>
      `<button class="btn answer-btn" onclick="checkChoice('${escapeAttr(opt)}')">${opt}</button>`
    ).join("") + `</div>`;
  } else {
    answerHtml = `
      <input id="answerInput" class="text-answer" autocomplete="off" placeholder="Tvoje odpověď..." />
      <button class="btn" onclick="checkText()">Odpovědět</button>
    `;
  }

  wrap(`
    ${livesHtml()}
    <div class="progress">Otázka ${state.current + 1} / 10</div>
    <h2 class="question">${q.question}</h2>
    ${answerHtml}
  `);

  const input = document.getElementById("answerInput");
  if (input) {
    input.focus();
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") checkText();
    });
  }
}

function checkText() {
  const q = questions[state.current];
  const input = document.getElementById("answerInput");
  const value = normalize(input.value);
  const ok = q.answers.some(a => normalize(a) === value);
  ok ? showSuccess(q.success, false) : showWrong();
}

function checkChoice(option) {
  const q = questions[state.current];
  option === q.answer ? showSuccess(q.success, false) : showWrong();
}

function showSuccess(text, skipQuestionAfterCaptcha) {
  const nextAction = skipQuestionAfterCaptcha ? "advanceAfterWrong()" : "nextQuestion()";
  wrap(`
    <div class="decor">✓</div>
    <h2>Správně!</h2>
    ${decorativeLine()}
    <div class="feedback">${text}</div>
    <button class="btn" onclick="${nextAction}">Pokračovat</button>
  `);
}

function nextQuestion() {
  state.current++;
  if (state.current >= questions.length) renderFinalGate();
  else renderQuestion();
}

function advanceAfterWrong() {
  state.current++;
  if (state.current >= questions.length) renderFinalGate();
  else renderQuestion();
}

function showWrong() {
  state.wrongCount++;

  if (state.wrongCount <= 3) {
    state.lives = Math.max(0, state.lives - 1);
    const message = wrongMessages[state.wrongCount - 1];
    wrap(`
      <div class="decor">×</div>
      <h2>To není správně...</h2>
      ${decorativeLine()}
      <div class="feedback">${message}</div>
      <img class="illustration small" src="assets/angry-lucka.png" alt="Naštvaná Lucka">
      <button class="btn" onclick="renderCaptcha(${state.wrongCount})">Pokračovat</button>
    `);
  } else {
    renderTooManyWrongs();
  }
}

function renderTooManyWrongs() {
  wrap(`
    <div class="big-alert">HEEEEEJ!!!</div>
    <p>Teď už jen zkoušíš, co to udělá.</p>
    <img class="illustration small" src="assets/angry-lucka.png" alt="Naštvaná Lucka">
    <button class="btn" onclick="advanceAfterWrong()">Mazej na otázky</button>
  `);
}

function renderCaptcha(number) {
  if (number === 1) return renderIconCaptcha();
  if (number === 2) return renderDateCaptcha();
  renderPartnerCaptcha();
}

function renderIconCaptcha() {
  const shuffled = [...captcha1.items].sort(() => Math.random() - 0.5);
  wrap(`
    <h2>${captcha1.title}</h2>
    <p>${captcha1.text}</p>
    <div class="text-grid">
      ${shuffled.map(item => `
        <button class="text-card" data-correct="${item[1]}" onclick="toggleSelected(this)">
          <span class="checkmark">♡</span>${item[0]}
        </button>
      `).join("")}
    </div>
    <button class="btn" onclick="checkIconCaptcha()">Ověřit</button>
  `);
}

function checkIconCaptcha() {
  const cards = [...document.querySelectorAll(".text-card")];
  const ok = cards.every(card => {
    const correct = card.dataset.correct === "true";
    return card.classList.contains("selected") === correct;
  });

  if (!ok) {
    wrap(`
      <h2>Ještě ne.</h2>
      ${decorativeLine()}
      <p>Zkus to znovu.</p>
      <img class="illustration small" src="assets/angry-lucka.png" alt="Naštvaná Lucka">
      <button class="btn" onclick="renderIconCaptcha()">Zkusit znovu</button>
    `);
    return;
  }

  showSuccess(captcha1.success, true);
}

function renderDateCaptcha() {
  const shuffled = [...dateCaptcha.items].sort(() => Math.random() - 0.5);
  wrap(`
    <h2>Tady ukaž, že znáš nás dva...</h2>
    <p>Tak co? Máš všechny správný data?</p>
    <div class="date-grid">
      ${shuffled.map(item => `
        <button class="date-card" data-date="${item[0]}" data-correct="${item[1]}" onclick="toggleSelected(this)">
          <span class="heart">♡</span>${item[0]}
        </button>
      `).join("")}
    </div>
    <button class="btn" onclick="checkDateCaptcha()">Ověřit</button>
  `);
}

function checkDateCaptcha() {
  const cards = [...document.querySelectorAll(".date-card")];
  const selected = cards.filter(c => c.classList.contains("selected")).map(c => c.dataset.date);
  const selectedSet = new Set(selected);
  const correctSet = new Set(dateCaptcha.correct);

  const allExceptContact =
    ["1.8.", "4.7.", "11.7.", "7.7.", "16.6."].every(d => selectedSet.has(d)) &&
    !selectedSet.has("30.9.") &&
    selected.every(d => correctSet.has(d));

  const perfect =
    dateCaptcha.correct.every(d => selectedSet.has(d)) &&
    selected.every(d => correctSet.has(d));

  if (perfect) {
    state.dateMissingStep = 0;
    showSuccess("Máš štěstí!\n\nPokračuj.", true);
    return;
  }

  if (allExceptContact) {
    state.dateMissingStep++;
    if (state.dateMissingStep === 1) {
      wrap(`
        <h2>Počkej.</h2>
        ${decorativeLine()}
        <p>Na jedno důležité datum jsi zapomněl.</p>
        <p>A bez něj bychom tu vlastně vůbec nebyli.</p>
        <button class="btn" onclick="renderDateCaptcha()">Zkusit znovu</button>
      `);
      return;
    }
    if (state.dateMissingStep === 2) {
      wrap(`
        <h2>Nápověda</h2>
        ${decorativeLine()}
        <p>Den našeho prvního kontaktu.</p>
        <button class="btn" onclick="renderDateCaptcha()">Zkusit znovu</button>
      `);
      return;
    }
    wrap(`
      <h2>Filipe.</h2>
      ${decorativeLine()}
      <p>30. 9.</p>
      <button class="btn" onclick="advanceAfterWrong()">Pokračovat</button>
    `);
    return;
  }

  wrap(`
    <h2>Ještě ne.</h2>
    ${decorativeLine()}
    <p>Zkus to znovu.</p>
    <button class="btn" onclick="renderDateCaptcha()">Zkusit znovu</button>
  `);
}

function renderPartnerCaptcha() {
  wrap(`
    <h2>No dobře, nooo...</h2>
    ${decorativeLine()}

    <h3>Když řeknu:</h3>
    <p>„Nic nepotřebuju.“</p>
    <p>Co to znamená? Vyber všechny správné odpovědi.</p>

    <label class="option"><input type="checkbox" name="need" value="A"> A) Nic nepotřebuju.</label>
    <label class="option"><input type="checkbox" name="need" value="B"> B) Jsem spokojená.</label>
    <label class="option"><input type="checkbox" name="need" value="C"> C) Musíš přijít na to, co potřebuju.</label>
    <label class="option"><input type="checkbox" name="need" value="D"> D) Je to past.</label>

    <h3 style="margin-top:32px;">Jaká jsem?</h3>
    <p>Vyber všechny správné odpovědi.</p>
    <label class="option"><input type="checkbox" name="me" value="inteligentní"> Inteligentní</label>
    <label class="option"><input type="checkbox" name="me" value="zábavná"> Zábavná</label>
    <label class="option"><input type="checkbox" name="me" value="atraktivní"> Atraktivní</label>

    <button class="btn" onclick="checkPartnerCaptcha()">Ověřit</button>
  `);
}

function checkPartnerCaptcha() {
  const need = [...document.querySelectorAll('input[name="need"]:checked')].map(i => i.value).sort().join("");
  const me = [...document.querySelectorAll('input[name="me"]:checked')].map(i => i.value).sort().join("|");
  const okNeed = need === "CD";
  const okMe = me === ["atraktivní", "inteligentní", "zábavná"].sort().join("|");

  if (okNeed && okMe) {
    showSuccess("No.\n\nTak už to neposer.", true);
  } else {
    wrap(`
      <h2>Filipe...</h2>
      ${decorativeLine()}
      <p>Tohle zkus ještě jednou.</p>
      <img class="illustration small" src="assets/angry-lucka.png" alt="Naštvaná Lucka">
      <button class="btn" onclick="renderPartnerCaptcha()">Zkusit znovu</button>
    `);
  }
}

function renderFinalGate() {
  wrap(`
    <h1>Gratuluji.</h1>
    ${decorativeLine()}
    <p>Úspěšně jsi dokončil narozeninovou prověrku.</p>
    <p>Zdá se, že mě přece jen znáš.</p>
    <p>A protože ses dostal až sem...</p>
    <button class="btn" onclick="renderHomeReveal()">Souřadnice</button>
  `);
}

function renderHomeReveal() {
  wrap(`
    <div class="decor">♡ ♡ ♡</div>
    <h1>Žádný souřadnice!</h1>
    ${decorativeLine()}
    <div class="centered-text">
      <p>Hele, bylo to vymyšlený úplně jinak,</p>
      <p>ale co čert nechtěl, má pršet.</p>
      <p>A jelikož teď jsme pořád někde courali</p>
      <p>a courat budem, tak jsem si říkala,</p>
      <p>že doma bude doma.</p>
      <br>
      <p>Tak šup šup,</p>
      <p>už se na tebe těším!</p>
    </div>
    <img class="illustration" src="assets/party-lucka.png" alt="Lucka s narozeninovou čepičkou">
  `);
}

function toggleSelected(el) {
  el.classList.toggle("selected");
}

function escapeAttr(value) {
  return String(value).replace(/'/g, "\\'");
}

function iconSvg(name) {
  const icons = {
    shoe: `<svg class="line-art" viewBox="0 0 80 80"><path d="M17 54c18 8 35 8 50 1 2 6 0 10-6 10H21c-8 0-10-6-4-11Z"/><path d="M23 53c6-8 8-16 10-28 9 5 15 13 18 27"/><path d="M36 39h11M38 45h12"/><path class="pink-stroke" d="M24 59h36"/></svg>`,
    skis: `<svg class="line-art" viewBox="0 0 80 80"><path d="M25 13c-4 21-5 39-2 56M50 13c-4 21-5 39-2 56"/><path d="M19 67c5 5 12 5 17-1M44 67c5 5 12 5 17-1"/><path class="pink-stroke" d="M32 30l26 26M58 30L32 56"/></svg>`,
    book: `<svg class="line-art" viewBox="0 0 80 80"><path d="M14 19c10-5 18-4 26 2v44c-9-6-17-7-26-2Z"/><path d="M40 21c8-6 16-7 26-2v44c-9-5-17-4-26 2Z"/><path d="M40 21v44"/><path class="pink-stroke" d="M21 31h11M49 31h11"/></svg>`,
    art: `<svg class="line-art" viewBox="0 0 80 80"><path d="M19 60l30-30 8 8-30 30-12 4Z"/><path d="M49 30l6-6c3-3 8-3 11 0s3 8 0 11l-6 6"/><path d="M16 71l3-11"/><path d="M19 23c7-8 21-9 30-1s9 21 1 30c-3 3-8 1-7-3 1-4-2-7-6-6s-7-2-6-6-2-7-6-6c-4 1-8-5-6-8Z"/><circle class="pink-fill" cx="30" cy="26" r="2"/><circle class="pink-fill" cx="40" cy="28" r="2"/></svg>`,
    food: `<svg class="line-art" viewBox="0 0 80 80"><path d="M18 50h44c0 11-9 19-22 19s-22-8-22-19Z"/><path d="M18 49c2-15 13-25 22-25s20 10 22 25"/><path d="M25 38h30M28 30h24"/><path class="pink-stroke" d="M28 18c4 3 8 3 12 0s8-3 12 0"/></svg>`,
    fishing: `<svg class="line-art" viewBox="0 0 80 80"><path d="M22 66c9-27 20-44 39-55"/><path d="M60 13c8 16 6 29-7 39"/><path d="M52 53c6-4 13-3 19 2-6 5-13 5-19 2Z"/><path class="pink-stroke" d="M46 55l6 2-6 2"/></svg>`,
    snake: `<svg class="line-art" viewBox="0 0 80 80"><path d="M22 58c9 10 30 8 34-3 5-14-26-13-23-26 2-10 18-10 24-2"/><path d="M56 25c4-3 8-3 11 0-4 3-8 3-11 0Z"/><path class="pink-stroke" d="M60 22v-6M65 25h6"/></svg>`,
    tire: `<svg class="line-art" viewBox="0 0 80 80"><circle cx="40" cy="40" r="27"/><circle cx="40" cy="40" r="14"/><path d="M40 13v13M40 54v13M13 40h13M54 40h13M22 22l9 9M49 49l9 9M58 22l-9 9M31 49l-9 9"/></svg>`,
    gear: `<svg class="line-art" viewBox="0 0 80 80"><circle cx="40" cy="40" r="12"/><path d="M40 11v10M40 59v10M11 40h10M59 40h10M19 19l7 7M54 54l7 7M61 19l-7 7M26 54l-7 7"/><circle cx="40" cy="40" r="23"/></svg>`,
    tractor: `<svg class="line-art" viewBox="0 0 80 80"><circle cx="28" cy="58" r="12"/><circle cx="60" cy="61" r="7"/><path d="M22 46h25l8 12H40"/><path d="M43 46V29h12l5 17"/><path d="M20 46l5-18h12"/><path class="pink-stroke" d="M55 29h8"/><circle cx="28" cy="58" r="5"/></svg>`
  };
  return icons[name] || icons.book;
}

renderStart();
