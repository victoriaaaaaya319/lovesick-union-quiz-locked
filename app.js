(function () {
  const quiz = window.QUIZ;
  const $ = (id) => document.getElementById(id);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches; // 手機開了「減少動態效果」
  let answers = []; // 每題選到的選項物件陣列
  let played = new Set(); // 這一輪播過過場的題目
  let hideTimer;
  let orders = [];  // 每題選項的顯示順序（打亂後固定，回上一題時順序不變）

  // 匿名統計：只送作答內容，送不出去也不影響測驗。在自己電腦上預覽時不送（網址加 ?stats 可強制送）
  const statsOn = quiz.statsUrl && (location.hostname.endsWith("github.io") || location.search.includes("stats"));
  let playId = "";
  function track(event, data) {
    if (!statsOn) return;
    fetch(quiz.statsUrl, {
      method: "POST",
      mode: "no-cors",
      keepalive: true, // 關掉網頁也會送完
      body: JSON.stringify({ id: playId, event, ...data }),
    }).catch(() => {});
  }

  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function show(screenId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(screenId).classList.add("active");
    document.querySelector(".card").classList.toggle("bare", screenId === "screen-result");
    document.body.classList.toggle("cover", screenId === "screen-start");
    window.scrollTo(0, 0);
  }

  function next() {
    const i = answers.length;
    if (i >= quiz.questions.length) return renderResult();
    const { intro } = quiz.questions[i];
    if (!intro || played.has(i)) return renderQuestion(); // 按上一題再回來時不重播
    played.add(i);
    playIntro([].concat(intro), renderQuestion);
  }

  // 過場動畫：文字一行一行出現，播完或點一下畫面就進題目
  function playIntro([{ theme, lines }, ...rest], then) {
    const START = theme === "plan" ? 50 : 400; // 第一行多久後出現（笑臉版字先出來）
    const LINE_GAP = 1360; // 每行間隔（毫秒）
    const HOLD = 1760;     // 最後一行出現後停留多久
    const box = $("intro");
    const startedAt = Date.now();
    let done = false;

    $("intro-lines").innerHTML = "";
    lines.forEach((text, i) => {
      const p = document.createElement("p");
      p.textContent = text;
      p.style.animationDelay = `${START + i * LINE_GAP}ms`;
      $("intro-lines").appendChild(p);
    });

    clearTimeout(hideTimer); // 上一段過場還在淡出時，別讓它把這一段關掉
    box.className = theme === "gift" ? "intro xmas gift" : `intro ${theme}`; // 禮物版沿用耶誕背景
    box.hidden = false;
    box.focus();

    const lastLineAt = START + (lines.length - 1) * LINE_GAP;
    const wakeTimer = setTimeout(() => box.classList.add("wake"), lastLineAt);
    const endTimer = setTimeout(finish, lastLineAt + HOLD);

    function finish() {
      if (done) return;
      done = true;
      clearTimeout(wakeTimer);
      clearTimeout(endTimer);
      if (rest.length) { // 還有下一段：背景不動，字和圖淡出後接著播
        box.classList.add("swap");
        setTimeout(() => playIntro(rest, then), 280);
        return;
      }
      then(); // 先在底下換成題目，再讓過場畫面淡出
      box.classList.add("leaving");
      hideTimer = setTimeout(() => { box.hidden = true; }, 480);
    }
    // 剛開始的 0.5 秒不接受跳過，避免連點按鈕就直接略過
    const skip = () => { if (Date.now() - startedAt > 500) finish(); };
    box.onclick = skip;
    box.onkeydown = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); skip(); } };
  }

  // 從選項噴出 emoji：先往上散開，再往下掉
  function burst(from, emojis) {
    const r = from.getBoundingClientRect();
    const layer = document.createElement("div");
    layer.className = "burst";
    layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("span");
      s.textContent = emojis[i % emojis.length];
      s.style.left = `${r.left + r.width * (0.2 + Math.random() * 0.6)}px`;
      s.style.top = `${r.top + r.height / 2}px`;
      s.style.fontSize = `${24 + Math.random() * 26}px`;
      s.style.setProperty("--x", `${(Math.random() - 0.5) * 340}px`);
      s.style.setProperty("--up", `${-90 - Math.random() * 230}px`);
      s.style.setProperty("--turn", `${(Math.random() - 0.5) * 540}deg`);
      s.style.animationDuration = `${1.1 + Math.random() * 0.6}s`;
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 1800);
  }

  function popup(text, then) {
    $("popup-text").textContent = text;
    $("popup").hidden = false;
    $("popup-ok").onclick = () => { $("popup").hidden = true; then(); };
  }

  function renderQuestion() {
    const i = answers.length;
    const q = quiz.questions[i];
    const maxPick = q.maxPick || 1;
    const opts = orders[i];
    let picked = [];

    $("q-count").textContent = `Q${i + 1} / ${quiz.questions.length}`;
    $("progress-bar").style.width = `${(i / quiz.questions.length) * 100}%`;
    $("q-text").textContent = q.text;
    $("q-hint").textContent = maxPick > 1 ? `可複選，最多 ${maxPick} 個` : "";
    $("btn-back").style.visibility = i === 0 ? "hidden" : "visible";

    const btnNext = $("btn-next");
    btnNext.hidden = maxPick === 1;
    btnNext.disabled = true;
    btnNext.textContent = i === quiz.questions.length - 1 ? "看結果 ♥" : "下一題 →";
    btnNext.onclick = () => {
      answers.push(picked);
      const p = picked.find((o) => o.popup);
      p ? popup(p.popup, next) : next();
    };

    const box = $("q-options");
    box.innerHTML = "";
    const buttons = new Map();

    function refresh() {
      buttons.forEach((b, o) => b.classList.toggle("picked", picked.includes(o)));
      btnNext.disabled = picked.length === 0;
    }

    opts.forEach((opt, n) => {
      const b = document.createElement("button");
      b.className = "option";
      // A、B、C… 照畫面上的順序編，不是固定對應某位行動員
      const key = document.createElement("span");
      key.className = "opt-key";
      key.textContent = String.fromCharCode(65 + n);
      b.appendChild(key);
      const body = document.createElement("span");
      b.appendChild(body);
      const label = document.createElement("span");
      label.className = "opt-label";
      label.textContent = opt.label;
      body.appendChild(label);
      if (opt.note) {
        const note = document.createElement("small");
        note.className = opt.note.startsWith("（") ? "opt-note" : "opt-note below";
        note.textContent = opt.note;
        body.appendChild(note);
      }
      b.onclick = () => {
        if (maxPick === 1) {
          if (picked.length) return; // 連點兩下只算一次
          picked = [opt];
          refresh();
          answers.push(picked);
          if (opt.burst && !reducedMotion) {
            burst(b, opt.burst);
            setTimeout(next, 900); // 先讓人看到噴發再換題
          } else {
            setTimeout(next, 220);
          }
          return;
        }
        if (picked.includes(opt)) {
          picked = picked.filter((o) => o !== opt); // 再點一次取消
        } else if (opt.exclusive) {
          picked = [opt]; // 「全選」「都沒看過」：只留它自己
        } else {
          picked = picked.filter((o) => !o.exclusive);
          if (picked.length >= maxPick) picked.shift(); // 選滿就換掉最早選的
          picked.push(opt);
        }
        refresh();
      };
      buttons.set(opt, b);
      box.appendChild(b);
    });
    show("screen-question");
  }

  function scoreOf(opt, q) {
    if (opt.selectAll) {
      // 等於選了這題所有一般選項
      return q.options.filter((o) => !o.selectAll && !o.exclusive).flatMap((o) => o.types || []);
    }
    return opt.types || [];
  }

  function pickResult() {
    const score = {}; // 一般題目的分數
    const tie = {};   // 決勝題的分數，只有同分時才看
    Object.keys(quiz.results).forEach((k) => (score[k] = tie[k] = 0));
    answers.forEach((opts, i) => {
      const q = quiz.questions[i];
      const target = q.tieBreaker ? tie : score;
      opts.forEach((o) => scoreOf(o, q).forEach((t) => target[t]++));
    });
    const best = (keys, pts) => {
      const top = Math.max(...keys.map((k) => pts[k]));
      return keys.filter((k) => pts[k] === top);
    };
    const winners = best(best(Object.keys(score), score), tie);
    console.log("分數", score, "決勝題", tie); // 方便測試時看分數
    return winners[Math.floor(Math.random() * winners.length)];
  }

  function renderResult() {
    const r = quiz.results[pickResult()];
    track("finish", {
      answers: answers.map((opts) => opts.map((o) => o.label.replace("\n", "，")).join(" / ")),
      result: r.name,
    });
    $("r-name").textContent = r.name;

    // 名字下面先放行動員專屬小語，再放統一的 CTA；[ ] 包起來的部分（顏文字）不拆行
    const msg = $("r-message");
    const text = r.message || "";
    $("r-cta").textContent = quiz.resultMessage || "";
    $("r-cta").hidden = !quiz.resultMessage;
    msg.innerHTML = "";
    msg.hidden = !text;
    text.split(/(\[[^\]]*\])/).forEach((part) => {
      const span = document.createElement("span");
      const whole = part.startsWith("[");
      span.textContent = whole ? part.slice(1, -1) : part;
      if (whole) span.className = /[ωˇ°ﾟ︿]/.test(part) ? "nowrap kaomoji" : "nowrap";
      msg.appendChild(span);
    });

    // 有照片就顯示照片，照片還沒放或讀不到就顯示愛心
    const photo = $("r-photo");
    photo.hidden = true;
    $("r-heart").hidden = false;
    if (r.photo) {
      photo.onload = () => { photo.hidden = false; $("r-heart").hidden = true; };
      photo.onerror = () => { photo.hidden = true; $("r-heart").hidden = false; };
      photo.alt = r.name;
      photo.src = r.photo;
    }
    $("r-tag").textContent = r.tag || "";
    $("r-tag").hidden = !r.tag;
    $("r-desc").textContent = r.desc || "";
    $("r-desc").hidden = !r.desc;

    $("progress-bar").style.width = "100%";
    show("screen-result");
  }

  // 金屬框的星芒反光：隨機時間、隨機位置、隨機大小，閃一下就消失
  function glint() {
    setTimeout(glint, 250 + Math.random() * 750); // 每 0.25～1 秒閃一顆
    if (document.hidden || !$("intro").hidden) return;
    const card = document.querySelector(".card");
    const frame = card.classList.contains("bare") ? document.querySelector(".result-panel") : card;
    const w = frame.clientWidth, h = frame.clientHeight;
    const EDGE = 3; // 邊框 6px 的正中間
    let d = Math.random() * 2 * (w + h); // 沿著框走一圈，隨機挑一個點
    let x, y;
    if (d < w) { x = d; y = -EDGE; }
    else if ((d -= w) < h) { x = w + EDGE; y = d; }
    else if ((d -= h) < w) { x = d; y = h + EDGE; }
    else { x = -EDGE; y = d - w; }
    const s = document.createElement("span");
    s.className = "glint";
    s.setAttribute("aria-hidden", "true");
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    s.style.setProperty("--size", `${22 + Math.random() * 30}px`);
    s.style.animationDuration = `${0.6 + Math.random() * 0.6}s`;
    s.onanimationend = () => s.remove();
    frame.appendChild(s);
  }
  if (!reducedMotion) glint();

  // 標題裡的 \n 就是換行
  quiz.title.split("\n").forEach((part, k) => {
    if (k) $("quiz-title").appendChild(document.createElement("br"));
    $("quiz-title").appendChild(document.createTextNode(part));
  });
  $("quiz-subtitle").textContent = quiz.subtitle;
  // 按鈕上的 emoji 另外包起來加白邊，紫色愛心在紫色按鈕上才看得到
  for (const part of quiz.startButton.split(/(\p{Extended_Pictographic}\uFE0F?)/u)) {
    if (!part) continue;
    const span = document.createElement("span");
    span.textContent = part;
    if (/\p{Extended_Pictographic}/u.test(part)) span.className = "btn-emoji";
    $("btn-start").appendChild(span);
  }
  $("stats-note").hidden = !quiz.statsUrl;
  // 結果頁的兩顆按鈕：上面那顆只跳提示，請人按下面那顆去升級
  $("r-unlock").textContent = quiz.unlock.label;
  $("r-unlock").onclick = () => {
    track("unlock");
    popup(quiz.unlock.popup, () => $("r-renew").focus());
  };
  $("r-renew").textContent = quiz.renew.label;
  $("r-renew").href = quiz.renew.url;
  $("r-renew").onclick = () => track("renew");
  document.title = quiz.title.replace("\n", "");

  $("btn-start").onclick = () => {
    answers = [];
    orders = quiz.questions.map((q) => (q.shuffle ? shuffled(q.options) : q.options));
    played = new Set();
    playId = (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 18); // 每玩一次都是新的隨機編號，不能追到人
    track("start");
    next();
  };
  $("btn-back").onclick = () => { answers.pop(); renderQuestion(); };
  $("btn-restart").onclick = () => show("screen-start");
})();
