import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAdminQuizzes, createQuiz, updateQuiz, deleteQuiz } from "../../redux/slices/quizSlice";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorMessage from "../../components/ErrorMessage";

const QuizManagement = () => {
  const dispatch = useDispatch();
  const { adminQuizzes = [], isLoading, error } = useSelector((state) => state.quiz);

  const [showModal, setShowModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration: 30,
    questions: [
      {
        text: "",
        options: ["", "", "", ""],
        correctAnswer: 0,
      },
    ],
  });

  useEffect(() => {
    dispatch(fetchAdminQuizzes());
  }, [dispatch]);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      duration: 30,
      questions: [
        {
          text: "",
          options: ["", "", "", ""],
          correctAnswer: 0,
        },
      ],
    });
    setEditingQuiz(null);
    setSubmitError(null);
  };

  const handleOpenModal = (quiz = null) => {
    if (quiz) {
      setFormData({
        title: quiz.title,
        description: quiz.description,
        duration: quiz.duration,
        questions: quiz.questions || [
          {
            text: "",
            options: ["", "", "", ""],
            correctAnswer: 0,
          },
        ],
      });
      setEditingQuiz(quiz);
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'duration' ? parseInt(value) : value,
    }));
  };

  const handleQuestionChange = (questionIndex, field, value) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.map((question, index) =>
        index === questionIndex ? { ...question, [field]: value } : question
      ),
    }));
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.map((question, qIndex) =>
        qIndex === questionIndex
          ? {
              ...question,
              options: question.options.map((option, oIndex) =>
                oIndex === optionIndex ? value : option
              ),
            }
          : question
      ),
    }));
  };

  const addQuestion = () => {
    setFormData((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        {
          text: "",
          options: ["", "", "", ""],
          correctAnswer: 0,
        },
      ],
    }));
  };

  const removeQuestion = (questionIndex) => {
    if (formData.questions.length > 1) {
      setFormData((prev) => ({
        ...prev,
        questions: prev.questions.filter((_, index) => index !== questionIndex),
      }));
    }
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setSubmitError("Quiz title is required");
      return false;
    }
    if (!formData.description.trim()) {
      setSubmitError("Quiz description is required");
      return false;
    }
    if (formData.duration < 1) {
      setSubmitError("Duration must be at least 1 minute");
      return false;
    }
    
    for (let i = 0; i < formData.questions.length; i++) {
      const question = formData.questions[i];
      if (!question.text.trim()) {
        setSubmitError(`Question ${i + 1} text is required`);
        return false;
      }
      for (let j = 0; j < question.options.length; j++) {
        if (!question.options[j].trim()) {
          setSubmitError(`Question ${i + 1}, Option ${j + 1} is required`);
          return false;
        }
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    
    if (!validateForm()) {
      return;
    }
    
    setSubmitting(true);
    
    try {
      if (editingQuiz) {
        const resultAction = await dispatch(
          updateQuiz({ id: editingQuiz._id, quizData: formData })
        );
        if (updateQuiz.fulfilled.match(resultAction)) {
          handleCloseModal();
          // Refresh the quiz list
          await dispatch(fetchAdminQuizzes());
        } else {
          throw new Error(resultAction.payload || "Failed to update quiz");
        }
      } else {
        const resultAction = await dispatch(createQuiz(formData));
        if (createQuiz.fulfilled.match(resultAction)) {
          handleCloseModal();
          // Refresh the quiz list
          await dispatch(fetchAdminQuizzes());
        } else {
          throw new Error(resultAction.payload || "Failed to create quiz");
        }
      }
    } catch (error) {
      console.error("Error saving quiz:", error);
      setSubmitError(error.message || "Failed to save quiz");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (quizId) => {
    if (window.confirm("Are you sure you want to delete this quiz?")) {
      try {
        const resultAction = await dispatch(deleteQuiz(quizId));
        if (deleteQuiz.fulfilled.match(resultAction)) {
          // Refresh the quiz list
          await dispatch(fetchAdminQuizzes());
        } else {
          throw new Error(resultAction.payload || "Failed to delete quiz");
        }
      } catch (error) {
        console.error("Error deleting quiz:", error);
        // You might want to show an error message to the user here
      }
    }
  };

  if (isLoading && adminQuizzes.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quiz Management</h1>
          <p className="text-gray-600 mt-2">Create and manage your quizzes</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn-primary">
          Create New Quiz
        </button>
      </div>

      <ErrorMessage message={error} />

      {/* Quiz List */}
      <div className="card">
        {adminQuizzes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quiz Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Questions
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {adminQuizzes.map((quiz) => (
                  <tr key={quiz._id}>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{quiz.title}</div>
                        <div className="text-sm text-gray-500">{quiz.description}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {quiz.questions?.length || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {quiz.duration} min
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          quiz.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}
                      >
                        {quiz.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button 
                        onClick={() => handleOpenModal(quiz)} 
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(quiz._id)} 
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No quizzes created yet</p>
            <button onClick={() => handleOpenModal()} className="btn-primary">
              Create Your First Quiz
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingQuiz ? "Edit Quiz" : "Create New Quiz"}
              </h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {submitError && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quiz Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="input-field"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="input-field"
                  rows="3"
                  required
                />
              </div>

              {/* Questions */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-medium text-gray-900">Questions</h4>
                  <button 
                    type="button" 
                    onClick={addQuestion} 
                    className="btn-secondary"
                  >
                    Add Question
                  </button>
                </div>

                <div className="space-y-6">
                  {formData.questions.map((question, questionIndex) => (
                    <div key={questionIndex} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h5 className="font-medium text-gray-900">
                          Question {questionIndex + 1}
                        </h5>
                        {formData.questions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeQuestion(questionIndex)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Question Text
                        </label>
                        <input
                          type="text"
                          value={question.text}
                          onChange={(e) => 
                            handleQuestionChange(questionIndex, "text", e.target.value)
                          }
                          className="input-field"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                        {question.options.map((option, optionIndex) => (
                          <div key={optionIndex}>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Option {optionIndex + 1}
                            </label>
                            <input
                              type="text"
                              value={option}
                              onChange={(e) => 
                                handleOptionChange(questionIndex, optionIndex, e.target.value)
                              }
                              className="input-field"
                              required
                            />
                          </div>
                        ))}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Correct Answer
                        </label>
                        <select
                          value={question.correctAnswer}
                          onChange={(e) =>
                            handleQuestionChange(
                              questionIndex,
                              "correctAnswer",
                              parseInt(e.target.value)
                            )
                          }
                          className="input-field"
                        >
                          {question.options.map((_, optionIndex) => (
                            <option key={optionIndex} value={optionIndex}>
                              Option {optionIndex + 1}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button 
                  type="button" 
                  onClick={handleCloseModal} 
                  className="btn-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submitting} 
                  className="btn-primary"
                >
                  {submitting ? (
                    <span className="flex items-center">
                      <LoadingSpinner size="small" />
                      <span className="ml-2">
                        {editingQuiz ? "Updating..." : "Creating..."}
                      </span>
                    </span>
                  ) : editingQuiz ? (
                    "Update Quiz"
                  ) : (
                    "Create Quiz"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizManagement;