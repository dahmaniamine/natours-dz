import axios from 'axios';
import { showAlert } from './showAlert.js';

export const createReview = async (data) => {
  try {
    const res = await axios.post('/api/v1/review', data);
    //console.log(res);
    if (res.data.status === 'success') {
      showAlert('success', 'Review created successfully!');
      setTimeout(() => {
        // eslint-disable-next-line no-restricted-globals
        location.reload();
      }, 1000);
    }
  } catch (err) {
    showAlert('error', err.response.data.message);
  }
};
