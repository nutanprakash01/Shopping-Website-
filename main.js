// Main JavaScript file - Handles general functionality
class MainController {
    constructor() {
        this.isMenuOpen = false;
        this.currentSection = 'home';
        this.scrollPosition = 0;
        
        this.init();
        this.setupNavigation();
        this.setupMobileMenu();
        this.setupSearchFunctionality();
        this.setupSmoothScrolling();
        this.setupIntersectionObserver();
        this.setupKeyboardNavigation();
    }
    
    init() {
        // Initialize all components
        this.setupEventListeners();
        this.handleInitialLoad();
        this.setupPerformanceOptimizations();
    }
    
    setupEventListeners() {
        // Window events
        window.addEventListener('scroll', this.handleScroll.bind(this));
        window.addEventListener('resize', this.handleResize.bind(this));
        window.addEventListener('load', this.handleWindowLoad.bind(this));
        
        // Navigation events
        document.addEventListener('click', this.handleNavigation.bind(this));
        
        // Keyboard events
        document.addEventListener('keydown', this.handleKeyboard.bind(this));
        
        // Touch events for mobile
        document.addEventListener('touchstart', this.handleTouchStart.bind(this));
        document.addEventListener('touchmove', this.handleTouchMove.bind(this));
    }
    
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                this.scrollToSection(targetId);
                this.setActiveNavLink(link);
                
