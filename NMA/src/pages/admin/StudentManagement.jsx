import React, { useState, useEffect } from 'react';
import { 
  getStudentsManagement, 
  getStudentDetails, 
  updateStudentStatus, 
  updateStudentSlot,
  getStudentMockAccess,
  updateStudentMockAccess 
} from '../../services/adminService';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  
  // Pagination state
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const size = 10; // Candidates per page

  // Student Details Modal state
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Dropdown open tracking
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // Mock Test Access Selection State
  const [mockAccessMap, setMockAccessMap] = useState({});
  const [selectedForMock, setSelectedForMock] = useState([]);
  const [mockActionMsg, setMockActionMsg] = useState('');
  const [mockActionLoading, setMockActionLoading] = useState(false);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError('');
      const [data, mockMap] = await Promise.all([
        getStudentsManagement(search, status, page, size),
        getStudentMockAccess().catch(() => ({}))
      ]);
      const studentList = data.students || [];
      const accessMap = mockMap || {};

      setStudents(studentList);
      setTotalPages(data.total_pages || 0);
      setTotalElements(data.total_elements || 0);
      setMockAccessMap(accessMap);

      // Pre-tick checkboxes for already-assigned students (mock_test_allowed = true)
      const alreadyAllowedIds = studentList
        .filter((s) => s.mock_test_allowed || !!accessMap[s.id])
        .map((s) => s.id);
      setSelectedForMock(alreadyAllowedIds);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to load students. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page, status]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setPage(0);
      fetchStudents();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handleToggleMockCheckbox = (studentId) => {
    setSelectedForMock((prev) => 
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAllMock = (e) => {
    if (e.target.checked) {
      const allIds = filteredStudents.map((s) => s.id);
      setSelectedForMock(allIds);
    } else {
      setSelectedForMock([]);
    }
  };

  const handleEnableMockTest = async () => {
    try {
      setMockActionLoading(true);
      setMockActionMsg('');

      const currentPageIds = filteredStudents.map((s) => s.id);
      const tickedIds = selectedForMock.filter((id) => currentPageIds.includes(id));
      const untickedIds = currentPageIds.filter((id) => !selectedForMock.includes(id));

      if (tickedIds.length > 0) {
        await updateStudentMockAccess(tickedIds, true);
      }
      if (untickedIds.length > 0) {
        await updateStudentMockAccess(untickedIds, false);
      }

      setMockActionMsg(`Mock Test access permissions updated successfully.`);

      // Refresh student list and update pre-ticked state
      const [data, mockMap] = await Promise.all([
        getStudentsManagement(search, status, page, size),
        getStudentMockAccess().catch(() => ({}))
      ]);
      const updatedList = data.students || [];
      const updatedMap = mockMap || {};

      setStudents(updatedList);
      setMockAccessMap(updatedMap);

      const refreshedAllowedIds = updatedList
        .filter((s) => s.mock_test_allowed || !!updatedMap[s.id])
        .map((s) => s.id);
      setSelectedForMock(refreshedAllowedIds);

      setTimeout(() => setMockActionMsg(''), 4000);
    } catch (err) {
      console.error(err);
      alert('Failed to update Mock Test access.');
    } finally {
      setMockActionLoading(false);
    }
  };

  const handleOpenDetails = async (studentId) => {
    setShowModal(true);
    setModalLoading(true);
    setModalError('');
    setSelectedStudent(null);
    try {
      const data = await getStudentDetails(studentId);
      setSelectedStudent(data);
    } catch (err) {
      console.error(err);
      setModalError('Failed to fetch detailed metrics for this candidate.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedStudent(null);
  };

  const handleToggleStatus = async (studentId, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    try {
      setStatusLoading(true);
      const updated = await updateStudentStatus(studentId, newStatus);
      
      setSelectedStudent((prev) => (prev ? { ...prev, status: updated.status } : null));
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, status: updated.status } : s))
      );
    } catch (err) {
      console.error(err);
      alert('Failed to update student status.');
    } finally {
      setStatusLoading(false);
    }
  };


  const handleReassignSlot = async (studentId, slotName) => {
    try {
      if (updateStudentSlot) {
        await updateStudentSlot(studentId, slotName);
      }
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, time_slot: slotName } : s))
      );
      setActiveDropdown(null);
    } catch (err) {
      console.error("Failed to reassign slot", err);
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, time_slot: slotName } : s))
      );
      setActiveDropdown(null);
    }
  };

  const formatDate = (dateTimeStr) => {
    if (!dateTimeStr) return 'N/A';
    try {
      const date = new Date(dateTimeStr);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (e) {
      return dateTimeStr;
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  // Filter students locally if courseFilter is selected
  const filteredStudents = courseFilter
    ? students.filter((s) => (s.course_name || '').toLowerCase().includes(courseFilter.toLowerCase()))
    : students;

  return (
    <div className="bg-surface text-on-surface min-h-screen">
      {/* SideNavBar - Hidden on mobile, visible on lg screens */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 z-40 flex-col p-4 bg-surface-container-low border-r border-border-subtle">
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-primary-container flex items-center justify-center text-white font-bold">
            <span className="material-symbols-outlined text-[24px]">admin_panel_settings</span>
          </div>
          <div>
            <h2 className="text-title-md font-bold text-primary leading-tight">Admin Portal</h2>
            <p className="text-xs text-on-surface-variant">SLA SkillUp Management</p>
          </div>
        </div>

        <nav className="space-y-1">
          <a className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high transition-all rounded-lg" href="/admin/dashboard">
            <span className="material-symbols-outlined text-[22px]">dashboard</span>
            <span className="font-label-md text-label-md">Dashboard</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high transition-all rounded-lg" href="/admin/questions">
            <span className="material-symbols-outlined text-[22px]">database</span>
            <span className="font-label-md text-label-md">Question Bank</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 bg-primary text-white rounded-lg font-bold scale-[0.98] transition-transform" href="/admin/students">
            <span className="material-symbols-outlined text-[22px]">group</span>
            <span className="font-label-md text-label-md">Students</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high transition-all rounded-lg" href="/admin/mock-test">
            <span className="material-symbols-outlined text-[22px]">assignment_turned_in</span>
            <span className="font-label-md text-label-md">Mock Test</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high transition-all rounded-lg" href="/admin/results">
            <span className="material-symbols-outlined text-[22px]">analytics</span>
            <span className="font-label-md text-label-md">Results</span>
          </a>
          <a className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-container-high transition-all rounded-lg" href="/admin/weekly">
            <span className="material-symbols-outlined text-[22px]">quiz</span>
            <span className="font-label-md text-label-md">Weekly Tests</span>
          </a>
        </nav>
      </aside>

      {/* TopAppBar */}
      <header className="fixed top-0 right-0 left-0 lg:left-64 z-30 flex justify-between items-center px-4 md:px-gutter h-16 bg-surface border-b border-border-subtle">
        <h1 className="text-headline-lg font-headline-lg text-primary">Students</h1>
        <div className="flex items-center gap-4">
          <button className="hover:bg-surface-container rounded-full p-2 text-on-surface-variant transition-colors">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <button className="hover:bg-surface-container rounded-full p-2 text-on-surface-variant transition-colors">
            <span className="material-symbols-outlined">settings</span>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="lg:ml-64 pt-16 p-4 md:p-8 min-h-screen bg-background">
        <div className="max-w-container-max mx-auto animate-fade-in">
          {/* Action Banner for Enabling Mock Test */}
          <div className="flex flex-col sm:flex-row items-sm-center justify-between bg-surface-container-lowest p-4 mb-6 rounded-xl border border-border-subtle shadow-sm gap-4">
            <div>
              <h3 className="text-title-sm font-bold text-on-surface">Mock Test Access Assignment</h3>
              <p className="text-xs text-on-surface-variant">Select students using the "Mock" checkbox column below and click "Assign" / "OK" to authorize Mock Test access.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleEnableMockTest}
                disabled={mockActionLoading}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-lg text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {mockActionLoading ? (
                  <span>Updating...</span>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    <span>Assign / OK</span>
                    <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">{selectedForMock.length}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {mockActionMsg && (
            <div className="p-4 mb-6 bg-emerald-100 text-emerald-800 rounded-xl border border-emerald-300 flex items-center gap-2">
              <span className="material-symbols-outlined">check_circle</span>
              <span className="font-semibold text-sm">{mockActionMsg}</span>
            </div>
          )}

          {/* Dashboard Controls / Bento Header */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
            {/* Search & Filters */}
            <div className="md:col-span-8 bg-surface-container-lowest p-6 rounded-xl border border-border-subtle flex flex-col md:flex-row gap-4 items-center shadow-sm">
              <div className="relative flex-1 w-full">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
                <input
                  className="w-full pl-10 pr-4 py-2 bg-surface-container rounded-lg border-none focus:ring-2 focus:ring-primary text-body-md"
                  placeholder="Search students by name, email, or ID..."
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <select
                  className="bg-surface border border-border-subtle rounded-lg px-4 py-2 text-label-md font-label-md focus:ring-primary"
                  value={status}
                  onChange={(e) => {
                    setPage(0);
                    setStatus(e.target.value);
                  }}
                >
                  <option value="">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="BLOCKED">Blocked</option>
                </select>

                <select
                  className="bg-surface border border-border-subtle rounded-lg px-4 py-2 text-label-md font-label-md focus:ring-primary"
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                >
                  <option value="">All Courses</option>
                  <option value="Quant">Quantitative Aptitude</option>
                  <option value="Logical">Logical Reasoning</option>
                  <option value="Verbal">Verbal Ability</option>
                  <option value="Tech">Technical Aptitude</option>
                </select>
              </div>
            </div>

            {/* Quick Stats Bento */}
            <div className="md:col-span-4 bg-primary p-6 rounded-xl border border-primary text-white flex justify-between items-center relative overflow-hidden shadow-sm">
              <div className="z-10">
                <p className="text-label-md opacity-80 uppercase tracking-wider mb-1">Total Registered Students</p>
                <p className="text-[40px] font-bold leading-none">{totalElements}</p>
              </div>
              <div className="bg-white/10 p-4 rounded-full z-10">
                <span className="material-symbols-outlined text-[32px]">trending_up</span>
              </div>
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-2xl"></div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 mb-6 bg-error-container text-on-error-container rounded-xl border border-error/20 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={fetchStudents} className="px-4 py-1.5 bg-error text-white font-bold rounded-lg text-xs">
                Retry
              </button>
            </div>
          )}

          {/* Loading Indicator */}
          {loading && !error && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-on-surface-variant font-medium">Fetching candidate data...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredStudents.length === 0 && (
            <div className="bg-surface-container-lowest rounded-xl border border-border-subtle p-12 text-center">
              <span className="material-symbols-outlined text-[48px] text-outline mb-2">person_search</span>
              <h3 className="text-title-md font-bold text-on-surface">No Students Found</h3>
              <p className="text-body-md text-on-surface-variant">Try refining your search query or status filter.</p>
            </div>
          )}

          {/* Student Management Table */}
          {!loading && !error && filteredStudents.length > 0 && (
            <div className="bg-surface-container-lowest rounded-xl border border-border-subtle overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-border-subtle">
                      <th className="px-4 py-4 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[11px] font-bold text-primary uppercase">Mock</span>
                          <input
                            type="checkbox"
                            className="rounded border-border-subtle text-primary focus:ring-primary h-4 w-4"
                            onChange={handleSelectAllMock}
                            checked={filteredStudents.length > 0 && selectedForMock.length === filteredStudents.length}
                          />
                        </div>
                      </th>
                      <th className="px-6 py-4 text-label-md font-bold text-primary uppercase tracking-tight">Name</th>
                      <th className="px-6 py-4 text-label-md font-bold text-primary uppercase tracking-tight">Email</th>
                      <th className="px-6 py-4 text-label-md font-bold text-primary uppercase tracking-tight">Course</th>
                      <th className="px-6 py-4 text-label-md font-bold text-primary uppercase tracking-tight">Time Slot</th>
                      <th className="px-6 py-4 text-label-md font-bold text-primary uppercase tracking-tight">Status</th>
                      <th className="px-6 py-4 text-label-md font-bold text-primary uppercase tracking-tight text-center">Mock Access</th>
                      <th className="px-6 py-4 text-label-md font-bold text-primary uppercase tracking-tight text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {filteredStudents.map((s) => {
                      const isBlocked = s.status === 'BLOCKED';
                      const initials = s.name
                        ? s.name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()
                        : 'ST';
                      const isMockEnabled = s.mock_test_allowed || !!mockAccessMap[s.id];

                      return (
                        <tr key={s.id} className="hover:bg-surface-container-low/50 transition-colors">
                          <td className="px-4 py-4 text-center">
                            <input
                              type="checkbox"
                              className="rounded border-border-subtle text-primary focus:ring-primary h-4 w-4"
                              checked={selectedForMock.includes(s.id)}
                              onChange={() => handleToggleMockCheckbox(s.id)}
                            />
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-xs">
                                {initials}
                              </div>
                              <div>
                                <p className="font-bold text-on-surface text-body-md leading-snug">{s.name}</p>
                                <p className="text-xs text-on-surface-variant font-mono">ID: #{s.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-body-md text-on-surface-variant">{s.email}</td>
                          <td className="px-6 py-4 text-body-md text-on-surface-variant font-medium">
                            {s.course_name || 'General Aptitude'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="relative inline-block">
                              <button
                                onClick={() => setActiveDropdown(activeDropdown === s.id ? null : s.id)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-body-md font-medium hover:bg-surface-container-high transition-colors border border-border-subtle"
                              >
                                <span>{s.time_slot || 'Morning (9:00 AM)'}</span>
                                <span className="material-symbols-outlined text-[18px]">arrow_drop_down</span>
                              </button>
                              {activeDropdown === s.id && (
                                <div className="absolute left-0 mt-1 w-48 bg-surface-container-lowest rounded-xl shadow-lg border border-border-subtle py-1 z-20">
                                  <button
                                    onClick={() => handleReassignSlot(s.id, 'Morning (9:00 AM)')}
                                    className="w-full text-left px-4 py-2 text-body-md hover:bg-surface-container-high font-medium"
                                  >
                                    Morning (9:00 AM)
                                  </button>
                                  <button
                                    onClick={() => handleReassignSlot(s.id, 'Afternoon (1:00 PM)')}
                                    className="w-full text-left px-4 py-2 text-body-md hover:bg-surface-container-high font-medium"
                                  >
                                    Afternoon (1:00 PM)
                                  </button>
                                  <button
                                    onClick={() => handleReassignSlot(s.id, 'Evening (5:00 PM)')}
                                    className="w-full text-left px-4 py-2 text-body-md hover:bg-surface-container-high font-medium"
                                  >
                                    Evening (5:00 PM)
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                                isBlocked
                                  ? 'bg-error-container text-on-error-container'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${isBlocked ? 'bg-error' : 'bg-emerald-600'}`}></span>
                              {isBlocked ? 'Blocked' : 'Active'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            {isMockEnabled ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                                <span className="material-symbols-outlined text-[14px]">check_circle</span> Enabled
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 text-gray-500 text-xs font-semibold rounded-full">
                                Disabled
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleOpenDetails(s.id)}
                                className="px-3 py-1.5 bg-primary-container text-on-primary-container hover:bg-primary-container/80 rounded-lg text-xs font-bold transition-colors"
                              >
                                View Details
                              </button>
                              <button
                                onClick={() => handleToggleStatus(s.id, s.status)}
                                disabled={statusLoading}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                  isBlocked
                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                    : 'bg-error-container text-on-error-container hover:bg-error/20'
                                }`}
                              >
                                {isBlocked ? 'Unblock' : 'Block'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Candidate Metrics Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-surface-container-lowest w-full max-w-2xl rounded-2xl border border-border-subtle shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 bg-surface-container-low border-b border-border-subtle flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined">person</span>
                </div>
                <div>
                  <h3 className="text-title-md font-bold text-on-surface">Candidate Statistics</h3>
                  <p className="text-xs text-on-surface-variant">Comprehensive performance log</p>
                </div>
              </div>
              <button onClick={handleCloseModal} className="hover:bg-surface-container rounded-full p-2 text-on-surface-variant">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {modalLoading && (
                <div className="py-12 text-center">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  <p className="text-body-md text-on-surface-variant font-medium">Gathering candidate telemetry...</p>
                </div>
              )}

              {modalError && (
                <div className="p-4 bg-error-container text-on-error-container rounded-xl text-body-md">
                  {modalError}
                </div>
              )}

              {selectedStudent && !modalLoading && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-surface-container p-4 rounded-xl border border-border-subtle text-center">
                      <p className="text-xs text-on-surface-variant uppercase font-bold mb-1">Total Exams</p>
                      <p className="text-title-lg font-bold text-primary">{selectedStudent.stats?.total_exams_taken || 0}</p>
                    </div>
                    <div className="bg-surface-container p-4 rounded-xl border border-border-subtle text-center">
                      <p className="text-xs text-on-surface-variant uppercase font-bold mb-1">Avg Score</p>
                      <p className="text-title-lg font-bold text-primary">
                        {selectedStudent.stats?.avg_score ? selectedStudent.stats.avg_score.toFixed(1) : '0.0'}
                      </p>
                    </div>
                    <div className="bg-surface-container p-4 rounded-xl border border-border-subtle text-center">
                      <p className="text-xs text-on-surface-variant uppercase font-bold mb-1">Accuracy</p>
                      <p className="text-title-lg font-bold text-primary">
                        {selectedStudent.stats?.overall_accuracy ? `${selectedStudent.stats.overall_accuracy.toFixed(1)}%` : '0%'}
                      </p>
                    </div>
                    <div className="bg-surface-container p-4 rounded-xl border border-border-subtle text-center">
                      <p className="text-xs text-on-surface-variant uppercase font-bold mb-1">Total Time</p>
                      <p className="text-title-lg font-bold text-primary">
                        {formatDuration(selectedStudent.stats?.total_time_spent_seconds || 0)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-title-sm font-bold text-on-surface mb-3">Attempt History</h4>
                    {selectedStudent.results && selectedStudent.results.length > 0 ? (
                      <div className="border border-border-subtle rounded-xl overflow-hidden">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-surface-container-low">
                            <tr>
                              <th className="p-3 text-xs font-bold text-primary uppercase">Category</th>
                              <th className="p-3 text-xs font-bold text-primary uppercase">Score</th>
                              <th className="p-3 text-xs font-bold text-primary uppercase">Time</th>
                              <th className="p-3 text-xs font-bold text-primary uppercase text-right">Submitted</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border-subtle">
                            {selectedStudent.results.map((r, idx) => (
                              <tr key={idx} className="hover:bg-surface-container-low/40">
                                <td className="p-3 text-body-md font-medium text-on-surface">{r.category}</td>
                                <td className="p-3 text-body-md font-bold text-primary">
                                  {r.score} / {r.total}
                                </td>
                                <td className="p-3 text-body-md text-on-surface-variant">{formatDuration(r.time_taken)}</td>
                                <td className="p-3 text-body-md text-on-surface-variant text-right">{formatDate(r.submitted_at)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-body-md text-on-surface-variant text-center py-4 bg-surface-container rounded-xl">
                        No exam attempts recorded yet.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;
