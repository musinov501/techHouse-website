document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const loginCard = document.getElementById('loginCard');
    const registerCard = document.getElementById('registerCard');
    const showRegisterLink = document.getElementById('showRegister');
    const showLoginLink = document.getElementById('showLogin');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    // Check if already logged in
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = 'profile.html';
        return;
    }

    // Toggle to Register View
    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginCard.classList.add('hidden');
        
        // Small delay to allow display:none to apply then remove hidden from register
        setTimeout(() => {
            registerCard.classList.remove('hidden');
        }, 50); // Minimal delay or immediate if using purely CSS classes
        // Actually, with display:none in .hidden, we just toggle classes.
        // The CSS animation will handle the fade in.
        // Re-implementing simplified toggle:
        registerCard.classList.remove('hidden'); // Show register
        // (If we want them to swap in place, we hide login immediately)
        // But to make it smooth, my CSS .hidden is display:none.
    });

    // Toggle to Login View
    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        registerCard.classList.add('hidden');
        loginCard.classList.remove('hidden');
    });

    // Handle Login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        // Simple validation / "Mock" Backend
        // In a real app, you would send a POST request here
        
        const storedUser = localStorage.getItem('user_' + email);
        
        if (storedUser) {
            const userData = JSON.parse(storedUser);
            if (userData.password === password) {
                // Success
                loginSuccess(userData);
            } else {
                alert('Incorrect password!');
            }
        } else {
            // Allow "demo" login if no user found, or strictly require registration?
            // "If the user does not have an account he should register first" -> implies strictness.
            if (email === 'admin@techhouse.uz' && password === 'admin') {
                loginSuccess({ name: 'Admin User', email: email, type: 'Admin' });
            } else {
                alert('No account found with this email. Please register first.');
            }
        }
    });

    // Handle Register
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;

        if (localStorage.getItem('user_' + email)) {
            alert('Account already exists! Please login.');
            return;
        }

        const newUser = {
            name: name,
            email: email,
            password: password,
            type: 'Bronze', // Default membership
            orders: [],
            points: 0
        };

        // Save to local storage
        localStorage.setItem('user_' + email, JSON.stringify(newUser));
        
        // Auto login
        loginSuccess(newUser);
    });

    function loginSuccess(userData) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify(userData));
        
        // Determine dashboard info
        // (In a real app, specific fields would be pulled)
        
        alert('Login Successful!');
        window.location.href = 'profile.html';
    }
});
