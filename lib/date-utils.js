'use strict';
function calculateRemainingDays(deadline) {
  const today = new Date();
  const deadlineDate = new Date(deadline);

  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const deadlineUtc = Date.UTC(
    deadlineDate.getUTCFullYear(),
    deadlineDate.getUTCMonth(),
    deadlineDate.getUTCDate()
  );

  return Math.round(
    (deadlineUtc - todayUtc) / (1000 * 60 * 60 * 24)
  );
}

module.exports = {
  calculateRemainingDays
};