import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategoriesDetails } from '../../services/examService';
import WeeklyTestCard from '../../components/WeeklyTestCard';

const CategorySelect = () => {
  const [categories, setCategories] = useState([]);
  const [weeklyTestInfo, setWeeklyTestInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weeklyLoading, setWeeklyLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getCategoriesDetails();
        setCategories(data || []);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message ||
          'Failed to load exam categories. Please verify your backend server state.'
        );
      } finally {
        setLoading(false);
      }
    };

    const fetchActiveWeekly = async () => {
      try {
        setWeeklyLoading(true);
        const data = await getActiveWeeklyTest();
        if (data && (data.weekly_test || data.allowed === false)) {
          setWeeklyTestInfo(data);
        } else {
          setWeeklyTestInfo(null);
        }
      } catch (err) {
        console.error("Failed to load active weekly test", err);
      } finally {
        setWeeklyLoading(false);
      }
    };

    fetchCategories();
    fetchActiveWeekly();
  }, []);

  const getCategoryMeta = (catName) => {
    const name = String(catName).toLowerCase();
    if (name.includes('quant') || name.includes('math') || name.includes('numerical') || name.includes('arithmetic')) {
      return {
        icon: 'calculate',
        desc: 'Arithmetic, Algebra, Geometry, and Data Interpretation.',
        difficulty: 'Hard',
        difficultyColor: 'text-error',
        slotText: 'Available: Mon-Wed, 09:00 - 12:00',
        bankCount: '1,240',
      };
    } else if (name.includes('verbal') || name.includes('english') || name.includes('language') || name.includes('comprehension')) {
      return {
        icon: 'translate',
        desc: 'Vocabulary, Grammar, Reading Comprehension, and Verbal Logic.',
        difficulty: 'Medium',
        difficultyColor: 'text-secondary',
        slotText: 'Available: Mon-Fri, 14:00 - 17:00',
        bankCount: '850',
      };
    } else if (name.includes('logical') || name.includes('reasoning') || name.includes('analytic') || name.includes('pattern')) {
      return {
        icon: 'psychology',
        desc: 'Pattern recognition, Deductive, and Inductive logic.',
        difficulty: 'Easy',
        difficultyColor: 'text-completed-success',
        slotText: 'Available: Sat-Sun, All Day',
        bankCount: '2,100',
      };
    } else if (name.includes('tech') || name.includes('programming') || name.includes('computer') || name.includes('code')) {
      return {
        icon: 'code',
        desc: 'Programming logic, SQL queries, and Data Structures.',
        difficulty: 'Hard',
        difficultyColor: 'text-error',
        slotText: 'Available: Weekdays, 18:00 - 21:00',
        bankCount: '3,400',
      };
    }
    // Default fallback
    return {
      icon: 'school',
      desc: 'Verify placement readiness with core aptitude practice modules.',
      difficulty: 'Medium',
      difficultyColor: 'text-secondary',
      slotText: 'Available: Assigned Time Slot',
      bankCount: '1,000+',
    };
  };

  const handleSelectCategory = (categoryName) => {
    navigate(`/student/exam?category=${encodeURIComponent(categoryName)}`);
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen">
      <main className="pt-8 pb-12 px-4 md:px-gutter max-w-container-max mx-auto">
        {/* Header Section */}
        <header className="mb-10 animate-fade-in flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-headline-lg font-headline-lg text-primary mb-2">Practice Assessments</h1>
            <p className="text-body-md font-body-md text-on-surface-variant">
              Select a category to begin your practice session or attempt the active weekly challenge.
            </p>
          </div>
          <button
            onClick={() => navigate('/student/previous-tests')}
            className="flex items-center gap-2 px-4 py-2.5 bg-surface-container hover:bg-primary-container text-primary font-bold rounded-xl border border-primary/20 transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[20px]">history</span>
            Previous Tests
          </button>
        </header>

        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-on-surface-variant font-medium animate-pulse">Loading assessment modules...</p>
          </div>
        )}

        {error && (
          <div className="mb-8 p-6 bg-error-container text-on-error-container rounded-xl border border-error/20 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[32px] text-error">cloud_off</span>
              <div>
                <h4 className="font-bold text-title-md">Backend Connection Issue</h4>
                <p className="text-body-md">{error}</p>
              </div>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-error text-white font-bold rounded-lg hover:bg-error/90 transition-colors"
            >
              Retry Connection
            </button>
          </div>
        )}

        {/* Active Weekly Test Card Section */}
        {!loading && !error && <WeeklyTestCard />}

        {/* Category Grid Section */}
        {!loading && !error && (
          <section className="animate-fade-in">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
              <h3 className="text-title-md font-title-md text-on-surface">Categories</h3>
              <div className="flex items-center gap-2 text-locked-warning bg-locked-warning/10 px-3 py-1.5 rounded-lg">
                <span className="material-symbols-outlined text-[18px]">info</span>
                <span className="text-xs font-semibold">Current access: Active Student Session</span>
              </div>
            </div>

            {categories.length === 0 ? (
              <div className="text-center py-12 bg-surface-container rounded-xl border border-border-subtle p-8">
                <span className="material-symbols-outlined text-[48px] text-outline mb-2">folder_open</span>
                <h4 className="text-title-md font-bold text-on-surface">Question Bank Empty</h4>
                <p className="text-body-md text-on-surface-variant">No assessment categories exist yet. Contact administrator to populate questions.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {categories.map((cat, idx) => {
                  const categoryName = cat.category || cat.name || cat;
                  const questionCount = cat.questionCount !== undefined ? cat.questionCount : 0;
                  const meta = getCategoryMeta(categoryName);
                  const isLocked = false; // Could be extended based on backend slot constraints

                  return (
                    <div
                      key={idx}
                      onClick={() => !isLocked && handleSelectCategory(categoryName)}
                      className={`category-card bg-surface-container-low border border-border-subtle rounded-xl p-6 flex flex-col h-full relative cursor-pointer ${
                        isLocked ? 'is-locked opacity-80' : ''
                      }`}
                    >
                      {isLocked && (
                        <div className="absolute top-4 right-4 bg-locked-warning text-white text-[11px] font-bold px-2 py-0.5 rounded flex items-center gap-1 uppercase">
                          <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span>
                          Locked
                        </div>
                      )}

                      <div className="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center text-primary mb-4 border-t-4 border-primary">
                        <span className="material-symbols-outlined text-[28px]">{meta.icon}</span>
                      </div>

                      <h4 className="text-title-md font-title-md mb-1 text-on-surface">{categoryName}</h4>
                      <p className="text-body-md font-body-md text-on-surface-variant mb-6 flex-1">{meta.desc}</p>

                      <div className="space-y-3 mt-auto">
                        <div className="flex justify-between text-label-md font-label-md">
                          <span className="text-on-surface-variant">Question Bank</span>
                          <span className="font-bold">{questionCount > 0 ? `${questionCount} Questions` : meta.bankCount}</span>
                        </div>
                        <div className="flex justify-between text-label-md font-label-md">
                          <span className="text-on-surface-variant">Difficulty</span>
                          <span className={`${meta.difficultyColor} font-bold`}>{meta.difficulty}</span>
                        </div>
                        <div className="pt-4 mt-2 border-t border-border-subtle flex items-center justify-between">
                          <p className="text-[12px] leading-tight text-on-surface-variant font-medium">{meta.slotText}</p>
                          <span className="material-symbols-outlined text-primary text-[20px]">arrow_forward</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Informational Footer Content */}
        <section className="mt-16 bg-surface-container rounded-xl p-8 border border-border-subtle grid md:grid-cols-3 gap-8">
          <div>
            <h5 className="font-title-md text-primary mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">verified_user</span>
              Scheduled Access
            </h5>
            <p className="text-body-md text-on-surface-variant">
              Assessments are restricted to assigned time slots to ensure fair practice and server optimization. Contact admin for scheduling requests.
            </p>
          </div>
          <div>
            <h5 className="font-title-md text-primary mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">auto_graph</span>
              Adaptive Learning
            </h5>
            <p className="text-body-md text-on-surface-variant">
              Our system adjusts difficulty based on your previous performance, ensuring you're always challenged at the right level.
            </p>
          </div>
          <div>
            <h5 className="font-title-md text-primary mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined">military_tech</span>
              Certifications
            </h5>
            <p className="text-body-md text-on-surface-variant">
              Achieving a 'Pro' rank in any category unlocks official SLA SkillUp certification badges for your placement portfolio.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default CategorySelect;
