/* 鸭鸭研究所 — interactions */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */

  const revealEls = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */

  const toast = $('#toast');
  let toastTimer = 0;

  function showToast(message, duration = 2600) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-show'), duration);
  }

  /* ------------------------------------------------------------------------
     Confetti
     ------------------------------------------------------------------------ */

  function launchConfetti(originEl) {
    if (reduceMotion) return;

    const colors = ['#ff5fa2', '#ff8a3d', '#ffd23f', '#49d17d', '#4aa8ff', '#9b6bff', '#ffffff'];
    const rect = originEl ? originEl.getBoundingClientRect() : null;
    const cx = window.innerWidth / 2;
    const rawCy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.45;
    const cy = Math.min(Math.max(rawCy, 140), window.innerHeight - 140);
    const count = Math.min(72, Math.max(28, Math.floor(window.innerWidth / 18)));

    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.background = colors[i % colors.length];

      const size = 6 + Math.random() * 8;
      piece.style.width = `${size}px`;
      piece.style.height = `${size * (1.1 + Math.random() * 0.9)}px`;
      if (i % 3 === 0) piece.style.borderRadius = '50%';

      document.body.appendChild(piece);

      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 270;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance * 0.75 - 130;
      const rotation = Math.random() * 760 - 380;
      const duration = 1400 + Math.random() * 750;
      const delay = Math.random() * 100;

      const animation = piece.animate(
        [
          {
            transform: `translate(${cx}px, ${cy}px) rotate(0deg) scale(0.35)`,
            opacity: 1
          },
          {
            transform: `translate(${cx + dx}px, ${cy + dy + 160}px) rotate(${rotation}deg) scale(1)`,
            opacity: 1,
            offset: 0.62
          },
          {
            transform: `translate(${cx + dx * 1.12}px, ${cy + dy + 420}px) rotate(${rotation * 1.35}deg) scale(0.8)`,
            opacity: 0
          }
        ],
        {
          duration,
          delay,
          easing: 'cubic-bezier(0.15, 0.7, 0.3, 1)',
          fill: 'forwards'
        }
      );

      const remove = () => piece.remove();
      animation.addEventListener('finish', remove);
      animation.addEventListener('cancel', remove);
    }
  }

  /* ------------------------------------------------------------------------
     Gaydar
     ------------------------------------------------------------------------ */

  const scanBtn = $('#scanBtn');
  const scanBtnText = $('#scanBtnText');
  const meter = $('#meter');
  const meterFill = $('#meterFill');
  const meterValue = $('#meterValue');
  const consoleScreen = $('#consoleScreen');
  const gaydarSection = $('#gaydar');
  const gaydarPanel = $('.gaydar-panel');

  const SCAN_STEPS = [
    { text: '校准 Gaydar-9000……', delay: 400 },
    { text: '正在给鸭鸭做心理建设……', delay: 450 },
    { text: '检测到彩虹信号：99.99%。', delay: 480 },
    { text: '核对聊天记录：114,514 条。', delay: 520 },
    { text: '嘴硬模块尝试抵抗…… 已忽略。', delay: 500 },
    { text: '结论：是 gay。毫无悬念。', delay: 560 }
  ];

  let scanning = false;
  let hasScanned = false;

  function setMeter(value) {
    if (!meter || !meterFill || !meterValue) return;
    const clamped = Math.min(100, Math.max(0, value));
    meterFill.style.width = `${clamped}%`;
    meter.setAttribute('aria-valuenow', String(Math.round(clamped)));
    meterValue.textContent = `${Math.round(clamped)}%`;
  }

  function animateMeter(duration) {
    if (!meterFill) return Promise.resolve();

    if (reduceMotion) {
      setMeter(100);
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      const start = performance.now();

      function frame(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        setMeter(eased * 100);

        if (t < 1) {
          window.requestAnimationFrame(frame);
        } else {
          setMeter(100);
          resolve();
        }
      }

      window.requestAnimationFrame(frame);
    });
  }

  function addConsoleLine(text) {
    if (!consoleScreen) return;

    const previous = consoleScreen.querySelector('.console-line.is-latest');
    if (previous) previous.classList.remove('is-latest');

    const line = document.createElement('p');
    line.className = 'console-line is-latest';
    line.textContent = `> ${text}`;
    consoleScreen.appendChild(line);

    while (consoleScreen.children.length > 5) {
      consoleScreen.removeChild(consoleScreen.firstElementChild);
    }
  }

  function markInitialConsoleLines() {
    if (!consoleScreen) return;
    const lines = Array.from(consoleScreen.children);
    lines.forEach((line, index) => {
      line.classList.toggle('is-latest', index === lines.length - 1);
    });
  }

  async function runScan({ auto = false } = {}) {
    if (scanning || !scanBtn || !consoleScreen) return;

    scanning = true;
    hasScanned = true;
    scanBtn.disabled = true;
    scanBtnText.textContent = '扫描中…';
    consoleScreen.innerHTML = '';
    setMeter(0);

    const meterPromise = animateMeter(reduceMotion ? 0 : 2900);

    for (const step of SCAN_STEPS) {
      await wait(reduceMotion ? 60 : step.delay);
      addConsoleLine(step.text);
    }

    await meterPromise;
    setMeter(100);

    scanning = false;
    scanBtn.disabled = false;
    scanBtnText.textContent = '再测一次';

    launchConfetti(gaydarPanel || scanBtn);
    showToast(auto ? '扫描完成：是 gay，置信度 100%。' : '结论：是 gay。感谢配合，欢迎下次再来。');
  }

  if (scanBtn && consoleScreen) {
    markInitialConsoleLines();

    scanBtn.addEventListener('click', () => {
      runScan({ auto: false });
    });

    if (!reduceMotion && 'IntersectionObserver' in window && gaydarSection) {
      const scanObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hasScanned) {
              observer.disconnect();
              runScan({ auto: true });
            }
          });
        },
        { threshold: 0.35 }
      );

      scanObserver.observe(gaydarSection);
    }
  }

  /* ------------------------------------------------------------------------
     Objection button
     ------------------------------------------------------------------------ */

  const objectBtn = $('#objectBtn');
  const objectionNote = $('#objectionNote');
  const objectionLines = [
    '反对无效，维持原判。',
    '已收到，已忽略。',
    '鸭鸭本人也投了赞成票。',
    '建议省点力气。',
    '申诉驳回，结论没变。',
    '这个按钮已经累了。'
  ];
  let objections = 0;

  if (objectBtn) {
    objectBtn.addEventListener('animationend', () => objectBtn.classList.remove('is-shaking'));

    objectBtn.addEventListener('click', () => {
      objections += 1;
      if (objectionNote) {
        objectionNote.textContent = `已收到 ${objections} 条反对 · 已驳回 ${objections} 条（驳回率 100%）`;
      }
      objectBtn.classList.remove('is-shaking');
      void objectBtn.offsetWidth;
      objectBtn.classList.add('is-shaking');
      showToast(objectionLines[(objections - 1) % objectionLines.length]);
    });
  }

  /* ------------------------------------------------------------------------
     Quote generator
     ------------------------------------------------------------------------ */

  const quotes = [
    { text: '我不是 gay，我只是比较有彩虹缘。', tag: '嘴硬版' },
    { text: '他今天对我笑了。就那种笑。你们懂吧？', tag: '深夜版' },
    { text: '兄弟之间，亲一下怎么了。', tag: '兄弟版' },
    { text: '我的性取向是：看感觉。', tag: '哲学版' },
    { text: '你们再测，我就承认了啊。', tag: '威胁版' },
    { text: '我只是喜欢男生而已，这也要研究？', tag: '摊牌版' },
    { text: '我直得像根筷子——彩虹色的那种。', tag: '补充说明版' },
    { text: '别问了，问就是好兄弟。', tag: '防御版' },
    { text: '奶茶要全糖，恋爱要甜。对象？男的。', tag: '全糖版' },
    { text: '本鸭保留最终解释权，但好像也没什么好解释的。', tag: '官方版' }
  ];

  const quoteBtn = $('#quoteBtn');
  const quoteCard = $('#quoteCard');
  const quoteText = $('#quoteText');
  const quoteTag = $('#quoteTag');
  const quoteIndex = $('#quoteIndex');
  let currentQuote = 0;
  let quoteSwapTimer = 0;

  function renderQuote(index) {
    const quote = quotes[index];
    if (!quote) return;
    if (quoteText) quoteText.textContent = quote.text;
    if (quoteTag) quoteTag.textContent = `（${quote.tag}）`;
    if (quoteIndex) {
      quoteIndex.textContent = `NO. ${String(index + 1).padStart(2, '0')} / ${quotes.length}`;
    }
  }

  if (quoteBtn && quoteCard) {
    quoteBtn.addEventListener('click', () => {
      let next = currentQuote;
      while (next === currentQuote && quotes.length > 1) {
        next = Math.floor(Math.random() * quotes.length);
      }
      currentQuote = next;

      window.clearTimeout(quoteSwapTimer);
      quoteCard.classList.add('is-swapping');

      quoteSwapTimer = window.setTimeout(() => {
        renderQuote(currentQuote);
        quoteCard.classList.remove('is-swapping');
      }, reduceMotion ? 0 : 180);
    });
  }
})();