                // Close mobile menu if open
                if (this.isMenuOpen) {
                    this.toggleMobileMenu();
                }
            });
        });
    }
    
    setupMobileMenu() {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        
        if (hamburger) {
            hamburger.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isMenuOpen && !e.target.closest('.nav-container')) {
                this.toggleMobileMenu();
            }
        });
    }
    
    toggleMobileMenu() {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        const navbar = document.querySelector('.navbar');
        
        this.isMenuOpen = !this.isMenuOpen;
        
        if (this.isMenuOpen) {
            hamburger.classList.add('active');
            navMenu.style.display = 'flex';
            navMenu.style.position = 'fixed';
            navMenu.style.top = '80px';
            navMenu.style.left = '0';
            navMenu.style.width = '100%';
            navMenu.style.height = 'calc(100vh - 80px)';
            navMenu.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
            navMenu.style.backdropFilter = 'blur(20px)';
            navMenu.style.flexDirection = 'column';
            navMenu.style.justifyContent = 'center';
            navMenu.style.alignItems = 'center';
            navMenu.style.gap = '2rem';
            navMenu.style.fontSize = '1.2rem';
            navMenu.style.zIndex = '999';
            
            // Animate hamburger
            const spans = hamburger.querySelectorAll('span');
            spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
            
            // Prevent body scroll
            document.body.style.overflow = 'hidden';
            
            // Animate menu items
            if (window.animationController) {
                window.animationController.staggerAnimation(
                    navMenu.querySelectorAll('.nav-link'),
                    { y: 30, opacity: 0 },
                    0.1
                );
            }
        } else {
            hamburger.classList.remove('active');
            navMenu.style.display = '';
            navMenu.style.position = '';
            navMenu.style.top = '';
            navMenu.style.left = '';
            navMenu.style.width = '';
            navMenu.style.height = '';
            navMenu.style.backgroundColor = '';
            navMenu.style.backdropFilter = '';
            navMenu.style.flexDirection = '';
            navMenu.style.justifyContent = '';
            navMenu.style.alignItems = '';
            navMenu.style.gap = '';
            navMenu.style.fontSize = '';
            navMenu.style.zIndex = '';
            
            // Reset hamburger
            const spans = hamburger.querySelectorAll('span');
            spans[0].style.transform = '';
            spans[1].style.opacity = '';
            spans[2].style.transform = '';
            
            // Restore body scroll
            document.body.style.overflow = '';
        }
    }
    
    setupSearchFunctionality() {
        const searchIcon = document.querySelector('.fa-search');
        
        if (searchIcon) {
            searchIcon.addEventListener('click', () => {
                this.showSearchModal();
            });
        }
    }
    
    showSearchModal() {
        const searchModal = document.createElement('div');
        searchModal.className = 'search-modal';
        searchModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 4000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        searchModal.innerHTML = `
            <div class="search-content" style="
                background: white;
                border-radius: 20px;
                padding: 2rem;
                width: 90%;
                max-width: 600px;
                position: relative;
                transform: scale(0.8);
                transition: transform 0.3s ease;
            ">
                <button class="close-search" style="
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: #666;
                ">&times;</button>
                
                <h2 style="margin: 0 0 1.5rem 0; text-align: center;">Search Products</h2>
                
                <div class="search-input-container" style="position: relative; margin-bottom: 1.5rem;">
                    <input type="text" class="search-input" placeholder="Search for products..." style="
                        width: 100%;
                        padding: 1rem 3rem 1rem 1rem;
                        border: 2px solid #eee;
                        border-radius: 50px;
                        font-size: 1rem;
                        outline: none;
                        transition: border-color 0.3s ease;
                    ">
                    <i class="fas fa-search" style="
                        position: absolute;
                        right: 1rem;
                        top: 50%;
                        transform: translateY(-50%);
                        color: #666;
                        cursor: pointer;
                    "></i>
                </div>
                
                <div class="search-results" style="
                    max-height: 300px;
                    overflow-y: auto;
                    border-top: 1px solid #eee;
                    padding-top: 1rem;
                "></div>
            </div>
        `;
        
        document.body.appendChild(searchModal);
        
        // Animate in
        setTimeout(() => {
            searchModal.style.opacity = '1';
            searchModal.querySelector('.search-content').style.transform = 'scale(1)';
        }, 10);
        
        // Focus on input
        const searchInput = searchModal.querySelector('.search-input');
        setTimeout(() => searchInput.focus(), 100);
        
        // Event listeners
        searchModal.querySelector('.close-search').addEventListener('click', () => {
            this.closeSearchModal(searchModal);
        });
        
        searchModal.addEventListener('click', (e) => {
            if (e.target === searchModal) {
                this.closeSearchModal(searchModal);
            }
        });
        
        // Search functionality
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.performSearch(e.target.value, searchModal.querySelector('.search-results'));
            }, 300);
        });
        
        // Enter key search
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.performSearch(e.target.value, searchModal.querySelector('.search-results'));
            }
        });
    }
    
    closeSearchModal(modal) {
        modal.style.opacity = '0';
        modal.querySelector('.search-content').style.transform = 'scale(0.8)';
        setTimeout(() => {
            document.body.removeChild(modal);
        }, 300);
    }
    
    performSearch(query, resultsContainer) {
        if (!query.trim()) {
            resultsContainer.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">Start typing to search...</p>';
            return;
        }
        
        if (window.ecommerce) {
            const results = window.ecommerce.searchProducts(query);
            
            if (results.length === 0) {
                resultsContainer.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No products found.</p>';
                return;
            }
            
            resultsContainer.innerHTML = results.map(product => `
                <div class="search-result-item" style="
                    display: flex;
                    align-items: center;
                    padding: 1rem;
                    border-bottom: 1px solid #eee;
                    cursor: pointer;
                    transition: background-color 0.3s ease;
                " onmouseover="this.style.backgroundColor='#f8f9fa'" onmouseout="this.style.backgroundColor='white'">
                    <img src="${product.image}" alt="${product.name}" style="
                        width: 60px;
                        height: 60px;
                        object-fit: cover;
                        border-radius: 8px;
                        margin-right: 1rem;
                    ">
                    <div style="flex: 1;">
                        <h4 style="margin: 0 0 0.5rem 0; font-size: 1rem;">${product.name}</h4>
                        <p style="margin: 0; color: #666; font-size: 0.9rem;">$${product.price}</p>
                    </div>
                    <button onclick="window.ecommerce.addToCart(${product.id}); this.closest('.search-modal').querySelector('.close-search').click();" style="
                        padding: 0.5rem 1rem;
                        background: linear-gradient(135deg, #667eea, #764ba2);
                        color: white;
                        border: none;
                        border-radius: 20px;
                        font-size: 0.8rem;
                        cursor: pointer;
                    ">Add to Cart</button>
                </div>
            `).join('');
        }
    }
    
    setupSmoothScrolling() {
        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = anchor.getAttribute('href').substring(1);
                this.scrollToSection(targetId);
            });
        });
    }
    
    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (!section) return;
        
        const offsetTop = section.offsetTop - 80; // Account for fixed navbar
        
        if (window.animationController) {
            window.animationController.scrollToSection(sectionId);
        } else {
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
        
        this.currentSection = sectionId;
    }
    
    setActiveNavLink(activeLink) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        activeLink.classList.add('active');
    }
    
    setupIntersectionObserver() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const sectionId = entry.target.id;
                    this.currentSection = sectionId;
                    
                    // Update active nav link
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${sectionId}`) {
                            link.classList.add('active');
                        }
                    });
                    
                    // Update 3D scene if needed
                    if (window.threeScene) {
                        window.threeScene.updateScene(sectionId);
                    }
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '-80px 0px -80px 0px'
        });
        
        sections.forEach(section => {
            observer.observe(section);
        });
    }
    
    setupKeyboardNavigation() {
        // Keyboard shortcuts
        const shortcuts = {
            'KeyS': () => this.showSearchModal(),
            'KeyC': () => window.ecommerce?.toggleCartSidebar(),
            'KeyW': () => window.ecommerce?.toggleWishlistSidebar(),
            'Escape': () => {
                // Close any open modals
                const modals = document.querySelectorAll('.search-modal, .quick-view-modal, .email-popup.show');
                modals.forEach(modal => {
                    if (modal.classList.contains('email-popup')) {
                        window.ecommerce?.closeEmailPopup();
                    } else {
                        modal.querySelector('.close-search, .close-quick-view')?.click();
                    }
                });
                
                // Close mobile menu
                if (this.isMenuOpen) {
                    this.toggleMobileMenu();
                }
            }
        };
        
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                const shortcut = shortcuts[e.code];
                if (shortcut) {
                    e.preventDefault();
                    shortcut();
                }
            } else if (shortcuts[e.code]) {
                shortcut();
            }
        });
    }
    
    handleScroll() {
        this.scrollPosition = window.pageYOffset;
        
        // Update navbar appearance
        const navbar = document.querySelector('.navbar');
        if (this.scrollPosition > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Parallax effects for hero section
        const hero = document.querySelector('.hero');
        if (hero && this.scrollPosition < window.innerHeight) {
            const parallaxSpeed = 0.5;
            hero.style.transform = `translateY(${this.scrollPosition * parallaxSpeed}px)`;
        }
    }
    
    handleResize() {
        // Update Three.js renderer size
        if (window.threeScene && window.threeScene.renderer) {
            window.threeScene.camera.aspect = window.innerWidth / window.innerHeight;
            window.threeScene.camera.updateProjectionMatrix();
            window.threeScene.renderer.setSize(window.innerWidth, window.innerHeight);
        }
        
        // Close mobile menu on resize to desktop
        if (window.innerWidth > 768 && this.isMenuOpen) {
            this.toggleMobileMenu();
        }
    }
    
    handleWindowLoad() {
        // Initialize lookbook and about 3D scenes
        if (window.threeScene) {
            setTimeout(() => {
                window.threeScene.createLookbookScene();
                window.threeScene.createAboutScene();
            }, 1000);
        }
    }
    
    handleNavigation(e) {
        // Handle various navigation clicks
        if (e.target.matches('.btn-primary') && e.target.textContent.includes('Explore')) {
            this.scrollToSection('collection');
        }
        
        if (e.target.matches('.btn-secondary') && e.target.textContent.includes('Watch')) {
            this.playBrandVideo();
        }
    }
    
    handleKeyboard(e) {
        // Handle keyboard navigation
        if (e.key === 'Tab') {
            // Ensure proper tab navigation
            document.body.classList.add('keyboard-navigation');
        }
    }
    
    handleTouchStart(e) {
        this.touchStartY = e.touches[0].clientY;
    }
    
    handleTouchMove(e) {
        if (!this.touchStartY) return;
        
        const touchY = e.touches[0].clientY;
        const diff = this.touchStartY - touchY;
        
        // Implement pull-to-refresh or other touch gestures here
        if (diff > 50 && window.pageYOffset === 0) {
            // Pull down gesture at top of page
            this.showRefreshIndicator();
        }
    }
    
    showRefreshIndicator() {
        // Show a subtle refresh indicator
        const indicator = document.createElement('div');
        indicator.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-size: 0.9rem;
            z-index: 5000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        indicator.textContent = 'Release to refresh';
        document.body.appendChild(indicator);
        
        setTimeout(() => indicator.style.opacity = '1', 10);
        setTimeout(() => {
            indicator.style.opacity = '0';
            setTimeout(() => document.body.removeChild(indicator), 300);
        }, 2000);
    }
    
    playBrandVideo() {
        // Create video modal
        const videoModal = document.createElement('div');
        videoModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 4000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        videoModal.innerHTML = `
            <div style="position: relative; width: 90%; max-width: 800px;">
                <button style="
                    position: absolute;
                    top: -40px;
                    right: 0;
                    background: none;
                    border: none;
                    color: white;
                    font-size: 2rem;
                    cursor: pointer;
                    z-index: 1;
                ">&times;</button>
                <video controls autoplay style="width: 100%; border-radius: 10px;">
                    <source src="https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
            </div>
        `;
        
        document.body.appendChild(videoModal);
        
        setTimeout(() => videoModal.style.opacity = '1', 10);
        
        videoModal.querySelector('button').addEventListener('click', () => {
            videoModal.style.opacity = '0';
            setTimeout(() => document.body.removeChild(videoModal), 300);
        });
        
        videoModal.addEventListener('click', (e) => {
            if (e.target === videoModal) {
                videoModal.querySelector('button').click();
            }
        });
    }
    
    handleInitialLoad() {
        // Set initial active nav link
        const homeLink = document.querySelector('.nav-link[href="#home"]');
        if (homeLink) {
            homeLink.classList.add('active');
        }
        
        // Initialize any saved preferences
        this.loadUserPreferences();
    }
    
    loadUserPreferences() {
        // Load user preferences from localStorage
        const preferences = JSON.parse(localStorage.getItem('userPreferences')) || {};
        
        // Apply preferences
        if (preferences.reducedMotion) {
            document.body.classList.add('reduced-motion');
        }
        
        if (preferences.darkMode) {
            document.body.classList.add('dark-mode');
        }
    }
    
    setupPerformanceOptimizations() {
        // Lazy load images
        const images = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
        
        // Preload critical resources
        this.preloadCriticalResources();
    }
    
    preloadCriticalResources() {
        // Preload fonts
        const fontLinks = [
            'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap'
        ];
        
        fontLinks.forEach(href => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'style';
            link.href = href;
            document.head.appendChild(link);
        });
    }
    
    // Utility methods
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
}

// Initialize main controller when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mainController = new MainController();
    
    // Add some additional CSS for scrolled navbar
    const style = document.createElement('style');
    style.textContent = `
        .navbar.scrolled {
            background: rgba(255, 255, 255, 0.98);
            box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
        }
        
        .keyboard-navigation *:focus {
            outline: 2px solid #667eea;
            outline-offset: 2px;
        }
        
        .reduced-motion * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
        
        @media (prefers-reduced-motion: reduce) {
            * {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        }
    `;
    document.head.appendChild(style);
});