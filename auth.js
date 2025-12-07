/**
 * Authentication System using LocalStorage
 * Simulates a backend by storing user data and session state in browser storage.
 */

const Auth = {
    // Keys for LocalStorage
    USERS_KEY: 'calorie_app_users',
    SESSION_KEY: 'calorie_app_session',

    /**
     * Register a new user
     * @param {string} name 
     * @param {string} email 
     * @param {string} password 
     * @returns {object} result { success: boolean, message: string }
     */
    register: (name, email, password) => {
        const users = JSON.parse(localStorage.getItem(Auth.USERS_KEY) || '[]');
        
        // Check if email already exists
        if (users.find(user => user.email === email)) {
            return { success: false, message: 'Email already registered.' };
        }

        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password, // In a real app, this should be hashed!
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem(Auth.USERS_KEY, JSON.stringify(users));
        
        return { success: true, message: 'Registration successful! Please login.' };
    },

    /**
     * Login a user
     * @param {string} email 
     * @param {string} password 
     * @returns {object} result { success: boolean, message: string }
     */
    login: (email, password) => {
        const users = JSON.parse(localStorage.getItem(Auth.USERS_KEY) || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            return { success: false, message: 'Invalid email or password.' };
        }

        // Create session
        const session = {
            userId: user.id,
            name: user.name,
            email: user.email,
            loginTime: new Date().toISOString()
        };
        localStorage.setItem(Auth.SESSION_KEY, JSON.stringify(session));

        return { success: true, message: 'Login successful!' };
    },

    /**
     * Logout the current user
     */
    logout: () => {
        localStorage.removeItem(Auth.SESSION_KEY);
        window.location.href = 'login.html';
    },

    /**
     * Check if user is authenticated
     * @returns {boolean}
     */
    isAuthenticated: () => {
        return !!localStorage.getItem(Auth.SESSION_KEY);
    },

    /**
     * Get current user session info
     * @returns {object|null}
     */
    getUser: () => {
        return JSON.parse(localStorage.getItem(Auth.SESSION_KEY));
    },

    /**
     * Protect a route - redirect to login if not authenticated
     */
    requireAuth: () => {
        if (!Auth.isAuthenticated()) {
            window.location.href = 'login.html';
        }
    },

    /**
     * Redirect to app if already logged in (for login/register pages)
     */
    redirectIfAuthenticated: () => {
        if (Auth.isAuthenticated()) {
            window.location.href = 'index.html';
        }
    }
};
