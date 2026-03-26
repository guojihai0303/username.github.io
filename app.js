class ParticleSystem {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.particleCount = 15000;
        this.positions = null;
        this.colors = null;
        this.targetPositions = null;
        this.isPlaying = true;
        this.speed = 1.0;
        this.particleSize = 0.5;
        this.opacity = 1.0;
        this.color = 0x00ffff;
        this.mode = 'vortex';
        this.transitionMode = null;
        this.transitionProgress = 0;
        this.currentText = '';
        this.pendingText = '';
        this.time = 0;
        
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        this.currentMousePosition = { x: 0, y: 0 };
        this.spherical = { theta: Math.PI / 2, phi: Math.PI / 2, radius: 300 };
        
        this.init();
        this.setupControls();
        this.animate();
    }
    
    init() {
        const canvas = document.getElementById('canvas');
        
        this.scene = new THREE.Scene();
        
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            1,
            2000
        );
        this.camera.position.set(0, 0, 300);
        this.camera.lookAt(0, 0, 0);
        
        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true
        });
        
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(1);
        this.renderer.setClearColor(0x000000, 1);
        
        this.createBackgroundStars();
        this.createParticles();
        this.setupEventListeners();
        this.currentText = '';
        this.mode = 'vortex';
        
        setTimeout(() => {
            document.getElementById('loading').classList.add('hidden');
        }, 500);
    }
    
    createBackgroundStars() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 3000;
        const starPositions = new Float32Array(starCount * 3);
        const starColors = new Float32Array(starCount * 3);
        
        this.starData = [];
        
        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            
            starPositions[i3] = (Math.random() - 0.5) * 2000;
            starPositions[i3 + 1] = (Math.random() - 0.5) * 2000;
            starPositions[i3 + 2] = (Math.random() - 0.5) * 2000;
            
            const brightness = Math.random();
            starColors[i3] = brightness;
            starColors[i3 + 1] = brightness;
            starColors[i3 + 2] = brightness;
            
            this.starData.push({
                baseBrightness: brightness,
                phase: Math.random() * Math.PI * 2,
                frequency: 0.01 + Math.random() * 0.03,
                amplitude: 0.2 + Math.random() * 0.3
            });
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        this.starColorsAttribute = new THREE.BufferAttribute(starColors, 3);
        starGeometry.setAttribute('color', this.starColorsAttribute);
        
        const starMaterial = new THREE.PointsMaterial({
            size: 1,
            vertexColors: true,
            transparent: true,
            opacity: 0.6
        });
        
        this.stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(this.stars);
        
        this.createGalaxies();
        this.createPlanets();
    }
    
    createGalaxies() {
        const galaxyCount = 3;
        
        for (let g = 0; g < galaxyCount; g++) {
            const galaxyGeometry = new THREE.BufferGeometry();
            const galaxyParticles = 300;
            const positions = new Float32Array(galaxyParticles * 3);
            const colors = new Float32Array(galaxyParticles * 3);
            
            const centerX = (Math.random() - 0.5) * 1800;
            const centerY = (Math.random() - 0.5) * 1800;
            const centerZ = (Math.random() - 0.5) * 1800;
            
            for (let i = 0; i < galaxyParticles; i++) {
                const i3 = i * 3;
                const radius = Math.random() * 100;
                const angle = Math.random() * Math.PI * 2;
                const height = (Math.random() - 0.5) * 20;
                
                positions[i3] = centerX + Math.cos(angle) * radius;
                positions[i3 + 1] = centerY + height;
                positions[i3 + 2] = centerZ + Math.sin(angle) * radius;
                
                const color = new THREE.Color();
                color.setHSL(0.6 + Math.random() * 0.1, 0.3, 0.5 + Math.random() * 0.3);
                colors[i3] = color.r;
                colors[i3 + 1] = color.g;
                colors[i3 + 2] = color.b;
            }
            
            galaxyGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            galaxyGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            
            const galaxyMaterial = new THREE.PointsMaterial({
                size: 2,
                vertexColors: true,
                transparent: true,
                opacity: 0.4
            });
            
            const galaxy = new THREE.Points(galaxyGeometry, galaxyMaterial);
            galaxy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            this.scene.add(galaxy);
        }
    }
    
    createPlanets() {
        const planetCount = 5;
        
        for (let p = 0; p < planetCount; p++) {
            const planetGeometry = new THREE.BufferGeometry();
            const planetParticles = 150;
            const positions = new Float32Array(planetParticles * 3);
            const colors = new Float32Array(planetParticles * 3);
            
            const centerX = (Math.random() - 0.5) * 1500;
            const centerY = (Math.random() - 0.5) * 1500;
            const centerZ = (Math.random() - 0.5) * 1500;
            const planetSize = 20 + Math.random() * 30;
            
            for (let i = 0; i < planetParticles; i++) {
                const i3 = i * 3;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                const radius = planetSize * (0.8 + Math.random() * 0.2);
                
                positions[i3] = centerX + radius * Math.sin(phi) * Math.cos(theta);
                positions[i3 + 1] = centerY + radius * Math.cos(phi);
                positions[i3 + 2] = centerZ + radius * Math.sin(phi) * Math.sin(theta);
                
                const color = new THREE.Color();
                color.setHSL(Math.random() * 0.3, 0.4, 0.3 + Math.random() * 0.2);
                colors[i3] = color.r;
                colors[i3 + 1] = color.g;
                colors[i3 + 2] = color.b;
            }
            
            planetGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            planetGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            
            const planetMaterial = new THREE.PointsMaterial({
                size: 3,
                vertexColors: true,
                transparent: true,
                opacity: 0.3
            });
            
            const planet = new THREE.Points(planetGeometry, planetMaterial);
            this.scene.add(planet);
        }
    }
    
    createParticles() {
        if (this.particles) {
            this.scene.remove(this.particles);
        }
        
        const geometry = new THREE.BufferGeometry();
        this.positions = new Float32Array(this.particleCount * 3);
        this.colors = new Float32Array(this.particleCount * 3);
        this.targetPositions = new Float32Array(this.particleCount * 3);
        
        const colorObj = new THREE.Color(this.color);
        
        for (let i = 0; i < this.particleCount; i++) {
            this.initVortexParticle(i);
            
            this.colors[i * 3] = colorObj.r;
            this.colors[i * 3 + 1] = colorObj.g;
            this.colors[i * 3 + 2] = colorObj.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.5,
            vertexColors: true,
            transparent: true,
            opacity: this.opacity,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }
    
    initVortexParticle(index) {
        const i = index;
        const t = i / this.particleCount;
        const radius = Math.random() * 150 + 20;
        const angle = t * Math.PI * 20;
        const y = (Math.random() - 0.5) * 200;
        
        this.positions[i * 3] = Math.cos(angle) * radius;
        this.positions[i * 3 + 1] = y;
        this.positions[i * 3 + 2] = Math.sin(angle) * radius;
        
        this.targetPositions[i * 3] = this.positions[i * 3];
        this.targetPositions[i * 3 + 1] = this.positions[i * 3 + 1];
        this.targetPositions[i * 3 + 2] = this.positions[i * 3 + 2];
    }
    
    updateVortex() {
        for (let i = 0; i < this.particleCount; i++) {
            const x = this.positions[i * 3];
            const y = this.positions[i * 3 + 1];
            const z = this.positions[i * 3 + 2];
            
            const angle = Math.atan2(z, x);
            const radius = Math.sqrt(x * x + z * z);
            
            const newAngle = angle + 0.02 * this.speed;
            const newRadius = radius + Math.sin(this.time * 0.001 + i * 0.01) * 0.1;
            
            this.positions[i * 3] = Math.cos(newAngle) * newRadius;
            this.positions[i * 3 + 1] = y + Math.sin(this.time * 0.002 + i * 0.02) * 0.3 * this.speed;
            this.positions[i * 3 + 2] = Math.sin(newAngle) * newRadius;
        }
    }
    
    createTextShape(text) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 2048;
        canvas.height = 1024;
        
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#fff';
        const fontSize = Math.min(320, canvas.width / (text.length || 1) * 2);
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = [];
        
        for (let y = 0; y < canvas.height; y += 2) {
            for (let x = 0; x < canvas.width; x += 2) {
                const index = (y * canvas.width + x) * 4;
                if (imageData.data[index] > 128) {
                    pixels.push({
                        x: (x - canvas.width / 2) * 0.35,
                        y: -(y - canvas.height / 2) * 0.35
                    });
                }
            }
        }
        
        return pixels;
    }
    
    morphToText(text) {
        const pixels = this.createTextShape(text);
        
        if (pixels.length === 0) {
            return;
        }
        
        this.mode = 'text';
        
        if (this.currentText === '') {
            this.camera.position.set(0, 0, 300);
            this.camera.lookAt(0, 0, 0);
        }
        
        const depthLayers = 5;
        const depthSpacing = 0;
        
        for (let i = 0; i < this.particleCount; i++) {
            const pixelIndex = Math.floor((i / this.particleCount) * pixels.length);
            const pixel = pixels[pixelIndex];
            const layer = i % depthLayers;
            const zDepth = (layer - (depthLayers - 1) / 2) * depthSpacing;
            
            const offset = {
                x: (Math.random() - 0.5) * 1.5,
                y: (Math.random() - 0.5) * 1.5,
                z: (Math.random() - 0.5) * 2
            };
            
            this.targetPositions[i * 3] = pixel.x + offset.x;
            this.targetPositions[i * 3 + 1] = pixel.y + offset.y;
            this.targetPositions[i * 3 + 2] = zDepth + offset.z;
        }
    }
    
    resetToVortex() {
        this.mode = 'vortex';
        
        for (let i = 0; i < this.particleCount; i++) {
            const t = i / this.particleCount;
            const radius = Math.random() * 150 + 20;
            const angle = t * Math.PI * 20;
            const y = (Math.random() - 0.5) * 200;
            
            this.targetPositions[i * 3] = Math.cos(angle) * radius;
            this.targetPositions[i * 3 + 1] = y;
            this.targetPositions[i * 3 + 2] = Math.sin(angle) * radius;
        }
    }
    
    updateMorph() {
        const lerpFactor = 0.05 * this.speed;
        
        if (this.transitionMode === 'toVortex') {
            this.transitionProgress += lerpFactor;
            if (this.transitionProgress >= 1) {
                this.transitionMode = null;
                this.transitionProgress = 0;
                this.mode = 'vortex';
                if (this.pendingText) {
                    this.currentText = this.pendingText;
                    this.pendingText = '';
                    this.morphToText(this.currentText);
                }
            }
        }
        
        for (let i = 0; i < this.particleCount; i++) {
            this.positions[i * 3] += (this.targetPositions[i * 3] - this.positions[i * 3]) * lerpFactor;
            this.positions[i * 3 + 1] += (this.targetPositions[i * 3 + 1] - this.positions[i * 3 + 1]) * lerpFactor;
            this.positions[i * 3 + 2] += (this.targetPositions[i * 3 + 2] - this.positions[i * 3 + 2]) * lerpFactor;
            
            if (this.mode === 'text') {
                const z = this.targetPositions[i * 3 + 2];
                const depthFactor = 1 + Math.abs(z) * 0.01;
                this.positions[i * 3] += Math.sin(this.time * 0.003 + i * 0.01) * 0.05 * this.speed * depthFactor;
                this.positions[i * 3 + 1] += Math.cos(this.time * 0.003 + i * 0.015) * 0.05 * this.speed * depthFactor;
                this.positions[i * 3 + 2] += Math.sin(this.time * 0.004 + i * 0.02) * 0.03 * this.speed;
            }
        }
    }
    
    startTransitionToVortex() {
        if (this.transitionMode === 'toVortex') return;
        this.transitionMode = 'toVortex';
        this.transitionProgress = 0;
        this.resetToVortex();
    }
    
    updateCameraPosition() {
        this.camera.position.x = this.spherical.radius * Math.sin(this.spherical.phi) * Math.cos(this.spherical.theta);
        this.camera.position.y = this.spherical.radius * Math.cos(this.spherical.phi);
        this.camera.position.z = this.spherical.radius * Math.sin(this.spherical.phi) * Math.sin(this.spherical.theta);
        this.camera.lookAt(0, 0, 0);
    }
    
    updateMouseInteraction() {
        if (!this.particles) return;
        
        const mouse = new THREE.Vector2();
        mouse.x = (this.currentMousePosition.x / window.innerWidth) * 2 - 1;
        mouse.y = -(this.currentMousePosition.y / window.innerHeight) * 2 + 1;
        
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);
        
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const intersectPoint = new THREE.Vector3();
        raycaster.ray.intersectPlane(plane, intersectPoint);
        
        if (!intersectPoint) return;
        
        const mouseForce = 20;
        const mouseRadius = 30;
        
        for (let i = 0; i < this.particleCount; i++) {
            const i3 = i * 3;
            const particlePos = new THREE.Vector3(
                this.positions[i3],
                this.positions[i3 + 1],
                this.positions[i3 + 2]
            );
            
            const distance = particlePos.distanceTo(intersectPoint);
            
            if (distance < mouseRadius) {
                const forceDirection = particlePos.clone().sub(intersectPoint).normalize();
                const forceMagnitude = (1 - distance / mouseRadius) * mouseForce * 0.01 * this.speed;
                
                this.positions[i3] += forceDirection.x * forceMagnitude;
                this.positions[i3 + 1] += forceDirection.y * forceMagnitude;
                this.positions[i3 + 2] += forceDirection.z * forceMagnitude;
            }
        }
    }
    
    setupEventListeners() {
        const canvas = this.renderer.domElement;
        
        canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.previousMousePosition = { x: e.clientX, y: e.clientY };
        });
        
        canvas.addEventListener('mousemove', (e) => {
            this.currentMousePosition = { x: e.clientX, y: e.clientY };
            
            if (!this.isDragging) return;
            
            const deltaX = e.clientX - this.previousMousePosition.x;
            const deltaY = e.clientY - this.previousMousePosition.y;
            
            this.spherical.theta -= deltaX * 0.01;
            this.spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.spherical.phi + deltaY * 0.01));
            
            this.updateCameraPosition();
            this.previousMousePosition = { x: e.clientX, y: e.clientY };
        });
        
        canvas.addEventListener('mouseup', () => {
            this.isDragging = false;
        });
        
        canvas.addEventListener('mouseleave', () => {
            this.isDragging = false;
        });
        
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.spherical.radius = Math.max(50, Math.min(800, this.spherical.radius + e.deltaY * 0.5));
            this.updateCameraPosition();
        }, { passive: false });
        
        canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                this.isDragging = true;
                this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
        });
        
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!this.isDragging || e.touches.length !== 1) return;
            
            const deltaX = e.touches[0].clientX - this.previousMousePosition.x;
            const deltaY = e.touches[0].clientY - this.previousMousePosition.y;
            
            this.spherical.theta -= deltaX * 0.01;
            this.spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.spherical.phi + deltaY * 0.01));
            
            this.updateCameraPosition();
            this.previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }, { passive: false });
        
        canvas.addEventListener('touchend', () => {
            this.isDragging = false;
        });
        
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    setupControls() {
        const textInput = document.getElementById('textInput');
        const speedRange = document.getElementById('speedRange');
        const speedValue = document.getElementById('speedValue');
        const countRange = document.getElementById('countRange');
        const countValue = document.getElementById('countValue');
        const colorPicker = document.getElementById('colorPicker');
        const opacityRange = document.getElementById('opacityRange');
        const opacityValue = document.getElementById('opacityValue');
        
        textInput.addEventListener('input', (e) => {
            const newText = e.target.value.trim();
            
            if (newText === '') {
                this.pendingText = '';
                if (this.mode !== 'vortex' || this.transitionMode) {
                    this.startTransitionToVortex();
                }
            } else if (newText !== this.currentText) {
                if (this.mode === 'vortex' && !this.transitionMode) {
                    this.currentText = newText;
                    this.morphToText(newText);
                } else {
                    this.pendingText = newText;
                    this.startTransitionToVortex();
                }
            }
        });
        
        speedRange.addEventListener('input', (e) => {
            this.speed = parseFloat(e.target.value);
            speedValue.textContent = this.speed.toFixed(1);
        });
        
        countRange.addEventListener('input', (e) => {
            this.particleCount = parseInt(e.target.value);
            countValue.textContent = this.particleCount;
        });
        
        countRange.addEventListener('change', () => {
            const currentMode = this.mode;
            const currentText = textInput.value.trim();
            this.createParticles();
            if (currentMode === 'text' && currentText) {
                this.morphToText(currentText);
            }
        });
        
        colorPicker.addEventListener('input', (e) => {
            this.color = parseInt(e.target.value.replace('#', ''), 16);
            const colorObj = new THREE.Color(this.color);
            
            for (let i = 0; i < this.particleCount; i++) {
                this.colors[i * 3] = colorObj.r;
                this.colors[i * 3 + 1] = colorObj.g;
                this.colors[i * 3 + 2] = colorObj.b;
            }
            
            if (this.particles) {
                this.particles.geometry.attributes.color.needsUpdate = true;
            }
        });
        
        opacityRange.addEventListener('input', (e) => {
            this.opacity = parseFloat(e.target.value);
            opacityValue.textContent = this.opacity.toFixed(1);
            if (this.particles) {
                this.particles.material.opacity = this.opacity;
            }
        });
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        if (this.isPlaying) {
            this.time++;
            
            if (this.stars && this.starData && this.starColorsAttribute) {
                this.stars.rotation.x += 0.0002;
                this.stars.rotation.y += 0.0003;
                
                for (let i = 0; i < this.starData.length; i++) {
                    const star = this.starData[i];
                    const i3 = i * 3;
                    const brightness = star.baseBrightness + Math.sin(this.time * star.frequency + star.phase) * star.amplitude;
                    this.starColorsAttribute.array[i3] = brightness;
                    this.starColorsAttribute.array[i3 + 1] = brightness;
                    this.starColorsAttribute.array[i3 + 2] = brightness;
                }
                this.starColorsAttribute.needsUpdate = true;
            }
            
            if (this.mode === 'vortex') {
                this.updateVortex();
            }
            
            this.updateMorph();
            
            if (this.mode === 'text') {
                this.updateMouseInteraction();
            }
            
            if (this.particles) {
                this.particles.geometry.attributes.position.needsUpdate = true;
            }
        }
        
        this.renderer.render(this.scene, this.camera);
    }
}

