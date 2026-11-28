// ============================================
// COSMOS - Space Dashboard (Main Application)
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initSidebar();
  initTodayInSpace();
  initLaunches();
  initPlanets();
});

// ============================================
// 1. NAVIGATION & SIDEBAR
// ============================================
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  const sections = document.querySelectorAll('.app-section');

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.dataset.section;

      navLinks.forEach((nav) => {
        nav.classList.remove('bg-blue-500/10', 'text-blue-400');
        nav.classList.add('text-slate-300', 'hover:bg-slate-800');
      });
      link.classList.add('bg-blue-500/10', 'text-blue-400');
      link.classList.remove('text-slate-300', 'hover:bg-slate-800');

      sections.forEach((sec) => {
        if (sec.id === targetId || sec.dataset.section === targetId) {
          sec.classList.remove('hidden');
        } else {
          sec.classList.add('hidden');
        }
      });

      closeMobileSidebar();
    });
  });
}

function closeMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) sidebar.classList.remove('sidebar-open');
  if (overlay) overlay.remove();
}

function initSidebar() {
  const toggleBtn = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  if (!toggleBtn || !sidebar) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('sidebar-open');
    let overlay = document.getElementById('sidebar-overlay');

    if (isOpen && !overlay) {
      overlay = document.createElement('div');
      overlay.id = 'sidebar-overlay';
      overlay.className = 'sidebar-overlay lg:hidden';
      overlay.addEventListener('click', closeMobileSidebar);
      document.body.appendChild(overlay);
    } else if (!isOpen && overlay) {
      overlay.remove();
    }
  });
}

// ============================================
// 2. TODAY IN SPACE (NASA APOD API)
// ============================================
const NASA_APOD_URL = 'https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY';

function formatReadableDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function initTodayInSpace() {
  const dateInput = document.getElementById('apod-date-input');
  const dateLabelSpan = document.querySelector('.date-input-wrapper span');
  const loadDateBtn = document.getElementById('load-date-btn');
  const todayBtn = document.getElementById('today-apod-btn');

  const todayStr = new Date().toISOString().split('T')[0];
  if (dateInput) {
    dateInput.max = todayStr;
    dateInput.value = todayStr;
    if (dateLabelSpan) dateLabelSpan.textContent = formatShortDate(todayStr);

    dateInput.addEventListener('change', () => {
      if (dateLabelSpan && dateInput.value) {
        dateLabelSpan.textContent = formatShortDate(dateInput.value);
      }
    });
  }

  if (loadDateBtn && dateInput) {
    loadDateBtn.addEventListener('click', () => {
      if (dateInput.value) {
        fetchApod(dateInput.value);
      }
    });
  }

  if (todayBtn && dateInput) {
    todayBtn.addEventListener('click', () => {
      dateInput.value = todayStr;
      if (dateLabelSpan) dateLabelSpan.textContent = formatShortDate(todayStr);
      fetchApod();
    });
  }

  fetchApod();
}

