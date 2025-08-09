import api from "./api"

const resultService = {
  // Submit quiz result with validation
  submitResult: async (resultData) => {
    try {
      // Validate required fields
      if (!resultData || typeof resultData !== 'object') {
        throw new Error('Invalid result data provided')
      }
      
      const requiredFields = ['quiz', 'answers']
      const missingFields = requiredFields.filter(field => !resultData[field])
      
      if (missingFields.length > 0) {
        throw new Error(`Missing required fields: ${missingFields.join(', ')}`)
      }

      const response = await api.post("/results", resultData)
      return response.data
    } catch (error) {
      console.error('Error submitting result:', error)
      throw error
    }
  },

  // Get current user's results
  getUserResults: async () => {
    try {
      const response = await api.get("/results/my-results")
      return response.data
    } catch (error) {
      console.error('Error fetching user results:', error)
      throw error
    }
  },

  // Get specific result by ID
  getResultById: async (id) => {
    try {
      if (!id) {
        throw new Error('Result ID is required')
      }
      
      const response = await api.get(`/results/${id}`)
      return response.data
    } catch (error) {
      console.error(`Error fetching result ${id}:`, error)
      throw error
    }
  },

  // Get all results (admin only)
  getAllResults: async () => {
    try {
      const response = await api.get("/results")
      return response.data
    } catch (error) {
      console.error('Error fetching all results:', error)
      throw error
    }
  },

  // Get results for a specific quiz
  getQuizResults: async (quizId) => {
    try {
      if (!quizId) {
        throw new Error('Quiz ID is required')
      }
      
      const response = await api.get(`/results/quiz/${quizId}`)
      return response.data
    } catch (error) {
      console.error(`Error fetching results for quiz ${quizId}:`, error)
      throw error
    }
  },

  // Delete a result (if needed)
  deleteResult: async (id) => {
    try {
      if (!id) {
        throw new Error('Result ID is required')
      }
      
      const response = await api.delete(`/results/${id}`)
      return response.data
    } catch (error) {
      console.error(`Error deleting result ${id}:`, error)
      throw error
    }
  },

  // Update a result (if needed)
  updateResult: async (id, updateData) => {
    try {
      if (!id) {
        throw new Error('Result ID is required')
      }
      
      if (!updateData || typeof updateData !== 'object') {
        throw new Error('Invalid update data provided')
      }
      
      const response = await api.put(`/results/${id}`, updateData)
      return response.data
    } catch (error) {
      console.error(`Error updating result ${id}:`, error)
      throw error
    }
  }
}

export default resultService