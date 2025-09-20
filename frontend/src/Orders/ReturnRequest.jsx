import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../OrderStyles/ReturnRequest.css';

const ReturnRequest = ({ orderId, productId }) => {
  const [type, setType] = useState('return');
  const [reason, setReason] = useState('');

  const submitRequest = async () => {
    if (!reason.trim()) return toast.error('Please enter a reason');

    try {
      const response = await axios.post(
        `/api/v1/order/request-return/${orderId}`,
        { type, reason, productId }, // ✅ include productId
        {
          withCredentials: true,
          headers: { 'Content-Type': 'application/json' }
        }
      );
      toast.success(response.data.message || 'Request submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    }
  };

  return (
    <div className="return-box">
      <h4>Return or Exchange</h4>
      <div className="return-controls">
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="return">Return</option>
          <option value="exchange">Exchange</option>
        </select>

        <textarea
          placeholder="Reason for return or exchange"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />

        <button onClick={submitRequest}>Submit</button>
      </div>
    </div>
  );
};

export default ReturnRequest;
