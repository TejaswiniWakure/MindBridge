const axios = require('axios');
axios.post('http://localhost:5001/api/auth/register', {
  name: 'Test User',
  email: 'testnew@example.com',
  password: 'password123',
  role: 'user'
}).then(res => console.log('SUCCESS', res.data)).catch(err => console.log('ERROR', err.response?.data || err.message));
