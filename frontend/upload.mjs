import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

async function run() {
  try {
    // 1. login
    const loginRes = await axios.post('http://127.0.0.1:8080/api/auth/login', {
      email: 'admin@finditcampus.edu',
      password: 'admin123'
    });
    const token = loginRes.data.token;
    
    // 2. upload
    const form = new FormData();
    form.append('file', fs.createReadStream('./dummy.jpg'));
    
    const uploadRes = await axios.post('http://127.0.0.1:8080/api/items/upload-image', form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('UPLOAD RES:', typeof uploadRes.data, uploadRes.data);
  } catch (e) {
    console.error('ERROR:', e.response?.data || e.message);
  }
}
run();
