// Three.js Scene Setup and 3D Animations
class ThreeScene {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.clothingItems = [];
        this.mannequins = [];
        this.particles = [];
        this.mouse = { x: 0, y: 0 };
        this.raycaster = new THREE.Raycaster();
        this.clock = new THREE.Clock();
        
        this.init();
        this.createLighting();
        this.createParticles();
        this.createClothingItems();
        this.createMannequins();
        this.setupEventListeners();
        this.animate();
    }
    
    init() {
        const container = document.getElementById('three-container');
        
        // Scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x1a1a1a, 50, 200);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 5, 15);
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        
        container.appendChild(this.renderer.domElement);
        
        // Controls (disabled for auto-rotation)
        // this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        // this.controls.enableDamping = true;
        // this.controls.dampingFactor = 0.05;
    }
    
    createLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        // Main directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50;
        this.scene.add(directionalLight);
        
        // Rim light
        const rimLight = new THREE.DirectionalLight(0x667eea, 0.5);
        rimLight.position.set(-10, 5, -5);
        this.scene.add(rimLight);
        
        // Point lights for accent
        const pointLight1 = new THREE.PointLight(0x764ba2, 0.8, 20);
        pointLight1.position.set(5, 8, 5);
        this.scene.add(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0x667eea, 0.6, 15);
        pointLight2.position.set(-5, 6, -5);
        this.scene.add(pointLight2);
    }
    
    createParticles() {
        const particleCount = 200;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        const color1 = new THREE.Color(0x667eea);
        const color2 = new THREE.Color(0x764ba2);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Position
            positions[i3] = (Math.random() - 0.5) * 50;
            positions[i3 + 1] = (Math.random() - 0.5) * 30;
            positions[i3 + 2] = (Math.random() - 0.5) * 50;
            
            // Color
            const mixedColor = color1.clone().lerp(color2, Math.random());
            colors[i3] = mixedColor.r;
            colors[i3 + 1] = mixedColor.g;
            colors[i3 + 2] = mixedColor.b;
            
            // Size
            sizes[i] = Math.random() * 3 + 1;
        }
        
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 }
            },
            vertexShader: `
                attribute float size;
                attribute vec3 color;
                varying vec3 vColor;
                uniform float time;
                
                void main() {
                    vColor = color;
                    vec3 pos = position;
                    pos.y += sin(time + position.x * 0.01) * 2.0;
                    pos.x += cos(time + position.z * 0.01) * 1.0;
                    
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    float r = distance(gl_PointCoord, vec2(0.5));
                    if (r > 0.5) discard;
                    
                    float alpha = 1.0 - (r * 2.0);
                    gl_FragColor = vec4(vColor, alpha * 0.8);
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending
        });
        
        this.particleSystem = new THREE.Points(geometry, material);
        this.scene.add(this.particleSystem);
    }
    
    createClothingItems() {
        // Create floating clothing items
        const clothingGeometries = [
            new THREE.BoxGeometry(2, 3, 0.5), // Jacket
            new THREE.CylinderGeometry(1.5, 2, 3, 8), // Dress
            new THREE.BoxGeometry(2, 2.5, 0.3), // Shirt
            new THREE.SphereGeometry(0.8, 16, 16) // Accessory
        ];
        
        const materials = [
            new THREE.MeshPhysicalMaterial({
                color: 0x2c3e50,
                metalness: 0.1,
                roughness: 0.8,
                clearcoat: 0.3
            }),
            new THREE.MeshPhysicalMaterial({
                color: 0xe74c3c,
                metalness: 0.0,
                roughness: 0.9,
                transmission: 0.1
            }),
            new THREE.MeshPhysicalMaterial({
                color: 0x3498db,
                metalness: 0.2,
                roughness: 0.7
            }),
            new THREE.MeshPhysicalMaterial({
                color: 0xf39c12,
                metalness: 0.8,
                roughness: 0.2
            })
        ];
        
        for (let i = 0; i < 6; i++) {
            const geometry = clothingGeometries[i % clothingGeometries.length];
            const material = materials[i % materials.length];
            const mesh = new THREE.Mesh(geometry, material);
            
            // Random positioning
            mesh.position.set(
                (Math.random() - 0.5) * 30,
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 20
            );
            
            // Random rotation
            mesh.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            );
            
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            
            // Store original position for animation
            mesh.userData = {
                originalPosition: mesh.position.clone(),
                rotationSpeed: {
                    x: (Math.random() - 0.5) * 0.02,
                    y: (Math.random() - 0.5) * 0.02,
                    z: (Math.random() - 0.5) * 0.02
                },
                floatSpeed: Math.random() * 0.02 + 0.01,
                floatRange: Math.random() * 2 + 1
            };
            
            this.clothingItems.push(mesh);
            this.scene.add(mesh);
        }
    }
    
    createMannequins() {
        // Create simple mannequin shapes
        for (let i = 0; i < 2; i++) {
            const group = new THREE.Group();
            
            // Body
            const bodyGeometry = new THREE.CylinderGeometry(1, 1.2, 4, 8);
            const bodyMaterial = new THREE.MeshPhysicalMaterial({
                color: 0xf8f9fa,
                metalness: 0.1,
                roughness: 0.8,
                transmission: 0.2,
                opacity: 0.9,
                transparent: true
            });
            const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
            body.position.y = 2;
            body.castShadow = true;
            group.add(body);
            
            // Head
            const headGeometry = new THREE.SphereGeometry(0.8, 16, 16);
            const head = new THREE.Mesh(headGeometry, bodyMaterial);
            head.position.y = 5;
            head.castShadow = true;
            group.add(head);
            
            // Arms
            const armGeometry = new THREE.CylinderGeometry(0.3, 0.3, 3, 8);
            const leftArm = new THREE.Mesh(armGeometry, bodyMaterial);
            leftArm.position.set(-1.5, 2.5, 0);
            leftArm.rotation.z = Math.PI / 6;
            leftArm.castShadow = true;
            group.add(leftArm);
            
            const rightArm = new THREE.Mesh(armGeometry, bodyMaterial);
            rightArm.position.set(1.5, 2.5, 0);
            rightArm.rotation.z = -Math.PI / 6;
            rightArm.castShadow = true;
            group.add(rightArm);
            
            // Position mannequins
            group.position.set(
                i === 0 ? -8 : 8,
                0,
                i === 0 ? -5 : 5
            );
            
            group.userData = {
                rotationSpeed: (Math.random() - 0.5) * 0.01,
                originalY: group.position.y
            };
            
            this.mannequins.push(group);
            this.scene.add(group);
        }
    }
    
    setupEventListeners() {
        // Mouse movement
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
        
        // Scroll events for camera movement
        window.addEventListener('scroll', () => {
            const scrollPercent = window.pageYOffset / (document.documentElement.scrollHeight - window.innerHeight);
            this.camera.position.y = 5 + scrollPercent * 10;
            this.camera.lookAt(0, 0, 0);
        });
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const time = this.clock.getElapsedTime();
        
        // Update particle system
        if (this.particleSystem) {
            this.particleSystem.material.uniforms.time.value = time;
            this.particleSystem.rotation.y += 0.001;
        }
        
        // Animate clothing items
        this.clothingItems.forEach((item, index) => {
            // Rotation
            item.rotation.x += item.userData.rotationSpeed.x;
            item.rotation.y += item.userData.rotationSpeed.y;
            item.rotation.z += item.userData.rotationSpeed.z;
            
            // Floating motion
            item.position.y = item.userData.originalPosition.y + 
                Math.sin(time * item.userData.floatSpeed + index) * item.userData.floatRange;
            
            // Mouse interaction
            const distance = item.position.distanceTo(this.camera.position);
            if (distance < 20) {
                item.position.x += (this.mouse.x * 2 - item.position.x) * 0.02;
                item.position.z += (this.mouse.y * 2 - item.position.z) * 0.02;
            }
        });
        
        // Animate mannequins
        this.mannequins.forEach((mannequin, index) => {
            mannequin.rotation.y += mannequin.userData.rotationSpeed;
            mannequin.position.y = mannequin.userData.originalY + 
                Math.sin(time * 0.5 + index * Math.PI) * 0.5;
        });
        
        // Camera auto-rotation
        this.camera.position.x = Math.sin(time * 0.1) * 20;
        this.camera.position.z = Math.cos(time * 0.1) * 20;
        this.camera.lookAt(0, 0, 0);
        
        // Mouse parallax effect
        this.camera.position.x += this.mouse.x * 2;
        this.camera.position.y += this.mouse.y * 2;
        
        this.renderer.render(this.scene, this.camera);
    }
    
    // Method to change scene based on section
    updateScene(section) {
        switch(section) {
            case 'lookbook':
                this.createLookbookScene();
                break;
            case 'about':
                this.createAboutScene();
                break;
            default:
                // Default hero scene
                break;
        }
    }
    
    createLookbookScene() {
        const lookbookContainer = document.getElementById('lookbook-3d');
        if (!lookbookContainer) return;
        
        // Create separate scene for lookbook
        const lookbookScene = new THREE.Scene();
        const lookbookCamera = new THREE.PerspectiveCamera(
            75,
            lookbookContainer.clientWidth / lookbookContainer.clientHeight,
            0.1,
            1000
        );
        const lookbookRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        
        lookbookRenderer.setSize(lookbookContainer.clientWidth, lookbookContainer.clientHeight);
        lookbookRenderer.setClearColor(0x000000, 0);
        lookbookContainer.appendChild(lookbookRenderer.domElement);
        
        // Add lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        lookbookScene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 5, 5);
        lookbookScene.add(directionalLight);
        
        // Create outfit display
        const outfitGroup = new THREE.Group();
        
        // Simple outfit representation
        const shirtGeometry = new THREE.BoxGeometry(2, 2.5, 0.3);
        const shirtMaterial = new THREE.MeshPhysicalMaterial({
            color: 0x3498db,
            metalness: 0.1,
            roughness: 0.8
        });
        const shirt = new THREE.Mesh(shirtGeometry, shirtMaterial);
        shirt.position.y = 1;
        outfitGroup.add(shirt);
        
        const pantsGeometry = new THREE.BoxGeometry(2, 3, 0.5);
        const pantsMaterial = new THREE.MeshPhysicalMaterial({
            color: 0x2c3e50,
            metalness: 0.2,
            roughness: 0.9
        });
        const pants = new THREE.Mesh(pantsGeometry, pantsMaterial);
        pants.position.y = -1.5;
        outfitGroup.add(pants);
        
        lookbookScene.add(outfitGroup);
        lookbookCamera.position.set(0, 0, 5);
        
        // Animation loop for lookbook
        const animateLookbook = () => {
            requestAnimationFrame(animateLookbook);
            outfitGroup.rotation.y += 0.01;
            lookbookRenderer.render(lookbookScene, lookbookCamera);
        };
        animateLookbook();
        
        // Store reference for cleanup
        this.lookbookRenderer = lookbookRenderer;
    }
    
    createAboutScene() {
        const aboutContainer = document.getElementById('about-3d');
        if (!aboutContainer) return;
        
        // Create separate scene for about section
        const aboutScene = new THREE.Scene();
        const aboutCamera = new THREE.PerspectiveCamera(
            75,
            aboutContainer.clientWidth / aboutContainer.clientHeight,
            0.1,
            1000
        );
        const aboutRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        
        aboutRenderer.setSize(aboutContainer.clientWidth, aboutContainer.clientHeight);
        aboutRenderer.setClearColor(0x000000, 0);
        aboutContainer.appendChild(aboutRenderer.domElement);
        
        // Add lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        aboutScene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 5, 5);
        aboutScene.add(directionalLight);
        
        // Create abstract brand representation
        const brandGroup = new THREE.Group();
        
        // Create interconnected spheres representing growth
        for (let i = 0; i < 5; i++) {
            const sphereGeometry = new THREE.SphereGeometry(0.5 + i * 0.2, 16, 16);
            const sphereMaterial = new THREE.MeshPhysicalMaterial({
                color: new THREE.Color().setHSL(0.6 + i * 0.1, 0.8, 0.6),
                metalness: 0.3,
                roughness: 0.4,
                transmission: 0.3,
                opacity: 0.8,
                transparent: true
            });
            const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
            sphere.position.set(
                Math.cos(i * Math.PI * 0.4) * 2,
                i * 0.5 - 1,
                Math.sin(i * Math.PI * 0.4) * 2
            );
            brandGroup.add(sphere);
        }
        
        aboutScene.add(brandGroup);
        aboutCamera.position.set(0, 0, 8);
        
        // Animation loop for about section
        const animateAbout = () => {
            requestAnimationFrame(animateAbout);
            brandGroup.rotation.y += 0.005;
            brandGroup.rotation.x += 0.002;
            aboutRenderer.render(aboutScene, aboutCamera);
        };
        animateAbout();
        
        // Store reference for cleanup
        this.aboutRenderer = aboutRenderer;
    }
}

// Initialize the scene when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.threeScene = new ThreeScene();
});