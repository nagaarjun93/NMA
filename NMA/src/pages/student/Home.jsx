import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import WeeklyTestCard from '../../components/WeeklyTestCard';

const APTITUDE_TOPICS = [
  { name: 'Vedic Math/Simplification', icon: 'calculate', desc: 'Calculation tricks, simplification rules & speed math.' },
  { name: 'Ratio and Proportion/HCF and LCM', icon: 'aspect_ratio', desc: 'Ratios, proportions, HCF and LCM properties.' },
  { name: 'Percentage', icon: 'percent', desc: 'Base percentage, fractional equivalents & growth rate.' },
  { name: 'Time and Work/Pipes and Cisterns', icon: 'work_history', desc: 'Work efficiency, rate per hour & tank filing times.' },
  { name: 'Time Speed Distance', icon: 'speed', desc: 'Relative speed, average speed, time & distance formulas.' },
  { name: 'Problems on Trains/Boats and Streams', icon: 'train', desc: 'Train crossing times, upstream & downstream speed.' },
  { name: 'Profit and Loss', icon: 'trending_up', desc: 'Cost price, selling price, discounts & profit percentages.' },
  { name: 'Ages', icon: 'cake', desc: 'Age ratio problems, linear age equations & present ages.' },
  { name: 'Simple Interest', icon: 'payments', desc: 'Principal, annual rate percentage & simple interest formula.' },
  { name: 'Compound Interest', icon: 'account_balance', desc: 'Compounding intervals, effective rates & growth.' },
  { name: 'Permutation and Combination', icon: 'grid_view', desc: 'Arrangements, selections, factorial logic & groupings.' },
  { name: 'Probability', icon: 'casino', desc: 'Sample space, favorable outcomes, dice, cards & coins.' },
];

const REASONING_TOPICS = [
  { name: 'Alphabet Test/Letter Series', icon: 'font_download', desc: 'Letter position sequences, pattern series & alphabet tests.' },
  { name: 'Blood Relation', icon: 'family_history', desc: 'Family trees, relations, pointing statements & genealogy.' },
  { name: 'Coding Decoding', icon: 'code_off', desc: 'Pattern substitution, cipher codes & letter-number matrix.' },
  { name: 'Syllogism', icon: 'schema', desc: 'Venn diagrams, statement conclusions & deductive logic.' },
  { name: 'MOT', icon: 'compare_arrows', desc: 'Mathematical Operations and Inequalities test.' },
  { name: 'Seating Arrangement/Puzzle', icon: 'event_seat', desc: 'Linear, circular seating arrangements & complex puzzles.' },
  { name: 'Direction Test', icon: 'explore', desc: 'Compass directions, shadows, turns & shortest distance.' },
];

