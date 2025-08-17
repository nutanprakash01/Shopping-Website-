// E-commerce Functionality
class EcommerceManager {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
        this.products = this.initializeProducts();
        
        this.init();
        this.updateCartUI();
        this.updateWishlistUI();
    }
    
    init() {
        this.setupEventListeners();
        this.setupPaymentGateway();
        this.setupEmailPopup();
    }
    
    initializeProducts() {
        return [
            {
                id: 1,
                name: 'Premium Leather Jacket',
                price: 299,
                image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400',
                description: 'Luxurious leather jacket crafted from premium materials',
                category: 'outerwear',
                sizes: ['S', 'M', 'L', 'XL'],
                colors: ['Black', 'Brown', 'Navy'],
                rating: 4.9,
                reviews: 127
            },
            {
                id: 2,
                name: 'Designer Evening Dress',
                price: 459,
                image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400',
                description: 'Elegant evening dress perfect for special occasions',
                category: 'dresses',
                sizes: ['XS', 'S', 'M', 'L'],
                colors: ['Black', 'Navy', 'Burgundy'],
                rating: 4.8,
                reviews: 89
            },
            {
                id: 3,
                name: 'Casual Street Wear',
                price: 129,
                image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
                description: 'Comfortable and stylish casual wear for everyday use',
                category: 'casual',
                sizes: ['S', 'M', 'L', 'XL', 'XXL'],
                colors: ['White', 'Gray', 'Black'],
                rating: 4.6,
                reviews: 203
            },
            {
                id: 4,
                name: 'Premium Accessories',
                price: 89,
                image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400',
                description: 'High-quality accessories to complete your look',
                category: 'accessories',
                sizes: ['One Size'],
                colors: ['Gold', 'Silver', 'Rose Gold'],
                rating: 4.9,
                reviews: 156
            }
        ];
    }
    
    setupEventListeners() {
        // Add to cart buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-add-cart')) {
                const productCard = e.target.closest('.product-card');
                const productId = parseInt(productCard.dataset.product);
                this.addToCart(productId);
            }
            
            // Quick view buttons
            if (e.target.classList.contains('btn-quick-view')) {
                const productCard = e.target.closest('.product-card');
                const productId = parseInt(productCard.dataset.product);
                this.showQuickView(productId);
            }
            
            // Wishlist toggle
            if (e.target.id === 'wishlist-icon' || e.target.closest('#wishlist-icon')) {
                this.toggleWishlistSidebar();
            }
            
            // Cart toggle
            if (e.target.id === 'cart-icon' || e.target.closest('#cart-icon')) {
                this.toggleCartSidebar();
            }
            
            // Close cart
            if (e.target.classList.contains('close-cart')) {
                this.closeCartSidebar();
            }
            
            // Checkout button
            if (e.target.classList.contains('checkout-btn')) {
                this.initiateCheckout();
            }
            
            // Email popup close
            if (e.target.classList.contains('close-popup')) {
                this.closeEmailPopup();
            }
        });
        
        // Newsletter form submission
        document.addEventListener('submit', (e) => {
            if (e.target.classList.contains('popup-form') || e.target.classList.contains('newsletter-form')) {
                e.preventDefault();
                this.handleNewsletterSignup(e.target);
            }
        });
        
        // Product card hover effects for wishlist
        document.querySelectorAll('.product-card').forEach(card => {
            const heartIcon = document.createElement('i');
            heartIcon.className = 'fas fa-heart wishlist-heart';
            heartIcon.style.cssText = `
                position: absolute;
                top: 15px;
                right: 15px;
                color: #ff6b6b;
                font-size: 1.2rem;
                cursor: pointer;
                opacity: 0;
                transition: all 0.3s ease;
                z-index: 10;
            `;
            
            card.querySelector('.product-image').appendChild(heartIcon);
            
            const productId = parseInt(card.dataset.product);
            if (this.isInWishlist(productId)) {
                heartIcon.style.opacity = '1';
                heartIcon.classList.add('active');
            }
            
            heartIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleWishlist(productId);
            });
            
            card.addEventListener('mouseenter', () => {
                heartIcon.style.opacity = '1';
            });
            
            card.addEventListener('mouseleave', () => {
                if (!this.isInWishlist(productId)) {
                    heartIcon.style.opacity = '0';
                }
            });
        });
    }
    
    addToCart(productId, quantity = 1, size = 'M', color = null) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;
        
        const existingItem = this.cart.find(item => 
            item.id === productId && item.size === size && item.color === color
        );
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                ...product,
                quantity,
                size,
                color: color || product.colors[0],
                addedAt: new Date().toISOString()
            });
        }
        
        this.saveCart();
        this.updateCartUI();
        this.showAddToCartNotification(product);
        
        // Animate cart icon
        const cartIcon = document.getElementById('cart-icon');
        if (window.animationController) {
            window.animationController.triggerAnimation('bounce', cartIcon);
        }
    }
    
    removeFromCart(productId, size, color) {
        this.cart = this.cart.filter(item => 
            !(item.id === productId && item.size === size && item.color === color)
        );
        this.saveCart();
        this.updateCartUI();
    }
    
    updateCartQuantity(productId, size, color, newQuantity) {
        const item = this.cart.find(item => 
            item.id === productId && item.size === size && item.color === color
        );
        
        if (item) {
            if (newQuantity <= 0) {
                this.removeFromCart(productId, size, color);
            } else {
                item.quantity = newQuantity;
                this.saveCart();
                this.updateCartUI();
            }
        }
    }
    
    toggleWishlist(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;
        
        const existingIndex = this.wishlist.findIndex(item => item.id === productId);
        
        if (existingIndex > -1) {
            this.wishlist.splice(existingIndex, 1);
        } else {
            this.wishlist.push({
                ...product,
                addedAt: new Date().toISOString()
            });
        }
        
        this.saveWishlist();
        this.updateWishlistUI();
        this.updateWishlistHearts();
    }
    
    isInWishlist(productId) {
        return this.wishlist.some(item => item.id === productId);
    }
    
    updateCartUI() {
        const cartCount = document.querySelector('.cart-count');
        const cartItems = document.querySelector('.cart-items');
        const cartTotal = document.querySelector('.cart-total span');
        
        // Update cart count
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
        
        // Update cart items
        if (cartItems) {
            cartItems.innerHTML = '';
            
            if (this.cart.length === 0) {
                cartItems.innerHTML = '<p style="text-align: center; padding: 2rem; color: #666;">Your cart is empty</p>';
            } else {
                this.cart.forEach(item => {
                    const cartItem = this.createCartItemElement(item);
                    cartItems.appendChild(cartItem);
                });
            }
        }
        
        // Update total
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        if (cartTotal) {
            cartTotal.textContent = `Total: $${total.toFixed(2)}`;
        }
    }
    
    updateWishlistUI() {
        const wishlistCount = document.querySelector('.wishlist-count');
        
        if (wishlistCount) {
            wishlistCount.textContent = this.wishlist.length;
            wishlistCount.style.display = this.wishlist.length > 0 ? 'flex' : 'none';
        }
    }
    
    updateWishlistHearts() {
        document.querySelectorAll('.wishlist-heart').forEach(heart => {
            const productCard = heart.closest('.product-card');
            const productId = parseInt(productCard.dataset.product);
            
            if (this.isInWishlist(productId)) {
                heart.style.opacity = '1';
                heart.classList.add('active');
                heart.style.color = '#ff6b6b';
            } else {
                heart.classList.remove('active');
                heart.style.color = '#ccc';
            }
        });
    }
    
    createCartItemElement(item) {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.style.cssText = `
            display: flex;
            align-items: center;
            padding: 1rem;
            border-bottom: 1px solid #eee;
            gap: 1rem;
        `;
        
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
            <div style="flex: 1;">
                <h4 style="margin: 0 0 0.5rem 0; font-size: 0.9rem;">${item.name}</h4>
                <p style="margin: 0; color: #666; font-size: 0.8rem;">Size: ${item.size} | Color: ${item.color}</p>
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
                    <button class="quantity-btn" onclick="ecommerce.updateCartQuantity(${item.id}, '${item.size}', '${item.color}', ${item.quantity - 1})" style="width: 25px; height: 25px; border: 1px solid #ddd; background: white; cursor: pointer;">-</button>
                    <span style="min-width: 20px; text-align: center;">${item.quantity}</span>
                    <button class="quantity-btn" onclick="ecommerce.updateCartQuantity(${item.id}, '${item.size}', '${item.color}', ${item.quantity + 1})" style="width: 25px; height: 25px; border: 1px solid #ddd; background: white; cursor: pointer;">+</button>
                </div>
            </div>
            <div style="text-align: right;">
                <p style="margin: 0; font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</p>
                <button onclick="ecommerce.removeFromCart(${item.id}, '${item.size}', '${item.color}')" style="background: none; border: none; color: #ff6b6b; cursor: pointer; font-size: 0.8rem; margin-top: 0.5rem;">Remove</button>
            </div>
        `;
        
        return cartItem;
    }
    
    showQuickView(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;
        
        const quickViewModal = document.createElement('div');
        quickViewModal.className = 'quick-view-modal';
        quickViewModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 3000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        quickViewModal.innerHTML = `
            <div class="quick-view-content" style="
                background: white;
                border-radius: 20px;
                padding: 2rem;
                max-width: 600px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                position: relative;
                transform: scale(0.8);
                transition: transform 0.3s ease;
            ">
                <button class="close-quick-view" style="
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: #666;
                ">&times;</button>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start;">
                    <div>
                        <img src="${product.image}" alt="${product.name}" style="width: 100%; border-radius: 15px;">
                    </div>
                    <div>
                        <h2 style="margin: 0 0 1rem 0;">${product.name}</h2>
                        <p style="color: #667eea; font-size: 1.5rem; font-weight: 700; margin: 0 0 1rem 0;">$${product.price}</p>
                        <p style="color: #666; margin: 0 0 1.5rem 0;">${product.description}</p>
                        
                        <div style="margin-bottom: 1rem;">
                            <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Size:</label>
                            <select class="size-select" style="width: 100%; padding: 0.5rem; border: 2px solid #eee; border-radius: 8px;">
                                ${product.sizes.map(size => `<option value="${size}">${size}</option>`).join('')}
                            </select>
                        </div>
                        
                        <div style="margin-bottom: 1.5rem;">
                            <label style="display: block; margin-bottom: 0.5rem; font-weight: 600;">Color:</label>
                            <div class="color-options" style="display: flex; gap: 0.5rem;">
                                ${product.colors.map((color, index) => `
                                    <button class="color-option ${index === 0 ? 'active' : ''}" data-color="${color}" style="
                                        width: 40px;
                                        height: 40px;
                                        border: 2px solid ${index === 0 ? '#667eea' : '#eee'};
                                        border-radius: 50%;
                                        background: ${this.getColorCode(color)};
                                        cursor: pointer;
                                        transition: all 0.3s ease;
                                    " title="${color}"></button>
                                `).join('')}
                            </div>
                        </div>
                        
                        <div style="display: flex; gap: 1rem;">
                            <button class="btn btn-primary add-to-cart-modal" style="flex: 1; padding: 1rem; border: none; border-radius: 50px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; font-weight: 600; cursor: pointer;">Add to Cart</button>
                            <button class="btn-wishlist-modal" style="padding: 1rem; border: 2px solid #667eea; border-radius: 50px; background: white; color: #667eea; cursor: pointer;"><i class="fas fa-heart"></i></button>
                        </div>
                        
                        <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid #eee;">
                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                                <div style="color: #ffc107;">
                                    ${Array(Math.floor(product.rating)).fill('<i class="fas fa-star"></i>').join('')}
                                    ${product.rating % 1 !== 0 ? '<i class="fas fa-star-half-alt"></i>' : ''}
                                </div>
                                <span style="color: #666;">(${product.reviews} reviews)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(quickViewModal);
        
        // Animate in
        setTimeout(() => {
            quickViewModal.style.opacity = '1';
            quickViewModal.querySelector('.quick-view-content').style.transform = 'scale(1)';
        }, 10);
        
        // Event listeners
        quickViewModal.querySelector('.close-quick-view').addEventListener('click', () => {
            this.closeQuickView(quickViewModal);
        });
        
        quickViewModal.addEventListener('click', (e) => {
            if (e.target === quickViewModal) {
                this.closeQuickView(quickViewModal);
            }
        });
        
        // Color selection
        quickViewModal.querySelectorAll('.color-option').forEach(btn => {
            btn.addEventListener('click', () => {
                quickViewModal.querySelectorAll('.color-option').forEach(b => {
                    b.style.borderColor = '#eee';
                    b.classList.remove('active');
                });
                btn.style.borderColor = '#667eea';
                btn.classList.add('active');
            });
        });
        
        // Add to cart from modal
        quickViewModal.querySelector('.add-to-cart-modal').addEventListener('click', () => {
            const size = quickViewModal.querySelector('.size-select').value;
            const color = quickViewModal.querySelector('.color-option.active').dataset.color;
            this.addToCart(productId, 1, size, color);
            this.closeQuickView(quickViewModal);
        });
        
        // Wishlist from modal
        quickViewModal.querySelector('.btn-wishlist-modal').addEventListener('click', () => {
            this.toggleWishlist(productId);
            this.closeQuickView(quickViewModal);
        });
    }
    
    closeQuickView(modal) {
        modal.style.opacity = '0';
        modal.querySelector('.quick-view-content').style.transform = 'scale(0.8)';
        setTimeout(() => {
            document.body.removeChild(modal);
        }, 300);
    }
    
    getColorCode(colorName) {
        const colorMap = {
            'Black': '#000000',
            'White': '#FFFFFF',
            'Brown': '#8B4513',
            'Navy': '#000080',
            'Burgundy': '#800020',
            'Gray': '#808080',
            'Gold': '#FFD700',
            'Silver': '#C0C0C0',
            'Rose Gold': '#E8B4B8'
        };
        return colorMap[colorName] || '#CCCCCC';
    }
    
    toggleCartSidebar() {
        const cartSidebar = document.getElementById('cart-sidebar');
        cartSidebar.classList.toggle('open');
    }
    
    closeCartSidebar() {
        const cartSidebar = document.getElementById('cart-sidebar');
        cartSidebar.classList.remove('open');
    }
    
    toggleWishlistSidebar() {
        // For now, just show an alert. In a real app, you'd create a wishlist sidebar
        alert(`You have ${this.wishlist.length} items in your wishlist!`);
    }
    
    setupPaymentGateway() {
        // Stripe integration would go here
        // For demo purposes, we'll simulate payment processing
    }
    
    initiateCheckout() {
        if (this.cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        
        // Simulate checkout process
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        if (confirm(`Proceed to checkout for $${total.toFixed(2)}?`)) {
            // In a real app, this would redirect to payment gateway
            this.processPayment(total);
        }
    }
    
    processPayment(amount) {
        // Simulate payment processing
        const loadingOverlay = document.createElement('div');
        loadingOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 4000;
            color: white;
            font-size: 1.2rem;
        `;
        loadingOverlay.innerHTML = '<div>Processing payment...</div>';
        document.body.appendChild(loadingOverlay);
        
        setTimeout(() => {
            document.body.removeChild(loadingOverlay);
            alert('Payment successful! Thank you for your order.');
            this.cart = [];
            this.saveCart();
            this.updateCartUI();
            this.closeCartSidebar();
        }, 2000);
    }
    
    setupEmailPopup() {
        // Show email popup after 10 seconds
        setTimeout(() => {
            const emailPopup = document.getElementById('email-popup');
            if (emailPopup && !localStorage.getItem('emailSignup')) {
                emailPopup.classList.add('show');
            }
        }, 10000);
    }
    
    closeEmailPopup() {
        const emailPopup = document.getElementById('email-popup');
        emailPopup.classList.remove('show');
    }
    
    handleNewsletterSignup(form) {
        const email = form.querySelector('input[type="email"]').value;
        
        if (email) {
            // Simulate API call
            setTimeout(() => {
                alert('Thank you for subscribing! Check your email for a 15% discount code.');
                localStorage.setItem('emailSignup', 'true');
                this.closeEmailPopup();
                form.reset();
            }, 1000);
        }
    }
    
    showAddToCartNotification(product) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 5000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <i class="fas fa-check-circle" style="font-size: 1.2rem;"></i>
                <div>
                    <div style="font-weight: 600;">${product.name}</div>
                    <div style="font-size: 0.9rem; opacity: 0.9;">Added to cart</div>
                </div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }
    
    saveWishlist() {
        localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
    }
    
    // Search functionality
    searchProducts(query) {
        return this.products.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.description.toLowerCase().includes(query.toLowerCase()) ||
            product.category.toLowerCase().includes(query.toLowerCase())
        );
    }
    
    // Filter products
    filterProducts(filters) {
        return this.products.filter(product => {
            if (filters.category && product.category !== filters.category) return false;
            if (filters.minPrice && product.price < filters.minPrice) return false;
            if (filters.maxPrice && product.price > filters.maxPrice) return false;
            if (filters.size && !product.sizes.includes(filters.size)) return false;
            if (filters.color && !product.colors.includes(filters.color)) return false;
            return true;
        });
    }
}

// Initialize e-commerce functionality
document.addEventListener('DOMContentLoaded', () => {
    window.ecommerce = new EcommerceManager();
});