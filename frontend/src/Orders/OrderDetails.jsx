import React, { useEffect, useState } from "react";
import "../OrderStyles/OrderDetails.css";
import PageTitle from "../components/PageTitle";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getOrderDetails, removeErrors } from "../features/order/orderSlice";
import Loader from "../components/Loader";
import { toast } from "react-toastify";
import ReturnRequest from "./ReturnRequest";

function OrderDetails() {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const { order, loading, error } = useSelector((state) => state.order);

  const [visibleForms, setVisibleForms] = useState({});

  useEffect(() => {
    if (orderId) {
      dispatch(getOrderDetails(orderId));
    }
  }, [dispatch, orderId]);

  useEffect(() => {
    if (error) {
      toast.error(error, {
        position: "top-center",
        autoClose: 3000,
      });
      dispatch(removeErrors());
    }
  }, [dispatch, error]);

  if (loading) return <Loader />;

  if (!order) {
    return (
      <>
        <Navbar />
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <h2>Order not found</h2>
          <p>The order you are looking for does not exist or was removed.</p>
        </div>
        <Footer />
      </>
    );
  }

  const {
    shippingInfo = {},
    orderItems = [],
    paymentInfo = {},
    orderStatus,
    totalPrice,
    taxPrice,
    shippingPrice,
    itemsPrice,
    paidAt
  } = order;

  const paymentStatus = paymentInfo?.status === 'succeeded' ? 'Paid' : 'Not Paid';
  const finalOrderStatus = paymentStatus === 'Not Paid' ? 'Cancelled' : orderStatus;
  const orderStatusClass = finalOrderStatus === 'Delivered' ? 'status-tag delivered' : `status-tag ${finalOrderStatus?.toLowerCase()}`;
  const paymentStatusClass = `pay-tag ${paymentStatus === 'Paid' ? 'paid' : 'not-paid'}`;

  const toggleFormVisibility = (productId) => {
    setVisibleForms((prev) => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  };

  return (
    <>
      <PageTitle title={`Order - ${orderId}`} />
      <Navbar />
      <div className="order-box">

        <div className="table-block">
          <h2 className="table-title">Order Items</h2>
          <table className="table-main">
            <thead>
              <tr>
                <th className="head-cell">Image</th>
                <th className="head-cell">Name</th>
                <th className="head-cell">Quantity</th>
                <th className="head-cell">Price</th>
                <th className="head-cell">Size</th>
                <th className="head-cell">Colour</th>
                <th className="head-cell">Return / Exchange Status</th>
                <th className="head-cell">Action</th>
              </tr>
            </thead>
            <tbody>
              {orderItems.map((item) => (
                <React.Fragment key={item.product}>
                  <tr className="table-row">
                    <td className="table-cell">
                      <img src={item.image} alt={item.name} className="item-img" />
                    </td>
                    <td className="table-cell">{item.name}</td>
                    <td className="table-cell">{item.quantity}</td>
                    <td className="table-cell">{item.price}/-</td>
                    <td className="table-cell">{item.size}</td>
                    <td className="table-cell">{item.colour}</td>
                    <td className="table-cell">
                      {item.returnRequest ? (
                        <>
                          {item.returnRequest.type.charAt(0).toUpperCase() + item.returnRequest.type.slice(1)} Request:{" "}
                          {item.returnRequest.status === "submitted" && (
                            <span className="status-submitted">
                              {item.returnRequest.type === "exchange"
                                ? "Exchange request submitted"
                                : "Return request submitted"}
                            </span>
                          )}
                          {item.returnRequest.status === "approved" && (
                            <span className="status-approved">
                              {item.returnRequest.type === "exchange"
                                ? "Exchange request approved"
                                : "Return request approved"}
                            </span>
                          )}
                          {item.returnRequest.status === "rejected" && (
                            <span className="status-rejected">
                              {item.returnRequest.type === "exchange"
                                ? "Exchange request rejected"
                                : "Return request rejected"}
                            </span>
                          )}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="table-cell">
                      {finalOrderStatus === 'Delivered' && (
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => toggleFormVisibility(item.product)}
                        >
                          {visibleForms[item.product] ? 'Cancel' : 'Return / Exchange'}
                        </button>
                      )}
                    </td>
                  </tr>
                  {visibleForms[item.product] && (
                    <tr>
                      <td colSpan="8">
                        <ReturnRequest orderId={orderId} productId={item.product} />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>


        <div className="table-block">
          <h2 className="table-title">Shipping Info</h2>
          <table className="table-main">
            <tbody>
              <tr className="table-row">
                <th className="table-cell">Address</th>
                <td className="table-cell">
                  {shippingInfo.address}, {shippingInfo.city}, {shippingInfo.state}, {shippingInfo.country} - {shippingInfo.pinCode}
                </td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Phone</th>
                <td className="table-cell">{shippingInfo.phoneNo}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="table-block">
          <h2 className="table-title">Order Summary</h2>
          <table className="table-main">
            <tbody>
              <tr className="table-row">
                <th className="table-cell">Order Status</th>
                <td className="table-cell">
                  <span className={orderStatusClass}>{finalOrderStatus}</span>
                </td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Payment</th>
                <td className="table-cell">
                  <span className={paymentStatusClass}>{paymentStatus}</span>
                </td>
              </tr>
              {paidAt && (
                <tr className="table-row">
                  <th className="table-cell">Paid At</th>
                  <td className="table-cell">{new Date(paidAt).toLocaleString()}</td>
                </tr>
              )}
              <tr className="table-row">
                <th className="table-cell">Items Price</th>
                <td className="table-cell">{itemsPrice}/-</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Tax Price</th>
                <td className="table-cell">{taxPrice}/-</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Shipping Price</th>
                <td className="table-cell">{shippingPrice}/-</td>
              </tr>
              <tr className="table-row">
                <th className="table-cell">Total Price</th>
                <td className="table-cell">{totalPrice}/-</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default OrderDetails;
