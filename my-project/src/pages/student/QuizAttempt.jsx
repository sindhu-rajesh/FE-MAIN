import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchQuizById } from "../../redux/slices/quizSlice";
import { submitQuizResult } from "../../redux/slices/resultSlice";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorMessage from "../../components/ErrorMessage";

const QuizAttempt = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentQuiz, isLoading: quizLoading, error } = useSelector((state) => state.quiz || {});
  const { isLoading: submitting, error: submitError } = useSelector((state) => state.result || {});

  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchQuizById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentQuiz?.duration && quizStarted) {
      setTimeLeft(currentQuiz.duration * 60);
    }
  }, [currentQuiz, quizStarted]);

  const handleSubmitQuiz = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const formattedAnswers = currentQuiz.questions.map((_, index) => ({
        selectedAnswer: answers[index] !== undefined ? answers[index] : -1,
      }));

      const result = await dispatch(
        submitQuizResult({
          quizId: id,
          answers: formattedAnswers,
        })
      ).unwrap();

      if (result?.data?.result?._id) {
        navigate(`/results/${result.data.result._id}`);
      } else if (result?.existingResultId) {
        navigate(`/results/${result.existingResultId}`);
      } else if (result?.result?._id) {
        navigate(`/results/${result.result._id}`);
      }
    } catch (error) {
      console.error("Error submitting quiz:", error);
      if (error.response?.status === 409) {
        navigate(`/results/${error.response.data.existingResultId}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [currentQuiz, answers, dispatch, id, navigate, isSubmitting]);

  useEffect(() => {
    let timer;
    if (quizStarted && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [quizStarted, timeLeft, handleSubmitQuiz]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const handleStartQuiz = () => {
    setQuizStarted(true);
  };

  const handleAnswerChange = (questionIndex, answerIndex) => {
    setAnswers((prev) => ({
      ...prev,
      [questionIndex]: answerIndex,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuiz?.questions && currentQuestion < currentQuiz.questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const getAnsweredCount = () => {
    return Object.keys(answers).length;
  };

  if (quizLoading) {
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
      </div>
    );
  }

  if (!currentQuiz) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-500">Quiz not found</p>
        </div>
      </div>
    );
  }

  if (!quizStarted) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="card max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{currentQuiz.title}</h1>
          <p className="text-gray-600 mb-6">{currentQuiz.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{currentQuiz.questions.length}</div>
              <div className="text-sm text-gray-600">Questions</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{currentQuiz.duration}</div>
              <div className="text-sm text-gray-600">Minutes</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">MCQ</div>
              <div className="text-sm text-gray-600">Format</div>
            </div>
          </div>

          <button 
            onClick={handleStartQuiz} 
            className="btn-primary text-lg px-8 py-3"
          >
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="card mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{currentQuiz.title}</h1>
            <p className="text-gray-600">
              Question {currentQuestion + 1} of {currentQuiz.questions.length}
            </p>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${timeLeft < 300 ? "text-red-600" : "text-blue-600"}`}>
              {formatTime(timeLeft)}
            </div>
            <div className="text-sm text-gray-600">Time Remaining</div>
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="card mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          {currentQuiz.questions[currentQuestion].text}
        </h2>

        <div className="space-y-3">
          {currentQuiz.questions[currentQuestion].options.map((option, optionIndex) => (
            <label
              key={optionIndex}
              className={`flex items-center p-4 border rounded-lg cursor-pointer ${
                answers[currentQuestion] === optionIndex
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name={`question-${currentQuestion}`}
                checked={answers[currentQuestion] === optionIndex}
                onChange={() => handleAnswerChange(currentQuestion, optionIndex)}
                className="sr-only"
              />
              <div className="w-4 h-4 rounded-full border-2 mr-3 flex items-center justify-center">
                {answers[currentQuestion] === optionIndex && (
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                )}
              </div>
              <span>{option}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={handlePreviousQuestion}
          disabled={currentQuestion === 0}
          className="btn-secondary"
        >
          Previous
        </button>

        {currentQuestion === currentQuiz.questions.length - 1 ? (
          <button
            onClick={() => setShowConfirmSubmit(true)}
            className="btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? <LoadingSpinner size="small" /> : "Submit Quiz"}
          </button>
        ) : (
          <button onClick={handleNextQuestion} className="btn-primary">
            Next
          </button>
        )}
      </div>

      {/* Confirm Submit Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Submit Quiz?</h3>
            <p className="mb-4">
              You've answered {getAnsweredCount()} of {currentQuiz.questions.length} questions.
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitQuiz}
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? <LoadingSpinner size="small" /> : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizAttempt;