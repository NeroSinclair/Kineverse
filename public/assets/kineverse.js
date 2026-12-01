const categoryButtons = document.querySelectorAll('[data-category-filter]');
const cards = document.querySelectorAll('.film');
const heroSlides = [...document.querySelectorAll('[data-hero-slide]')];
const heroIndicators = [...document.querySelectorAll('[data-hero-go]')];

function filter(category) {
  let count = 0;
  cards.forEach(card => {
    const shouldShow = category === 'all'
      ? card.dataset.topPick === 'true'
      : card.dataset.category === category;
    card.hidden = !shouldShow;
    if (shouldShow) {
      card.classList.remove('is-entering');
      void card.offsetWidth;
      card.classList.add('is-entering');
      count++;
    }
  });
  categoryButtons.forEach(button => {
    const active = button.dataset.categoryFilter === category;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.getElementById('count').textContent = count + ' rekomendasi';
}

categoryButtons.forEach(button => button.addEventListener('click', () => filter(button.dataset.categoryFilter)));
document.querySelectorAll('[data-preview-category]').forEach(button => button.addEventListener('click', () => {
  filter(button.dataset.previewCategory);
  document.getElementById('koleksi').scrollIntoView({ behavior: 'smooth' });
}));

const searchInput = document.getElementById('catalog-search-input');
const searchResults = document.getElementById('search-results');
const searchClear = document.querySelector('.search-clear');
if (searchInput && searchResults && searchClear) {
  const normalize = value => value.toLocaleLowerCase('id').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const searchIndex = [...cards].map(card => ({
    card,
    id: card.id,
    title: card.querySelector('.details h3')?.textContent.trim() || '',
    category: card.dataset.category || '',
    genre: card.dataset.genre || '',
    description: card.dataset.description || '',
    poster: card.querySelector('.poster img')?.getAttribute('src') || '',
    text: normalize([card.querySelector('.details h3')?.textContent, card.dataset.category, card.dataset.genre, card.dataset.description].join(' '))
  }));
  let currentMatches = [];
  let showAll = false;
  const closeSearch = () => {
    searchResults.hidden = true;
    searchInput.setAttribute('aria-expanded', 'false');
  };
  const renderResults = () => {
    const query = normalize(searchInput.value);
    searchClear.hidden = !query;
    searchResults.replaceChildren();
    showAll = false;
    if (!query) return closeSearch();
    currentMatches = searchIndex.filter(item => item.text.includes(query));
    searchInput.setAttribute('aria-expanded', 'true');
    searchResults.hidden = false;
    if (!currentMatches.length) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = 'Film tidak ditemukan';
      searchResults.append(empty);
      return;
    }
    const draw = () => {
      searchResults.replaceChildren();
      const visible = showAll ? currentMatches : currentMatches.slice(0, 6);
      visible.forEach(item => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'search-result';
        button.dataset.searchFilm = item.id;
        if (item.poster) {
          const img = document.createElement('img');
          img.src = item.poster;
          img.alt = '';
          img.loading = 'lazy';
          button.append(img);
        } else {
          const missing = document.createElement('span');
          missing.className = 'search-poster-missing';
          missing.textContent = 'Poster belum tersedia';
          button.append(missing);
        }
        const info = document.createElement('span');
        info.className = 'search-result-info';
        const title = document.createElement('strong'); title.textContent = item.title;
        const meta = document.createElement('span'); meta.textContent = item.category + ' \u00b7 ' + item.genre;
        info.append(title, meta);
        button.append(info);
        searchResults.append(button);
      });
      if (currentMatches.length > 6) {
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'search-more';
        more.textContent = showAll ? 'Tampilkan lebih sedikit' : `Lihat hasil lainnya (${currentMatches.length})`;
        more.addEventListener('click', () => { showAll = !showAll; draw(); });
        searchResults.append(more);
      }
    };
    draw();
  };
  searchInput.addEventListener('input', renderResults);
  searchClear.addEventListener('click', () => { searchInput.value = ''; renderResults(); searchInput.focus(); });
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeSearch();
  });
  searchResults.addEventListener('click', event => {
    const result = event.target.closest('[data-search-film]');
    if (!result) return;
    const item = searchIndex.find(entry => entry.id === result.dataset.searchFilm);
    if (!item) return;
    filter(item.category);
    closeSearch();
    document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.catalog-search') && !event.target.closest('[data-genre-query]')) closeSearch();
  });
}

