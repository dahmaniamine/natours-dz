import axios from 'axios';
import { showAlert } from './showAlert.js';

export const createTour = async (data) => {
  try {
    const res = await axios.post('/api/v1/tours', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    if (res.data.status === 'success') {
      showAlert('success', 'Tour créé');
      // eslint-disable-next-line no-restricted-globals
      setTimeout(() => location.assign('/'), 1000);
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur création tour');
  }
};

export const editTour = async (data, tourId) => {
  try {
    const res = await axios.patch(`/api/v1/tours/${tourId}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    if (res.data.status === 'success') {
      showAlert('success', 'Tour modifié');
      // eslint-disable-next-line no-restricted-globals
      setTimeout(() => location.assign('/'), 1000);
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur modification tour');
  }
};

export const deleteTour = async (tourId) => {
  try {
    const res = await axios.delete(`/api/v1/tours/${tourId}`);
    if (res.data.status === 'success') {
      showAlert('success', 'Tour supprimé');
      // eslint-disable-next-line no-restricted-globals
      setTimeout(() => location.assign('/ManageTours'), 1000);
    }
  } catch (err) {
    showAlert('error', err.response.data.message || 'Erreur suppression tour');
  }
};
