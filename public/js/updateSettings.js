/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

export const updateSettings = async (data, type, reload = false) => {
  try {
    const url =
      type === 'password'
        ? '/api/v1/users/updatepassword'
        : '/api/v1/users/updateMe';
    const res = await axios.patch(`http://127.0.0.1:3000${url}`, data);

    if (res.data.status === 'success') {
      showAlert('success', 'Mise à jour réussie');
      if (reload) setTimeout(() => location.reload(), 1000);
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur de mise à jour');
  }
};
