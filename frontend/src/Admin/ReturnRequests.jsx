import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getAllReturnRequests,
  updateReturnRequestStatus,
} from "../features/admin/adminSlice";
import { toast } from "react-toastify";
import Loader from "../components/Loader";
import "../AdminStyles/ReturnRequests.css"; 

const ReturnRequests = () => {
  const dispatch = useDispatch();

  const { returnRequests, returnLoading, error } = useSelector(
    (state) => state.admin
  );

  useEffect(() => {
    dispatch(getAllReturnRequests());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleStatusChange = (orderId, productId, status) => {
    // 🔥 Use _id if present, else value for both
    dispatch(
      updateReturnRequestStatus({
        orderId,
        productId: productId?._id || productId,
        status,
      })
    );
    toast.success(`Request ${status}`);
  };

  return (
    <div className="return-requests-container">
      <h2>Return / Exchange Requests</h2>
      <div className="table-wrapper">
        {returnLoading ? (
          <Loader />
        ) : returnRequests && returnRequests.length > 0 ? (
          <table className="return-requests-table">
            <thead>
              <tr>
                <th>Sl No</th>
                <th>Order ID</th>
                <th>Product</th>
                <th>User</th>
                <th>Type</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Requested At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {returnRequests.map((request, idx) => (
                <tr key={`${request.orderId}-${request.productId?._id || request.productId}`}>
                  <td>{idx + 1}</td>
                  <td>{request.orderId}</td>
                  <td>
                    <div className="product-cell">
                      {request.productDetails?.image && (
                        <img
                          src={request.productDetails.image}
                          alt={request.productDetails.name || "Product"}
                          className="product-image"
                        />
                      )}
                      <span>{request.productDetails?.name || "Unknown Product"}</span>
                    </div>
                  </td>
                  <td>{request.user?.name || "Unknown User"}</td>
                  <td>{request.type}</td>
                  <td>{request.reason}</td>
                  <td>
                    <span
                      className={
                        "status " +
                        (request.status === "approved"
                          ? "green"
                          : request.status === "rejected"
                          ? "red"
                          : "orange")
                      }
                    >
                      {request.status}
                    </span>
                  </td>
                  <td>
                    {request.requestedAt
                      ? new Date(request.requestedAt).toLocaleString()
                      : "-"}
                  </td>
                  <td>
                    {request.status === "pending" ? (
                      <>
                        <button
                          className="btn-approve"
                          onClick={() =>
                            handleStatusChange(
                              request.orderId,
                              request.productId?._id || request.productId,
                              "approved"
                            )
                          }
                        >
                          Approve
                        </button>
                        <button
                          className="btn-reject"
                          onClick={() =>
                            handleStatusChange(
                              request.orderId,
                              request.productId?._id || request.productId,
                              "rejected"
                            )
                          }
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="no-requests">No return/exchange requests found.</div>
        )}
      </div>
    </div>
  );
};

export default ReturnRequests;
