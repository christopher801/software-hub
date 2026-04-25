// app.js - Vèsyon korije

let softwares = [];
let currentFilter = 'all';
let currentSearch = '';

// Eleman DOM
const grid = document.getElementById('softwareGrid');
const searchInput = document.getElementById('searchInput');
const searchContainer = document.getElementById('searchContainer');
const searchToggleBtn = document.getElementById('searchToggleBtn');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const typeFilters = document.querySelectorAll('#typeFilters .filter-chip');
const modal = document.getElementById('modal');
const modalContent = document.getElementById('modalContent');
const installBtn = document.getElementById('installBtn');

// Chaje done yo
async function loadData() {
    try {
        grid.innerHTML = '<div class="loading-state"><i class="fas fa-spinner fa-pulse"></i> Chargement...</div>';
        
        const response = await fetch('data/softwares.json');
        softwares = await response.json();
        
        console.log('Done chaje:', softwares); // Verifye nan konsòl
        
        renderGrid();
    } catch (error) {
        console.error('Erè:', error);
        grid.innerHTML = '<div class="error-state"><i class="fas fa-exclamation-triangle"></i> Erè chajman done</div>';
    }
}

// Filtre lojisyèl yo
function getFilteredSoftwares() {
    return softwares.filter(sw => {
        const matchType = currentFilter === 'all' || sw.fileType === currentFilter;
        const matchSearch = !currentSearch || 
            sw.name.toLowerCase().includes(currentSearch.toLowerCase()) ||
            sw.description.toLowerCase().includes(currentSearch.toLowerCase());
        return matchType && matchSearch;
    });
}

// FONKSYON POU RANDOMIZE KILÈ (si ou vle)
function getRandomDownloads() {
    return Math.floor(Math.random() * (200 - 10 + 1)) + 10;
}

// FONKSYON POU AJOUTE DOWNLOADS (si ou vle)
function addDownload(softwareId) {
    const software = softwares.find(s => s.id === softwareId);
    if (software) {
        software.downloads = (software.downloads || 0) + 1;
        renderGrid(); // Mete ajou afichaj la
    }
}

// Afiche tout lojisyèl yo
function renderGrid() {
    const filtered = getFilteredSoftwares();
    
    console.log('Filtre:', currentFilter, 'Rezilta:', filtered.length); // Verifye
    
    if (filtered.length === 0) {
        grid.innerHTML = '<div class="empty-state"><i class="fas fa-box-open"></i> Pa gen lojisyèl ki matche</div>';
        return;
    }
    
    grid.innerHTML = filtered.map(sw => {
        // Pou trete imaj yo
        const iconPath = sw.icon && sw.icon !== '' ? sw.icon : 'images/default-software.png';
        
        return `
            <div class="software-card" data-id="${sw.id}">
                <div class="card-header">
                    <img src="${iconPath}" 
                         alt="${sw.name}"
                         class="software-icon-img"
                         onerror="this.src='images/default-software.png'">
                    <div>
                        <div class="software-title">${escapeHtml(sw.name)}</div>
                        <div class="software-category">${getCategoryIcon(sw.category)} ${sw.category}</div>
                    </div>
                </div>
                <div class="software-description">${escapeHtml(sw.description.substring(0, 100))}${sw.description.length > 100 ? '...' : ''}</div>
                <div class="card-footer">
                    <span class="file-badge">${sw.fileType}</span>
                    <span class="download-stat">
                        <i class="fas fa-download"></i> 
                        ${(sw.downloads || 0).toLocaleString()}
                    </span>
                </div>
            </div>
        `;
    }).join('');
    
    // Ajoute event listener pou chak kat
    document.querySelectorAll('.software-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // Evite si klike sou bouton anndan an
            if (e.target.closest('.download-btn-mini')) return;
            
            const id = parseInt(card.dataset.id);
            const software = softwares.find(s => s.id === id);
            if (software) showModal(software);
        });
    });
}

// Fonksyon pou sekirite kont XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Jwenn icon pou kategori
function getCategoryIcon(category) {
    const icons = {
        'productivity': '📊',
        'multimedia': '🎬',
        'development': '💻',
        'utilities': '🔧',
        'default': '📦'
    };
    return icons[category] || icons.default;
}

