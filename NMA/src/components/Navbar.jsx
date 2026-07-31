import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkStudentMockAccess } from '../services/examService';

const Navbar = () => {
  const { student, admin, isStudent, isAdmin, logout } = useAuth();
  const [hasMockAccess, setHasMockAccess] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isStudent) {
      checkStudentMockAccess()
        .then((res) => {
          setHasMockAccess(!!(res?.access_enabled || res?.mock_test_allowed));
        })
        .catch(() => setHasMockAccess(false));
    } else {
      setHasMockAccess(false);
    }
  }, [isStudent, student]);

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    logout();
    navigate('/');
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="w-full sticky top-0 bg-white border-b border-border-subtle shadow-sm z-50 py-3 px-4 md:px-gutter">
      <div className="max-w-container-max mx-auto flex items-center justify-between flex-wrap gap-3">
        {/* Brand Logo & Name */}
        <Link to="/" onClick={closeMobileMenu} className="font-bold text-primary flex items-center gap-2 text-xl tracking-tight text-decoration-none">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-white shadow-sm">
            <span className="material-symbols-outlined text-[22px]">quiz</span>
          </div>
          <span className="font-extrabold text-primary text-xl">SLA SkillUp</span>
        </Link>

        {/* Mobile Hamburger Toggle Button */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container border border-border-subtle focus:outline-none"
          aria-label="Toggle Navigation Menu"
        >
          <span className="material-symbols-outlined text-[24px]">
            {isMobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>

        {/* Right Nav Links & Actions (Desktop always flex, Mobile collapsible) */}
        <div className={`w-full md:w-auto ${isMobileMenuOpen ? 'flex flex-col' : 'hidden md:flex'} md:flex-row items-stretch md:items-center gap-2 sm:gap-3 mt-3 md:mt-0 pt-3 md:pt-0 border-t md:border-t-0 border-border-subtle`}>
          <NavLink
            to="/"
            end
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
              }`
            }
          >
            <span className="material-symbols-outlined text-[18px]">home</span>
            Home
          </NavLink>

          {/* STUDENT LOGGED IN */}
          {isStudent && (
            <>
              <NavLink
                to="/student/categories"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">assignment</span>
                Assessments
              </NavLink>

              <NavLink
                to="/student/leaderboard"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">leaderboard</span>
                Leaderboard
              </NavLink>

              <NavLink
                to="/student/previous-tests"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">history</span>
                Previous Tests
              </NavLink>

              {hasMockAccess && (
                <NavLink
                  to="/student/mock-test"
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                      isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-[18px]">assignment_turned_in</span>
                  Mock Test
                </NavLink>
              )}

              <div className="flex items-center gap-2 px-3 py-1 bg-surface-container rounded-lg border border-border-subtle my-1 md:my-0">
                <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center font-bold text-[11px]">
                  {student?.name ? student.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <span className="text-xs font-bold text-on-surface">
                  {student?.name || 'Student'}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-1 px-3 py-2 border border-error/30 text-error font-bold text-xs rounded-lg hover:bg-error-container transition-all my-1 md:my-0"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                Logout
              </button>
            </>
          )}

          {/* ADMIN LOGGED IN */}
          {isAdmin && (
            <>
              <NavLink
                to="/admin/dashboard"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">dashboard</span>
                Dashboard
              </NavLink>

              <NavLink
                to="/admin/students"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">group</span>
                Students
              </NavLink>

              <NavLink
                to="/admin/questions"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">database</span>
                Questions
              </NavLink>

              <NavLink
                to="/admin/weekly"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">event_note</span>
                Weekly Tests
              </NavLink>

              <NavLink
                to="/admin/mock-test"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">assignment_turned_in</span>
                Mock Test
              </NavLink>

              <NavLink
                to="/admin/weekly/upload"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">upload_file</span>
                Question Upload
              </NavLink>

              <NavLink
                to="/admin/results"
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-sm transition-all text-decoration-none flex items-center gap-1.5 ${
                    isActive ? 'bg-primary text-white shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">analytics</span>
                Results
              </NavLink>

              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-1 px-3 py-2 border border-error/30 text-error font-bold text-xs rounded-lg hover:bg-error-container transition-all my-1 md:my-0"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                Logout
              </button>
            </>
          )}

          {/* GUEST (NOT LOGGED IN) */}
          {!isStudent && !isAdmin && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-2 md:mt-0">
              <Link
                to="/student/login"
                onClick={closeMobileMenu}
                className="px-4 py-2 border border-primary text-primary font-bold text-sm rounded-lg hover:bg-primary hover:text-white transition-all text-decoration-none flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">person</span>
                Student Login
              </Link>

              <Link
                to="/admin/login"
                onClick={closeMobileMenu}
                className="px-4 py-2 bg-primary text-white font-bold text-sm rounded-lg hover:opacity-90 transition-all text-decoration-none flex items-center justify-center gap-1.5 shadow-md"
              >
                <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                Admin Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
