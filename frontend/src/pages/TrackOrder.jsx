import { useParams } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function TrackOrder() {
  const { orderId } = useParams();
  const [status, setStatus] = useState('');
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/v1/order/track/${orderId}`, { withCredentials: true })
      .then(res => {
        setStatus(res.data.orderStatus);
        setTracking(res.data.trackingDetails);
      })
      .catch(() => setStatus('Not found'))
      .finally(() => setLoading(false));
  }, [orderId]);

  return (
    <>
      <Navbar />
      <div className="track-order-page">
        <h2>Order Tracking</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            <p>Status: <strong>{status}</strong></p>
            {tracking && (
              <>
                <p>Carrier: {tracking.carrier}</p>
                <p>Tracking #: {tracking.trackingNumber}</p>
                <p>Estimated Delivery: {new Date(tracking.estimatedDelivery).toLocaleDateString()}</p>
              </>
            )}
          </>
        )}
      </div>
      <Footer />
    </>
  );
}

export default TrackOrder;
