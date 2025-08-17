// GSAP Animations and Scroll Triggers
class AnimationController {
    constructor() {
        this.init();
        this.setupScrollTriggers();
        this.setupHoverEffects();
        this.setupCustomCursor();
        this.setupLoadingAnimation();
    }
    
    init() {
        // Register GSAP plugins
        gsap.registerPlugin(ScrollTrigger);
        
        // Set default ease
        gsap.defaults({ ease: "power2.out", duration: 1 });
    }
    
    setupLoadingAnimation() {
        const loadingScreen = document.getElementById('loading-screen');
        const loadingProgress = document.querySelector('.loading-progress');
        
        // Animate loading bar
        gsap.to(loadingProgress, {
            width: '100%',
            duration: 2,
            ease: 'power2.inOut',
            onComplete: () => {
                // Hide loading screen after animation
                gsap.to(loadingScreen, {
                    opacity: 0,
                    duration: 0.5,
                    delay: 0.5,
                    onComplete: () => {
                        loadingScreen.style.display = 'none';
                        document.body.style.overflow = 'auto';
                        this.startMainAnimations();
                    }
                });
            }
        });
        
        // Prevent scrolling during loading
        document.body.style.overflow = 'hidden';
    }
    
    startMainAnimations() {
        // Animate navigation
        gsap.from('.navbar', {
            y: -100,
            opacity: 0,
            duration: 1,
            delay: 0.2
        });
        
        // Animate hero content (already handled in CSS, but add extra effects)
        gsap.from('.hero-content', {
            scale: 0.8,
            opacity: 0,
            duration: 1.5,
            delay: 0.5,
            ease: 'back.out(1.7)'
        });
        
        // Animate scroll indicator
        gsap.from('.scroll-indicator', {
            y: 50,
            opacity: 0,
            duration: 1,
            delay: 1.5
        });
    }
    
    setupScrollTriggers() {
        // Section fade-ins
        gsap.utils.toArray('section:not(.hero)').forEach((section, index) => {
            gsap.from(section, {
                y: 100,
                opacity: 0,
                duration: 1,
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse'
                }
            });
        });
        
        // Product cards animation
        gsap.utils.toArray('.product-card').forEach((card, index) => {
            gsap.from(card, {
                y: 80,
                opacity: 0,
                rotation: 5,
                duration: 0.8,
                delay: index * 0.1,
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        });
        
        // Timeline animation for about section
        gsap.utils.toArray('.timeline-item').forEach((item, index) => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: item,
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                }
            });
            
