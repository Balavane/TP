/**
 * PassionsBlog ELITE - Ultimate Engine v5.5
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTS ---
    const loader = document.getElementById('page-loader');
    const postsGrid = document.getElementById('posts-grid');
    const searchInput = document.getElementById('blog-search');
    const filterContainer = document.getElementById('category-filters');
    const passionForm = document.getElementById('passion-form');
    const modal = document.getElementById('passion-modal');
    const openModalBtn = document.getElementById('open-modal-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const adminTrigger = document.getElementById('admin-trigger');
    const imageInput = document.getElementById('image-input');
    const imagePreview = document.getElementById('image-preview');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const themeToggle = document.getElementById('theme-toggle');
    const quotesSlider = document.getElementById('quotes-slider');

    // --- STATE ---
    const ADMIN_PASSWORD = "Esperance0110";
    let isAdmin = sessionStorage.getItem('is_admin') === 'true';
    let currentTheme = localStorage.getItem('blog_theme') || 'dark';

    // Loader Logic Simple
    const hideLoader = () => { if (loader) { loader.style.opacity = '0'; setTimeout(() => loader.style.visibility = 'hidden', 800); } };
    window.addEventListener('load', hideLoader);
    setTimeout(hideLoader, 3000);

    let activeCategory = 'all';
    let currentImageData = "";
    let editingPostId = null;

    const categories = [
        { name: "Sport", icon: "⚽" }, { name: "Art", icon: "🎨" },
        { name: "Technologie", icon: "💻" }, { name: "Nature", icon: "🌿" },
        { name: "Cuisine", icon: "🍳" }, { name: "Voyage", icon: "✈️" },
        { name: "Musique", icon: "🎵" }, { name: "Lecture", icon: "📚" },
        { name: "Cinéma", icon: "🎬" }, { name: "Photographie", icon: "📷" },
        { name: "Jeux Vidéo", icon: "🎮" }, { name: "Autre", icon: "✨" }
    ];

    const quotes = [
        "« La passion est l'essence de l'âme. »",
        "« Le travail éloigne de nous trois grands maux. »",
        "« Rien de grand sans passion. »",
        "« Suivez votre passion, elle connaît le chemin. »"
    ];

    let posts = JSON.parse(localStorage.getItem('passion_posts')) || [];

    // --- UI INTERACTIONS ---
    function updateCursorState() {
        // Simple hover states if needed, but no custom cursor logic here anymore
    }

    // --- 3D TILT ENGINE (Light Version) ---
    function applyTilt(card) {
        card.onmousemove = (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // On réduit l'intensité du tilt pour un mouvement plus subtil
            const rx = (y - rect.height / 2) / 25;
            const ry = (rect.width / 2 - x) / 25;

            card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px) scale(1.02)`;
            card.style.setProperty('--shine-x', `${(x / rect.width) * 100}%`);
            card.style.setProperty('--shine-y', `${(y / rect.height) * 100}%`);
        };
        card.onmouseleave = () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0) scale(1)`;
        };
    }

    // --- RENDERING ENGINE ---
    function renderPosts(search = "") {
        const filtered = posts.filter(p => {
            const matchS = p.title.toLowerCase().includes(search) || p.content.toLowerCase().includes(search);
            const matchC = activeCategory === 'all' || p.category === activeCategory;
            return matchS && matchC;
        });

        postsGrid.innerHTML = filtered.length ? filtered.map((p, idx) => `
            <article class="post-card reveal" style="transition-delay: ${idx * 60}ms">
                <div class="card-shine"></div>
                ${p.imageUrl ? `<img src="${p.imageUrl}" class="post-image">` : ''}
                <div class="post-content">
                    <div style="display:flex; justify-content:space-between; margin-bottom:1rem;">
                        <span style="color:var(--primary); font-weight:800; font-size:0.75rem;">${p.category}</span>
                        <span style="opacity:0.5; font-size:0.7rem;">⏱️ ${Math.max(1, Math.ceil(p.content.split(' ').length / 200))} min</span>
                    </div>
                    <h3 style="margin-bottom:0.8rem; font-size:1.4rem;">${p.title}</h3>
                    <p style="opacity:0.7; font-size:0.95rem; line-height:1.5;">${p.content}</p>
                    <div style="margin-top:1.5rem; padding-top:1rem; border-top:1px solid var(--glass-border); display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:0.75rem; opacity:0.5;">${p.date}</span>
                        ${isAdmin ? `
                            <div style="display:flex; gap:0.5rem;">
                                <button class="btn-primary" style="padding:0.4rem 0.8rem; font-size:0.7rem;" onclick="window.editPost(${p.id})">Éditer</button>
                                <button class="btn-icon" style="width:30px; height:30px; font-size:0.8rem; color:#ef4444;" onclick="window.delPost(${p.id})">×</button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </article>
        `).join('') : '<div style="grid-column:1/-1; padding:4rem; text-align:center; opacity:0.5;">Aucune passion trouvée...</div>';

        document.querySelectorAll('.post-card').forEach(card => {
            applyTilt(card);
            setTimeout(() => card.classList.add('visible'), 100);
        });
        updateCursorState();
    }

    // --- QUOTES CAROUSEL ---
    function startQuotes() {
        quotesSlider.innerHTML = quotes.map(q => `<div style="height:60px; display:flex; align-items:center; justify-content:center; font-style:italic; font-weight:700; color:var(--primary); font-size:1.1rem;">${q}</div>`).join('');
        let i = 0;
        setInterval(() => { i = (i + 1) % quotes.length; quotesSlider.style.transform = `translateY(-${i * 60}px)`; }, 4500);
    }

    // --- INITIALIZATION ---
    function init() {
        if (currentTheme === 'light') document.body.classList.add('light-theme');

        // Init All Categories Button (Static in HTML)
        const allBtn = document.querySelector('.filter-btn[data-category="all"]');
        if (allBtn) {
            allBtn.onclick = () => {
                document.querySelectorAll('.filter-btn').forEach(x => x.classList.remove('active'));
                allBtn.classList.add('active');
                activeCategory = 'all';
                renderPosts();
            };
        }

        categories.forEach(cat => {
            const b = document.createElement('button');
            b.className = 'filter-btn';
            b.innerHTML = `${cat.icon} ${cat.name}`;
            b.onclick = () => {
                document.querySelectorAll('.filter-btn').forEach(x => x.classList.remove('active'));
                b.classList.add('active');
                activeCategory = cat.name;
                renderPosts();
            };
            filterContainer.appendChild(b);
        });

        adminTrigger.ondblclick = () => {
            if (prompt("Mot de passe Admin") === ADMIN_PASSWORD) {
                sessionStorage.setItem('is_admin', 'true');
                location.reload();
            }
        };

        if (isAdmin) {
            openModalBtn.style.display = 'block';
            logoutBtn.style.display = 'flex';
            logoutBtn.onclick = () => { sessionStorage.removeItem('is_admin'); location.reload(); };
        }

        document.querySelector('.close-btn').onclick = () => {
            modal.classList.remove('active');
            setTimeout(() => { modal.style.display = 'none'; }, 600);
        };
        openModalBtn.onclick = () => {
            editingPostId = null;
            passionForm.reset();
            imagePreviewContainer.style.display = 'none';
            modal.style.display = 'flex';
            // Petit délai pour laisser le display:flex s'appliquer avant l'anim
            setTimeout(() => { modal.classList.add('active'); }, 10);
        };

        imageInput.onchange = (e) => {
            const f = e.target.files[0];
            if (f) {
                const r = new FileReader();
                r.onload = (ev) => { currentImageData = ev.target.result; imagePreview.src = currentImageData; imagePreviewContainer.style.display = 'block'; };
                r.readAsDataURL(f);
            }
        };

        passionForm.onsubmit = (e) => {
            e.preventDefault();
            const title = document.getElementById('title').value;
            const category = document.getElementById('category').value;
            const content = document.getElementById('content').value;

            if (editingPostId) {
                const idx = posts.findIndex(x => x.id === editingPostId);
                posts[idx] = { ...posts[idx], title, category, content, imageUrl: currentImageData || posts[idx].imageUrl };
            } else {
                posts.unshift({ id: Date.now(), title, category, content, imageUrl: currentImageData, date: new Date().toLocaleDateString('fr-FR') });
            }
            localStorage.setItem('passion_posts', JSON.stringify(posts));
            modal.classList.remove('active');
            setTimeout(() => { modal.style.display = 'none'; }, 600);
            renderPosts();
        };

        themeToggle.onclick = () => {
            document.body.classList.toggle('light-theme');
            localStorage.setItem('blog_theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
        };

        searchInput.oninput = (e) => renderPosts(e.target.value.toLowerCase());

        startQuotes();
        renderPosts();
    }

    window.editPost = (id) => {
        const p = posts.find(x => x.id === id);
        editingPostId = id;
        document.getElementById('title').value = p.title;
        document.getElementById('category').value = p.category;
        document.getElementById('content').value = p.content;
        imagePreview.src = p.imageUrl || '';
        imagePreviewContainer.style.display = p.imageUrl ? 'block' : 'none';
        modal.style.display = 'flex';
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                modal.classList.add('active');
            });
        });
    };

    window.delPost = (id) => {
        if (confirm("Supprimer ?")) {
            posts = posts.filter(x => x.id !== id);
            localStorage.setItem('passion_posts', JSON.stringify(posts));
            renderPosts();
        }
    };

    init();
});
