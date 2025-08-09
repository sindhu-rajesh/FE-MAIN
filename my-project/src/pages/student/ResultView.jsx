import React, { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchResultById } from "../../redux/slices/resultSlice";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorMessage from "../../components/ErrorMessage";

const ResultView = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentResult, isLoading, error } = useSelector((state) => state.result);

  useEffect(() => {
    dispatch(fetchResultById(id));
  }, [dispatch, id]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <ErrorMessage message={error} />
        <button
          onClick={() => dispatch(fetchResultById(id))}
          className="mt-4 btn-primary"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!currentResult) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-gray-500">Result not found</p>
        <Link to="/dashboard" className="mt-4 btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // Safely calculate percentage with fallbacks
  const score = currentResult?.score || 0;
  const totalQuestions = currentResult?.totalQuestions || 1;
  const percentage = Math.round((score / totalQuestions) * 100);

  // Safely get quiz title with fallback
  const quizTitle = currentResult?.quiz?.title || "Quiz Results";

  // Safely handle answers array
  const answers = currentResult?.answers || [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <Link to="/dashboard" className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold mb-2">Quiz Results</h1>
        <h2 className="text-xl text-gray-600">{quizTitle}</h2>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-8 text-center">
        <div className={`text-5xl font-bold ${
          percentage >= 80 ? "text-green-600" : 
          percentage >= 50 ? "text-yellow-500" : "text-red-600"
        } mb-2`}>
          {percentage}%
        </div>
        <div className="text-xl mb-4">
          {score} out of {totalQuestions} correct
        </div>
        <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
          percentage >= 80 ? "bg-green-100 text-green-800" :
          percentage >= 50 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"
        }`}>
          {percentage >= 80 ? "Excellent!" : 
           percentage >= 50 ? "Good job!" : "Keep practicing!"}
        </div>
      </div>

      <div className="space-y-6">
        {answers.length > 0 ? (
          answers.map((answer, index) => {
            const isCorrect = answer?.isCorrect || false;
            const questionText = answer?.questionText || "Question";
            const options = answer?.options || [];
            const correctAnswer = answer?.correctAnswer ?? -1;
            const selectedAnswer = answer?.selectedAnswer ?? -1;

            return (
              <div 
                key={index} 
                className={`border rounded-lg p-6 ${
                  isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-medium">Question {index + 1}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    isCorrect ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  }`}>
                    {isCorrect ? "Correct" : "Incorrect"}
                  </span>
                </div>
                
                <p className="mb-4">{questionText}</p>
                
                <div className="space-y-2">
                  {options.map((option, optionIndex) => (
                    <div 
                      key={optionIndex}
                      className={`p-3 rounded border ${
                        optionIndex === correctAnswer ? "border-green-500 bg-green-100" :
                        optionIndex === selectedAnswer && !isCorrect ? "border-red-500 bg-red-100" :
                        "border-gray-200 bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center">
                        {optionIndex === correctAnswer && (
                          <span className="mr-2 text-green-600">✓</span>
                        )}
                        {optionIndex === selectedAnswer && !isCorrect && (
                          <span className="mr-2 text-red-600">✗</span>
                        )}
                        <span>{option}</span>
                        {optionIndex === correctAnswer && (
                          <span className="ml-auto text-sm text-green-600">Correct Answer</span>
                        )}
                        {optionIndex === selectedAnswer && !isCorrect && (
                          <span className="ml-auto text-sm text-red-600">Your Answer</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-8 text-gray-500">
            No answer details available for this quiz
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-center">
        <Link to="/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default ResultView;