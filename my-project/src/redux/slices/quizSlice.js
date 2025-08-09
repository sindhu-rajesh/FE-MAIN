import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import quizService from "../../services/quizService";

// For admin dashboard
export const fetchAdminQuizzes = createAsyncThunk(
  "quiz/fetchAdminQuizzes",
  async (_, { rejectWithValue }) => {
    try {
      const response = await quizService.getAdminQuizzes();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch admin quizzes");
    }
  }
);

// For student dashboard
export const fetchQuizzes = createAsyncThunk(
  "quiz/fetchQuizzes",
  async (_, { rejectWithValue }) => {
    try {
      const response = await quizService.getAllQuizzes();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch quizzes");
    }
  }
);

// For quiz attempt
export const fetchQuizById = createAsyncThunk(
  "quiz/fetchQuizById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await quizService.getQuizById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch quiz");
    }
  }
);

export const createQuiz = createAsyncThunk(
  "quiz/createQuiz",
  async (quizData, { rejectWithValue }) => {
    try {
      const response = await quizService.createQuiz(quizData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to create quiz");
    }
  }
);

export const updateQuiz = createAsyncThunk(
  "quiz/updateQuiz",
  async ({ id, quizData }, { rejectWithValue }) => {
    try {
      const response = await quizService.updateQuiz(id, quizData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update quiz");
    }
  }
);

export const deleteQuiz = createAsyncThunk(
  "quiz/deleteQuiz",
  async (id, { rejectWithValue }) => {
    try {
      await quizService.deleteQuiz(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete quiz");
    }
  }
);

const initialState = {
  quizzes: [],        // For student-facing quizzes
  adminQuizzes: [],   // For admin management
  currentQuiz: null,  // For quiz attempt
  isLoading: false,
  error: null,
};

const quizSlice = createSlice({
  name: "quiz",
  initialState,
  reducers: {
    clearQuizError: (state) => {
      state.error = null;
    },
    clearCurrentQuiz: (state) => {
      state.currentQuiz = null;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All Quizzes (for students)
      .addCase(fetchQuizzes.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchQuizzes.fulfilled, (state, action) => {
        state.isLoading = false;
        // Handle backend response format: { success: true, data: { quizzes: [...] } }
        state.quizzes = action.payload?.data?.quizzes || [];
      })
      .addCase(fetchQuizzes.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch Admin Quizzes
      .addCase(fetchAdminQuizzes.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAdminQuizzes.fulfilled, (state, action) => {
        state.isLoading = false;
        // Handle backend response format: { success: true, data: { quizzes: [...] } }
        state.adminQuizzes = action.payload?.data?.quizzes || [];
      })
      .addCase(fetchAdminQuizzes.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch Quiz by ID
      .addCase(fetchQuizById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchQuizById.fulfilled, (state, action) => {
        state.isLoading = false;
        // Handle backend response format: { success: true, data: { quiz: {...} } }
        state.currentQuiz = action.payload?.data?.quiz || null;
      })
      .addCase(fetchQuizById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create Quiz
      .addCase(createQuiz.pending, (state) => {
        state.error = null;
      })
      .addCase(createQuiz.fulfilled, (state, action) => {
        // Handle backend response format: { success: true, data: { quiz: {...} } }
        const createdQuiz = action.payload?.data?.quiz;
        
        if (createdQuiz) {
          // Add to the beginning of the array for better UX
          state.adminQuizzes = [createdQuiz, ...state.adminQuizzes];
          state.quizzes = [createdQuiz, ...state.quizzes];
        }
      })
      .addCase(createQuiz.rejected, (state, action) => {
        state.error = action.payload;
      })
      
      // Update Quiz
      .addCase(updateQuiz.pending, (state) => {
        state.error = null;
      })
      .addCase(updateQuiz.fulfilled, (state, action) => {
        // Handle backend response format: { success: true, data: { quiz: {...} } }
        const updatedQuiz = action.payload?.data?.quiz;
        
        if (updatedQuiz) {
          // Update in adminQuizzes
          const adminIndex = state.adminQuizzes.findIndex(quiz => quiz._id === updatedQuiz._id);
          if (adminIndex !== -1) {
            state.adminQuizzes[adminIndex] = updatedQuiz;
          }
          
          // Update in quizzes
          const quizIndex = state.quizzes.findIndex(quiz => quiz._id === updatedQuiz._id);
          if (quizIndex !== -1) {
            state.quizzes[quizIndex] = updatedQuiz;
          }
        }
      })
      .addCase(updateQuiz.rejected, (state, action) => {
        state.error = action.payload;
      })
      
      // Delete Quiz
      .addCase(deleteQuiz.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteQuiz.fulfilled, (state, action) => {
        const deletedId = action.payload;
        state.adminQuizzes = state.adminQuizzes.filter(quiz => quiz._id !== deletedId);
        state.quizzes = state.quizzes.filter(quiz => quiz._id !== deletedId);
      })
      .addCase(deleteQuiz.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearQuizError, clearCurrentQuiz, setLoading } = quizSlice.actions;
export default quizSlice.reducer;