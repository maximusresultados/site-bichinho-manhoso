// ============================================================
// BICHINHO MANHOSO — App Initialization & Search
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    // Init Cart
    Cart.init();

    // ─── Search ──────────────────────────────────────────────
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.toLowerCase().trim();
            const productCards = document.querySelectorAll('[data-product-card]');
            let visible = 0;

            productCards.forEach(card => {
                const name = (card.dataset.name || '').toLowerCase();
                const matches = query === '' || name.includes(query);
                card.style.display = matches ? '' : 'none';
                if (matches) visible++;
            });

            // Show/hide empty search message
            const emptyMsg = document.getElementById('search-empty');
            if (emptyMsg) {
                emptyMsg.style.display = (query !== '' && visible === 0) ? 'block' : 'none';
            }
        });

        searchInput.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                searchInput.dispatchEvent(new Event('input'));
            }
        });
    }

    // Mobile search (if exists)
    const mobileSearch = document.getElementById('search-input-mobile');
    if (mobileSearch) {
        mobileSearch.addEventListener('input', () => {
            if (searchInput) {
                searchInput.value = mobileSearch.value;
                searchInput.dispatchEvent(new Event('input'));
            }
        });
    }

    // ─── Cart button trigger ──────────────────────────────────
    document.querySelectorAll('.open-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => Cart.openDrawer());
    });

    // ─── Favorite toggle ─────────────────────────────────────
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const icon = btn.querySelector('.material-symbols-outlined');
            if (icon) {
                const isFilled = icon.style.fontVariationSettings?.includes('1');
                icon.style.fontVariationSettings = isFilled ? "'FILL' 0" : "'FILL' 1";
                icon.style.color = isFilled ? '' : 'var(--primary-color)';
            }
        });
    });
});
