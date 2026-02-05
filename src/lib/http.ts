
import axios from 'axios';

const http = axios.create({
  baseURL: 'https://instagram.f8team.dev', 
  headers: {
    'Content-Type': 'application/json',
  },
});

export default http;