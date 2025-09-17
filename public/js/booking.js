/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

const stripe = Stripe('pk_test_...'); // ta clé

export const bookTour = async (tourId) => {
  try {
    const session = await axios.get(
      `http://127.0.0.1:3000/api/v1/booking/checkout-session/${tourId}`,
    );
    await stripe.redirectToCheckout({ sessionId: session.data.session.id });
  } catch (err) {
    showAlert('error', 'Erreur lors du paiement');
  }
};
