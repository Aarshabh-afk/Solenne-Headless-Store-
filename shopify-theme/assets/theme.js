// Shopify Cart API Integration
class SolenneCart {
    constructor() {
        this.init();
    }

    async init() {
        this.updateCartCount();
        this.setupEventListeners();
        this.initBackgroundEffects();
    }

    setupEventListeners() {
        // Add to cart buttons
        document.addEventListener('submit', async (e) => {
            if (e.target.classList.contains('product-form')) {
                e.preventDefault();
                await this.addToCart(e.target);
            }
        });

        // Quantity updates
        document.addEventListener('click', async (e) => {
            if (e.target.classList.contains('qty-update')) {
                e.preventDefault();
                const key = e.target.dataset.key;
                const change = parseInt(e.target.dataset.change);
                await this.updateQuantity(key, change);
            }
        });

        // Remove items
        document.addEventListener('click', async (e) => {
            if (e.target.classList.contains('cart-remove')) {
                e.preventDefault();
                const key = e.target.dataset.key;
                await this.removeItem(key);
            }
        });

        // Search modal
        const searchIcon = document.querySelector('.search-icon');
        const searchModal = document.querySelector('.search-modal');
        const searchClose = document.querySelector('.search-close');
        
        if (searchIcon) {
            searchIcon.addEventListener('click', () => {
                searchModal?.classList.add('active');
                searchModal?.querySelector('input')?.focus();
            });
        }
        
        if (searchClose) {
            searchClose.addEventListener('click', () => {
                searchModal?.classList.remove('active');
            });
        }

        // Filter panel
        const filterIcon = document.querySelector('.filter-icon');
        const filterPanel = document.querySelector('.filter-panel');
        const filterClose = document.querySelector('.filter-close');
        
        if (filterIcon) {
            filterIcon.addEventListener('click', () => {
                filterPanel?.classList.add('active');
            });
        }
        
        if (filterClose) {
            filterClose.addEventListener('click', () => {
                filterPanel?.classList.remove('active');
            });
        }

        // Close modals on backdrop click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('search-modal')) {
                e.target.classList.remove('active');
            }
            if (e.target.classList.contains('filter-panel-backdrop')) {
                document.querySelector('.filter-panel')?.classList.remove('active');
            }
        });

        // ESC key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelector('.search-modal')?.classList.remove('active');
                document.querySelector('.filter-panel')?.classList.remove('active');
            }
        });
    }

    async addToCart(form) {
        const formData = new FormData(form);
        const variantId = formData.get('id');
        const quantity = parseInt(formData.get('quantity') || 1);

        if (!variantId) {
            alert('Please select a variant');
            return;
        }

        try {
            const response = await fetch('/cart/add.js', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: variantId,
                    quantity: quantity
                })
            });

            if (response.ok) {
                await this.updateCartCount();
                this.showNotification('Added to cart');
                // Redirect to cart or stay on page
                if (form.dataset.redirect === 'cart') {
                    window.location.href = '/cart';
                }
            } else {
                const error = await response.json();
                alert(error.description || 'Error adding to cart');
            }
        } catch (error) {
            console.error('Cart error:', error);
            alert('Error adding to cart');
        }
    }

    async updateQuantity(key, change) {
        const cartItem = document.querySelector(`[data-key="${key}"]`);
        if (!cartItem) return;
        
        const qtyDisplay = cartItem.querySelector('.qty-display');
        const currentQty = parseInt(qtyDisplay?.textContent || 0);
        const newQty = Math.max(1, currentQty + change);

        try {
            const response = await fetch('/cart/change.js', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: key,
                    quantity: newQty
                })
            });

            if (response.ok) {
                await this.refreshCart();
            }
        } catch (error) {
            console.error('Cart update error:', error);
        }
    }

    async removeItem(key) {
        try {
            const response = await fetch('/cart/change.js', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: key,
                    quantity: 0
                })
            });

            if (response.ok) {
                await this.refreshCart();
            }
        } catch (error) {
            console.error('Cart remove error:', error);
        }
    }

    async updateCartCount() {
        try {
            const response = await fetch('/cart.js');
            const cart = await response.json();
            const count = cart.item_count || 0;
            
            const cartCountElements = document.querySelectorAll('.cart-count');
            cartCountElements.forEach(el => {
                el.textContent = count;
            });
        } catch (error) {
            console.error('Cart count error:', error);
        }
    }

    async refreshCart() {
        // Reload cart page if on cart page
        if (window.location.pathname === '/cart') {
            window.location.reload();
        } else {
            await this.updateCartCount();
        }
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: #1d1d1f;
            color: #fff;
            padding: 16px 24px;
            border-radius: 8px;
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }

    initBackgroundEffects() {
        const bgContainer = document.querySelector('.background-effects');
        if (!bgContainer) return;

        let scrollY = 0;
        const updateBackground = () => {
            scrollY = window.scrollY;
            const y1 = (scrollY / 1000) * 150;
            const y2 = (scrollY / 1000) * -100;
            
            const effect1 = bgContainer.querySelector('.bg-effect-1');
            const effect2 = bgContainer.querySelector('.bg-effect-2');
            
            if (effect1) effect1.style.transform = `translateY(${y1}px)`;
            if (effect2) effect2.style.transform = `translateY(${y2}px)`;
        };

        window.addEventListener('scroll', updateBackground);
        updateBackground();
    }
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new SolenneCart();
    });
} else {
    new SolenneCart();
}

// Animation helpers
function animateOnScroll() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(el => observer.observe(el));
}

// Product card hover effects
document.addEventListener('DOMContentLoaded', () => {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px)';
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });

    animateOnScroll();
});

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    .product-card {
        transition: transform 0.4s cubic-bezier(0.25, 1, 0.5, 1);
    }
`;
document.head.appendChild(style);
