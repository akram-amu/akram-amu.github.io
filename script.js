(() => {
    const root = document.documentElement;
    const one = selector => document.querySelector(selector);
    const all = selector => [...document.querySelectorAll(selector)];
    const theme = one('.theme');
    const motion = one('.motion');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    function label(button, text) {
        button.title = text;
        button.setAttribute('aria-label', text);
    }

    function setTheme(light) {
        root.classList.toggle('light', light);
        label(theme, light ? 'Use dark theme' : 'Use light theme');
        one('meta[name=theme-color]').content = light ? '#f9f9ff' : '#09090f';
    }

    function setMotion(paused) {
        root.classList.toggle('still', paused);
        label(motion, paused ? 'Play animations' : 'Pause animations');
        document.dispatchEvent(new Event('motionchange'));
    }

    // Some embedded browsers disallow site storage.
    try { setTheme(localStorage.getItem('theme') === 'light'); } catch {}
    theme.addEventListener('click', () => {
        setTheme(!root.classList.contains('light'));
        try { localStorage.setItem('theme', root.classList.contains('light') ? 'light' : 'dark'); } catch {}
    });
    setMotion(reduced.matches);
    reduced.addEventListener('change', () => setMotion(reduced.matches));
    motion.addEventListener('click', () => setMotion(!root.classList.contains('still')));

    const sky = one('.stars');
    for (let j = 0; j < 106; j++) {
        const star = document.createElement('i');
        const size = Math.random()*1.7 + .6;
        Object.assign(star.style, {
            left: Math.random()*100+'%', top: Math.random()*100+'%',
            width: size+'px', height: size+'px',
            opacity: .2+Math.random()*.55, animationDelay: -Math.random()*9+'s'
        });
        sky.append(star);
    }

    const menu = one('.menu');
    const nav = one('#nav');
    function toggleMenu(open) {
        nav.classList.toggle('open', open);
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    menu.addEventListener('click', () => {
        const opening = !nav.classList.contains('open');
        toggleMenu(opening);
        if (opening) nav.querySelector('a').focus();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
            toggleMenu(false);
            menu.focus();
        }
    });
    document.addEventListener('click', e => {
        if (!menu.contains(e.target)) toggleMenu(false);
    });
    document.addEventListener('focusin', e => {
        if (!nav.contains(e.target) && !menu.contains(e.target)) toggleMenu(false);
    });
    matchMedia('(max-width:900px)').addEventListener('change', () => toggleMenu(false));

    const links = all('nav a, .talk');
    const sections = links.map(link => one(link.hash));
    function highlightLink() {
        const marker = innerHeight * .34;
        let current = sections[0];
        for (const section of sections) {
            if (section.getBoundingClientRect().top <= marker) current = section;
        }
        if (innerHeight + scrollY >= root.scrollHeight - 3) current = one('#contact');
        links.forEach(link => {
            if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }
    highlightLink();
    window.addEventListener('scroll', highlightLink, { passive: true });
    window.addEventListener('resize', highlightLink);

    // Keep each case study readable inline when the browser lacks dialog support.
    const dialog = one('#case');
    const copy = one('.case-copy');
    if (dialog.showModal) {
        all('.story summary').forEach(summary => {
            summary.setAttribute('aria-haspopup', 'dialog');
            summary.addEventListener('click', e => {
                e.preventDefault();
                const project = summary.closest('.project');
                const title = project.querySelector('h3').cloneNode(true);
                title.id = 'case-title';
                copy.replaceChildren(project.querySelector('.sub').cloneNode(true), title,
                    ...['.description', '.tags', '.story-body'].map(selector => project.querySelector(selector).cloneNode(true)));
                dialog.showModal();
                dialog.scrollTop = 0;
            });
        });
        one('.close').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', e => {
            if (e.target !== dialog) return;
            const box = dialog.getBoundingClientRect();
            if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
        });
    }

    const filters = all('.filters button');
    one('.filters').hidden = false;
    filters.forEach(button => button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        all('.compact').forEach(project => {
            project.hidden = filter !== 'all' && !project.dataset.category.split(' ').includes(filter);
        });
    }));

    const search = one('#skill-search');
    const groups = all('.skill-group');
    function filterSkills() {
        const query = search.value.toLowerCase().trim();
        for (const group of groups) {
            const match = group.querySelector('h3').textContent.toLowerCase().includes(query);
            const skills = [...group.querySelectorAll('li')];
            for (const skill of skills) skill.hidden = !match && !skill.textContent.toLowerCase().includes(query);
            group.hidden = skills.every(skill => skill.hidden);
        }
        one('.empty').hidden = groups.some(group => !group.hidden);
        highlightLink();
    }
    search.addEventListener('input', filterSkills);
    one('.empty button').addEventListener('click', () => {
        search.value = '';
        filterSkills();
        search.focus();
    });

    let timer;
    one('.copy').addEventListener('click', async () => {
        const email = one('.email a');
        const notice = one('.notice');
        try {
            await navigator.clipboard.writeText(email.textContent.trim());
            notice.textContent = 'Email copied';
        } catch {
            const range = document.createRange();
            range.selectNodeContents(email);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            notice.textContent = 'Email selected. Use your device’s copy command.';
        }
        clearTimeout(timer);
        timer = setTimeout(() => notice.textContent = '', 4000);
    });
    one('.year').textContent = new Date().getFullYear();

    if ('IntersectionObserver' in window) {
        const entrance = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add('show');
                entrance.unobserve(entry.target);
            }
        }, { threshold: .06 });
        all('.reveal').forEach(el => entrance.observe(el));
    }
})();
