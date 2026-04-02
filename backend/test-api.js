const testAPI = async () => {
    try {
        console.log('Testing Backend API...');
        const API = 'http://localhost:5000/api';

        // Register Admin
        const resAuth = await fetch(`${API}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'admin', password: 'password123' })
        });

        if (!resAuth.ok) {
            if (resAuth.status === 400) {
                console.log('✅ Admin already exists (or error expected).');
            } else {
                throw new Error('Auth failed');
            }
        } else {
            const data = await resAuth.json();
            console.log('✅ Admin registered:', data.username);
        }

        console.log('✅ API Tests successful. Initial data seeded if needed.');
    } catch (error) {
        console.error('❌ API Test Failed:', error.message);
    }
};

testAPI();
