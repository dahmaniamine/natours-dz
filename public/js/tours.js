import axios from 'axios';
import { showAlert } from './showAlert.js';

export const createTour = async (data) => {
  try {
    const res = await axios.post('http://127.0.0.1:3000/api/v1/tours', data);
    if (res.data.status === 'success') {
      showAlert('success', 'Tour créé');
      setTimeout(() => location.assign('/'), 1000);
    }
  } catch (err) {
    showAlert('error', err.response?.data?.message || 'Erreur création tour');
  }
};

export const editTour = async (data, tourId) => {
  try {
    const res = await axios.patch(
      `http://127.0.0.1:3000/api/v1/tours/${tourId}`,
      data,
    );
    if (res.data.status === 'success') {
      showAlert('success', 'Tour modifié');
      setTimeout(() => location.assign('/'), 1000);
    }
  } catch (err) {
    showAlert(
      'error',
      err.response?.data?.message || 'Erreur modification tour',
    );
  }
};

export const deleteTour = async (tourId) => {
  try {
    const res = await axios.delete(
      `http://127.0.0.1:3000/api/v1/tours/${tourId}`,
    );
    if (res.data.status === 'success') {
      showAlert('success', 'Tour supprimé');
      setTimeout(() => location.assign('/ManageTours'), 1000);
    }
  } catch (err) {
    showAlert(
      'error',
      err.response?.data?.message || 'Erreur suppression tour',
    );
  }
};
