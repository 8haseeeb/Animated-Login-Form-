let isOn = false;
const body = document.body;
const lampHandle = document.getElementById('lamp-handle');
const stringLine = document.querySelector('.string-line');
const loginCard = document.getElementById('login-card');
const loginForm = document.querySelector('form');
const submitBtn = document.querySelector('.btn-signin');

// Initialize GSAP
gsap.set(loginCard, { opacity: 0, scale: 0.9, y: 20, visibility: 'hidden' });

function toggleLamp(forcedState = null) {
    if (forcedState !== null) {
        isOn = forcedState;
    } else {
        isOn = !isOn;
    }
    
    // 1. Animate String Pull (Elastic Effect)
    const pullTl = gsap.timeline();
    pullTl.to(stringLine, { height: 110, duration: 0.15, ease: "power1.out" })
          .to(lampHandle, { y: 30, duration: 0.15, ease: "power1.out" }, 0)
          .to(stringLine, { height: 80, duration: 0.4, ease: "elastic.out(1, 0.3)" })
          .to(lampHandle, { y: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" }, "-=0.4");

    // 2. State Transition
    if (isOn) {
        body.classList.add('lamp-on');
        body.classList.remove('lamp-off');
        
        gsap.to(loginCard, { 
            opacity: 1, 
            scale: 1, 
            y: 0, 
            visibility: 'visible',
            duration: 0.6, 
            delay: 0.2,
            ease: "back.out(1.7)"
        });
        
    } else {
        body.classList.remove('lamp-on');
        body.classList.add('lamp-off');
        
        gsap.to(loginCard, { 
            opacity: 0, 
            scale: 0.9, 
            y: 20, 
            duration: 0.4,
            ease: "power2.in",
            onComplete: () => {
                gsap.set(loginCard, { visibility: 'hidden' });
            }
        });
    }
}

// Add event listeners
lampHandle.addEventListener('click', () => toggleLamp());

let isLogin = true;
const formTitle = document.getElementById('form-title');
const emailGroup = document.getElementById('email-group');
const toggleAuth = document.getElementById('toggle-auth');
const toggleText = document.getElementById('toggle-text');

function handleToggle(e) {
    if (e) e.preventDefault();
    isLogin = !isLogin;
    
    if (isLogin) {
        loginCard.classList.remove('register-mode');
        formTitle.textContent = 'Welcome';
        emailGroup.style.display = 'none';
        submitBtn.textContent = 'Sign In';
        toggleText.innerHTML = "Don't have an account? <a href='#' id='toggle-auth'>Register</a>";
    } else {
        loginCard.classList.add('register-mode');
        formTitle.textContent = 'Join Us';
        emailGroup.style.display = 'block';
        submitBtn.textContent = 'Create Account';
        toggleText.innerHTML = "Already have an account? <a href='#' id='toggle-auth'>Login</a>";
    }
    
    // Re-attach listener because we replaced toggleText.innerHTML
    const newToggle = document.getElementById('toggle-auth');
    if (newToggle) {
        newToggle.addEventListener('click', handleToggle);
    }
}

// Initial attachment
if (toggleAuth) {
    toggleAuth.addEventListener('click', handleToggle);
}

// Login/Register Logic
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const emailInput = document.getElementById('reg-email');

    // Basic validation
    if (!usernameInput.value || !passwordInput.value || (!isLogin && !emailInput.value)) {
        alert('Please fill in all fields.');
        return;
    }

    // Update UI state
    const originalText = submitBtn.textContent;
    submitBtn.textContent = isLogin ? 'Authenticating...' : 'Creating Account...';
    submitBtn.disabled = true;

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin 
        ? { username: usernameInput.value, password: passwordInput.value }
        : { username: usernameInput.value, email: emailInput.value, password: passwordInput.value };

    try {
        const response = await fetch(`http://localhost:5153${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            if (isLogin) {
                const data = await response.json();
                localStorage.setItem('jwt_token', data.token);
                localStorage.setItem('username', data.username);
                
                submitBtn.textContent = 'Success!';
                submitBtn.style.background = '#27ae60';
                submitBtn.style.color = 'white';

                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 800);
            } else {
                alert('Account created! You can now login.');
                // Switch to login
                isLogin = true;
                formTitle.textContent = 'Welcome';
                emailGroup.style.display = 'none';
                submitBtn.textContent = 'Sign In';
                toggleText.innerHTML = "Don't have an account? <a href='#' id='toggle-auth'>Register</a>";
                // Force re-attach or just let them click
            }
        } else {
            const error = await response.text();
            alert('Operation failed: ' + error);
        }
    } catch (err) {
        console.error(err);
        alert('Cannot connect to the backend server. Please ensure the API is running at http://localhost:5153');
    } finally {
        if (submitBtn.textContent !== 'Success!') {
            submitBtn.textContent = isLogin ? 'Sign In' : 'Create Account';
            submitBtn.disabled = false;
        }
    }
});

// Dragging logic (Optional bonus)
let isDragging = false;
let startY = 0;

lampHandle.addEventListener('mousedown', (e) => {
    isDragging = true;
    startY = e.clientY;
});

window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaY = e.clientY - startY;
    if (deltaY > 0 && deltaY < 50) {
        gsap.set(stringLine, { height: 80 + deltaY });
        gsap.set(lampHandle, { y: deltaY });
    }
});

window.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const deltaY = e.clientY - startY;
    if (deltaY > 30) {
        toggleLamp();
    } else {
        // Snap back if not pulled enough
        gsap.to(stringLine, { height: 80, duration: 0.3, ease: "elastic.out(1, 0.3)" });
        gsap.to(lampHandle, { y: 0, duration: 0.3, ease: "elastic.out(1, 0.3)" });
    }
});
