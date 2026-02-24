import React, { useState, useEffect, useCallback } from 'react';
import CollegeCard from './CollegeCard';
import '../styles/dashboard.css';
import axios from 'axios';

const Dashboard = ({ onLogout }) => {
  const [colleges, setColleges] = useState([]);
  const [currentYear, setCurrentYear] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [reelscount, setreelscount] = useState([]);

  // Initialize college data
  useEffect(() => {
    loadCollegeData();
    fetchCollegesValues();
  }, []);


  const loadCollegeData = useCallback(() => {
    setLoading(true);
    try {
      const savedData = localStorage.getItem('collegeData');
      if (savedData) {
        setColleges(JSON.parse(savedData));
      } else {
        const initialColleges = [
          {
            id: 1,
            name: 'Kovai Kalaimagal College of Arts and Science',
            image: '/assets/kkca.png',
            monthlyTarget: { reels: 6, posters: 15 },
            completed: { reels: 0, posters: 0 },
            pending: { reels: 0, posters: 0 },
            uploadHistory: [], // Store upload history with timestamps
          },
          {
            id: 2,
            name: 'Coimbatore Institute of Engineering and Technology',
            image: '/assets/ciet.png',
            monthlyTarget: { reels: 6, posters: 15 },
            completed: { reels: 0, posters: 0 },
            pending: { reels: 0, posters: 0 },
            uploadHistory: [],
          },
          {
            id: 3,
            name: 'School of Architecture - CIET',
            image: '/assets/soa.png',
            monthlyTarget: { reels: 6, posters: 15 },
            completed: { reels: 0, posters: 0 },
            pending: { reels: 0, posters: 0 },
            uploadHistory: [],
          },
          {
            id: 4,
            name: 'CIET MBA (AUTONOMOUS)',
            image: '/assets/ciet.png',
            monthlyTarget: { reels: 6, posters: 15 },
            completed: { reels: 0, posters: 0 },
            pending: { reels: 0, posters: 0 },
            uploadHistory: [],
          },
        ];
        setColleges(initialColleges);
        localStorage.setItem('collegeData', JSON.stringify(initialColleges));
      }
    } catch (error) {
      showMessage('error', 'Failed to load college data');
    } finally {
      setLoading(false);
    }
  },[]);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleUpdate = async (collegeId, reelId, type, action = 'increment') => {

    try {
      const value = action === 'increment' ? 1 : -1;

      const body = {
        college: reelId,
        reels: type === 'reels' ? value : 0,
        posters: type === 'posters' ? value : 0,
      };

      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/update-count`,
        body
      );
      console.log(response.data);
    } catch (err) {
      showMessage('error', 'Failed to upload the Count');
    }

    setColleges((prevColleges) => {
      const updatedColleges = prevColleges.map((college) => {
        if (college.id === collegeId) {
          const totalTarget =
            college.monthlyTarget[type] + college.pending[type];

          if (action === 'increment') {
            if (college.completed[type] < totalTarget) {

              // Create upload record with timestamp
              const uploadRecord = {
                id: Date.now() + Math.random(),
                type: type,
                action: 'upload',
                timestamp: new Date().toISOString(),
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString(),
                year: currentYear,
              };

              const updatedCollege = {
                ...college,
                completed: {
                  ...college.completed,
                  [type]: college.completed[type] + 1,
                },
                uploadHistory: [uploadRecord, ...(college.uploadHistory || [])],
              };

              showMessage(
                'success',
                `${type === 'reels' ? 'Reel' : 'Poster'} marked as uploaded for ${college.name} at ${uploadRecord.time}`
              );

              return updatedCollege;
            } else {
              showMessage(
                'error',
                `All ${type} already completed for ${college.name}`
              );
            }
          } else if (action === 'decrement') {
            if (college.completed[type] > 0) {
              // Find the last upload of this type to remove
              const lastUploadIndex = college.uploadHistory?.findIndex(
                (upload) => upload.type === type && upload.action === 'upload'
              );

              // Create removal record
              const removalRecord = {
                id: Date.now() + Math.random(),
                type: type,
                action: 'removal',
                timestamp: new Date().toISOString(),
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString(),
                // month: currentMonth,
                year: currentYear,
              };

              // Remove the last upload from history and add removal record
              const updatedHistory = college.uploadHistory
                ? [...college.uploadHistory]
                : [];
              if (lastUploadIndex !== undefined && lastUploadIndex !== -1) {
                updatedHistory.splice(lastUploadIndex, 1);
              }
              updatedHistory.unshift(removalRecord);

              const updatedCollege = {
                ...college,
                completed: {
                  ...college.completed,
                  [type]: college.completed[type] - 1,
                },
                uploadHistory: updatedHistory,
              };

              showMessage(
                'warning',
                `${type === 'reels' ? 'Reel' : 'Poster'} upload removed for ${college.name} at ${removalRecord.time}`
              );

              return updatedCollege;
            }
          }
        }
        return college;
      });

      localStorage.setItem('collegeData', JSON.stringify(updatedColleges));
      return updatedColleges;
    });
    fetchCollegesValues();
  };

  // const handleNewMonth = () => {
  //   if (window.confirm('Are you sure you want to start a new month? Pending items will be carried forward.')) {
  //     // Calculate next month
  //     let nextMonthIndex = currentMonthIndex + 1;
  //     let nextYear = currentYear;

  //     if (nextMonthIndex > 11) {
  //       nextMonthIndex = 0;
  //       nextYear = currentYear + 1;
  //     }

  //     setColleges(prevColleges => {
  //       const updatedColleges = prevColleges.map(college => {
  //         // Calculate pending items (what wasn't completed this month)
  //         const pendingReels = Math.max(0, college.monthlyTarget.reels - college.completed.reels);
  //         const pendingPosters = Math.max(0, college.monthlyTarget.posters - college.completed.posters);

  //         // Add month completion record
  //         const monthCompletionRecord = {
  //           id: Date.now() + Math.random(),
  //           type: 'month_completion',
  //           action: 'month_end',
  //           month: currentMonth,
  //           year: currentYear,
  //           completedReels: college.completed.reels,
  //           completedPosters: college.completed.posters,
  //           pendingReels: pendingReels,
  //           pendingPosters: pendingPosters,
  //           timestamp: new Date().toISOString(),
  //           date: new Date().toLocaleDateString(),
  //           time: new Date().toLocaleTimeString()
  //         };

  //         return {
  //           ...college,
  //           completed: { reels: 0, posters: 0 },
  //           pending: {
  //             reels: college.pending.reels + pendingReels,
  //             posters: college.pending.posters + pendingPosters
  //           },
  //           uploadHistory: [monthCompletionRecord, ...(college.uploadHistory || [])]
  //         };
  //       });

  //       // Update state
  //       setCurrentMonthIndex(nextMonthIndex);
  //       setCurrentMonth(getMonthName(nextMonthIndex));
  //       setCurrentYear(nextYear);

  //       showMessage('success', `New month started successfully! Now in ${getMonthName(nextMonthIndex)} ${nextYear}`);

  //       return updatedColleges;
  //     });
  //   }
  // };

  const handleNewMonth = async () => {
    if (
      window.confirm(
        'Are you sure you want to start a new month? Pending items will be carried forward.'
      )
    ) {
      try {
        const response = await axios.post(
          `${process.env.REACT_APP_BACKEND_URL}/api/create-month`
        );
        console.log(response, response.data.month);

        try {
          const response = await axios.post(
            `${process.env.REACT_APP_BACKEND_URL}/api/carry-forward`
          );
          alert(response.data.message);
        } catch (err) {
          console.error(err);
          alert('Failed to Carry Forward the Reels and Posters');
        }

        // ⭐ Reset completed counts in UI (backend handles carry forward)
        setColleges((prevColleges) =>
          prevColleges.map((college) => ({
            ...college,
            completed: { reels: 0, posters: 0 },
          }))
        );
  
        showMessage(
          'success',
          `New month started successfully! Now in ${response.data.month}`
        );
      } catch (err) {
        console.error(err);
        alert('Failed to start new month(Month Already Exists)');
      }
    }
  };

  //Fetch the College Reels and Posters Updates
  const fetchCollegesValues = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/all-count`
      );
      console.log(response.data.data);
      setreelscount(response.data.data);
      setCurrentYear(response.data.month);
    } catch (err) {
      console.error(err);
      alert('Can`t fetch the data!');
    }
    setLoading(false);
    return;
  };

  const calculateTotalProgress = () => {
    let totalCompleted = 0;
    let totalTarget = 0;

    reelscount.forEach((college) => {
      totalCompleted += college.reels + college.posters;
      totalTarget += 24 + college.pending_reels + 60 + college.pending_posters;
    });

    return totalTarget > 0
      ? Math.round((totalCompleted / totalTarget) * 100)
      : 0;
  };

  const getOverallStats = () => {
    let totalReelsCompleted = 0;
    let totalReelsTarget = 24; // Fixed total target
    let totalPostersCompleted = 0;
    let totalPostersTarget = 60; // Fixed total target

    reelscount.forEach((college) => {
      totalReelsCompleted += college.total_reels - ((6 - college.reels) + college.pending_reels) || 0;
      totalPostersCompleted += college.total_posters - ((15 - college.posters) + college.pending_posters) || 0;
    });

    return {
      reels: { completed: totalReelsCompleted, target: totalReelsTarget },
      posters: { completed: totalPostersCompleted, target: totalPostersTarget },
    };
  };

  const getTodayUploads = () => {
    const today = new Date().toLocaleDateString();
    let count = 0;

    colleges.forEach((college) => {
      if (college.uploadHistory) {
        // Only count actual uploads (not removals or month endings)
        count += college.uploadHistory.filter(
          (upload) => upload.date === today && upload.action === 'upload' // Only count uploads, not removals
        ).length;
      }
    });

    return count;
  };

  const overallStats = getOverallStats();
  const todayUploads = getTodayUploads();

  if (loading) {
    return (
      <div className="dashboard">
        <div
          className="loading-container"
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <div className="loader"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Kovai Kalaimagal Educational Institutions</h1>
          <p className="month-display">
             {currentYear}
          </p>
        </div>
        <button className="logout-button" onClick={onLogout}>
          Logout
        </button>
      </div>

      {message.text && (
        <div className={`message-banner ${message.type}`}>{message.text}</div>
      )}

      <div className="summary-cards">
        <div className="summary-card">
          <h3>Total Colleges</h3>
          <p className="summary-value">{reelscount.length}</p>
        </div>
        <div className="summary-card">
          <h3>Overall Progress</h3>
          <p className="summary-value">{calculateTotalProgress()}%</p>
        </div>
        <div className="summary-card">
          <h3>Total Reels</h3>
          <p className="summary-value">
            {overallStats.reels.completed}/{overallStats.reels.target}
          </p>
          <small className="target-breakdown">
            Target: 24 total (6 per college)
          </small>
        </div>
        <div className="summary-card">
          <h3>Total Posters</h3>
          <p className="summary-value">
            {overallStats.posters.completed}/{overallStats.posters.target}
          </p>
          <small className="target-breakdown">
            Target: 60 total (15 per college)
          </small>
        </div>
        <div className="summary-card highlight">
          <h3>Today's Uploads</h3>
          <p className="summary-value">{todayUploads}</p>
          <small className="target-breakdown">Items uploaded today</small>
        </div>
      </div>

      <button className="new-month-button" onClick={handleNewMonth}>
        Start New Month
      </button>

      <div className="colleges-grid">
        {colleges.map((college) => {
          const reelData = reelscount.find((r) => r.name === college.name);

          return (
            <CollegeCard
              key={college.id}
              college={college}
              reels={reelData || 0}
              currentYear={currentYear}
              onUpdate={handleUpdate}
            />
          );
        })}
      </div>

      {reelscount.length === 0 && (
        <div className="no-data">
          <p>No college data available</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
