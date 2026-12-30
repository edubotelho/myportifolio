const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.getElementById('current-year').textContent = new Date().getFullYear();
const recordCount = document.querySelectorAll('.journey-row').length;
document.getElementById('archive-count').textContent = `${String(recordCount).padStart(2, '0')} ENTRADAS · 041`;

const ticker = document.querySelector('.ticker');
const tickerTrack = ticker.querySelector('.ticker-track');
const tickerSequence = tickerTrack.firstElementChild;

function fillTicker() {
  const sequenceWidth = tickerSequence.getBoundingClientRect().width;
  if (!sequenceWidth) {
    return;
  }

  const copiesNeeded = Math.max(2, Math.ceil(ticker.clientWidth / sequenceWidth) + 2);
  while (tickerTrack.children.length > copiesNeeded) {
    tickerTrack.lastElementChild.remove();
  }
  while (tickerTrack.children.length < copiesNeeded) {
    tickerTrack.append(tickerSequence.cloneNode(true));
  }

  ticker.style.setProperty('--marquee-shift', `-${sequenceWidth}px`);
  ticker.style.setProperty('--marquee-duration', `${sequenceWidth / 36}s`);
  ticker.classList.add('is-ready');
}

fillTicker();
if ('ResizeObserver' in window) {
  const tickerObserver = new ResizeObserver(fillTicker);
  tickerObserver.observe(ticker);
  tickerObserver.observe(tickerSequence);
} else {
  window.addEventListener('resize', fillTicker);
}

const progressBar = document.querySelector('.scroll-progress');
let scrollTicking = false;

function updateScrollProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
  scrollTicking = false;
}

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(updateScrollProgress);
    scrollTicking = true;
  }
}, { passive: true });
updateScrollProgress();

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  document.body.classList.add('js-ready');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -45px 0px', threshold: 0.08 });
  revealItems.forEach(item => revealObserver.observe(item));
}

const navLinks = document.querySelectorAll('.main-nav a');
if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: '-30% 0px -50% 0px' });
  document.querySelectorAll('#sobre, #projetos, #jornada').forEach(section => navObserver.observe(section));
}

const art = document.querySelector('.hero-art');
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion.matches) {
  art.addEventListener('pointermove', event => {
    const bounds = art.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    art.style.setProperty('--parallax-x', `${x * 18}px`);
    art.style.setProperty('--parallax-y', `${y * 18}px`);
  });
  art.addEventListener('pointerleave', () => {
    art.style.setProperty('--parallax-x', '0px');
    art.style.setProperty('--parallax-y', '0px');
  });
}

const botMessages = {
  projects: {
    entry: 'Coordenadas recebidas. Escolha nosso próximo destino.',
    arrival: 'Salto concluído. O mapa está à sua disposição.',
    selected: 'Destino identificado. Carregando registros do projeto.',
    alternate: 'Três planetas catalogados. O universo é maior, prometo.'
  },
  contact: {
    entry: 'Canal de comunicação aberto. Aguardando transmissão.',
    alternate: 'Se encontrar um bug, podemos chamar de fenômeno cósmico.'
  }
};

const botTemplate = document.getElementById('bt-template');
const botPanels = new Map();
document.querySelector('.jump-bot').append(botTemplate.content.cloneNode(true));

document.querySelectorAll('[data-bt-slot]').forEach(panel => {
  const slot = panel.dataset.btSlot;
  panel.querySelector('.bt-avatar').append(botTemplate.content.cloneNode(true));
  botPanels.set(slot, { panel, fadeTimer: 0, typingTimer: 0, moodTimer: 0, sleepTimer: 0 });

  panel.querySelector('.bt-avatar').addEventListener('click', () => {
    const nextMessage = panel.dataset.message === botMessages[slot].alternate
      ? botMessages[slot].entry
      : botMessages[slot].alternate;
    setBot(slot, 'communicate', nextMessage);
  });
});

