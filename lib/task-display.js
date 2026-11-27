'use strict';

function getDeadlineText(remainingDays) {
  if (remainingDays >= 7) {
    return `残り${remainingDays}日`;
  } else if (remainingDays >= 4) {
    return `残り${remainingDays}日`;
  } else if (remainingDays >= 1) {
    return `残り${remainingDays}日`;
  } else if (remainingDays === 0) {
    return '本日期限';
  } else {
    return `${Math.abs(remainingDays)}日超過`;
  }
}

function getDeadlineClass(remainingDays) {
  if (remainingDays >= 7) {
    return 'normal';
  } else if (remainingDays >= 4) {
    return 'orange';
  } else {
    return 'red';
  }
}

module.exports = {
  getDeadlineText,
  getDeadlineClass
};