const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.getElementById('current-year').textContent = new Date().getFullYear();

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

const commsPanel = document.querySelector('.comms-panel');
const commsLine = commsPanel.querySelector('.comms-line');
const transmissions = ['Sinal recebido.', 'Dados em órbita.', 'Rota em atualização.'];
let transmissionTimer;

function startTransmission() {
  clearTimeout(transmissionTimer);
  commsLine.classList.remove('is-leaving');

  if (reduceMotion.matches) {
    commsPanel.classList.remove('is-running');
    commsLine.textContent = transmissions[0];
    return;
  }

  commsPanel.classList.add('is-running');
  let phraseIndex = 0;
  let characterIndex = 0;
  commsLine.textContent = '';

  function typeNext() {
    const phrase = transmissions[phraseIndex];
    if (characterIndex < phrase.length) {
      commsLine.textContent += phrase[characterIndex];
      characterIndex += 1;
      transmissionTimer = setTimeout(typeNext, 65);
      return;
    }

    transmissionTimer = setTimeout(() => {
      commsLine.classList.add('is-leaving');
      transmissionTimer = setTimeout(() => {
        phraseIndex = (phraseIndex + 1) % transmissions.length;
        characterIndex = 0;
        commsLine.textContent = '';
        commsLine.classList.remove('is-leaving');
        typeNext();
      }, 250);
    }, 2800);
  }

  typeNext();
}

startTransmission();
reduceMotion.addEventListener('change', startTransmission);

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
