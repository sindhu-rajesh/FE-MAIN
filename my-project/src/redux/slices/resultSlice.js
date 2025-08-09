import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import resultService from "../../services/resultService"

// Helper function to extract error message with better handling
const getErrorMessage = (error) => {
  // Handle different error structures
  if (error?.response?.data?.message) {
    return error.response.data.message
  }
  
  if (error?.response?.data?.error) {
    return error.response.data.error
  }
  
  if (error?.message) {
    return error.message
  }
  
  if (typeof error === 'string') {
    return error
  }
  
  return "An unexpected error occurred"
}

// Helper function to validate result data
const validateResultData = (data) => {
  if (!data) {
    throw new Error('Result data is required')
  }
  
  if (!data.quiz) {
    throw new Error('Quiz ID is required')
  }
  
  if (!data.answers || !Array.isArray(data.answers)) {
    throw new Error('Answers array is required')
  }
  
  return true
}

// Async thunks with improved error handling
export const submitQuizResult = createAsyncThunk(
  "result/submitQuizResult", 
  async (resultData, { rejectWithValue }) => {
    try {
      // Validate input data
      validateResultData(resultData)
      
      const response = await resultService.submitResult(resultData)
      return response
    } catch (error) {
      console.error('Submit quiz result error:', error)
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const fetchUserResults = createAsyncThunk(
  "result/fetchUserResults", 
  async (_, { rejectWithValue }) => {
    try {
      const response = await resultService.getUserResults()
      return response
    } catch (error) {
      console.error('Fetch user results error:', error)
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const fetchResultById = createAsyncThunk(
  "result/fetchResultById", 
  async (id, { rejectWithValue }) => {
    try {
      if (!id) {
        throw new Error('Result ID is required')
      }
      
      const response = await resultService.getResultById(id)
      return response
    } catch (error) {
      console.error('Fetch result by ID error:', error)
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const fetchAllResults = createAsyncThunk(
  "result/fetchAllResults", 
  async (_, { rejectWithValue }) => {
    try {
      const response = await resultService.getAllResults()
      return response
    } catch (error) {
      console.error('Fetch all results error:', error)
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const fetchQuizResults = createAsyncThunk(
  "result/fetchQuizResults", 
  async (quizId, { rejectWithValue }) => {
    try {
      if (!quizId) {
        throw new Error('Quiz ID is required')
      }
      
      const response = await resultService.getQuizResults(quizId)
      return response
    } catch (error) {
      console.error('Fetch quiz results error:', error)
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const deleteResult = createAsyncThunk(
  "result/deleteResult", 
  async (id, { rejectWithValue }) => {
    try {
      if (!id) {
        throw new Error('Result ID is required')
      }
      
      const response = await resultService.deleteResult(id)
      return { id, ...response }
    } catch (error) {
      console.error('Delete result error:', error)
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

const initialState = {
  results: [],
  currentResult: null,
  allResults: [],
  quizResults: [],
  isLoading: false,
  isSubmitting: false,
  error: null,
  successMessage: null,
}

const resultSlice = createSlice({
  name: "result",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null
    },
    clearCurrentResult: (state) => {
      state.currentResult = null
    },
    clearResults: (state) => {
      state.results = []
    },
    clearAllResults: (state) => {
      state.allResults = []
    },
    clearQuizResults: (state) => {
      state.quizResults = []
    },
    resetResultState: (state) => {
      return { ...initialState }
    },
    // Add a result to the results array manually (for optimistic updates)
    addResult: (state, action) => {
      if (action.payload && typeof action.payload === 'object') {
        state.results = [action.payload, ...state.results]
      }
    },
    // Update a result in the results array
    updateResult: (state, action) => {
      const { id, updates } = action.payload
      if (id && updates) {
        const index = state.results.findIndex(result => result._id === id)
        if (index !== -1) {
          state.results[index] = { ...state.results[index], ...updates }
        }
      }
    },
    // Remove a result from the results array
    removeResult: (state, action) => {
      const id = action.payload
      if (id) {
        state.results = state.results.filter(result => result._id !== id)
        state.allResults = state.allResults.filter(result => result._id !== id)
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Submit Quiz Result
      .addCase(submitQuizResult.pending, (state) => {
        state.isSubmitting = true
        state.error = null
        state.successMessage = null
      })
      .addCase(submitQuizResult.fulfilled, (state, action) => {
        state.isSubmitting = false
        state.successMessage = "Quiz result submitted successfully"
        
        // Handle different response structures
        const result = action.payload?.result || action.payload
        
        if (result && typeof result === 'object') {
          state.currentResult = result
          // Add to results array if not already present
          const existingIndex = state.results.findIndex(r => r._id === result._id)
          if (existingIndex === -1) {
            state.results = [result, ...state.results]
          } else {
            state.results[existingIndex] = result
          }
        }
      })
      .addCase(submitQuizResult.rejected, (state, action) => {
        state.isSubmitting = false
        state.error = action.payload || "Failed to submit quiz result"
      })
      
      // Fetch User Results
      .addCase(fetchUserResults.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchUserResults.fulfilled, (state, action) => {
        state.isLoading = false
        
        // Handle different response structures
        const results = action.payload?.results || action.payload
        
        if (Array.isArray(results)) {
          state.results = results
        } else if (results === null || results === undefined) {
          state.results = []
        } else {
          console.warn("Expected results to be an array, received:", results)
          state.results = []
        }
      })
      .addCase(fetchUserResults.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || "Failed to fetch user results"
        state.results = []
      })
      
      // Fetch Result by ID
      .addCase(fetchResultById.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchResultById.fulfilled, (state, action) => {
        state.isLoading = false
        
        // Handle different response structures
        const result = action.payload?.result || action.payload
        state.currentResult = result || null
      })
      .addCase(fetchResultById.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || "Failed to fetch result"
        state.currentResult = null
      })
      
      // Fetch All Results (Admin)
      .addCase(fetchAllResults.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchAllResults.fulfilled, (state, action) => {
        state.isLoading = false
        
        // Handle different response structures
        const results = action.payload?.results || action.payload
        
        if (Array.isArray(results)) {
          state.allResults = results
        } else if (results === null || results === undefined) {
          state.allResults = []
        } else {
          console.warn("Expected allResults to be an array, received:", results)
          state.allResults = []
        }
      })
      .addCase(fetchAllResults.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || "Failed to fetch all results"
        state.allResults = []
      })
      
      // Fetch Quiz Results
      .addCase(fetchQuizResults.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(fetchQuizResults.fulfilled, (state, action) => {
        state.isLoading = false
        
        // Handle different response structures
        const results = action.payload?.results || action.payload
        
        if (Array.isArray(results)) {
          state.quizResults = results
        } else if (results === null || results === undefined) {
          state.quizResults = []
        } else {
          console.warn("Expected quizResults to be an array, received:", results)
          state.quizResults = []
        }
      })
      .addCase(fetchQuizResults.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || "Failed to fetch quiz results"
        state.quizResults = []
      })
      
      // Delete Result
      .addCase(deleteResult.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(deleteResult.fulfilled, (state, action) => {
        state.isLoading = false
        state.successMessage = "Result deleted successfully"
        
        const deletedId = action.payload?.id
        if (deletedId) {
          state.results = state.results.filter(result => result._id !== deletedId)
          state.allResults = state.allResults.filter(result => result._id !== deletedId)
          if (state.currentResult?._id === deletedId) {
            state.currentResult = null
          }
        }
      })
      .addCase(deleteResult.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload || "Failed to delete result"
      })
  },
})

export const { 
  clearError, 
  clearSuccessMessage,
  clearCurrentResult, 
  clearResults, 
  clearAllResults,
  clearQuizResults,
  resetResultState,
  addResult,
  updateResult,
  removeResult
} = resultSlice.actions

export default resultSlice.reducer