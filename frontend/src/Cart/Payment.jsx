import { useEffect } from 'react';
import '../CartStyles/Payment.css';
import PageTitle from '../components/PageTitle';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CheckoutPath from './CheckoutPath';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

function Payment() {
  const navigate = useNavigate();
  const orderItem = JSON.parse(sessionStorage.getItem('orderItem'));
  const { user } = useSelector(state => state.user);
  const { shippingInfo } = useSelector(state => state.cart);

  useEffect(() => {
    if (!orderItem) {
      toast.error('Session expired. Please confirm your order again.', {
        position: 'top-center',
        autoClose: 3000
      });
      navigate('/order/confirm');
    }
  }, [navigate, orderItem]);

  const completePayment = async (amount) => {
    try {
      const token = localStorage.getItem('token'); // adjust if token is stored elsewhere

      // Fetch Razorpay Key with authorization header
      const { data: keyData } = await axios.get('/api/v1/getKey', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const { key } = keyData;

      // Create Payment Order with authorization header
      const { data: orderData } = await axios.post(
        '/api/v1/payment/process',
        { amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { order } = orderData;

      const options = {
        key,
        amount,
        currency: 'INR',
        name: 'Snuggsy',
        description: 'Ecommerce Website Payment Transaction',
        order_id: order.id,
        handler: async function (response) {
          try {
            // Verify Payment with authorization header
            const { data } = await axios.post(
              '/api/v1/payment/verify',
              {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (data.success) {
              navigate(`/paymentSuccess?reference=${data.reference}`);
            } else {
              toast.error('Payment verification failed.', {
                position: 'top-center',
                autoClose: 3000,
              });
            }
          } catch (err) {
            toast.error('Error verifying payment', {
              position: 'top-center',
              autoClose: 3000,
            });
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: shippingInfo.phoneNumber,
        },
        theme: { color: '#3399cc' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error(error.message || 'Payment processing failed.', {
        position: 'top-center',
        autoClose: 3000,
      });
    }
  };

  return (
    <>
      <PageTitle title="Payment Processing" />
      <Navbar />
      <CheckoutPath activePath={2} />
      <div className="payment-container">
        <Link to="/order/confirm" className="payment-go-back">Go Back</Link>
        <button
          className="payment-btn"
          onClick={() => completePayment(orderItem?.total)}
          disabled={!orderItem}
        >
          Pay ({orderItem?.total})/-
        </button>
      </div>
      <Footer />
    </>
  );
}

export default Payment;
