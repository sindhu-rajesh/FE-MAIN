import React from "react";


import { Link, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { logout } from "../redux/slices/authSlice"

const Navbar = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = () => {
    dispatch(logout())
    navigate("/login")
  }

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-xl font-bold text-blue-600">
              QuizApp
            </Link>

            {user?.role === "admin" && (
              <div className="flex space-x-4">
                <Link to="/admin" className="text-gray-600 hover:text-blue-600 transition-colors">
                  Dashboard
                </Link>
                <Link to="/admin/quizzes" className="text-gray-600 hover:text-blue-600 transition-colors">
                  Manage Quizzes
                </Link>
                <Link to="/admin/results" className="text-gray-600 hover:text-blue-600 transition-colors">
                  Results
                </Link>
              </div>
            )}

            {user?.role === "student" && (
              <div className="flex space-x-4">
                <Link to="/student" className="text-gray-600 hover:text-blue-600 transition-colors">
                  Dashboard
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-gray-600">Welcome, {user?.name}</span>
            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">{user?.role}</span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
