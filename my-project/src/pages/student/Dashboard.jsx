import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchQuizzes } from "../../redux/slices/quizSlice";
import { fetchUserResults } from "../../redux/slices/resultSlice";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorMessage from "../../components/ErrorMessage";

const Dashboard = () => {
  const dispatch = useDispatch();
  const { 
    quizzes = [], 
    isLoading: quizLoading, 
    error: quizError 
  } = useSelector((state) => state.quiz || {});
  
  const { 
    results = [], 
    isLoading: resultLoading, 
    error: resultError 
  } = useSelector((state) => state.result || {});

  useEffect(() => {
    dispatch(fetchQuizzes());
    dispatch(fetchUserResults());
  }, [dispatch]);

  // Calculate derived data safely
  const attemptedQuizIds = results
    .map((result) => result?.quiz?._id)
    .filter(Boolean);
  
  const availableQuizzes = quizzes.filter(
    (quiz) => !attemptedQuizIds.includes(quiz?._id)
  );
  
  const recentResults = results
    .slice(0, 3)
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

  const averageScore = results.length > 0
    ? (results.reduce((sum, result) => {
        const score = result?.score || 0;
        const total = result?.totalQuestions || 1;
        return sum + (score / total) * 100;
      }, 0) / results.length).toFixed(1)
    : 0;

  // Performance categories
  const performanceStats = results.reduce((acc, result) => {
    const percentage = ((result?.score || 0) / (result?.totalQuestions || 1)) * 100;
    
    if (percentage >= 80) acc.excellent++;
    else if (percentage >= 60) acc.good++;
    else acc.needsImprovement++;
    
    return acc;
  }, { excellent: 0, good: 0, needsImprovement: 0 });

  if (quizLoading || resultLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (quizError || resultError) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        {quizError && <ErrorMessage message={quizError} />}
        {resultError && <ErrorMessage message={resultError} />}
      </div>
    );
  }

  // Reusable StatCard component
  const StatCard = ({ icon, title, value, color }) => {
    const colorClasses = {
      blue: { bg: "bg-blue-50", text: "text-blue-600", border: "border-blue-200" },
      green: { bg: "bg-green-50", text: "text-green-600", border: "border-green-200" },
      yellow: { bg: "bg-yellow-50", text: "text-yellow-600", border: "border-yellow-200" },
      purple: { bg: "bg-purple-50", text: "text-purple-600", border: "border-purple-200" }
    };

    return (
      <div className={`border rounded-lg p-4 ${colorClasses[color].bg} ${colorClasses[color].border}`}>
        <div className="flex items-center">
          <div className={`p-3 rounded-full ${colorClasses[color].bg}`}>
            <svg
              className={`w-6 h-6 ${colorClasses[color].text}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={icon}
              />
            </svg>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        </div>
      </div>
    );
  };

  // Reusable QuizCard component
  const QuizCard = ({ quiz }) => (
    <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors shadow-sm">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-gray-900">
          {quiz?.title || "Untitled Quiz"}
        </h4>
        <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
          {quiz?.duration || 0} min
        </span>
      </div>
      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
        {quiz?.description || "No description available"}
      </p>
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
          {quiz?.questions?.length || 0} questions
        </span>
        <Link
          to={`/student/quiz/${quiz._id}`}
          className="btn-primary text-sm px-4 py-2"
        >
          Start Quiz
        </Link>
      </div>
    </div>
  );

  // Reusable ResultCard component
  const ResultCard = ({ result }) => {
    const percentage = Math.round(
      ((result?.score || 0) / (result?.totalQuestions || 1)) * 100
    );
    const quizTitle = result?.quiz?.title || "Deleted Quiz";
    const date = result?.completedAt 
      ? new Date(result.completedAt).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        })
      : '';

    return (
      <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-1">
          <h4 className="font-medium text-gray-900">{quizTitle}</h4>
          <span
            className={`text-sm font-medium ${
              percentage >= 80
                ? "text-green-600"
                : percentage >= 60
                ? "text-yellow-600"
                : "text-red-600"
            }`}
          >
            {percentage}%
          </span>
        </div>
        <p className="text-xs text-gray-500 mb-2">{date}</p>
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm text-gray-600">
            Score: {result?.score || 0}/{result?.totalQuestions || 1}
          </span>
          <Link
            to={`/student/result/${result._id}`}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            View Details
          </Link>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full ${
              percentage >= 80
                ? "bg-green-500"
                : percentage >= 60
                ? "bg-yellow-500"
                : "bg-red-500"
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  };

  // Calculate highest score safely
 const highestScore = results.length > 0 
  ? Math.max(...results.map(r => 
      Math.round(((r?.score || 0) / (r?.totalQuestions || 1)) * 100)
    ))
  : 0;


  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Track your learning progress and available quizzes
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Available Quizzes"
          value={availableQuizzes.length}
          color="blue"
          icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
        <StatCard
          title="Completed"
          value={results.length}
          color="green"
          icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
        <StatCard
          title="Average Score"
          value={`${averageScore}%`}
          color="yellow"
          icon="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
        <StatCard
          title="Highest Score"
          value={`${highestScore}%`}
          color="purple"
          icon="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Quizzes Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Available Quizzes</h2>
            <Link 
              to="/student/quizzes" 
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View All
            </Link>
          </div>
          
          {availableQuizzes.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {availableQuizzes.slice(0, 3).map((quiz) => (
                <QuizCard key={quiz._id} quiz={quiz} />
              ))}
            </div>
          ) : (
            <div className="card text-center py-8">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No quizzes available
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                All quizzes have been attempted or none are currently available.
              </p>
            </div>
          )}
        </div>

        {/* Recent Results Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Recent Results</h2>
            {results.length > 0 && (
              <Link 
                to="/student/results" 
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                View All
              </Link>
            )}
          </div>
          
          {recentResults.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {recentResults.map((result) => (
                <ResultCard key={result._id} result={result} />
              ))}
            </div>
          ) : (
            <div className="card text-center py-8">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No results yet
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Complete a quiz to see your results here.
              </p>
              {availableQuizzes.length > 0 && (
                <div className="mt-4">
                  <Link
                    to="/student/quizzes"
                    className="btn-primary inline-flex items-center px-4 py-2 text-sm"
                  >
                    Take a Quiz
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Performance Overview */}
      {results.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Performance Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card text-center p-6">
              <div className="text-3xl font-bold text-green-600">
                {performanceStats.excellent}
              </div>
              <div className="text-sm font-medium text-gray-600 mt-1">
                Excellent (≥80%)
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {Math.round((performanceStats.excellent / results.length) * 100)}% of quizzes
              </div>
            </div>
            
            <div className="card text-center p-6">
              <div className="text-3xl font-bold text-yellow-600">
                {performanceStats.good}
              </div>
              <div className="text-sm font-medium text-gray-600 mt-1">
                Good (60-79%)
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {Math.round((performanceStats.good / results.length) * 100)}% of quizzes
              </div>
            </div>
            
            <div className="card text-center p-6">
              <div className="text-3xl font-bold text-red-600">
                {performanceStats.needsImprovement}
              </div>
              <div className="text-sm font-medium text-gray-600 mt-1">
                Needs Improvement (&lt;60%)
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {Math.round((performanceStats.needsImprovement / results.length) * 100)}% of quizzes
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;