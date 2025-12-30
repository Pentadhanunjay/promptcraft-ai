// Use environment variable for API URL in production, fallback to proxy in dev
const API_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Helper to get auth headers
 */
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

/**
 * Fetch server health and service status
 */
export async function getHealth() {
    try {
        const response = await fetch(`${API_URL}/health`);
        return await response.json();
    } catch (error) {
        console.error('API Error (getHealth):', error);
        throw error;
    }
}

/**
 * Register a new user
 * @param {Object} userData - { username, email, password }
 */
export async function signup(userData) {
    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Signup failed');
        return result;
    } catch (error) {
        console.error('API Error (signup):', error);
        throw error;
    }
}

/**
 * Log in an existing user
 * @param {Object} credentials - { email, password }
 */
export async function login(credentials) {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Login failed');
        return result;
    } catch (error) {
        console.error('API Error (login):', error);
        throw error;
    }
}

/**
 * Generate a new prompt using LLMs
 * @param {Object} data - { model, contentType, idea }
 */
export async function generatePrompt(data) {
    try {
        const response = await fetch(`${API_URL}/generate-prompt`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders()
            },
            body: JSON.stringify(data),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Failed to generate prompt');
        return result;
    } catch (error) {
        console.error('API Error (generatePrompt):', error);
        throw error;
    }
}

/**
 * Fetch all prompt history
 */
export async function getPrompts() {
    try {
        const response = await fetch(`${API_URL}/prompts`, {
            headers: getAuthHeaders()
        });
        const data = await response.json();
        return data.prompts || [];
    } catch (error) {
        console.error('API Error (getPrompts):', error);
        throw error;
    }
}

/**
 * Fetch a single prompt by ID
 */
export async function getPromptById(id) {
    try {
        const response = await fetch(`${API_URL}/prompts/${id}`, {
            headers: getAuthHeaders()
        });
        const data = await response.json();
        return data.prompt;
    } catch (error) {
        console.error('API Error (getPromptById):', error);
        throw error;
    }
}

/**
 * Delete a prompt by ID
 */
export async function deletePrompt(id) {
    try {
        const response = await fetch(`${API_URL}/prompts/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to delete prompt');
        return data;
    } catch (error) {
        console.error('API Error (deletePrompt):', error);
        throw error;
    }
}
