import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import authService from "../../services/authService"

// Helper function to get initial auth state from localStorage
const getInitialAuthState = () => {
  try {
    const token = localStorage.getItem("token")
    const user = localStorage.getItem("user")
    
    if (token && user) {
      // Basic token expiration check
      const tokenPayload = JSON.parse(atob(token.split('.')[1]))
      const isTokenExpired = tokenPayload.exp < Date.now() / 1000
      
      if (isTokenExpired) {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        return { user: null, token: null, isAuthenticated: false }
      }
      
      return {
        user: JSON.parse(user),
        token,
        isAuthenticated: true
      }
    }
  } catch (error) {
    console.error("Error parsing stored auth data:", error)
    localStorage.removeItem("token")
    localStorage.removeItem("user")
  }
  
  return { user: null, token: null, isAuthenticated: false }
}

// Async thunks
export const register = createAsyncThunk(
  "auth/register", 
  async (userData, { rejectWithValue }) => {
    try {
      const response = await authService.register(userData)
      
      // Store user data in localStorage
      if (response.data?.data?.token && response.data?.data?.user) {
        localStorage.setItem("token", response.data.data.token)
        localStorage.setItem("user", JSON.stringify(response.data.data.user))
      }
      
      return response.data.data // Return the data object containing user and token
    } catch (error) {
      const message = error.response?.data?.message || error.message || "Registration failed"
      return rejectWithValue(message)
    }
  }
)

export const login = createAsyncThunk(
  "auth/login", 
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials)
      
      // Store user data in localStorage
      if (response.data?.data?.token && response.data?.data?.user) {
        localStorage.setItem("token", response.data.data.token)
        localStorage.setItem("user", JSON.stringify(response.data.data.user))
      }
      
      return response.data.data // Return the data object containing user and token
    } catch (error) {
      const message = error.response?.data?.message || error.message || "Login failed"
      return rejectWithValue(message)
    }
  }
)

export const checkAuth = createAsyncThunk(
  "auth/checkAuth", 
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        throw new Error("No token found")
      }
      
      // Check if token is expired
      try {
        const tokenPayload = JSON.parse(atob(token.split('.')[1]))
        const isTokenExpired = tokenPayload.exp < Date.now() / 1000
        
        if (isTokenExpired) {
          throw new Error("Token expired")
        }
      } catch (tokenError) {
        throw new Error("Invalid token")
      }
      
      const response = await authService.getProfile()
      
      // Update stored user data
      if (response.data?.data?.user) {
        localStorage.setItem("user", JSON.stringify(response.data.data.user))
        return response.data.data
      }
      
      return response.data
    } catch (error) {
      // Clear invalid tokens
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      return rejectWithValue(error.message || "Authentication failed")
    }
  }
)

export const refreshToken = createAsyncThunk(
  "auth/refreshToken",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.refreshToken()
      
      if (response.data?.data?.token) {
        localStorage.setItem("token", response.data.data.token)
        return response.data.data
      }
      
      throw new Error("No token received")
    } catch (error) {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      return rejectWithValue("Token refresh failed")
    }
  }
)

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await authService.updateProfile(userData)
      
      // Update stored user data
      if (response.data?.data?.user) {
        localStorage.setItem("user", JSON.stringify(response.data.data.user))
      }
      
      return response.data.data
    } catch (error) {
      const message = error.response?.data?.message || error.message || "Profile update failed"
      return rejectWithValue(message)
    }
  }
)

// Get initial state from localStorage
const initialAuthState = getInitialAuthState()

const initialState = {
  user: initialAuthState.user,
  token: initialAuthState.token,
  isLoading: false,
  isAuthenticated: initialAuthState.isAuthenticated,
  error: null,
  loginAttempts: 0,
  lastLoginAttempt: null,
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.error = null
      state.loginAttempts = 0
      state.lastLoginAttempt = null
    },
    
    clearError: (state) => {
      state.error = null
    },
    
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
    
    // For handling token expiration
    tokenExpired: (state) => {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.error = "Your session has expired. Please login again."
    },
    
    // Reset login attempts after successful login or timeout
    resetLoginAttempts: (state) => {
      state.loginAttempts = 0
      state.lastLoginAttempt = null
    },
    
    // Update user data without full re-authentication
    updateUserData: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        localStorage.setItem("user", JSON.stringify(state.user))
      }
    }
  },
  
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.token = action.payload.token
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        state.isAuthenticated = false
      })
      
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.token = action.payload.token
        state.isAuthenticated = true
        state.error = null
        state.loginAttempts = 0
        state.lastLoginAttempt = null
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        state.isAuthenticated = false
        state.loginAttempts += 1
        state.lastLoginAttempt = Date.now()
      })
      
      // Check Auth
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.isLoading = false
        state.isAuthenticated = false
        state.user = null
        state.token = null
        state.error = action.payload
      })
      
      // Refresh Token
      .addCase(refreshToken.pending, (state) => {
        state.isLoading = true
      })
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.isLoading = false
        state.token = action.payload.token
        state.isAuthenticated = true
        state.error = null
      })
      .addCase(refreshToken.rejected, (state, action) => {
        state.isLoading = false
        state.isAuthenticated = false
        state.user = null
        state.token = null
        state.error = action.payload
      })
      
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false
        state.user = action.payload.user
        state.error = null
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
  },
})

export const { 
  logout, 
  clearError, 
  setLoading, 
  tokenExpired, 
  resetLoginAttempts,
  updateUserData 
} = authSlice.actions

// Selectors
export const selectAuth = (state) => state.auth
export const selectUser = (state) => state.auth.user
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectIsLoading = (state) => state.auth.isLoading
export const selectAuthError = (state) => state.auth.error
export const selectUserRole = (state) => state.auth.user?.role
export const selectLoginAttempts = (state) => state.auth.loginAttempts

export default authSlice.reducer