function checkWebGLSupport() {
    try {
        const canvas = document.createElement('canvas');
        return !!(
            window.WebGLRenderingContext &&
            (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
        );
    } catch (e) {
        return false;
    }
}

function waitForThreeJS() {
    return new Promise((resolve, reject) => {
        let attempts = 0;
        const maxAttempts = 100;
        
        const check = () => {
            if (typeof THREE !== 'undefined') {
                resolve();
                return;
            }
            
            attempts++;
            if (attempts >= maxAttempts) {
                reject(new Error('Three.js 加载超时'));
                return;
            }
            
            setTimeout(check, 50);
        };
        
        check();
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    const loadingEl = document.getElementById('loading');
    
    if (window.threeJSError) {
        loadingEl.innerHTML = `
            <p style="color: #ff6b6b; font-size: 16px;">库加载失败</p>
            <p style="color: #888; font-size: 12px; margin-top: 10px;">${window.threeJSError}</p>
            <p style="color: #666; font-size: 11px; margin-top: 5px;">请检查网络连接或刷新页面重试</p>
        `;
        return;
    }
    
    if (!checkWebGLSupport()) {
        loadingEl.innerHTML = `
            <p style="color: #ff6b6b; font-size: 16px;">WebGL 不支持</p>
            <p style="color: #888; font-size: 12px; margin-top: 10px;">您的浏览器不支持 WebGL</p>
            <p style="color: #666; font-size: 11px; margin-top: 5px;">请使用 Chrome、Firefox、Safari 或 Edge 浏览器</p>
        `;
        return;
    }
    
    try {
        await waitForThreeJS();
        new ParticleSystem();
    } catch (error) {
        console.error('初始化失败:', error);
        loadingEl.innerHTML = `
            <p style="color: #ff6b6b; font-size: 16px;">加载失败</p>
            <p style="color: #888; font-size: 12px; margin-top: 10px;">错误: ${error.message}</p>
            <p style="color: #666; font-size: 11px; margin-top: 5px;">请刷新页面重试</p>
        `;
    }
});