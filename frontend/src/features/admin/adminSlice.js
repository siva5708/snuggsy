import { createSlice,createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

//Fetch ALL Products
export const fetchAdminProducts=createAsyncThunk('admin/fetchAdminProducts',async(_,{rejectWithValue})=>{
    try{
      
        const {data}=await axios.get('/api/v1/admin/products')
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Error While Fetching the products")
    }
})

// Create Product
export const createProduct = createAsyncThunk(
  "admin/createProduct",
  async (formData, thunkAPI) => {
    try {
      const config = {
        headers: { "Content-Type": "multipart/form-data" },
      };
      const { data } = await axios.post('/api/v1/admin/products', formData, config);
      return data.product;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to create product"
      );
    }
  }
);

//Update Product
export const updateProduct=createAsyncThunk('admin/updateProduct',async({id,formData},{rejectWithValue})=>{
    try{
        const config={
            headers:{
                'Content-Type':'multipart/form-data'
            }
        }
      
        const {data}=await axios.put(`/api/v1/admin/product/${id}`,formData,config)
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Product Update Failed")
    }
})

//Delete Product
export const deleteProduct=createAsyncThunk('admin/deleteProduct',async(productId,{rejectWithValue})=>{
    try{
        await axios.delete(`/api/v1/admin/product/${productId}`)
        return {productId};
    }catch(error){
        return rejectWithValue(error.response?.data ||"Product Deletion Failed")
    }
})


//Fetch All Users 
export const fetchUsers=createAsyncThunk('admin/fetchUsers',async(_,{rejectWithValue})=>{
    try{
      
        const {data}=await axios.get(`/api/v1/admin/users`)
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Failed to fetch users")
    }
})

//Get single user
export const getSingleUser=createAsyncThunk('admin/getSingleUser',async(id,{rejectWithValue})=>{
    try{
      
        const {data}=await axios.get(`/api/v1/admin/user/${id}`)
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Failed to fetch Single user")
    }
})

//Update User role
export const updateUserRole=createAsyncThunk('admin/updateUserRole',async({userId,role},{rejectWithValue})=>{
    try{
      
        const {data}=await axios.put(`/api/v1/admin/user/${userId}`,{role})
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Failed to update user role")
    }
})

//Delete user profile
export const deleteUser=createAsyncThunk('admin/deleteUser',async(userId,{rejectWithValue})=>{
    try{
      
        const {data}=await axios.delete(`/api/v1/admin/user/${userId}`)
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Failed to Delete User")
    }
})

//Fetch All Orders
export const fetchAllOrders=createAsyncThunk('admin/fetchAllOrders',async(_,{rejectWithValue})=>{
    try{
      
        const {data}=await axios.get(`/api/v1/order/admin/orders`)
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Failed to Fetch Orders")
    }
})

//Delete Order
export const deleteOrder=createAsyncThunk('admin/deleteOrder',async(id,{rejectWithValue})=>{
    try{
      
        const {data}=await axios.delete(`/api/v1/admin/order/${id}`)
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Failed to Delete Order")
    }
})

//Update Order Status
export const updateOrderStatus=createAsyncThunk('admin/updateOrderStatus',async({orderId,status},{rejectWithValue})=>{
    try{
        const config={
            headers:{
                'content-Type':'application/json'
            }
        }
        const {data}=await axios.put(`/api/v1/order/admin/order/${orderId}`,{status},config)
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Failed to Update Order status")
    }
})

//Fetch All Reviews
export const fetchProductReviews=createAsyncThunk('admin/fetchProductReviews',async(productId,{rejectWithValue})=>{
    try{
       
        const {data}=await axios.get(`/api/v1/admin/reviews?id=${productId}`)
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Failed to Fetch Product Reviews")
    }
})
//Delete Review
export const deleteReview=createAsyncThunk('admin/deleteReview',async({productId,reviewId},{rejectWithValue})=>{
    try{
       
        const {data}=await axios.delete(`/api/v1/admin/reviews?productId=${productId}&id=${reviewId}`)
        return data;
    }catch(error){
        return rejectWithValue(error.response?.data ||"Failed to Delete Product Review")
    }
})
// Get All Return Requests (Admin)
export const getAllReturnRequests = createAsyncThunk(
  'admin/getAllReturnRequests',
  async (_, thunkAPI) => {
    try {
      const { data } = await axios.get('/api/v1/order/admin/return-requests');
      return data.returnRequests;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Error fetching return requests");
    }
  }
);

// Handle Return Request (Admin)
export const handleReturnRequest = createAsyncThunk(
  'admin/handleReturnRequest',
  async ({ orderId, productId, status }, thunkAPI) => {
    try {
      await axios.put(
        `/api/v1/order/admin/order/return/${orderId}/${productId}`,
        { status },
        { withCredentials: true }
      );
      return {
        orderId,
        productId,
        status
      };
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || 'Failed to handle return request'
      );
    }
  }
);

