import React, { useState } from 'react';

const CollegeCard = ({
  college,
  reels,
  currentYear,
  onUpdate,
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState({
    reels: false,
    posters: false,
  });

  const handleIncrement = async (type) => {
    setIsUpdating(true);
    try {
      await onUpdate(college.id, reels.name, type, 'increment');
    } finally {
      setTimeout(() => setIsUpdating(false), 500);
    }
  };

  const handleDecrement = async (type) => {
    if (reelsTotalPending > 0 || postersTotalPending > 0) {
      console.log(reelsTotalPending);
      setIsUpdating(true);
      try {
        await onUpdate(college.id, reels.name, type, 'decrement');
        setShowRemoveConfirm({ ...showRemoveConfirm, [type]: false });
      } finally {
        setTimeout(() => setIsUpdating(false), 500);
      }
    }
  };

  const calculateProgress = (completed, total) => {
    return Math.min((completed / total) * 100, 100);
  };

  const getProgressColor = (percentage) => {
    if (percentage === 100) return '#4caf50';
    if (percentage >= 75) return '#8bc34a';
    if (percentage >= 50) return '#ffc107';
    if (percentage >= 25) return '#ff9800';
    return '#f44336';
  };

  const getStatusText = (completed, total) => {
    if (completed >= total) return 'Completed';
    if (completed > 0) return 'In Progress';
    return 'Not Started';
  };

  //Total Reels and Posters to be complete in this month
  const reelsTotalProgress = reels.total_reels || 0;
  const postersTotalProgress = reels.total_posters || 0;

  // Calculate totals Compeleted Reels & Posters for this specific college (Completed Reels & Posters)
  const reelsTotalPending = reelsTotalProgress - ((6 - reels.reels) + reels.pending_reels) || 0;
  const postersTotalPending = postersTotalProgress - ((15 - reels.posters) + reels.pending_posters) || 0;

  // Calculate totals Pending Reels & Posters for this specific college (Pending Reels & Posters)
  const reelsTotal = (6 - reels.reels) + reels.pending_reels || 0;
  const postersTotal = (15 - reels.posters) + reels.pending_posters || 0;

  //Calculate the Progress of the Completed Reels and Posters
  const reelsProgress = calculateProgress(reelsTotalPending, reelsTotalProgress) || 0;
  const postersProgress = calculateProgress(postersTotalPending, postersTotalProgress) || 0;

  // Check if college has met its individual targets
  const isReelsComplete = reelsTotalPending >= reelsTotalProgress;
  const isPostersComplete = postersTotalPending >= postersTotalProgress;
  const isCollegeComplete = isReelsComplete && isPostersComplete;

  // Get recent history (last 10 items including both uploads and removals)
  const recentHistory = college.uploadHistory
    ? college.uploadHistory
        .filter((upload) => upload.action !== 'month_end') // Filter out month end records
        .slice(0, 10) // Show last 10 items
    : [];

  // Count uploads and removals for display
  const uploadCount = recentHistory.filter(
    (item) => item.action === 'upload'
  ).length;
  const removalCount = recentHistory.filter(
    (item) => item.action === 'removal'
  ).length;

  // Get action icon based on type and action
  const getActionIcon = (action, type) => {
    if (action === 'upload') {
      return type === 'reels' ? '📹' : '🖼️';
    } else if (action === 'removal') {
      return type === 'reels' ? '📹❌' : '🖼️❌';
    }
    return '📋';
  };

  return (
    <div className="college-card">
      <h3 className="college-name">
        <span className="logoimg">
          <img src={college.image} alt={college.name} />
        </span>
        {college.name}
      </h3>

      {/* History Section moved to top for better visibility */}
      {recentHistory.length > 0 && (
        <div className="upload-history">
          <button
            className="history-toggle"
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? '▼' : '▶'} Activity History
            <span className="history-count">
              <span className="upload-count">↑{uploadCount}</span>
              {removalCount > 0 && (
                <span className="removal-count">↓{removalCount}</span>
              )}
            </span>
          </button>

          {showHistory && (
            <div className="history-list">
              {recentHistory.map((item) => (
                <div key={item.id} className={`history-item ${item.action}`}>
                  <span className="history-icon">
                    {getActionIcon(item.action, item.type)}
                  </span>
                  <div className="history-details">
                    <span className="history-type">
                      {item.type === 'reels' ? 'Reel' : 'Poster'}
                      {item.action === 'removal' ? ' Removed' : ' Uploaded'}
                    </span>
                    <span className="history-time">{item.time}</span>
                    <span className="history-date">{item.date}</span>
                  </div>
                  {item.action === 'removal' && (
                    <span className="removal-badge">Removed</span>
                  )}
                </div>
              ))}

              {college.uploadHistory && college.uploadHistory.length > 10 && (
                <div className="history-more">
                  +{college.uploadHistory.length - 10} more records
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="cardalign">
        <div className="target-summary">
          <div className="target-item">
            <span className="target-label">
              {currentYear} Target:
            </span>
            <span className="target-value">
              <span className="target-badge reels">
                Reels: {college.monthlyTarget.reels}
              </span>
              <span className="target-badge posters">
                Posters: {college.monthlyTarget.posters}
              </span>
            </span>
          </div>

          {(reels.pending_reels > 0 || reels.pending_posters > 0) && (
            <div className="target-item pending">
              <span className="target-label">Pending from Previous:</span>
              <span className="target-value pending-value">
                {reels.pending_reels > 0 && (
                  <span className="target-badge pending-reels">
                    Reels: +{reels.pending_reels}
                  </span>
                )}
                {reels.pending_posters > 0 && (
                  <span className="target-badge pending-posters">
                    Posters: +{reels.pending_posters}
                  </span>
                )}
              </span>
            </div>
          )}

          <div className="target-item total">
            <span className="target-label">Total to Complete:</span>
            <span className="target-value total-value">
              <span className="target-badge total-reels">
                Reels: {reelsTotal}
              </span>
              <span className="target-badge total-posters">
                Posters: {postersTotal}
              </span>
            </span>
          </div>
        </div>

        <div className="content-section">
          <div className="section-header">
            <h4>Reels / Shorts</h4>
            <span
              className={`status-badge ${getStatusText(reels.reels, reelsTotal).toLowerCase().replace(' ', '-')}`}
            >
              {getStatusText(reels.reels, reelsTotal)}
            </span>
          </div>
          <div className="progress-container">
            <div className="progress-info">
              <span>
                Progress: {reelsTotalPending} / {reelsTotalProgress}
              </span>
              <span className="progress-percentage">
                {Math.round(reelsProgress)}%
              </span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${reelsProgress}%`,
                  backgroundColor: getProgressColor(reelsProgress),
                }}
              ></div>
            </div>

            <div className="button-group">
              <button
                className={`increment-button ${isUpdating ? 'updating' : ''}`}
                onClick={() => handleIncrement('reels')}
                disabled={reelsTotal === 0 || isUpdating}
              >
                {isUpdating ? 'Updating...' : '+ Mark Reel Uploaded'}
              </button>

              {reelsTotalPending > 0 && (
                <>
                  {showRemoveConfirm.reels ? (
                    <div className="confirm-remove">
                      <span className="confirm-text">Remove last upload?</span>
                      <button
                        className="confirm-yes"
                        onClick={() => handleDecrement('reels')}
                        disabled={isUpdating}
                      >
                        Yes
                      </button>
                      <button
                        className="confirm-no"
                        onClick={() =>
                          setShowRemoveConfirm({
                            ...showRemoveConfirm,
                            reels: false,
                          })
                        }
                        disabled={isUpdating}
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      className="remove-button"
                      onClick={() =>
                        setShowRemoveConfirm({
                          ...showRemoveConfirm,
                          reels: true,
                        })
                      }
                      disabled={isUpdating}
                    >
                      − Remove Last
                    </button>
                  )}
                </>
              )}
            </div>

            {!isReelsComplete && reelsTotal > 0 && (
              <div className="remaining-count">
                {reelsTotal} more needed
              </div>
            )}
            {isReelsComplete && (
              <div className="complete-message">
                ✓ Reels target achieved for {currentYear}!
              </div>
            )}
          </div>
        </div>

        <div className="content-section">
          <div className="section-header">
            <h4>Posters</h4>
            <span
              className={`status-badge ${getStatusText(reels.posters, postersTotal).toLowerCase().replace(' ', '-')}`}
            >
              {getStatusText(reels.posters, postersTotal)}
            </span>
          </div>
          <div className="progress-container">
            <div className="progress-info">
              <span>
                Progress: {postersTotalPending} / {postersTotalProgress}
              </span>
              <span className="progress-percentage">
                {Math.round(postersProgress)}%
              </span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${postersProgress}%`,
                  backgroundColor: getProgressColor(postersProgress),
                }}
              ></div>
            </div>

            <div className="button-group">
              <button
                className={`increment-button ${isUpdating ? 'updating' : ''}`}
                onClick={() => handleIncrement('posters')}
                disabled={
                  postersTotal ===0 || isUpdating
                }
              >
                {isUpdating ? 'Updating...' : '+ Mark Poster Uploaded'}
              </button>

              {postersTotalPending  > 0 && (
                <>
                  {showRemoveConfirm.posters ? (
                    <div className="confirm-remove">
                      <span className="confirm-text">Remove last upload?</span>
                      <button
                        className="confirm-yes"
                        onClick={() => handleDecrement('posters')}
                        disabled={isUpdating}
                      >
                        Yes
                      </button>
                      <button
                        className="confirm-no"
                        onClick={() =>
                          setShowRemoveConfirm({
                            ...showRemoveConfirm,
                            posters: false,
                          })
                        }
                        disabled={isUpdating}
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      className="remove-button"
                      onClick={() =>
                        setShowRemoveConfirm({
                          ...showRemoveConfirm,
                          posters: true,
                        })
                      }
                      disabled={isUpdating}
                    >
                      − Remove Last
                    </button>
                  )}
                </>
              )}
            </div>

            {!isPostersComplete && postersTotal > 0 && (
              <div className="remaining-count">
                {postersTotal} more needed
              </div>
            )}
            {isPostersComplete && (
              <div className="complete-message">
                ✓ Posters target achieved for {currentYear}!
              </div>
            )}
          </div>
        </div>

        <div className="card-footer">
          <div className="completion-status">
            {isCollegeComplete ? (
              <span className="complete-badge">
                ✓ All Targets Achieved for {currentYear}!
              </span>
            ) : (
              <div className="progress-summary">
                <div className="summary-item">
                  <span className="summary-label">Reels:</span>
                  <span className="summary-value">
                    {reelsTotalPending}/{reelsTotalProgress}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Posters:</span>
                  <span className="summary-value">
                    {postersTotalPending}/{postersTotalProgress}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollegeCard;