document.querySelectorAll('[data-genre-query]').forEach(button => button.addEventListener('click', () => {
  if (!searchInput) return;
  searchInput.value = button.dataset.genreQuery;
  searchInput.dispatchEvent(new Event('input', { bubbles: true }));
  searchInput.focus();
  document.querySelector('.catalog-search')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}));

document.querySelectorAll('[data-trending-film], [data-recommended-film]').forEach(link => link.addEventListener('click', event => {
  const id = link.dataset.trendingFilm || link.dataset.recommendedFilm;
  const card = document.getElementById(id);
  if (!card) return;
  event.preventDefault();
  filter(card.dataset.category);
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}));

const navSections = [document.querySelector('.hero'), document.getElementById('koleksi'), document.getElementById('genre')].filter(Boolean);
const navLinks = [...document.querySelectorAll('.nav-link')];
if ('IntersectionObserver' in window && navSections.length) {
  const navObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach(link => {
      const sectionHash = visible.target.classList.contains('hero') ? '#home' : '#' + visible.target.id;
      const active = link.getAttribute('href') === sectionHash;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-18% 0px -62% 0px', threshold: [0, .1, .25, .5] });
  navSections.forEach(section => navObserver.observe(section));
}

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }), { threshold: 0.08 });
  document.querySelectorAll('.stream-section').forEach(section => {
    section.classList.add('reveal-on-scroll');
    revealObserver.observe(section);
  });
}

let activeHeroSlide = 0;
let heroAutoplayTimer;
const hero = document.querySelector('.hero');
const heroPosition = document.getElementById('hero-position');

function scheduleHeroAutoplay() {
  window.clearTimeout(heroAutoplayTimer);
  if (heroSlides.length > 1) {
    heroAutoplayTimer = window.setTimeout(() => showHeroSlide(activeHeroSlide + 1), 4500);
  }
}

function showHeroSlide(index) {
  if (!heroSlides.length) return;
  activeHeroSlide = (index + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((slide, slideIndex) => {
    const active = slideIndex === activeHeroSlide;
    slide.classList.toggle('active', active);
    slide.setAttribute('aria-hidden', String(!active));
    slide.inert = !active;
  });
  heroIndicators.forEach(indicator => {
    const active = Number(indicator.dataset.heroGo) === activeHeroSlide;
    indicator.classList.toggle('active', active);
    indicator.setAttribute('aria-pressed', String(active));
  });
  heroPosition.textContent = String(activeHeroSlide + 1).padStart(2, '0') + '/' + String(heroSlides.length).padStart(2, '0');
  const poster = heroSlides[activeHeroSlide].querySelector('.hero-poster img');
  const glowByCategory = {
    Anime: '#9b78ff',
    'Drama Korea': '#d46aa9',
    'Drama China': '#d29155',
    'Drama Jepang': '#d95a73',
    Hollywood: '#5c9cab'
  };
  hero.style.setProperty('--hero-poster-image', 'url("' + poster.getAttribute('src') + '")');
  hero.style.setProperty('--hero-glow-color', glowByCategory[heroSlides[activeHeroSlide].dataset.heroCategory] || '#9b78ff');
  scheduleHeroAutoplay();
}

heroIndicators.forEach(indicator => indicator.addEventListener('click', () => showHeroSlide(Number(indicator.dataset.heroGo))));
document.querySelector('[data-hero-prev]')?.addEventListener('click', () => showHeroSlide(activeHeroSlide - 1));
document.querySelector('[data-hero-next]')?.addEventListener('click', () => showHeroSlide(activeHeroSlide + 1));
showHeroSlide(0);