function setBot(slot, state, message) {
  const bot = botPanels.get(slot);
  if (!bot) return;

  clearTimeout(bot.fadeTimer);
  clearTimeout(bot.typingTimer);
  clearTimeout(bot.moodTimer);
  clearTimeout(bot.sleepTimer);
  const dialogue = bot.panel.querySelector('.bt-dialogue');
  const hasNewMessage = bot.panel.dataset.message && bot.panel.dataset.message !== message;
  bot.panel.querySelector('.bt-avatar').setAttribute('aria-label', `BT-01: ${message} Ativar para outra mensagem.`);
  bot.panel.dataset.state = state;
  bot.panel.dataset.message = message;
  bot.panel.classList.remove('is-writing');

  function showMessage() {
    bot.panel.classList.remove('is-changing');
    if (reduceMotion.matches) {
      dialogue.textContent = message;
      return;
    }

    dialogue.textContent = '';
    bot.panel.classList.add('is-writing');
    let index = 0;

    function typeNext() {
      dialogue.textContent += message[index];
      index += 1;
      if (index < message.length) {
        bot.typingTimer = setTimeout(typeNext, 28);
      } else {
        bot.panel.classList.remove('is-writing');
      }
    }

    typeNext();
  }

  if (hasNewMessage && !reduceMotion.matches) {
    bot.panel.classList.add('is-changing');
    bot.fadeTimer = setTimeout(showMessage, 150);
  } else {
    showMessage();
  }

  if (state !== 'idle' && state !== 'sleep') {
    bot.moodTimer = setTimeout(() => { bot.panel.dataset.state = 'idle'; }, 2600);
  }
  if (state !== 'sleep') {
    bot.sleepTimer = setTimeout(() => { bot.panel.dataset.state = 'sleep'; }, 18000);
  }
}

if ('IntersectionObserver' in window) {
  const botObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const slot = entry.target.dataset.btSlot;
      setBot(slot, 'communicate', botMessages[slot].entry);
      observer.unobserve(entry.target);
    });
  }, { threshold: .5 });
  botObserver.observe(botPanels.get('projects').panel);
  botObserver.observe(botPanels.get('contact').panel);
}

reduceMotion.addEventListener('change', () => {
  botPanels.forEach(bot => {
    clearTimeout(bot.fadeTimer);
    clearTimeout(bot.typingTimer);
    bot.panel.classList.remove('is-changing', 'is-writing');
    bot.panel.querySelector('.bt-dialogue').textContent = bot.panel.dataset.message;
    if (reduceMotion.matches) bot.panel.dataset.state = 'idle';
  });
});

const exploreLink = document.querySelector('.explore-link');
const jumpOverlay = document.querySelector('.jump-overlay');
const jumpCanvas = document.querySelector('.jump-canvas');
const projectsSection = document.getElementById('projetos');
let isJumping = false;
let jumpFrame;

function animateJump() {
  const context = jumpCanvas.getContext('2d');
  if (!context) return;

  cancelAnimationFrame(jumpFrame);
  const width = window.innerWidth;
  const height = window.innerHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  jumpCanvas.width = Math.round(width * scale);
  jumpCanvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);

  const reach = Math.hypot(width, height) / 2;
  const stars = Array.from({ length: 90 }, () => ({
    angle: Math.random() * Math.PI * 2,
    distance: 25 + Math.sqrt(Math.random()) * reach,
    width: 1 + Math.random()
  }));
  const start = performance.now();

  function draw(now) {
    const progress = Math.min((now - start) / 720, 1);
    context.clearRect(0, 0, width, height);
    context.lineCap = 'round';

    stars.forEach(star => {
      const xDirection = Math.cos(star.angle);
      const yDirection = Math.sin(star.angle);
      const radius = star.distance * (1 + progress * .8);
      const length = 2 + progress * (18 + star.distance * .11);
      const x = width / 2 + xDirection * radius;
      const y = height / 2 + yDirection * radius;

      context.beginPath();
      context.moveTo(x - xDirection * length, y - yDirection * length);
      context.lineTo(x, y);
      context.strokeStyle = `rgba(219, 237, 249, ${.35 + progress * .5})`;
      context.lineWidth = star.width;
      context.stroke();
    });

    if (progress < 1) jumpFrame = requestAnimationFrame(draw);
  }

  jumpFrame = requestAnimationFrame(draw);
}

