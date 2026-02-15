import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Send cookies by default (important if auth is cookie-based)
axios.defaults.withCredentials = true;

// Register API
export const register = createAsyncThunk(
  'user/register',
  async (userData, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };
      const { data } = await axios.post('/api/v1/register', userData, config);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: 'Registration failed. Please try again later' }
      );
    }
  }
);

export const login = createAsyncThunk(
  'user/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
      };
      const { data } = await axios.post('/api/v1/login', { email, password }, config);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: 'Login failed. Please try again later' }
      );
    }
  }
);

// Load user - will include cookies because of axios.defaults.withCredentials = true
export const loadUser = createAsyncThunk('user/loadUser', async (_, { rejectWithValue }) => {
  try {
    const { data } = await axios.get('/api/v1/profile');
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || { message: 'Failed to load user profile' });
  }
});

export const logout = createAsyncThunk('user/logout', async (_, { rejectWithValue }) => {
  try {
    // axios.post(url, body, config) -> we don't need to send a body here
    const { data } = await axios.post('/api/v1/logout', {}, { withCredentials: true });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data || { message: 'Logout failed' });
  }
});

export const updateProfile = createAsyncThunk(
  'user/updateProfile',
  async (userData, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };
      const { data } = await axios.put('/api/v1/profile/update', userData, config);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: 'Profile update failed. Please try again later' }
      );
    }
  }
);

export const updatePassword = createAsyncThunk(
  'user/updatePassword',
  async (formData, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
      };
      const { data } = await axios.put('/api/v1/password/update', formData, config);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Password update failed' });
    }
  }
);

export const forgotPassword = createAsyncThunk(
  'user/forgotPassword',
  async (emailData, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
      };
      const { data } = await axios.post('/api/v1/password/forgot', emailData, config);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Email send failed' });
    }
  }
);

export const resetPassword = createAsyncThunk(
  'user/resetPassword',
  async ({ token, userData }, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
      };
      const { data } = await axios.post(`/api/v1/reset/${token}`, userData, config);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || { message: 'Reset failed' });
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState: {
    user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null,
    loading: false,
    error: null,
    success: false,
    // stored as "true" / "false" strings previously — keep compatibility
    isAuthenticated: localStorage.getItem('isAuthenticated') === 'true',
    message: null,
  },
  reducers: {
    removeErrors: (state) => {
      state.error = null;
    },
    removeSuccess: (state) => {
      state.success = null;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    // Register
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = action.payload?.success || false;
        state.user = action.payload?.user || null;
        state.isAuthenticated = Boolean(action.payload?.user);

        localStorage.setItem('user', JSON.stringify(state.user));
        localStorage.setItem('isAuthenticated', state.isAuthenticated ? 'true' : 'false');
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Registration failed. Please try again later';
        state.user = null;
        state.isAuthenticated = false;
        localStorage.removeItem('user');
        localStorage.setItem('isAuthenticated', 'false');
      });

    // Login
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = action.payload?.success || false;
        state.user = action.payload?.user || null;
        state.isAuthenticated = Boolean(action.payload?.user);

        localStorage.setItem('user', JSON.stringify(state.user));
        localStorage.setItem('isAuthenticated', state.isAuthenticated ? 'true' : 'false');
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Login failed. Please try again later';
        state.user = null;
        state.isAuthenticated = false;
        localStorage.removeItem('user');
        localStorage.setItem('isAuthenticated', 'false');
      });

    // Load user
    builder
      .addCase(loadUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.user = action.payload?.user || null;
        state.isAuthenticated = Boolean(action.payload?.user);
        localStorage.setItem('user', JSON.stringify(state.user));
        localStorage.setItem('isAuthenticated', state.isAuthenticated ? 'true' : 'false');
      })
      .addCase(loadUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to load user profile';
        state.user = null;
        state.isAuthenticated = false;
        localStorage.removeItem('user');
        localStorage.setItem('isAuthenticated', 'false');
      });

    // Logout
    builder
      .addCase(logout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logout.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
        state.user = null;
        state.isAuthenticated = false;
        localStorage.removeItem('user');
        localStorage.setItem('isAuthenticated', 'false');
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Logout failed';
      });

    // Update profile
    builder
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.user = action.payload?.user || state.user;
        state.success = action.payload?.success || false;
        state.message = action.payload?.message || null;
        localStorage.setItem('user', JSON.stringify(state.user));
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Profile update failed. Please try again later';
      });

    // Update password
    builder
      .addCase(updatePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePassword.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = action.payload?.success || false;
        state.message = action.payload?.message || null;
      })
      .addCase(updatePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Password update failed';
      });

    // Forgot password
    builder
      .addCase(forgotPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = action.payload?.success || false;
        state.message = action.payload?.message || null;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Email send failed';
      });

    // Reset password
    builder
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.success = action.payload?.success || false;
        state.user = null;
        state.isAuthenticated = false;
        localStorage.removeItem('user');
        localStorage.setItem('isAuthenticated', 'false');
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Reset failed';
      });
  },
});

export const { removeErrors, removeSuccess } = userSlice.actions;
export default userSlice.reducer;
