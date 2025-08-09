import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllResults } from "../../redux/slices/resultSlice";
import LoadingSpinner from "../../components/LoadingSpinner";

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { allResults = [], isLoading, error } = useSelector((state) => state.result || {});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [viewMode, setViewMode] = useState("students");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  useEffect(() => {
    dispatch(fetchAllResults());
  }, [dispatch]);

  // Process students data from results
  const studentsData = useMemo(() => {
    const studentMap = new Map();
    
    allResults.forEach(result => {
      const userId = result?.user?._id || result?.user;
      if (!userId) return;
      
      const userName = result?.user?.name || result?.user?.username || "Unknown";
      const userEmail = result?.user?.email || "N/A";
      
      if (!studentMap.has(userId)) {
        studentMap.set(userId, {
          _id: userId,
          name: userName,
          email: userEmail,
          totalAttempts: 0,
          totalScore: 0,
          totalQuestions: 0,
          averageScore: 0,
          bestScore: 0,
          worstScore: 100,
          recentActivity: null,
          results: []
        });
      }
      
      const student = studentMap.get(userId);
      student.totalAttempts++;
      student.totalScore += result.score || 0;
      student.totalQuestions += result.totalQuestions || 0;
      student.results.push(result);
      
      const currentPercentage = ((result.score || 0) / (result.totalQuestions || 1)) * 100;
      student.bestScore = Math.max(student.bestScore, currentPercentage);
      student.worstScore = Math.min(student.worstScore, currentPercentage);
      
      const completedDate = result.completedAt || result.createdAt || result.updatedAt;
      if (!student.recentActivity || new Date(completedDate) > new Date(student.recentActivity)) {
        student.recentActivity = completedDate;
      }
    });
    
    // Calculate average scores
    studentMap.forEach(student => {
      student.averageScore = student.totalQuestions > 0 
        ? Math.round((student.totalScore / student.totalQuestions) * 100)
        : 0;
      if (student.totalAttempts === 1) {
        student.worstScore = student.bestScore;
      }
    });
    
    return Array.from(studentMap.values());
  }, [allResults]);

  // Filter and sort students
  const filteredStudents = useMemo(() => {
    let students = [...studentsData];
    
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      students = students.filter(student => 
        student.name.toLowerCase().includes(search) ||
        student.email.toLowerCase().includes(search)
      );
    }
    
    return students.sort((a, b) => {
      const getValue = (student) => {
        switch (sortBy) {
          case "totalAttempts": return student.totalAttempts;
          case "averageScore": return student.averageScore;
          case "recentActivity": return new Date(student.recentActivity || 0).getTime();
          default: return student.name.toLowerCase();
        }
      };
      
      const aValue = getValue(a);
      const bValue = getValue(b);
      
      return sortOrder === "asc" 
        ? aValue > bValue ? 1 : -1
        : aValue < bValue ? 1 : -1;
    });
  }, [studentsData, searchTerm, sortBy, sortOrder]);

  // Filter results for selected student
  const selectedStudentResults = useMemo(() => {
    if (!selectedStudent) return [];
    return allResults.filter(result => {
      const userId = result?.user?._id || result?.user;
      return userId === selectedStudent._id;
    }).sort((a, b) => {
      const dateA = new Date(a.completedAt || a.createdAt || a.updatedAt);
      const dateB = new Date(b.completedAt || b.createdAt || b.updatedAt);
      return dateB - dateA;
    });
  }, [allResults, selectedStudent]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadgeColor = (score) => {
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  // Dashboard summary stats
  const summaryStats = useMemo(() => {
    const totalStudents = studentsData.length;
    const totalAttempts = allResults.length;
    const averageScore = totalAttempts > 0 
      ? Math.round(allResults.reduce((sum, result) => 
          sum + ((result.score || 0) / (result.totalQuestions || 1)) * 100, 0) / totalAttempts)
      : 0;
    
    const activeStudents = studentsData.filter(student => {
      const lastActivity = new Date(student.recentActivity);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return lastActivity > weekAgo;
    }).length;

    return { totalStudents, totalAttempts, averageScore, activeStudents };
  }, [studentsData, allResults]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <h2 className="font-bold">Error Loading Data</h2>
          <p>{error}</p>
          <button
            onClick={() => dispatch(fetchAllResults())}
            className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage students and monitor quiz performance</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard value={summaryStats.totalStudents} label="Total Students" color="blue" />
        <StatCard value={summaryStats.totalAttempts} label="Total Attempts" color="purple" />
        <StatCard value={`${summaryStats.averageScore}%`} label="Average Score" color="green" />
        <StatCard value={summaryStats.activeStudents} label="Active This Week" color="orange" />
      </div>

      {/* Debug Info */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mb-4 p-4 bg-gray-100 rounded-lg">
          <h3 className="font-semibold text-gray-700">Debug Info:</h3>
          <p className="text-sm text-gray-600">
            Raw Results: {allResults.length} | Students: {studentsData.length}
          </p>
        </div>
      )}

      {/* View Mode Toggle */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("students")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === "students" ? "bg-white text-blue-600 shadow-sm" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Students Overview ({studentsData.length})
            </button>
            <button
              onClick={() => setViewMode("results")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === "results" ? "bg-white text-blue-600 shadow-sm" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              All Results ({allResults.length})
            </button>
          </div>

          <div className="flex gap-4">
            <input
              type="text"
              placeholder={viewMode === "students" ? "Search students..." : "Search results..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            {viewMode === "students" && (
              <>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="name">Sort by Name</option>
                  <option value="totalAttempts">Sort by Attempts</option>
                  <option value="averageScore">Sort by Average Score</option>
                  <option value="recentActivity">Sort by Recent Activity</option>
                </select>

                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </select>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Students View */}
      {viewMode === "students" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Students List */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Students ({filteredStudents.length})
            </h2>
            
            {filteredStudents.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredStudents.map((student) => (
                  <div
                    key={student._id}
                    onClick={() => setSelectedStudent(student)}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedStudent?._id === student._id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{student.name}</h3>
                        <p className="text-sm text-gray-500">{student.email}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-gray-500">
                            {student.totalAttempts} attempt{student.totalAttempts !== 1 ? 's' : ''}
                          </span>
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${getScoreBadgeColor(student.averageScore)}`}>
                            {student.averageScore}% avg
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500">Last activity</div>
                        <div className="text-xs text-gray-400">
                          {formatDate(student.recentActivity)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? "No students found matching your search." : "No students found"}
              </div>
            )}
          </div>

          {/* Selected Student Results */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {selectedStudent ? `${selectedStudent.name}'s Results` : "Select a Student"}
            </h2>
            
            {selectedStudent ? (
              <>
                <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{selectedStudent.totalAttempts}</div>
                    <div className="text-sm text-gray-600">Total Attempts</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${getScoreColor(selectedStudent.bestScore)}`}>
                      {Math.round(selectedStudent.bestScore)}%
                    </div>
                    <div className="text-sm text-gray-600">Best Score</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${getScoreColor(selectedStudent.averageScore)}`}>
                      {selectedStudent.averageScore}%
                    </div>
                    <div className="text-sm text-gray-600">Average Score</div>
                  </div>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {selectedStudentResults.map((result) => {
                    const percentage = Math.round(((result.score || 0) / (result.totalQuestions || 1)) * 100);
                    return (
                      <div key={result._id} className="p-3 border border-gray-200 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">
                              {result?.quiz?.title || "Deleted Quiz"}
                            </h4>
                            <div className="flex items-center gap-4 mt-1">
                              <span className={`text-sm font-medium ${getScoreColor(percentage)}`}>
                                {result.score || 0}/{result.totalQuestions || 1} ({percentage}%)
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatDate(result.completedAt)}
                              </span>
                            </div>
                          </div>
                          <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                percentage >= 80 ? "bg-green-500" : 
                                percentage >= 60 ? "bg-yellow-500" : "bg-red-500"
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <div className="text-4xl mb-2">👨‍🎓</div>
                <p>Select a student to view their quiz results</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Results View */}
      {viewMode === "results" && (
        <ResultsTable 
          results={allResults}
          searchTerm={searchTerm}
          formatDate={formatDate}
          getScoreColor={getScoreColor}
        />
      )}
    </div>
  );
};

// Results Table Component
const ResultsTable = ({ results, searchTerm, formatDate, getScoreColor }) => {
  const filteredResults = useMemo(() => {
    if (!searchTerm) return results;
    
    const search = searchTerm.toLowerCase();
    return results.filter((result) => {
      const userName = result?.user?.name?.toLowerCase() || "";
      const quizTitle = result?.quiz?.title?.toLowerCase() || "";
      return userName.includes(search) || quizTitle.includes(search);
    });
  }, [results, searchTerm]);

  return (
    <div className="card">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        All Results ({filteredResults.length})
      </h2>
      
      {filteredResults.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <TableHeader>Student</TableHeader>
                <TableHeader>Quiz</TableHeader>
                <TableHeader>Score</TableHeader>
                <TableHeader>Percentage</TableHeader>
                <TableHeader>Completed At</TableHeader>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredResults.map((result) => {
                const percentage = Math.round(
                  ((result.score || 0) / (result.totalQuestions || 1)) * 100
                );
                const userName = result?.user?.name || "Unknown";
                const userEmail = result?.user?.email || "N/A";
                const quizTitle = result?.quiz?.title || "Deleted Quiz";

                return (
                  <tr key={result._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{userName}</div>
                        <div className="text-sm text-gray-500">{userEmail}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{quizTitle}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm font-medium ${getScoreColor(percentage)}`}>
                        {result.score || 0}/{result.totalQuestions || 1}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`text-sm font-medium ${getScoreColor(percentage)}`}>
                          {percentage}%
                        </div>
                        <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              percentage >= 80 ? "bg-green-500" : 
                              percentage >= 60 ? "bg-yellow-500" : "bg-red-500"
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(result.completedAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-500">
            {searchTerm ? "No results found matching your search." : "No quiz results available yet."}
          </p>
        </div>
      )}
    </div>
  );
};

// Reusable Components
const TableHeader = ({ children }) => (
  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
    {children}
  </th>
);

const StatCard = ({ value, label, color }) => {
  const colorClasses = {
    blue: "bg-blue-100 text-blue-800",
    purple: "bg-purple-100 text-purple-800",
    green: "bg-green-100 text-green-800",
    orange: "bg-orange-100 text-orange-800",
    gray: "bg-gray-100 text-gray-800",
    yellow: "bg-yellow-100 text-yellow-800",
    red: "bg-red-100 text-red-800"
  };

  return (
    <div className="card text-center">
      <div className={`text-2xl font-bold mb-1 px-3 py-1 rounded-full inline-block ${colorClasses[color]}`}>
        {value}
      </div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
};

export default AdminDashboard;