async function fetchApod(dateStr = '') {
  const loadingEl = document.getElementById('apod-loading');
  const imageEl = document.getElementById('apod-image');
  const containerEl = document.getElementById('apod-image-container');
  const dateHeaderEl = document.getElementById('apod-date');
  const titleEl = document.getElementById('apod-title');
  const dateDetailEl = document.getElementById('apod-date-detail');
  const explanationEl = document.getElementById('apod-explanation');
  const copyrightEl = document.getElementById('apod-copyright');
  const dateInfoEl = document.getElementById('apod-date-info');
  const mediaTypeEl = document.getElementById('apod-media-type');
  const dateInput = document.getElementById('apod-date-input');
  const dateLabelSpan = document.querySelector('.date-input-wrapper span');

  if (loadingEl) loadingEl.classList.remove('hidden');
  if (imageEl) imageEl.classList.add('hidden');

  const existingVideo = containerEl?.querySelector('iframe.apod-video-frame');
  if (existingVideo) existingVideo.remove();

  try {
    const url = dateStr ? `${NASA_APOD_URL}&date=${encodeURIComponent(dateStr)}` : NASA_APOD_URL;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`NASA API error (${response.status})`);
    }
    const data = await response.json();

    if (dateHeaderEl && data.date) {
      dateHeaderEl.textContent = `Astronomy Picture of the Day - ${formatReadableDate(data.date)}`;
    }
    if (dateInput && data.date) {
      dateInput.value = data.date;
      if (dateLabelSpan) dateLabelSpan.textContent = formatShortDate(data.date);
    }
    if (titleEl) titleEl.textContent = data.title || 'Astronomy Picture of the Day';
    if (dateDetailEl) {
      dateDetailEl.innerHTML = `<i class="far fa-calendar mr-2"></i>${data.date || ''}`;
    }
    if (explanationEl) explanationEl.textContent = data.explanation || '';
    if (copyrightEl) {
      copyrightEl.innerHTML = data.copyright
        ? `&copy; ${data.copyright.trim()}`
        : '&copy; NASA / Public Domain';
    }
    if (dateInfoEl) dateInfoEl.textContent = data.date || '';
    if (mediaTypeEl) {
      const mType = data.media_type || 'image';
      mediaTypeEl.textContent = mType.charAt(0).toUpperCase() + mType.slice(1);
    }

    if (data.media_type === 'video' && containerEl) {
      const iframe = document.createElement('iframe');
      iframe.className = 'apod-video-frame w-full h-full border-0';
      iframe.src = data.url;
      iframe.allowFullscreen = true;
      containerEl.prepend(iframe);
    } else if (imageEl) {
      imageEl.src = data.url || data.hdurl || './assets/images/placeholder.webp';
      imageEl.alt = data.title || 'Astronomy Picture of the Day';
      imageEl.onerror = () => {
        imageEl.src = './assets/images/placeholder.webp';
      };
      imageEl.classList.remove('hidden');

      const fullResBtn = containerEl?.querySelector('button');
      if (fullResBtn) {
        fullResBtn.onclick = () => {
          window.open(data.hdurl || data.url, '_blank', 'noopener,noreferrer');
        };
      }
    }
  } catch (err) {
    console.warn('APOD fetch fallback:', err.message);
    if (imageEl) {
      imageEl.src = './assets/images/placeholder.webp';
      imageEl.classList.remove('hidden');
    }
  } finally {
    if (loadingEl) loadingEl.classList.add('hidden');
  }
}

// ============================================
// 3. LAUNCHES (SpaceDevs Launch Library 2 API)
// ============================================
const SPACEDEVS_URL = 'https://ll.thespacedevs.com/2.0.0/launch/upcoming/?limit=10';