            tl.from(item.querySelector('.timeline-year'), {
                x: -50,
                opacity: 0,
                duration: 0.6
            })
            .from(item.querySelector('.timeline-content'), {
                x: 30,
                opacity: 0,
                duration: 0.6
            }, '-=0.3');
        });
        
        // Social grid animation
        gsap.utils.toArray('.social-item').forEach((item, index) => {
            gsap.from(item, {
                scale: 0,
                rotation: 180,
                duration: 0.8,
                delay: index * 0.1,
                ease: 'back.out(1.7)',
                scrollTrigger: {
                    trigger: item,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                }
            });
        });
        
        // Parallax effects
        gsap.utils.toArray('.section-title').forEach(title => {
            gsap.to(title, {
                y: -50,
                scrollTrigger: {
                    trigger: title,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true
                }
            });
        });
        
        // Navbar background change on scroll
        ScrollTrigger.create({
            start: 'top -80',
            end: 99999,
            toggleClass: {
                className: 'scrolled',
                targets: '.navbar'
            }
        });
        
        // Progress bar animation
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 0%;
            height: 3px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            z-index: 9999;
            transition: width 0.1s ease;
        `;
        document.body.appendChild(progressBar);
        
        gsap.to(progressBar, {
            width: '100%',
            ease: 'none',
            scrollTrigger: {
                trigger: document.body,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.3
            }
        });
    }
    
    setupHoverEffects() {
        // Product card hover effects
        document.querySelectorAll('.product-card').forEach(card => {
            const image = card.querySelector('.product-image img');
            const overlay = card.querySelector('.product-overlay');
            
            card.addEventListener('mouseenter', () => {
                gsap.to(card, {
                    y: -10,
                    scale: 1.02,
                    duration: 0.3,
                    ease: 'power2.out'
                });
                
                gsap.to(image, {
                    scale: 1.1,
                    duration: 0.5,
                    ease: 'power2.out'
                });
                
                gsap.to(overlay, {
                    opacity: 1,
                    duration: 0.3
                });
            });
            
            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    y: 0,
                    scale: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                });
                
                gsap.to(image, {
                    scale: 1,
                    duration: 0.5,
                    ease: 'power2.out'
                });
                
                gsap.to(overlay, {
                    opacity: 0,
                    duration: 0.3
                });
            });
        });
        
        // Button hover effects
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                gsap.to(btn, {
                    scale: 1.05,
                    y: -2,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
            
            btn.addEventListener('mouseleave', () => {
                gsap.to(btn, {
                    scale: 1,
                    y: 0,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
        });
        
        // Navigation link hover effects
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('mouseenter', () => {
                gsap.to(link, {
                    y: -2,
                    duration: 0.2,
                    ease: 'power2.out'
                });
            });
            
            link.addEventListener('mouseleave', () => {
                gsap.to(link, {
                    y: 0,
                    duration: 0.2,
                    ease: 'power2.out'
                });
            });
        });
        
        // Social item hover effects
        document.querySelectorAll('.social-item').forEach(item => {
            const overlay = item.querySelector('.social-overlay');
            const image = item.querySelector('img');
            
            item.addEventListener('mouseenter', () => {
                gsap.to(item, {
                    scale: 1.05,
                    duration: 0.3,
                    ease: 'power2.out'
                });
                
                gsap.to(overlay, {
                    opacity: 1,
                    duration: 0.3
                });
                
                gsap.to(image, {
                    scale: 1.1,
                    duration: 0.5,
                    ease: 'power2.out'
                });
            });
            
            item.addEventListener('mouseleave', () => {
                gsap.to(item, {
                    scale: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                });
                
                gsap.to(overlay, {
                    opacity: 0,
                    duration: 0.3
                });
                
                gsap.to(image, {
                    scale: 1,
                    duration: 0.5,
                    ease: 'power2.out'
                });
            });
        });
        
        // Lookbook button effects
        document.querySelectorAll('.lookbook-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all buttons
                document.querySelectorAll('.lookbook-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Animate button
                gsap.to(btn, {
                    scale: 0.95,
                    duration: 0.1,
                    yoyo: true,
                    repeat: 1,
                    ease: 'power2.inOut'
                });
                
                // Trigger lookbook scene change
                const lookType = btn.dataset.look;
                this.changeLookbookScene(lookType);
            });
        });
    }
    
    setupCustomCursor() {
        const cursor = document.querySelector('.custom-cursor');
        const cursorDot = document.querySelector('.custom-cursor-dot');
        
        if (!cursor || !cursorDot) return;
        
        let mouseX = 0, mouseY = 0;
        let cursorX = 0, cursorY = 0;
        let dotX = 0, dotY = 0;
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });
        
        // Smooth cursor animation
        const animateCursor = () => {
            // Main cursor
            cursorX += (mouseX - cursorX) * 0.1;
            cursorY += (mouseY - cursorY) * 0.1;
            cursor.style.transform = `translate(${cursorX - 20}px, ${cursorY - 20}px)`;
            
            // Cursor dot
            dotX += (mouseX - dotX) * 0.8;
            dotY += (mouseY - dotY) * 0.8;
            cursorDot.style.transform = `translate(${dotX - 4}px, ${dotY - 4}px)`;
            
            requestAnimationFrame(animateCursor);
        };
        animateCursor();
        
        // Cursor interactions
        document.querySelectorAll('a, button, .product-card, .nav-icon').forEach(el => {
            el.addEventListener('mouseenter', () => {
                gsap.to(cursor, {
                    scale: 1.5,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
            
            el.addEventListener('mouseleave', () => {
                gsap.to(cursor, {
                    scale: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
        });
    }
    
    changeLookbookScene(lookType) {
        const lookbookContainer = document.getElementById('lookbook-3d');
        if (!lookbookContainer) return;
        
        // Animate transition
        gsap.to(lookbookContainer, {
            opacity: 0,
            scale: 0.9,
            duration: 0.3,
            onComplete: () => {
                // Here you would update the 3D scene based on lookType
                // For now, just animate back in
                gsap.to(lookbookContainer, {
                    opacity: 1,
                    scale: 1,
                    duration: 0.3,
                    ease: 'back.out(1.7)'
                });
            }
        });
    }
    
    // Method to trigger specific animations
    triggerAnimation(type, element, options = {}) {
        switch(type) {
            case 'fadeIn':
                gsap.from(element, {
                    opacity: 0,
                    y: 30,
                    duration: options.duration || 0.6,
                    ease: options.ease || 'power2.out',
                    delay: options.delay || 0
                });
                break;
                
            case 'slideIn':
                gsap.from(element, {
                    x: options.direction === 'right' ? 100 : -100,
                    opacity: 0,
                    duration: options.duration || 0.6,
                    ease: options.ease || 'power2.out',
                    delay: options.delay || 0
                });
                break;
                
            case 'scaleIn':
                gsap.from(element, {
                    scale: 0,
                    opacity: 0,
                    duration: options.duration || 0.6,
                    ease: options.ease || 'back.out(1.7)',
                    delay: options.delay || 0
                });
                break;
                
            case 'bounce':
                gsap.to(element, {
                    y: -10,
                    duration: 0.3,
                    yoyo: true,
                    repeat: 1,
                    ease: 'power2.inOut'
                });
                break;
        }
    }
    
    // Smooth scroll to section
    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (!section) return;
        
        gsap.to(window, {
            duration: 1.5,
            scrollTo: {
                y: section,
                offsetY: 80
            },
            ease: 'power2.inOut'
        });
    }
    
    // Text reveal animation
    revealText(element) {
        const text = element.textContent;
        element.innerHTML = '';
        
        text.split('').forEach((char, index) => {
            const span = document.createElement('span');
            span.textContent = char === ' ' ? '\u00A0' : char;
            span.style.opacity = '0';
            span.style.transform = 'translateY(50px)';
            element.appendChild(span);
            
            gsap.to(span, {
                opacity: 1,
                y: 0,
                duration: 0.5,
                delay: index * 0.03,
                ease: 'power2.out'
            });
        });
    }
    
    // Stagger animation for multiple elements
    staggerAnimation(elements, animation, stagger = 0.1) {
        gsap.from(elements, {
            ...animation,
            stagger: stagger
        });
    }
}

// Initialize animations when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.animationController = new AnimationController();
});