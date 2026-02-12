const axios = require('axios');

async function test() {
    const baseURL = 'http://localhost:3000';

    try {
        console.log('Testing /health...');
        const health = await axios.get(`${baseURL}/health`);
        console.log('Health:', health.data);

        console.log('\nTesting login...');
        const loginRes = await axios.post(`${baseURL}/api/auth/login`, {
            email: 'admin@admin.com',
            password: 'admin123'
        });
        const token = loginRes.data.token;
        console.log('Login success! Got token.');

        const headers = { Authorization: `Bearer ${token}` };

        console.log('\nTesting protected dashboard stats...');
        const stats = await axios.get(`${baseURL}/api/dashboard/stats`, { headers });
        console.log('Stats:', stats.data);

        console.log('\nTesting protected users...');
        const users = await axios.get(`${baseURL}/api/users`, { headers });
        console.log('Users count:', users.data.length);

        console.log('\nTesting protected settings...');
        const settings = await axios.get(`${baseURL}/api/settings`, { headers });
        console.log('Settings:', settings.data);

        console.log('\nTesting protected admin_users...');
        const adminUsers = await axios.get(`${baseURL}/api/admin_users`, { headers });
        console.log('Admin Users count:', adminUsers.data.length);

        console.log('\nTesting alias: /api/booking/...');
        const bookingAlias = await axios.get(`${baseURL}/api/booking/`, { headers });
        console.log('Bookings (alias) count:', bookingAlias.data.length);

        console.log('\nTesting common typo alias: /api/widrawals/...');
        const withdrawalAlias = await axios.get(`${baseURL}/api/widrawals/`, { headers });
        console.log('Withdrawals (typo alias) count:', withdrawalAlias.data.length);

        console.log('\nAll tests passed successfully!');
    } catch (err) {
        console.error('Test failed:', err.response?.data || err.message);
    }
}

test();