function getFavorites(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

function toggleFavorite(key, id, btnEl) {
  const favs = getFavorites(key);
  const idx = favs.indexOf(id);
  if (idx === -1) {
    favs.push(id);
  } else {
    favs.splice(idx, 1);
  }
  localStorage.setItem(key, JSON.stringify(favs));

  const icon = btnEl.querySelector('i');
  if (icon) {
    if (idx === -1) {
      icon.classList.remove('far');
      icon.classList.add('fas', 'text-red-500');
    } else {
      icon.classList.remove('fas', 'text-red-500');
      icon.classList.add('far');
    }
  }
}

function getStatusClasses(abbrev) {
  const code = (abbrev || '').toUpperCase();
  if (code === 'GO' || code === 'SUCCESS') return 'bg-green-500/20 text-green-400';
  if (code === 'TBC') return 'bg-yellow-500/20 text-yellow-400';
  if (code === 'HOLD' || code === 'FAILURE') return 'bg-red-500/20 text-red-400';
  return 'bg-blue-500/20 text-blue-400';
}

function getSolidStatusClasses(abbrev) {
  const code = (abbrev || '').toUpperCase();
  if (code === 'GO' || code === 'SUCCESS') return 'bg-green-500/90 text-white';
  if (code === 'TBC') return 'bg-yellow-500/90 text-white';
  if (code === 'HOLD' || code === 'FAILURE') return 'bg-red-500/90 text-white';
  return 'bg-blue-500/90 text-white';
}

async function initLaunches() {
  const featuredContainer = document.getElementById('featured-launch');
  const gridContainer = document.getElementById('launches-grid');
  const countDesktop = document.getElementById('launches-count');
  const countMobile = document.getElementById('launches-count-mobile');

  if (!featuredContainer || !gridContainer) return;

  try {
    const response = await fetch(SPACEDEVS_URL);
    if (!response.ok) {
      throw new Error(`SpaceDevs API error (${response.status})`);
    }
    const data = await response.json();
    const launches = data.results || [];

    if (launches.length === 0) return;

    if (countDesktop) countDesktop.textContent = `${launches.length} Launches`;
    if (countMobile) countMobile.textContent = `${launches.length}`;

    renderFeaturedLaunch(launches[0], featuredContainer);
    renderLaunchesGrid(launches.slice(1), gridContainer);
  } catch (err) {
    console.warn('Launches fetch fallback:', err.message);
  }
}

function renderFeaturedLaunch(launch, container) {
  const netDate = launch.net ? new Date(launch.net) : new Date();
  const daysLeft = Math.max(0, Math.ceil((netDate - new Date()) / (1000 * 60 * 60 * 24)));
  const launchDateStr = netDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const launchTimeStr =
    netDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'UTC',
    }) + ' UTC';

  const statusAbbrev = launch.status?.abbrev || 'TBD';
  const agency = launch.launch_service_provider?.name || 'Space Agency';
  const rocket = launch.rocket?.configuration?.name || 'Launch Vehicle';
  const location = launch.pad?.name || launch.pad?.location?.name || 'TBD';
  const country = launch.pad?.location?.country_code || 'INTL';
  const description =
    launch.mission?.description ||
    'Upcoming orbital mission tracked via SpaceDevs Launch Library.';
  const imgUrl = launch.image || './assets/images/launch-placeholder.png';

  const favs = getFavorites('cosmos_fav_launches');
  const isFav = favs.includes(launch.id);

  container.innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i>
                Featured Launch
              </span>
              <span class="px-4 py-1.5 ${getStatusClasses(statusAbbrev)} rounded-full text-sm font-semibold">
                ${statusAbbrev}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${launch.name}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i>
                <span>${agency}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i>
                <span>${rocket}</span>
              </div>
            </div>
            <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
              <i class="fas fa-clock text-2xl text-blue-400"></i>
              <div>
                <p class="text-2xl font-bold text-blue-400">${daysLeft}</p>
                <p class="text-xs text-slate-400">Days Until Launch</p>
              </div>
            </div>
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-calendar"></i> Launch Date
                </p>
                <p class="font-semibold">${launchDateStr}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-clock"></i> Launch Time
                </p>
                <p class="font-semibold">${launchTimeStr}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-map-marker-alt"></i> Location
                </p>
                <p class="font-semibold text-sm line-clamp-1">${location}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-globe"></i> Country
                </p>
                <p class="font-semibold">${country}</p>
              </div>
            </div>
            <p class="text-slate-300 leading-relaxed mb-6 line-clamp-3">${description}</p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button id="featured-details-btn" class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i>
              View Full Details
            </button>
            <div class="icons self-end md:self-center">
              <button id="featured-fav-btn" class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="${isFav ? 'fas text-red-500' : 'far'} fa-heart"></i>
              </button>
              <button id="featured-notify-btn" class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="fas fa-bell"></i>
              </button>
            </div>
          </div>
        </div>
        <div class="relative">
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">
            <img src="${imgUrl}" alt="${launch.name}" class="w-full h-full object-cover min-h-[400px]" onerror="this.src='./assets/images/launch-placeholder.png'" />
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('featured-fav-btn')?.addEventListener('click', function () {
    toggleFavorite('cosmos_fav_launches', launch.id, this);
  });

  document.getElementById('featured-details-btn')?.addEventListener('click', () => {
    showLaunchModal(launch);
  });

  document.getElementById('featured-notify-btn')?.addEventListener('click', function () {
    this.classList.toggle('bg-blue-500');
    this.classList.toggle('bg-slate-700');
  });
}

