import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchAdminQuizzes } from "../../redux/slices/quizSlice";
import { fetchAllResults } from "../../redux/slices/resultSlice";
import LoadingSpinner from "../../components/LoadingSpinner";

const Dashboard = () => {
  const dispatch = useDispatch();

  const { adminQuizzes = [], isLoading: quizLoading } = useSelector(
    (state) => state.quiz || {}
  );
  const { allResults = [], isLoading: resultLoading } = useSelector(
    (state) => state.result || {}
  );

  useEffect(() => {
    dispatch(fetchAdminQuizzes());
    dispatch(fetchAllResults());
  }, [dispatch]);

  if (quizLoading || resultLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  const totalQuizzes = adminQuizzes.length;
  const totalAttempts = allResults.length;
  const averageScore =
    allResults.length > 0
      ? (
          allResults.reduce(
            (sum, result) =>
              sum + (result.score / result.totalQuestions) * 100,
            0
          ) / allResults.length
        ).toFixed(1)
      : 0;

  const recentResults = allResults.slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Manage your quizzes and view student performance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Total Quizzes */}
        <StatCard title="Total Quizzes" value={totalQuizzes} color="blue" iconPath="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        {/* Total Attempts */}
        <StatCard title="Total Attempts" value={totalAttempts} color="green" iconPath="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        {/* Average Score */}
        <StatCard title="Average Score" value={`${averageScore}%`} color="yellow" iconPath="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link to="/admin/quizzes" className="block w-full btn-primary text-center">
              Create New Quiz
            </Link>
            <Link to="/admin/results" className="block w-full btn-secondary text-center">
              View All Results
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          {recentResults.length > 0 ? (
            <div className="space-y-3">
              {recentResults.map((result) => (
                <div
                  key={result._id}
                  className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0"
                >
                  <div>
                    <p className="font-medium text-gray-900">{result.user?.name}</p>
                    <p className="text-sm text-gray-600">{result.quiz?.title}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">
                      {result.score}/{result.totalQuestions}
                    </p>
                    <p className="text-sm text-gray-600">
                      {Math.round((result.score / result.totalQuestions) * 100)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No recent activity</p>
          )}
        </div>
      </div>

      {/* Recent Quizzes */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Your Quizzes</h3>
          <Link to="/admin/quizzes" className="text-blue-600 hover:text-blue-700 font-medium">
            View All
          </Link>
        </div>

        {adminQuizzes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <TableHeader>Title</TableHeader>
                  <TableHeader>Questions</TableHeader>
                  <TableHeader>Duration</TableHeader>
                  <TableHeader>Status</TableHeader>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {adminQuizzes.slice(0, 5).map((quiz) => (
                  <tr key={quiz._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No quizzes created yet</p>
            <Link to="/admin/quizzes" className="btn-primary">
              Create Your First Quiz
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

// Reusable Components for Clean Code
const StatCard = ({ title, value, color, iconPath }) => (
  <div className="card">
    <div className="flex items-center">
      <div className={`p-3 rounded-full bg-${color}-100`}>
        <svg className={`w-6 h-6 text-${color}-600`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={iconPath} />
        </svg>
      </div>
      <div className="ml-4">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  </div>
);

const TableHeader = ({ children }) => (
  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
    {children}
  </th>
);

export default Dashboard;
