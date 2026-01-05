import axios from 'axios';

const API = axios.create({
  baseURL: 'https://adfeijoo.pythonanywhere.com/api', 
  headers: {
    
    //Token de pruebas
    Authorization: 'Token 15561027747fb41109827c81581e504d6b396552',
  },
});

export default API;