// Montre modal ak detay
function showModal(software) {
    const iconPath = software.icon && software.icon !== '' ? software.icon : 'images/default-software.png';
    
    modalContent.innerHTML = `
        <div class="modal-details">
            <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
                <img src="${iconPath}" 
                     alt="${software.name}"
                     style="width: 70px; height: 70px; border-radius: 16px; object-fit: cover;"
                     onerror="this.src='images/default-software.png'">
                <div>
                    <h2 style="margin: 0 0 5px 0;">${escapeHtml(software.name)}</h2>
                    <div class="software-category">${getCategoryIcon(software.category)} ${software.category}</div>
                </div>
            </div>
            
            <div class="detail-row">
                <strong>📌 Vèsyon:</strong> 
                <span>${escapeHtml(software.version)}</span>
            </div>
            <div class="detail-row">
                <strong>📦 Tip fichier:</strong> 
                <span>${software.fileType}</span>
            </div>
            <div class="detail-row">
                <strong>📏 Gwosè:</strong> 
                <span>${software.size || 'N/S'}</span>
            </div>
            <div class="detail-row">
                <strong>📅 Dat:</strong> 
                <span>${software.date || 'N/S'}</span>
            </div>
            <div class="detail-row">
                <strong>⬇️ Telechajman:</strong> 
                <span>${(software.downloads || 0).toLocaleString()}</span>
            </div>
            
            <div class="detail-description">
                <strong>📝 Deskripsyon:</strong>
                <p>${escapeHtml(software.description)}</p>
            </div>
            
            ${software.requirements ? `
                <div class="detail-requirements">
                    <strong>⚙️ Kondisyon:</strong>
                    <p>${escapeHtml(software.requirements)}</p>
                </div>
            ` : ''}
            
            <button class="download-btn" data-id="${software.id}">
                <i class="fas fa-download"></i> Telechaje ${software.fileType}
            </button>
        </div>
    `;
    
    modal.style.display = 'flex';
    
    // Bouton telechajman
    const downloadBtn = modalContent.querySelector('.download-btn');
    downloadBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        downloadSoftware(software);
    });
}

// Fonksyon telechajman
function downloadSoftware(software) {
    // Enkremante konte telechajman
    software.downloads = (software.downloads || 0) + 1;
    
    // Kreye link pou telechaje
    const filePath = `files/${software.file}`;
    
    // Verifye si fichier la egziste (simile)
    console.log('Telechaje:', filePath);
    
    // Kreye link download
    const link = document.createElement('a');
    link.href = filePath;
    link.download = software.file;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Montre notifikasyon
    showNotification(`${software.name} ap telechaje...`, 'success');
    
    // Mete ajou afichaj la
    renderGrid();
}

// Notifikasyon
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i> ${message}`;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#3b82f6'};
        color: white;
        padding: 12px 20px;
        border-radius: 12px;
        z-index: 2000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Fèmen modal
document.querySelector('.modal-close')?.addEventListener('click', () => {
    modal.style.display = 'none';
});

modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.style.display = 'none';
});

// Gestion rechèch
searchToggleBtn?.addEventListener('click', () => {
    searchContainer.classList.toggle('hidden');
    if (!searchContainer.classList.contains('hidden')) {
        searchInput.focus();
    }
});

searchInput?.addEventListener('input', (e) => {
    currentSearch = e.target.value;
    clearSearchBtn.classList.toggle('hidden', currentSearch === '');
    renderGrid();
});

clearSearchBtn?.addEventListener('click', () => {
    searchInput.value = '';
    currentSearch = '';
    clearSearchBtn.classList.add('hidden');
    renderGrid();
});

// Gestion filt yo
typeFilters?.forEach(filter => {
    filter.addEventListener('click', () => {
        typeFilters.forEach(f => f.classList.remove('active'));
        filter.classList.add('active');
        currentFilter = filter.dataset.type;
        renderGrid();
    });
});

// PWA Enstalasyon
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.classList.remove('hidden');
});

installBtn?.addEventListener('click', async () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            installBtn.classList.add('hidden');
            showNotification('App lan enstale!', 'success');
        }
        deferredPrompt = null;
    }
});

// Ajoute animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .software-icon-img {
        width: 52px;
        height: 52px;
        border-radius: 14px;
        object-fit: cover;
        background: var(--bg-dark);
    }
    
    .detail-row {
        display: flex;
        padding: 8px 0;
        border-bottom: 1px solid var(--border);
    }
    
    .detail-row strong {
        width: 130px;
        color: var(--text-secondary);
    }
    
    .detail-description, .detail-requirements {
        margin-top: 12px;
        padding: 12px;
        background: rgba(255,255,255,0.05);
        border-radius: 12px;
    }
    
    .detail-description p, .detail-requirements p {
        margin-top: 6px;
        line-height: 1.5;
        color: var(--text-secondary);
    }
    
    .download-btn {
        width: 100%;
        margin-top: 20px;
        padding: 12px;
        background: var(--accent);
        color: white;
        border: none;
        border-radius: 12px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
    }
    
    .download-btn:hover {
        background: var(--accent-dark);
        transform: scale(0.98);
    }
    
    .error-state, .loading-state, .empty-state {
        text-align: center;
        padding: 60px 20px;
        color: var(--text-secondary);
    }
    
    .error-state i, .loading-state i, .empty-state i {
        font-size: 48px;
        margin-bottom: 16px;
        display: block;
    }
`;

document.head.appendChild(style);

// Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
        .then(reg => console.log('SW registered:', reg))
        .catch(err => console.error('SW error:', err));
}

// Kòmanse aplikasyon an
loadData();