// Mobile hamburger menu
const hamburger = document.getElementById('nav-hamburger');
const mobileMenu = document.getElementById('mobile-menu');

function openMobileMenu() {
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
}

if (hamburger) {
    hamburger.addEventListener('click', () => {
        const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
        isOpen ? closeMobileMenu() : openMobileMenu();
    });
}

document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
});

// Active nav link via IntersectionObserver
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('nav ul li a');
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navLinks.forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`);
            });
        }
    });
}, { threshold: 0.35 });
sections.forEach(s => sectionObserver.observe(s));

// Nav: transparent → solid on scroll
const header = document.getElementById('navbar');
const ctaFloat = document.getElementById('cta-float');
window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 80);

    // Show floating CTA after scrolling past hero, hide when contact section is in view
    const hero = document.getElementById('home');
    const contact = document.getElementById('contact');
    const pastHero = window.scrollY > (hero ? hero.offsetHeight * 0.8 : 400);
    const atContact = contact ? contact.getBoundingClientRect().top < window.innerHeight * 0.6 : false;
    if (ctaFloat) ctaFloat.classList.toggle('visible', pastHero && !atContact);
});

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
});

// Scroll reveal with staggered children
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.classList.contains('reveal-child')) {
            const siblings = Array.from(el.parentElement.querySelectorAll('.reveal-child'));
            const idx = siblings.indexOf(el);
            el.style.transitionDelay = `${Math.min(idx * 0.08, 0.4)}s`;
        }
        el.classList.add('visible');
        revealObserver.unobserve(el);
    });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal, .reveal-child').forEach(el => revealObserver.observe(el));

document.querySelectorAll('.skill-category-card li').forEach(li =>
    li.style.setProperty('--i', Array.prototype.indexOf.call(li.parentElement.children, li)));

// Hero screenshot wall: 32 thumbs in assets/hero-wall, 8 per column, each column's set doubled for a seamless loop
const heroWall = document.querySelector('.hero-wall');
if (heroWall) {
    for (let c = 0; c < 4; c++) {
        let imgs = '';
        for (let i = 0; i < 8; i++) {
            const n = String(c * 8 + i + 1).padStart(2, '0');
            imgs += `<img src="assets/hero-wall/${n}.webp" alt="" width="260" height="491" decoding="async">`;
        }
        heroWall.insertAdjacentHTML('beforeend', `<div class="wall-col"><div class="wall-track">${imgs}${imgs}</div></div>`);
    }
}

// Current job length, counted like LinkedIn (start and current month both included)
document.querySelectorAll('.job-length[data-start]').forEach(el => {
    const [y, m] = el.dataset.start.split('-').map(Number);
    const now = new Date();
    const months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m) + 1;
    const yrs = Math.floor(months / 12), mos = months % 12;
    el.textContent = [yrs && `${yrs} yr${yrs > 1 ? 's' : ''}`, mos && `${mos} mo${mos > 1 ? 's' : ''}`].filter(Boolean).join(' ');
});

// Lazy-load project card backgrounds
const bgObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const bg = entry.target;
        const src = bg.dataset.bg;
        if (src) bg.style.setProperty('--bg', `url('${src}')`);
        bgObserver.unobserve(bg);
    });
}, { rootMargin: '200px' });
document.querySelectorAll('.project-bg[data-bg]').forEach(el => bgObserver.observe(el));

// Section heading particle VFX
function spawnHeadingParticles(heading) {
    const w = heading.offsetWidth;
    const h = heading.offsetHeight;
    const cx = w / 2;

    for (let i = 0; i < 14; i++) {
        const p = document.createElement('span');
        p.className = 'heading-particle';

        const size   = 3 + Math.random() * 4;
        const startX = cx + (Math.random() - 0.5) * Math.min(w * 0.65, 380);
        const startY = h / 2 + (Math.random() - 0.5) * h * 0.5;
        const angle  = Math.random() * 2 * Math.PI;
        const dist   = 30 + Math.random() * 70;
        const tx     = (Math.cos(angle) * dist).toFixed(1);
        const ty     = (Math.sin(angle) * dist - 15).toFixed(1);
        const dur    = (0.8 + Math.random() * 0.9).toFixed(2);
        const delay  = (Math.random() * 0.4).toFixed(2);

        p.style.width  = size + 'px';
        p.style.height = size + 'px';
        p.style.left   = startX + 'px';
        p.style.top    = startY + 'px';
        p.style.setProperty('--hp-x',     tx + 'px');
        p.style.setProperty('--hp-y',     ty + 'px');
        p.style.setProperty('--hp-dur',   dur + 's');
        p.style.setProperty('--hp-delay', delay + 's');

        heading.appendChild(p);
        setTimeout(() => p.remove(), (+dur + +delay + 0.2) * 1000);
    }
}

const headingIntervals = [];

const headingObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        spawnHeadingParticles(el);
        const id = setInterval(() => {
            if (!document.contains(el)) { clearInterval(id); return; }
            spawnHeadingParticles(el);
        }, 2400);
        headingIntervals.push(id);
        headingObserver.unobserve(el);
    });
}, { threshold: 0.2 });

document.addEventListener('visibilitychange', () => {
    if (document.hidden) headingIntervals.forEach(clearInterval);
});

document.querySelectorAll('.section-heading').forEach(h => headingObserver.observe(h));


// Project Modal
const projectData = {
    'singing-cats': {
        title: 'Duet Cats: Idle Gacha',
        image: 'assets/singing-cats.webp',
        tags: ['Unity', 'C#', 'Music', 'Mobile'],
        desc: 'An idle gacha music game featuring adorable singing cats. Collect and evolve cats, build your band, and create harmonious melodies.',
        screenshots: [
            'assets/screens/edcg-ss/1.png',
            'assets/screens/edcg-ss/2.png',
            'assets/screens/edcg-ss/3.png',
            'assets/screens/edcg-ss/4.png',
            'assets/screens/edcg-ss/5.png',
            'assets/screens/edcg-ss/6.png',
            'assets/screens/edcg-ss/7.png',
        ],
        links: [
            { label: '<i class="fab fa-google-play"></i> Google Play', url: 'https://play.google.com/store/apps/details?id=com.echo.duetcatsgacha&hl=en', cls: 'link-play' },
            { label: '<i class="fab fa-apple"></i> App Store', url: 'https://apps.apple.com/vn/app/the-singing-cats-idle-gacha/id6742020927?l=vi', cls: 'link-apple' }
        ]
    },
    'word-music': {
        title: 'Word Music: Puzzle Melody',
        image: 'assets/word-music-icon.webp',
        tags: ['Unity', 'C#', 'Music', 'Puzzle', 'Mobile'],
        desc: 'A musical word puzzle game where solving letter challenges unlocks melodic rewards. Blend vocabulary and rhythm in a unique mobile experience.',
        screenshots: [
            'assets/screens/ncwom-ss/1.webp',
            'assets/screens/ncwom-ss/2.webp',
            'assets/screens/ncwom-ss/3.webp',
        ],
        links: [
            { label: '<i class="fab fa-google-play"></i> Google Play', url: 'https://play.google.com/store/apps/details?id=com.core.wordmusic', cls: 'link-play' },
            { label: '<i class="fab fa-apple"></i> App Store', url: 'https://apps.apple.com/us/app/word-puzzle-music/id6751626442', cls: 'link-apple' }
        ]
    },
    'hexa-block': {
        title: 'Hexa Block Away: Melody Puzzle',
        image: 'assets/hexa-game-icon.webp',
        tags: ['Unity', 'C#', 'Music', 'Puzzle', 'Mobile'],
        desc: 'A relaxing hexagonal block puzzle game where clearing stages unlocks musical pieces. Satisfying mechanics paired with a melodic soundtrack.',
        screenshots: [
            'assets/screens/nchm-ss/1.webp',
            'assets/screens/nchm-ss/2.webp',
            'assets/screens/nchm-ss/3.webp',
            'assets/screens/nchm-ss/4.webp',
        ],
        links: [
            { label: '<i class="fab fa-google-play"></i> Google Play', url: 'https://play.google.com/store/apps/details?id=com.ngd.hexamusic', cls: 'link-play' },
            { label: '<i class="fab fa-apple"></i> App Store', url: 'https://apps.apple.com/us/app/hexa-block-away-melody-puzzle/id6755384175', cls: 'link-apple' }
        ]
    },
    'tap-music': {
        title: 'Tap Music Gallery',
        image: 'assets/tap-music-icon.webp',
        tags: ['Unity', 'C#', 'Music', 'Puzzle', 'Mobile'],
        desc: 'A tap-based music gallery game where players uncover artwork and melodies through rhythm-driven tapping challenges.',
        screenshots: [
            'assets/screens/nct-ss/1.webp',
            'assets/screens/nct-ss/2.webp',
            'assets/screens/nct-ss/3.webp',
            'assets/screens/nct-ss/4.webp',
        ],
        links: [
            { label: '<i class="fab fa-google-play"></i> Google Play', url: 'https://play.google.com/store/apps/details?id=com.ngd.tapmusic', cls: 'link-play' },
            { label: '<i class="fab fa-apple"></i> App Store', url: 'https://apps.apple.com/app/tap-music-gallery/id6752386492', cls: 'link-apple' }
        ]
    },
    'jewel-sort': {
        title: 'Jewel Sort: Color Melody',
        image: 'assets/jewel-sort-icon.webp',
        tags: ['Unity', 'C#', 'Music', 'Puzzle', 'Mobile'],
        desc: 'A relaxing gem-sorting puzzle where every correct placement restores a piece of artwork and layers a new instrument into the soundtrack.',
        screenshots: [
            'assets/screens/ncjs-ss/1.webp',
            'assets/screens/ncjs-ss/2.webp',
            'assets/screens/ncjs-ss/3.webp',
            'assets/screens/ncjs-ss/4.webp',
            'assets/screens/ncjs-ss/5.webp',
        ],
        links: [
            { label: '<i class="fab fa-google-play"></i> Google Play', url: 'https://play.google.com/store/apps/details?id=com.ngd.sortmusic', cls: 'link-play' }
        ]
    },
    'heroic-defense': {
        title: 'Heroic Defense',
        image: 'assets/heroic-defense.webp',
        tags: ['Unity', 'C#', 'Tower Defense', 'Mobile'],
        desc: 'A strategic tower defense game where heroes defend against endless waves of enemies. Features hero upgrades, multiple tower types, and escalating difficulty.',
        screenshots: [
            'assets/screens/hd-ss/1.webp',
            'assets/screens/hd-ss/2.webp',
            'assets/screens/hd-ss/3.webp',
            'assets/screens/hd-ss/4.webp',
            'assets/screens/hd-ss/5.webp',
        ],
        links: [
            { label: '<i class="fab fa-google-play"></i> Google Play', url: 'https://play.google.com/store/apps/details?id=com.hd.heroic.defense&hl=en', cls: 'link-play' },
            { label: '<i class="fab fa-apple"></i> App Store', url: 'https://apps.apple.com/ca/app/heroic-defense/id6742034673?uo=2', cls: 'link-apple' }
        ]
    },
    'planet-extinction': {
        title: 'Planet Extinction',
        image: 'assets/planet-extinction.webp',
        tags: ['Unity', 'C#', 'Arcade', 'Shooter', 'Mobile'],
        desc: 'In Planet Extinction, you are neither a hero nor a villain but a being with absolute power to destroy everything. Obliterate planets across the vastness of space—just you and the planets awaiting their inevitable destruction. Explore the beauty of the cosmos before you reduce it to cosmic dust! Features complete annihilation of every planet, an ultimate arsenal of destruction including cosmic energy, devastating lasers, and massive explosions.',
        screenshots: [
            'assets/screens/pe-ss/1.webp',
            'assets/screens/pe-ss/2.webp',
            'assets/screens/pe-ss/3.webp',
            'assets/screens/pe-ss/4.webp',
        ],
        links: [
            { label: '<i class="fab fa-google-play"></i> Google Play', url: 'https://play.google.com/store/apps/details?id=com.pex.planet.extinction&hl=en', cls: 'link-play' }
        ]
    },
    'ball-destroy': {
        title: 'Ball Destroy',
        image: 'assets/ball-destroy.webp',
        tags: ['Unity', 'C#', 'Arcade', 'Casual', 'Mobile'],
        desc: 'Command a legendary race of monsters wielding fire, wind, and lightning to defend the planet from a never-ending storm of meteors. Channel elemental fury—each breath has its own destructive power. Time your attacks perfectly to decimate meteors before they reach the earth.',
        screenshots: [
            'assets/screens/bd-ss/1.webp',
            'assets/screens/bd-ss/2.webp',
            'assets/screens/bd-ss/3.webp',
            'assets/screens/bd-ss/4.webp',
            'assets/screens/bd-ss/5.webp',
        ],
        links: [
            { label: '<i class="fab fa-google-play"></i> Google Play', url: 'https://play.google.com/store/apps/details?id=game.bb.ball.blast&hl=en', cls: 'link-play' }
        ]
    },
    'mimiland': {
        title: 'Mimiland',
        image: 'assets/mimiland.webp',
        tags: ['Unity', 'C#', 'Social Sim', 'Mobile'],
        desc: 'An MMORPG adventure combining a rich virtual world with Vietnam\'s vibrant youth community. Explore countless mini-games and community-created content, customize cosplay avatars to transform into any character you dream of, and connect with a lively social network in a colorful virtual world.',
        screenshots: [
            'assets/screens/mml-ss/1.webp',
            'assets/screens/mml-ss/2.webp',
            'assets/screens/mml-ss/3.webp',
            'assets/screens/mml-ss/4.webp',
            'assets/screens/mml-ss/5.webp',
            'assets/screens/mml-ss/6.webp',
            'assets/screens/mml-ss/7.webp',
        ],
        links: [
            { label: '<i class="fab fa-google-play"></i> Google Play', url: 'https://play.google.com/store/apps/details?id=com.games.city.mimiland&hl=vi', cls: 'link-play' },
            { label: '<i class="fab fa-apple"></i> App Store', url: 'https://apps.apple.com/vn/app/mimiland/id1660327908', cls: 'link-apple' }
        ]
    },
    'the-swordman': {
        title: 'The Swordman',
        image: 'assets/the-swordman.webp',
        tags: ['Unity', 'C#', '3D', 'Action', 'Combat'],
        desc: 'Personal project built for a game dev course — a 3D RPG demo where I tackled systems I\'d always wanted to build: inventory, NPC interactions, dialog system, a safe hub area, combat, and a boss fight. My first full attempt at an RPG foundation in Unity.',
        screenshots: [],
        links: [
            { label: '<i class="fab fa-youtube"></i> Watch Gameplay', url: 'https://youtu.be/utRvn2S_-P8', cls: 'link-youtube' }
        ]
    },
    'the-wanderer': {
        title: 'The Wanderer',
        image: 'assets/the-wanderer.webp',
        tags: ['Unity', 'C#', '2D', 'Platformer', 'Action'],
        desc: 'Personal project for a game dev course — a 2D platformer with NPC interactions, dialog system, enemy encounters, combo-chain combat, and a boss fight. Built to push further than The Swordman into a complete side-scrolling action experience.',
        screenshots: [],
        links: [
            { label: '<i class="fas fa-gamepad"></i> Play on itch.io', url: 'https://viridienne.itch.io/the-wanderer', cls: 'link-itch' }
        ]
    }
};

// Prefetch images on card hover so modal opens instantly
document.querySelectorAll('.project-card[data-project]').forEach(card => {
    card.addEventListener('mouseenter', () => {
        const data = projectData[card.dataset.project];
        if (!data) return;
        new Image().src = data.image;
        (data.screenshots || []).forEach(url => new Image().src = url);
    }, { once: true });
});

const _modal        = document.getElementById('project-modal');
const _modalImage   = document.getElementById('modal-image');
const _modalTitle   = document.getElementById('modal-title');
const _modalDesc    = document.getElementById('modal-desc');
const _modalTags    = document.getElementById('modal-tags');
const _modalScreens = document.getElementById('modal-screenshots');
const _modalLinks   = document.getElementById('modal-links');

function openProjectModal(id) {
    const data = projectData[id];
    if (!data) return;

    // Hero image: show shimmer skeleton, swap in once loaded
    _modalImage.style.backgroundImage = '';
    const heroImg = new Image();
    heroImg.src = data.image;
    if (heroImg.complete) {
        _modalImage.style.backgroundImage = `url('${data.image}')`;
        _modalImage.classList.remove('loading');
    } else {
        _modalImage.classList.add('loading');
        heroImg.onload = () => {
            _modalImage.style.backgroundImage = `url('${data.image}')`;
            _modalImage.classList.remove('loading');
        };
    }

    _modalTitle.textContent = data.title;
    _modalDesc.textContent = data.desc;
    _modalTags.innerHTML = data.tags.map(t => `<span>${t}</span>`).join('');

    if (data.screenshots && data.screenshots.length > 0) {
        // Render skeleton placeholders, swap each out as its image loads
        const strip = document.createElement('div');
        strip.className = 'modal-screenshots-strip';
        const skeletons = data.screenshots.map(() => {
            const s = document.createElement('div');
            s.className = 'screenshot-skeleton';
            return s;
        });
        skeletons.forEach(s => strip.appendChild(s));

        _modalScreens.innerHTML = '<p class="modal-screenshots-label">// Screenshots</p>';
        _modalScreens.appendChild(strip);
        _modalScreens.style.display = '';

        data.screenshots.forEach((url, i) => {
            const img = new Image();
            img.alt = `${data.title} screenshot`;
            img.src = url;
            const swap = () => {
                if (skeletons[i].parentNode === strip) strip.replaceChild(img, skeletons[i]);
                requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add('loaded')));
            };
            if (img.complete) { swap(); } else { img.onload = swap; }
        });
    } else {
        _modalScreens.innerHTML = '';
        _modalScreens.style.display = 'none';
    }

    _modalLinks.innerHTML = data.links.map(l =>
        `<a href="${l.url}" target="_blank" class="${l.cls}">${l.label}</a>`
    ).join('');

    _modal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeProjectModal(event) {
    if (event && event.target !== _modal) return;
    _modal.classList.remove('open');
    document.body.style.overflow = '';
}


document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        _modal.classList.remove('open');
        document.body.style.overflow = '';
    }
});

// Count-up animation for stat numbers
const countUpObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        countUpObserver.unobserve(el);
        if (reduceMotion) { el.textContent = target + suffix; return; }
        const duration = 1200;
        const start = performance.now();

        function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number[data-count]').forEach(el => countUpObserver.observe(el));

// Contact form
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        // No backend on GitHub Pages: hand the message to the visitor's mail app.
        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const message = document.getElementById('contact-message').value.trim();
        const subject = encodeURIComponent(`Portfolio contact from ${name}`);
        const body = encodeURIComponent(`${message}\n\n${name} <${email}>`);
        window.location.href = `mailto:hoanganh.tang0202@gmail.com?subject=${subject}&body=${body}`;
    });
}
