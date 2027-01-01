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
        one('meta[name=theme-color]').content = light ? '#f5fafa' : '#080f13';
    }

    function setMotion(paused) {
        root.classList.toggle('still', paused);
        root.classList.toggle('motion-enabled', !paused);
        label(motion, paused ? 'Enable motion' : 'Reduce motion');
    }

    // Some embedded browsers disallow site storage.
    try { setTheme(localStorage.getItem('theme') === 'light'); } catch {}
    theme.addEventListener('click', () => {
        setTheme(!root.classList.contains('light'));
        try { localStorage.setItem('theme', root.classList.contains('light') ? 'light' : 'dark'); } catch {}
    });
    let preferStill = false;
    try { preferStill = localStorage.getItem('motion') === 'reduced'; } catch {}
    const syncMotion = () => setMotion(preferStill || reduced.matches);
    syncMotion();
    reduced.addEventListener('change', syncMotion);
    motion.addEventListener('click', () => {
        preferStill = !root.classList.contains('still');
        setMotion(preferStill);
        try { localStorage.setItem('motion', preferStill ? 'reduced' : 'enabled'); } catch {}
    });

    const menu = one('.menu');
    const nav = one('#nav');
    function toggleMenu(open) {
        if (nav.classList.contains('open') === open) return;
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
    // Cache positions when content changes. Scrolling only compares numbers.
    let markers = [], active = 0;
    function highlightLink() {
        const y = window.scrollY;
        let next = markers.length - 1;
        while (next > 0 && y < markers[next]) next--;
        if (active === next) return;
        links[active].removeAttribute('aria-current');
        links[next].setAttribute('aria-current', 'location');
        active = next;
    }
    function measureSections() {
        const end = root.scrollHeight - innerHeight - 3;
        markers = sections.map(section => Math.min(section.offsetTop - innerHeight * .34, end));
        highlightLink();
    }
    measureSections();
    if ('ResizeObserver' in window) {
        const layout = new ResizeObserver(measureSections);
        sections.forEach(section => layout.observe(section));
        layout.observe(document.body);
    } else {
        one('.archive').addEventListener('toggle', measureSections);
    }
    window.addEventListener('scroll', highlightLink, { passive: true });
    window.addEventListener('resize', measureSections);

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
        if (!('ResizeObserver' in window)) measureSections();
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
        }, { rootMargin: '0px 0px 40px' });
        all('.reveal').forEach(el => entrance.observe(el));
    }
})();
