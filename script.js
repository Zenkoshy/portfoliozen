document.addEventListener('DOMContentLoaded', () => {
    
    // 1. INTRO LOADER LOGIC
    // Force light mode initially
    document.body.classList.add('light-mode');
    
    const introLoader = document.getElementById('intro-loader');
    
    // Total duration: ~1.5 - 2s
    setTimeout(() => {
        // Fade out loader
        introLoader.style.opacity = '0';
        
        // After fade transition, remove loader entirely & trigger Dark mode
        setTimeout(() => {
            introLoader.style.display = 'none';
            document.body.classList.remove('light-mode'); // Transitions to dark
            // Initialize animations and particles once dark mode starts
            initScrollObserver();
            initParticles();
        }, 1200); // Wait for the 1.2s CSS transition to finish 
        
    }, 1800);

    // 2. SMOOTH NATIVE SCROLLING VIA LENIS
    const lenis = new Lenis({
        duration: 1.5,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);


    // 3. INTERSECTION OBSERVER FOR SECTIONS
    function initScrollObserver() {
        const scenes = document.querySelectorAll('.scene');
        
        const observerOptions = {
            root: null,
            rootMargin: "0px",
            threshold: 0.15 
        };
        
        const sceneObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if(entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target); // Only animate once
                }
            });
        }, observerOptions);
        
        scenes.forEach(scene => {
            sceneObserver.observe(scene);
        });
    }

    // 4. CUSTOM CANVAS PARTICLE SYSTEM
    function initParticles() {
        const canvas = document.getElementById('particle-canvas');
        const ctx = canvas.getContext('2d');
        
        let width, height;
        let particles = [];
        
        // Network Style Settings
        const particleCount = 80; // Adjust for density
        const connectionDistance = 150; 
        const particleSpeed = 0.5;
        
        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        }
        
        window.addEventListener('resize', resize);
        resize();
        
        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * particleSpeed;
                this.vy = (Math.random() - 0.5) * particleSpeed;
                this.radius = Math.random() * 1.5 + 0.5;
            }
            
            update() {
                this.x += this.vx;
                this.y += this.vy;
                
                // Bounce off edges
                if (this.x < 0 || this.x > width) this.vx *= -1;
                if (this.y < 0 || this.y > height) this.vy *= -1;
            }
            
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
                ctx.fill();
            }
        }
        
        for(let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
        
        function animate() {
            requestAnimationFrame(animate);
            ctx.clearRect(0, 0, width, height);
            
            // Draw lines first (so they are under the nodes)
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < connectionDistance) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        
                        // Opacity scales with distance
                        const opacity = 1 - (distance / connectionDistance);
                        ctx.strokeStyle = `rgba(200, 200, 200, ${opacity * 0.15})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
            
            // Update and draw particles
            particles.forEach(p => {
                p.update();
                p.draw();
            });
        }
        
        animate();
    }
});