exploreLink.addEventListener('click', event => {
  if (isJumping) {
    event.preventDefault();
    return;
  }
  if (reduceMotion.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  isJumping = true;
  jumpOverlay.classList.add('is-active');
  animateJump();

  setTimeout(() => {
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    projectsSection.scrollIntoView({ block: 'start' });
    document.documentElement.style.scrollBehavior = previousScrollBehavior;
    history.pushState(null, '', '#projetos');
    document.getElementById('projects-title').focus({ preventScroll: true });
  }, 340);

  setTimeout(() => {
    jumpOverlay.classList.remove('is-active');
    setBot('projects', 'communicate', botMessages.projects.arrival);
    isJumping = false;
  }, 760);
});

const galaxyCore = document.querySelector('.galaxy-core');
const coreMessage = document.getElementById('core-message');
galaxyCore.addEventListener('click', () => {
  const open = galaxyCore.getAttribute('aria-expanded') !== 'true';
  galaxyCore.setAttribute('aria-expanded', String(open));
  galaxyCore.setAttribute('aria-label', open ? 'Fechar transmissão do núcleo' : 'Abrir transmissão do núcleo');
  coreMessage.hidden = !open;
});

// Edite estes dados para adicionar ou trocar planetas do mapa de projetos.
const projects = {
  scraping: {
    number: '01 / 03',
    category: 'Dados / Estudo em Python',
    name: 'Web scraping de vagas',
    description: 'Coleta dados de vagas em uma página de teste e organiza as informações em um arquivo CSV.',
    tech: 'Python · Requests · BeautifulSoup · CSV',
    url: 'https://github.com/edubotelho/web-scraping-vagas'
  },
  volumes: {
    number: '02 / 03',
    category: 'Ferramenta / Desenvolvimento',
    name: 'Calculadora de volumes',
    description: 'Estudo de interface para calcular volumes de prismas e cilindros a partir de suas medidas.',
    tech: 'HTML · CSS · JavaScript',
    url: 'https://github.com/edubotelho/calculadoraDeVolumess'
  },
  colors: {
    number: '03 / 03',
    category: 'Experimento / Interface',
    name: 'Gerador de cores',
    description: 'Uma experiência interativa para explorar cores aleatórias e seus valores em diferentes formatos.',
    tech: 'HTML · CSS · JavaScript',
    url: 'https://github.com/edubotelho/geradorDeCores'
  }
};

const planetButtons = document.querySelectorAll('.planet[data-project]');
const projectDetail = document.getElementById('project-detail');
let scanTimer;
let scanFrame;
const projectFields = {
  counter: document.getElementById('project-counter'),
  category: document.getElementById('project-category'),
  name: document.getElementById('project-name'),
  description: document.getElementById('project-description'),
  tech: document.getElementById('project-tech'),
  link: document.getElementById('project-link')
};

planetButtons.forEach(button => {
  button.addEventListener('click', () => {
    const key = button.dataset.project;
    const project = projects[key];
    if (!project) return;

    planetButtons.forEach(planet => {
      const selected = planet === button;
      planet.classList.toggle('is-selected', selected);
      planet.setAttribute('aria-pressed', String(selected));
    });

    projectDetail.dataset.activeProject = key;
    projectFields.counter.textContent = project.number;
    projectFields.category.textContent = project.category;
    projectFields.name.textContent = project.name;
    projectFields.description.textContent = project.description;
    projectFields.tech.textContent = project.tech;
    projectFields.link.href = project.url;

    setBot('projects', 'scan', botMessages.projects.selected);

    if (!reduceMotion.matches) {
      clearTimeout(scanTimer);
      cancelAnimationFrame(scanFrame);
      projectDetail.classList.remove('is-scanning');
      scanFrame = requestAnimationFrame(() => {
        projectDetail.classList.add('is-scanning');
        scanTimer = setTimeout(() => projectDetail.classList.remove('is-scanning'), 700);
      });
    }
  });
});

const hyperspaceButton = document.querySelector('.hyperspace-toggle');
hyperspaceButton.addEventListener('click', () => {
  const active = document.body.classList.toggle('hyperspace');
  hyperspaceButton.setAttribute('aria-pressed', String(active));
  hyperspaceButton.setAttribute('aria-label', active ? 'Desativar modo hiperespaço' : 'Ativar modo hiperespaço');
  hyperspaceButton.querySelector('.toggle-label').textContent = active ? 'Modo hiperespaço ativo' : 'Um pequeno easter egg';
  if (active && !reduceMotion.matches) art.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
