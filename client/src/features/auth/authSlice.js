import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';
import authService from './authService';

const initialState = {
  user: null,
  isAuthenticated: false,
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  pendingVerificationEmail: null, // holds email between register -> OTP screen
};

const extractError = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong';

export const registerCandidate = createAsyncThunk(
  'auth/registerCandidate',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await authService.registerCandidate(payload);
      return data.data;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const registerRecruiter = createAsyncThunk(
  'auth/registerRecruiter',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await authService.registerRecruiter(payload);
      return data.data;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await authService.verifyOtp(payload);
      return data.data;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const login = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await authService.login(payload);
    if (data.data?.accessToken) {
      localStorage.setItem('accessToken', data.data.accessToken);
    }
    return data.data;
  } catch (err) {
    return rejectWithValue(extractError(err));
  }
});

export const adminLogin = createAsyncThunk(
  'auth/adminLogin',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await authService.adminLogin(payload);
      if (data.data?.accessToken) {
        localStorage.setItem('accessToken', data.data.accessToken);
      }
      return data.data;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await authService.getMe();
      return data.data;
    } catch (err) {
      return rejectWithValue(extractError(err));
    }
  }
);

export const logout = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await authService.logout();
    localStorage.removeItem('accessToken');
    return true;
  } catch (err) {
    // Clear client state even if the server call fails
    localStorage.removeItem('accessToken');
    return rejectWithValue(extractError(err));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    setPendingVerificationEmail(state, action) {
      state.pendingVerificationEmail = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // ---- Register (candidate/recruiter) ----
      .addCase(registerCandidate.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(registerCandidate.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.pendingVerificationEmail = action.payload?.email;
        toast.success('Registered! Check your email for the OTP.');
      })
      .addCase(registerCandidate.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
        toast.error(action.payload);
      })
      .addCase(registerRecruiter.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.pendingVerificationEmail = action.payload?.email;
        toast.success('Registered! Check your email for the OTP.');
      })
      .addCase(registerRecruiter.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
        toast.error(action.payload);
      })

      // ---- OTP ----
      .addCase(verifyOtp.fulfilled, (state) => {
        state.pendingVerificationEmail = null;
        toast.success('Email verified successfully!');
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        toast.error(action.payload);
      })

      // ---- Login ----
      .addCase(login.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.isAuthenticated = true;
        toast.success(`Welcome back, ${action.payload.user.name}!`);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
        toast.error(action.payload);
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.isAuthenticated = true;
        toast.success('Welcome, Admin');
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
        toast.error(action.payload);
      })

      // ---- Fetch current user (on app load) ----
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.status = 'idle';
        state.user = null;
        state.isAuthenticated = false;
      })

      // ---- Logout ----
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.status = 'idle';
      })
      .addCase(logout.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearAuthError, setPendingVerificationEmail } = authSlice.actions;
export default authSlice.reducer;
