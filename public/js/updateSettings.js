/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

export const updateSettings = async (data, type) => {
  try {
    const url =
      type === 'password'
        ? '/api/v1/users/updatepassword'
        : '/api/v1/users/updateMe';
    const res = await axios.patch(`${url}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    if (res.data.status === 'success') {
      showAlert('success', 'Mise à jour réussie');
      setTimeout(() => location.reload(), 1000);
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur de mise à jour');
  }
};