function renderLaunchesGrid(launches, container) {
  const favs = getFavorites('cosmos_fav_launches');

  container.innerHTML = launches
    .map((launch) => {
      const netDate = launch.net ? new Date(launch.net) : new Date();
      const dateStr = netDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });
      const timeStr =
        netDate.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: 'UTC',
        }) + ' UTC';

      const statusAbbrev = launch.status?.abbrev || 'TBD';
      const agency = launch.launch_service_provider?.name || 'Space Agency';
      const rocket = launch.rocket?.configuration?.name || 'Rocket';
      const location = launch.pad?.location?.name || launch.pad?.name || 'TBD';
      const imgUrl = launch.image || './assets/images/launch-placeholder.png';
      const isFav = favs.includes(launch.id);

      return `
        <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer launch-card" data-launch-id="${launch.id}">
          <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
            <img src="${imgUrl}" alt="${launch.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" onerror="this.src='./assets/images/launch-placeholder.png'" />
            <div class="absolute top-3 right-3">
              <span class="px-3 py-1 ${getSolidStatusClasses(statusAbbrev)} backdrop-blur-sm rounded-full text-xs font-semibold">
                ${statusAbbrev}
              </span>
            </div>
          </div>
          <div class="p-5">
            <div class="mb-3">
              <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
                ${launch.name}
              </h4>
              <p class="text-sm text-slate-400 flex items-center gap-2">
                <i class="fas fa-building text-xs"></i>
                ${agency}
              </p>
            </div>
            <div class="space-y-2 mb-4">
              <div class="flex items-center gap-2 text-sm">
                <i class="fas fa-calendar text-slate-500 w-4"></i>
                <span class="text-slate-300">${dateStr}</span>
              </div>
              <div class="flex items-center gap-2 text-sm">
                <i class="fas fa-clock text-slate-500 w-4"></i>
                <span class="text-slate-300">${timeStr}</span>
              </div>
              <div class="flex items-center gap-2 text-sm">
                <i class="fas fa-rocket text-slate-500 w-4"></i>
                <span class="text-slate-300">${rocket}</span>
              </div>
              <div class="flex items-center gap-2 text-sm">
                <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                <span class="text-slate-300 line-clamp-1">${location}</span>
              </div>
            </div>
            <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
              <button class="launch-details-btn flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
                Details
              </button>
              <button class="launch-fav-btn px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
                <i class="${isFav ? 'fas text-red-500' : 'far'} fa-heart"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  launches.forEach((launch) => {
    const card = container.querySelector(`.launch-card[data-launch-id="${launch.id}"]`);
    if (!card) return;

    card.querySelector('.launch-details-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      showLaunchModal(launch);
    });

    card.querySelector('.launch-fav-btn')?.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleFavorite('cosmos_fav_launches', launch.id, this);
    });
  });
}

function showLaunchModal(launch) {
  const existing = document.getElementById('launch-detail-modal');
  if (existing) existing.remove();

  const netDate = launch.net ? new Date(launch.net).toUTCString() : 'TBD';
  const modal = document.createElement('div');
  modal.id = 'launch-detail-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4';
  modal.innerHTML = `
    <div class="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 relative shadow-2xl">
      <button id="close-launch-modal" class="absolute top-4 right-4 w-9 h-9 bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center justify-center text-slate-300">
        <i class="fas fa-times"></i>
      </button>
      <span class="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold">${launch.status?.name || 'Upcoming'}</span>
      <h3 class="text-xl font-bold mt-3 mb-2">${launch.name}</h3>
      <p class="text-sm text-slate-400 mb-4">${launch.launch_service_provider?.name || ''} &bull; ${launch.rocket?.configuration?.full_name || launch.rocket?.configuration?.name || ''}</p>
      <p class="text-sm text-slate-300 leading-relaxed mb-4">${launch.mission?.description || 'No mission description available yet.'}</p>
      <div class="space-y-2 text-sm bg-slate-800/60 rounded-xl p-4">
        <div class="flex justify-between"><span class="text-slate-400">NET (UTC):</span><span class="font-medium">${netDate}</span></div>
        <div class="flex justify-between"><span class="text-slate-400">Pad:</span><span class="font-medium">${launch.pad?.name || 'TBD'}</span></div>
        <div class="flex justify-between"><span class="text-slate-400">Orbit:</span><span class="font-medium">${launch.mission?.orbit?.name || 'TBD'}</span></div>
      </div>
    </div>
  `;

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('#close-launch-modal')) {
      modal.remove();
    }
  });

  document.body.appendChild(modal);
}

// ============================================
// 4. PLANETS (Solar System OpenData API + Fallback)
// ============================================
const PLANETS_ORDER = [
  'uranus',
  'neptune',
  'jupiter',
  'mars',
  'mercury',
  'saturn',
  'earth',
  'venus',
];

const PLANETS_DATA = {
  mercury: {
    name: 'Mercury',
    au: '0.39 AU',
    color: '#eab308',
    image: './assets/images/mercury.png',
    description:
      'Mercury is the smallest planet in the Solar System and the closest to the Sun. Its orbit around the Sun takes 87.97 Earth days, the shortest of all the Sun\'s planets.',
    distance: '57.9M km',
    radius: '2,439.7 km',
    mass: '3.3011 × 10^23 kg',
    density: '5.43 g/cm³',
    orbitalPeriod: '87.97 days',
    rotation: '1,407.6 hours',
    moons: '0',
    gravity: '3.7 m/s²',
    discoverer: 'Known since antiquity',
    discoveryDate: 'Ancient times',
    bodyType: 'Planet',
    volume: '6.083 × 10^10 km³',
    perihelion: '46.0M km',
    aphelion: '69.8M km',
    eccentricity: '0.2056',
    inclination: '7.00°',
    axialTilt: '0.03°',
    temp: '167°C',
    escape: '4.25 km/s',
    facts: [
      'Closest planet to the Sun',
      'Has no natural moons or rings',
      'Extreme temperature swings from -180°C to 430°C',
      'One solar day lasts 176 Earth days',
    ],
  },
  venus: {
    name: 'Venus',
    au: '0.72 AU',
    color: '#f97316',
    image: './assets/images/venus.png',
    description:
      'Venus is the second planet from the Sun and is Earth\'s closest planetary neighbor. It has a thick, toxic atmosphere filled with carbon dioxide and clouds of sulfuric acid.',
    distance: '108.2M km',
    radius: '6,051.8 km',
    mass: '4.8675 × 10^24 kg',
    density: '5.24 g/cm³',
    orbitalPeriod: '224.70 days',
    rotation: '-5,832.5 hours',
    moons: '0',
    gravity: '8.87 m/s²',
    discoverer: 'Known since antiquity',
    discoveryDate: 'Ancient times',
    bodyType: 'Planet',
    volume: '9.2843 × 10^11 km³',
    perihelion: '107.5M km',
    aphelion: '108.9M km',
    eccentricity: '0.0067',
    inclination: '3.39°',
    axialTilt: '177.36°',
    temp: '464°C',
    escape: '10.36 km/s',
    facts: [
      'Hottest planet in our Solar System',
      'Spins backwards compared to most planets',
      'A day on Venus is longer than its year',
      'Brightest natural object in the night sky after the Moon',
    ],
  },
  earth: {
    name: 'Earth',
    au: '1.00 AU',
    color: '#3b82f6',
    image: './assets/images/earth.png',
    description:
      'Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth\'s surface is land consisting of continents and islands. The remaining 71% is covered with water.',
    distance: '149.6M km',
    radius: '6,371.0 km',
    mass: '5.9724 × 10^24 kg',
    density: '5.51 g/cm³',
    orbitalPeriod: '365.25 days',
    rotation: '23.93 hours',
    moons: '1',
    gravity: '9.80 m/s²',
    discoverer: 'Known since antiquity',
    discoveryDate: 'Ancient times',
    bodyType: 'Planet',
    volume: '1.08321 × 10^12 km³',
    perihelion: '147.1M km',
    aphelion: '152.1M km',
    eccentricity: '0.0167',
    inclination: '0.00°',
    axialTilt: '23.44°',
    temp: '15°C',
    escape: '11.2 km/s',
    facts: [
      'Only known planet with liquid water on surface',
      'Atmosphere contains 78% nitrogen and 21% oxygen',
      'Magnetic field protects from solar wind',
      'Formed approximately 4.54 billion years ago',
    ],
  },
  mars: {
    name: 'Mars',
    au: '1.52 AU',
    color: '#ef4444',
    image: './assets/images/mars.png',
    description:
      'Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System. Often called the "Red Planet" due to iron oxide prevalent on its surface.',
    distance: '227.9M km',
    radius: '3,389.5 km',
    mass: '6.4171 × 10^23 kg',
    density: '3.93 g/cm³',
    orbitalPeriod: '686.98 days',
    rotation: '24.62 hours',
    moons: '2',
    gravity: '3.71 m/s²',
    discoverer: 'Known since antiquity',
    discoveryDate: 'Ancient times',
    bodyType: 'Planet',
    volume: '1.6318 × 10^11 km³',
    perihelion: '206.7M km',
    aphelion: '249.2M km',
    eccentricity: '0.0934',
    inclination: '1.85°',
    axialTilt: '25.19°',
    temp: '-65°C',
    escape: '5.03 km/s',
    facts: [
      'Home to Olympus Mons, tallest volcano in Solar System',
      'Has two small moons: Phobos and Deimos',
      'A Martian day (sol) is 24 hours 37 minutes',
      'Evidence of ancient river valleys and lakebeds',
    ],
  },
  jupiter: {
    name: 'Jupiter',
    au: '5.20 AU',
    color: '#fb923c',
    image: './assets/images/jupiter.png',
    description:
      'Jupiter is the fifth planet from the Sun and the largest in the Solar System. It is a gas giant with a mass more than two and a half times that of all the other planets combined.',
    distance: '778.5M km',
    radius: '69,911 km',
    mass: '1.8982 × 10^27 kg',
    density: '1.33 g/cm³',
    orbitalPeriod: '11.86 years',
    rotation: '9.93 hours',
    moons: '95',
    gravity: '24.79 m/s²',
    discoverer: 'Known since antiquity',
    discoveryDate: 'Ancient times',
    bodyType: 'Planet',
    volume: '1.4313 × 10^15 km³',
    perihelion: '740.5M km',
    aphelion: '816.6M km',
    eccentricity: '0.0489',
    inclination: '1.31°',
    axialTilt: '3.13°',
    temp: '-110°C',
    escape: '59.5 km/s',
    facts: [
      'Largest planet in our Solar System',
      'The Great Red Spot is a storm larger than Earth',
      'Fastest spinning planet (under 10 hours per day)',
      'Has faint rings and four large Galilean moons',
    ],
  },
  saturn: {
    name: 'Saturn',
    au: '9.54 AU',
    color: '#facc15',
    image: './assets/images/saturn.png',
    description:
      'Saturn is the sixth planet from the Sun and the second-largest in the Solar System, adorned with a dazzling, complex system of icy rings.',
    distance: '1,426.7M km',
    radius: '58,232 km',
    mass: '5.6834 × 10^26 kg',
    density: '0.69 g/cm³',
    orbitalPeriod: '29.45 years',
    rotation: '10.7 hours',
    moons: '146',
    gravity: '10.44 m/s²',
    discoverer: 'Known since antiquity',
    discoveryDate: 'Ancient times',
    bodyType: 'Planet',
    volume: '8.2713 × 10^14 km³',
    perihelion: '1,352.6M km',
    aphelion: '1,514.5M km',
    eccentricity: '0.0565',
    inclination: '2.49°',
    axialTilt: '26.73°',
    temp: '-140°C',
    escape: '35.5 km/s',
    facts: [
      'Most extensive and bright ring system of any planet',
      'Less dense than liquid water (0.69 g/cm³)',
      'Has the most moons in the Solar System',
      'Titan, its largest moon, has a thick atmosphere',
    ],
  },
  uranus: {
    name: 'Uranus',
    au: '19.19 AU',
    color: '#06b6d4',
    image: './assets/images/uranus.png',
    description:
      'Uranus is the seventh planet from the Sun and an ice giant. It has the third-largest planetary radius and rotates on its side with an axial tilt of nearly 98 degrees.',
    distance: '2,870.7M km',
    radius: '25,362 km',
    mass: '8.6810 × 10^25 kg',
    density: '1.27 g/cm³',
    orbitalPeriod: '84.02 years',
    rotation: '-17.24 hours',
    moons: '28',
    gravity: '8.69 m/s²',
    discoverer: 'William Herschel',
    discoveryDate: '1781',
    bodyType: 'Planet',
    volume: '6.833 × 10^13 km³',
    perihelion: '2,741.3M km',
    aphelion: '3,003.6M km',
    eccentricity: '0.0472',
    inclination: '0.77°',
    axialTilt: '97.77°',
    temp: '-195°C',
    escape: '21.3 km/s',
    facts: [
      'First planet discovered using a telescope (1781)',
      'Rotates on its side with a 97.77° axial tilt',
      'Coldest planetary atmosphere in the Solar System',
      'Methane in the upper atmosphere gives it a cyan color',
    ],
  },
  neptune: {
    name: 'Neptune',
    au: '30.07 AU',
    color: '#2563eb',
    image: './assets/images/neptune.png',
    description:
      'Neptune is the eighth and farthest known planet from the Sun. It is the densest giant planet and is whipped by supersonic winds reaching over 2,000 km/h.',
    distance: '4,498.4M km',
    radius: '24,622 km',
    mass: '1.02413 × 10^26 kg',
    density: '1.64 g/cm³',
    orbitalPeriod: '164.8 years',
    rotation: '16.11 hours',
    moons: '16',
    gravity: '11.15 m/s²',
    discoverer: 'Urbain Le Verrier & Johann Galle',
    discoveryDate: '1846',
    bodyType: 'Planet',
    volume: '6.254 × 10^13 km³',
    perihelion: '4,444.5M km',
    aphelion: '4,545.7M km',
    eccentricity: '0.0086',
    inclination: '1.77°',
    axialTilt: '28.32°',
    temp: '-200°C',
    escape: '23.5 km/s',
    facts: [
      'First planet found by mathematical prediction',
      'Strongest sustained winds in the Solar System',
      'Takes 164.8 Earth years to orbit the Sun once',
      'Its largest moon Triton orbits in the opposite direction',
    ],
  },
};

function renderPlanetsGrid(orderKeys) {
  const grid = document.getElementById('planets-grid');
  if (!grid) return;

  grid.innerHTML = orderKeys
    .filter((k) => PLANETS_DATA[k])
    .map((key) => {
      const p = PLANETS_DATA[key];
      return `
        <div
          class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group"
          data-planet-id="${key}"
          style="--planet-color: ${p.color}"
          onmouseover="this.style.borderColor='${p.color}80'"
          onmouseout="this.style.borderColor='#334155'"
        >
          <div class="relative mb-3 h-24 flex items-center justify-center">
            <img
              class="w-20 h-20 object-contain group-hover:scale-110 transition-transform"
              src="${p.image}"
              alt="${p.name}"
            />
          </div>
          <h4 class="font-semibold text-center text-sm">${p.name}</h4>
          <p class="text-xs text-slate-400 text-center">${p.au}</p>
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll('.planet-card[data-planet-id]').forEach((card) => {
    card.addEventListener('click', () => {
      selectPlanet(card.dataset.planetId);
    });
  });
}