// Update Return Request Status (Admin) - 🔥 FIXED ROUTE
export const updateReturnRequestStatus = createAsyncThunk(
  'admin/updateReturnRequestStatus',
  async ({ orderId, productId, status }, { rejectWithValue }) => {
    try {
      const { data } = await axios.put(
        `/api/v1/order/admin/return-requests/${orderId}/${productId}`,
        { status },
        { withCredentials: true }
      );
      return { orderId, productId, status };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update return request status'
      );
    }
  }
);
const adminSlice=createSlice({
    name:'admin',
    initialState:{
        products:[],
        success:false,
        loading:false,
        error:null,
        product:{},
        deleting:{},
        users:[],
        user:{},
        message:null,
        orders:[],
        totalAmount:0,
        order:{},
        reviews:[],
        returnRequests: [],
    returnLoading: false,
    returnError: null,
    returnMessage: null
    },

    reducers:{
        removeErrors:(state)=>{
            state.error=null
        },
        removeSuccess:(state)=>{
            state.success=false
        },
        clearMessage:(state)=>{
            state.message=null
        },
        clearReturnMessages: (state) => {
      state.returnError = null;
      state.returnMessage = null;
        }
    },
    extraReducers: (builder) => {
        builder
        // Fetch Admin Products
        .addCase(fetchAdminProducts.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchAdminProducts.fulfilled, (state, action) => {
            state.loading = false;
            state.products = action.payload.products;
        })
        .addCase(fetchAdminProducts.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Error While Fetching the products';
        })

        // Create Product
        .addCase(createProduct.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(createProduct.fulfilled, (state, action) => {
            state.loading = false;
            state.success = action.payload.success;
            state.products.push(action.payload.product);
        })
        .addCase(createProduct.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Product Creation Failed';
        })

        // Update Product
        .addCase(updateProduct.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(updateProduct.fulfilled, (state, action) => {
            state.loading = false;
            state.success = action.payload.success;
            state.product = action.payload.product;
        })
        .addCase(updateProduct.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Product Update Failed';
        })

        // Delete Product
        .addCase(deleteProduct.pending, (state, action) => {
            const productId = action.meta.arg;
            state.deleting[productId] = true;
        })
        .addCase(deleteProduct.fulfilled, (state, action) => {
            const productId = action.payload.productId;
            state.deleting[productId] = false;
            state.products = state.products.filter(product => product._id !== productId);
        })
        .addCase(deleteProduct.rejected, (state, action) => {
            const productId = action.meta.arg;
            state.deleting[productId] = false;
            state.error = action.payload?.message || 'Product Deletion Failed';
        })

        // Fetch Users
        .addCase(fetchUsers.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchUsers.fulfilled, (state, action) => {
            state.loading = false;
            state.users = action.payload.users;
        })
        .addCase(fetchUsers.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Failed to fetch users';
        })

        // Get Single User
        .addCase(getSingleUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(getSingleUser.fulfilled, (state, action) => {
            state.loading = false;
            state.user = action.payload.user;
        })
        .addCase(getSingleUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Failed to fetch single users';
        })

        // Update User Role
        .addCase(updateUserRole.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(updateUserRole.fulfilled, (state, action) => {
            state.loading = false;
            state.success = action.payload.success;
        })
        .addCase(updateUserRole.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Failed to update user role';
        })

        // Delete User
        .addCase(deleteUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(deleteUser.fulfilled, (state, action) => {
            state.loading = false;
            state.message = action.payload.message;
        })
        .addCase(deleteUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Failed to Delete User';
        })

        // Fetch All Orders
        .addCase(fetchAllOrders.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchAllOrders.fulfilled, (state, action) => {
            state.loading = false;
            state.orders = action.payload.orders;
            state.totalAmount = action.payload.totalAmount;
        })
        .addCase(fetchAllOrders.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Failed to Fetch Orders';
        })

        // Delete Order
        .addCase(deleteOrder.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(deleteOrder.fulfilled, (state, action) => {
            state.loading = false;
            state.success = action.payload.success;
            state.message = action.payload.message;
        })
        .addCase(deleteOrder.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Failed to Delete Order';
        })

        // Update Order Status
        .addCase(updateOrderStatus.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(updateOrderStatus.fulfilled, (state, action) => {
            state.loading = false;
            state.success = action.payload.success;
            state.order = action.payload.order;
        })
        .addCase(updateOrderStatus.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Failed to Update Order status';
        })

        // Fetch Product Reviews
        .addCase(fetchProductReviews.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchProductReviews.fulfilled, (state, action) => {
            state.loading = false;
            state.reviews = action.payload.reviews;
        })
        .addCase(fetchProductReviews.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Failed to Fetch Product Reviews';
        })

        // Delete Review
        .addCase(deleteReview.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(deleteReview.fulfilled, (state, action) => {
            state.loading = false;
            state.success = action.payload.success;
            state.message = action.payload.message;
        })
        .addCase(deleteReview.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload?.message || 'Failed to Delete Product Review';
        })

        .addCase(getAllReturnRequests.pending, (state) => {
        state.returnLoading = true;
      })
      .addCase(getAllReturnRequests.fulfilled, (state, action) => {
        state.returnLoading = false;
        state.returnRequests = action.payload;
      })
      .addCase(getAllReturnRequests.rejected, (state, action) => {
        state.returnLoading = false;
        state.returnError = action.payload;
      })
      .addCase(updateReturnRequestStatus.fulfilled, (state, action) => {
        const { orderId, productId, status } = action.payload;
        const request = state.returnRequests.find(
          (r) =>
            r.orderId === orderId &&
            (r.productId?._id || r.productId) === (productId?._id || productId)
        );
        if (request) {
          request.status = status;
        }
      });
    }
});

export const {removeErrors,removeSuccess,clearMessage,clearReturnMessages} = adminSlice.actions;
export default adminSlice.reducer;