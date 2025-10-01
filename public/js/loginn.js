import axios from 'axios';
import { showAlert } from './showAlert.js';

export const login = async (data) => {
  try {
    const res = await axios.post('/api/v1/users/login', data);

    if (res.data.status === 'success') {
      showAlert('success', 'Connexion réussie');
      setTimeout(() => {
        // eslint-disable-next-line no-restricted-globals
        location.assign('/');
      }, 1200);  
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur de connexion');
  }
};