async function initPlanets() {
  renderPlanetsGrid(PLANETS_ORDER);

  // Attempt live enrichment from Solar System OpenData API
  try {
    const res = await fetch(
      'https://api.le-systeme-solaire.net/rest/bodies/?filter[]=isPlanet,eq,true'
    );
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.bodies) && json.bodies.length > 0) {
        const apiOrder = [];
        json.bodies.forEach((body) => {
          const key = (body.englishName || body.id || '').toLowerCase();
          if (PLANETS_DATA[key]) {
            apiOrder.push(key);
            const p = PLANETS_DATA[key];
            if (body.semimajorAxis) {
              p.au = `${(body.semimajorAxis / 149597870.7).toFixed(2)} AU`;
              p.distance = `${(body.semimajorAxis / 1e6).toFixed(1)}M km`;
            }
            if (body.meanRadius) {
              p.radius = `${body.meanRadius.toLocaleString('en-US', { maximumFractionDigits: 1 })} km`;
            }
            if (body.mass?.massValue && body.mass?.massExponent !== undefined) {
              p.mass = `${body.mass.massValue} × 10^${body.mass.massExponent} kg`;
            }
            if (body.vol?.volValue && body.vol?.volExponent !== undefined) {
              p.volume = `${body.vol.volValue} × 10^${body.vol.volExponent} km³`;
            }
            if (body.density) p.density = `${body.density.toFixed(2)} g/cm³`;
            if (body.gravity) p.gravity = `${body.gravity.toFixed(2)} m/s²`;
            if (body.sideralOrbit) {
              p.orbitalPeriod =
                body.sideralOrbit > 730
                  ? `${(body.sideralOrbit / 365.25).toFixed(2)} years`
                  : `${body.sideralOrbit.toFixed(2)} days`;
            }
            if (body.sideralRotation) p.rotation = `${body.sideralRotation.toFixed(2)} hours`;
            if (Array.isArray(body.moons)) {
              p.moons = `${body.moons.length}`;
            } else if (body.moons === null) {
              p.moons = '0';
            }
            if (body.discoveredBy) p.discoverer = body.discoveredBy;
            if (body.discoveryDate) p.discoveryDate = body.discoveryDate;
            if (body.perihelion) p.perihelion = `${(body.perihelion / 1e6).toFixed(1)}M km`;
            if (body.aphelion) p.aphelion = `${(body.aphelion / 1e6).toFixed(1)}M km`;
            if (body.eccentricity !== undefined) p.eccentricity = String(body.eccentricity);
            if (body.inclination !== undefined) p.inclination = `${body.inclination.toFixed(2)}°`;
            if (body.axialTilt !== undefined) p.axialTilt = `${body.axialTilt.toFixed(2)}°`;
            if (body.avgTemp) p.temp = `${Math.round(body.avgTemp - 273.15)}°C`;
            if (body.escape) p.escape = `${(body.escape / 1000).toFixed(2)} km/s`;
          }
        });
        if (apiOrder.length > 0) {
          renderPlanetsGrid(apiOrder);
        }
      }
    }
  } catch {
    // Fallback dataset already rendered
  }

  selectPlanet('earth');
}

