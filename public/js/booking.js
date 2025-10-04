/* eslint-disable */
import axios from 'axios';
import { showAlert } from './showAlert.js';

const stripe = Stripe(
  'pk_test_51RjNnrP89dpxXWPj6wl1Kvr4ba5PFrQTK7EMBbnhDtFzy8gFRdeczDU62M274etIDVKVNqlvw4BZhE9YH9RhSP0000VbZyzaTF',
);

export const bookTour = async (tourId) => {
  try {
    const session = await axios.get(
      `/api/v1/booking/checkout-session/${tourId}`,
    );
    await stripe.redirectToCheckout({ sessionId: session.data.session.id });
  } catch (err) {
    showAlert('error', 'Erreur lors du paiement');
  }
};