const Home = () => {
  const { isStudent, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('aptitude');

  const handleTopicClick = (topicName, categoryName) => {
    if (isAdmin) {
      navigate(`/admin/questions?topic=${encodeURIComponent(topicName)}`);
    } else {
      navigate(`/student/topic-questions?topic=${encodeURIComponent(topicName)}&category=${encodeURIComponent(categoryName)}`);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-16 animate-fade-in">
      {/* IT Training Institute Banner Image */}
      <div className="max-w-container-max mx-auto px-4 md:px-gutter pt-6">
        <div className="w-full overflow-hidden rounded-2xl shadow-md border border-border-subtle relative">
          <img
            src="/it_training_banner.png"
            alt="SLA SkillUp IT Training Institute"
            className="w-full object-cover img-fluid h-[200px] sm:h-[300px] md:h-[380px]"
            style={{ objectPosition: 'center 35%' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/30 to-transparent flex items-end p-4 sm:p-6 md:p-8 text-white">
            <div>
              <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider mb-2 inline-block">
                National Mock Assessment Platform
              </span>
              <h2 className="text-xl sm:text-2xl md:text-4xl font-bold">Topic-Wise Aptitude &amp; Reasoning Questions</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-container-max mx-auto px-4 md:px-gutter py-6 md:py-10">
        {/* Weekly Test Management Card */}
        <WeeklyTestCard />

        {/* Intro & Auth CTA Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 pb-6 border-b border-border-subtle">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-2">
              Browse Topics &amp; Practice Questions
            </h1>
            <p className="text-body-md text-on-surface-variant max-w-2xl">
              Select any specific topic below to view questions and choices for that topic.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full sm:w-auto">
            {!isStudent && !isAdmin && (
              <>
                <Link
                  to="/student/login"
                  className="px-5 py-2.5 bg-primary text-white font-bold text-sm rounded-xl shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">person</span>
                  Student Login
                </Link>
                <Link
                  to="/admin/login"
                  className="px-5 py-2.5 border border-primary text-primary font-bold text-sm rounded-xl hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                  Admin Login
                </Link>
              </>
            )}

            {isStudent && (
              <Link
                to="/student/categories"
                className="px-5 py-2.5 bg-primary text-white font-bold text-sm rounded-xl shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">assignment</span>
                View All Assessment Categories
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin/questions/add"
                className="px-5 py-2.5 bg-primary text-white font-bold text-sm rounded-xl shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                Add Topic Question
              </Link>
            )}
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8">
          <button
            onClick={() => setActiveTab('aptitude')}
            className={`px-5 py-3 rounded-xl font-bold text-body-md transition-all flex items-center justify-center gap-2 ${
              activeTab === 'aptitude'
                ? 'bg-primary text-white shadow-md'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined">calculate</span>
            Aptitude Topics ({APTITUDE_TOPICS.length})
          </button>

          <button
            onClick={() => setActiveTab('reasoning')}
            className={`px-5 py-3 rounded-xl font-bold text-body-md transition-all flex items-center justify-center gap-2 ${
              activeTab === 'reasoning'
                ? 'bg-primary text-white shadow-md'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined">psychology</span>
            Reasoning Topics ({REASONING_TOPICS.length})
          </button>
        </div>

        {/* Aptitude Topics Grid */}
        {activeTab === 'aptitude' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {APTITUDE_TOPICS.map((topic, idx) => (
              <div
                key={idx}
                onClick={() => handleTopicClick(topic.name, 'Quantitative Aptitude')}
                className="bg-surface-container-lowest border border-border-subtle rounded-xl p-6 hover:border-primary hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-lg bg-primary-container text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className="material-symbols-outlined text-[26px]">{topic.icon}</span>
                    </div>
                    <span className="px-2.5 py-1 bg-surface-container rounded-full text-[11px] font-bold text-primary uppercase">
                      Aptitude
                    </span>
                  </div>

                  <h3 className="text-title-md font-bold text-on-surface mb-2 group-hover:text-primary transition-colors">
                    {topic.name}
                  </h3>
                  <p className="text-body-md text-on-surface-variant text-sm mb-6">{topic.desc}</p>
                </div>

                <div className="pt-4 border-t border-border-subtle flex justify-between items-center text-primary font-bold text-sm">
                  <span>{isAdmin ? 'Manage Questions' : 'View Questions'}</span>
                  <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reasoning Topics Grid */}
        {activeTab === 'reasoning' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {REASONING_TOPICS.map((topic, idx) => (
              <div
                key={idx}
                onClick={() => handleTopicClick(topic.name, 'Logical Reasoning')}
                className="bg-surface-container-lowest border border-border-subtle rounded-xl p-6 hover:border-secondary hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-lg bg-secondary text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className="material-symbols-outlined text-[26px]">{topic.icon}</span>
                    </div>
                    <span className="px-2.5 py-1 bg-secondary-container text-on-secondary-container rounded-full text-[11px] font-bold uppercase">
                      Reasoning
                    </span>
                  </div>

                  <h3 className="text-title-md font-bold text-on-surface mb-2 group-hover:text-secondary transition-colors">
                    {topic.name}
                  </h3>
                  <p className="text-body-md text-on-surface-variant text-sm mb-6">{topic.desc}</p>
                </div>

                <div className="pt-4 border-t border-border-subtle flex justify-between items-center text-secondary font-bold text-sm">
                  <span>{isAdmin ? 'Manage Questions' : 'View Questions'}</span>
                  <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