function selectPlanet(planetId) {
  const data = PLANETS_DATA[planetId];
  if (!data) return;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  const imgEl = document.getElementById('planet-detail-image');
  if (imgEl) {
    imgEl.src = data.image;
    imgEl.alt = `${data.name} planet`;
  }

  setText('planet-detail-name', data.name);
  setText('planet-detail-description', data.description);
  setText('planet-distance', data.distance);
  setText('planet-radius', data.radius);
  setText('planet-mass', data.mass);
  setText('planet-density', data.density);
  setText('planet-orbital-period', data.orbitalPeriod);
  setText('planet-rotation', data.rotation);
  setText('planet-moons', data.moons);
  setText('planet-gravity', data.gravity);
  setText('planet-discoverer', data.discoverer);
  setText('planet-discovery-date', data.discoveryDate);
  setText('planet-body-type', data.bodyType);
  setText('planet-volume', data.volume);
  setText('planet-perihelion', data.perihelion);
  setText('planet-aphelion', data.aphelion);
  setText('planet-eccentricity', data.eccentricity);
  setText('planet-inclination', data.inclination);
  setText('planet-axial-tilt', data.axialTilt);
  setText('planet-temp', data.temp);
  setText('planet-escape', data.escape);

  const factsEl = document.getElementById('planet-facts');
  if (factsEl && Array.isArray(data.facts)) {
    factsEl.innerHTML = data.facts
      .map(
        (fact) => `
          <li class="flex items-start">
            <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
            <span class="text-slate-300">${fact}</span>
          </li>
        `
      )
      .join('');
  }
}