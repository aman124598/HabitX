<div align="center">

  <h1>Habit X 🎯</h1>
  
  <p>
    <strong>Build Habits. Track Progress. Master Your Routine.</strong>
  </p>

  <p>
    <a href="#features">Features</a> •
    <a href="#screenshots">Screenshots</a> •
    <a href="#getting-started">Getting Started</a> •
    <a href="#download">Download</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/version-1.0.4-blue.svg?style=flat-square" alt="Version">
    <img src="https://img.shields.io/badge/platform-Android-green.svg?style=flat-square" alt="Platform">
    <img src="https://img.shields.io/badge/license-MIT-purple.svg?style=flat-square" alt="License">
    <img src="https://img.shields.io/badge/made%20with-Expo-black.svg?style=flat-square&logo=expo" alt="Made with Expo">
  </p>
</div>

<br />

## 🌟 About

**Habit X** is not just another habit tracker. It is a minimalist, beautifully designed companion for your self-improvement journey. Built with a focus on simplicity and user experience, it helps you build momentum with streaks, visualize your consistency, and achieve your goals—one day at a time.

Whether you want to drink more water, read daily, or learn a new skill, Habit X keeps you accountable.

---

## Mobile app rollout

Deploy the matching backend before releasing the Expo client. The app uses the new habit history fields, journal persistence and authenticated `POST /api/habits/restore` endpoint. Older records carry forward the latest recorded streak when the next check-in changes. Dates before that streak cannot be recovered.

Weekly habits repeat on the weekday of their start date. Interval habits count from the same date. Editing the schedule also changes which past days count as due in Insights. Recorded check-ins remain visible.

Restoring a JSON habit backup replaces the signed-in account's habits in a Firestore batch. Device timers and notification preferences do not transfer. CSV is for reporting only.

Run `npm test -- --runInBand` at the project root for schedule, date and check-in tests.

## ✨ Features

<table>
  <tr>
    <td width="50%">
      <h3>🎯 <b>Focus on What Matters</b></h3>
      <p>Start with a template or create a daily, weekly or interval habit. Use Today to check in, time a session or add a journal entry under Details.</p>
    </td>
    <td width="50%">
      <h3>🔥 <b>Streak Momentum</b></h3>
      <p>Keep your fire alive! Visual streaks gamify your progress and motivate you not to break the chain.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>📊 <b>Insightful Analytics</b></h3>
      <p>Compare 7 or 28 days of check-ins in Insights. Tap a date to review individual habits and see which days you completed your entire routine.</p>
    </td>
    <td width="50%">
      <h3>☁️ <b>Cloud Sync & Offline</b></h3>
      <p>Review the last synced list offline on your device. Saving changes requires a connection. Pull down to retry a failed sync.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>🌗 <b>Premium Dark Mode</b></h3>
      <p>A carefully crafted dark theme that is easy on the eyes, perfect for late-night journaling or tracking.</p>
    </td>
    <td width="50%">
      <h3>🔔 <b>Smart Reminders</b></h3>
      <p>Never miss a habit. Get timely notifications to keep you on track throughout the day.</p>
    </td>
  </tr>
</table>

---

## 📱 Screenshots

<div align="center">
  <table>
    <tr>
      <td align="center"><b>🏠 Home</b></td>
      <td align="center"><b>📈 Stats</b></td>
      <td align="center"><b>✍️ Create</b></td>
    </tr>
    <tr>
      <td align="center"><i>Track your daily habits</i></td>
      <td align="center"><i>Visualize progress</i></td>
      <td align="center"><i>Add new goals</i></td>
    </tr>
  </table>
</div>

---

## 🛠️ Technology Stack

Habit X is built with modern, performant web and mobile technologies:

- **Framework**: [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Bundler**: [Metro](https://facebook.github.io/metro/)
- **Navigation**: [Expo Router](https://docs.expo.dev/router/introduction/)

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Expo Go app on your phone (optional)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/amanzzz/habitx.git

# 2. Navigate to directory
cd habitx

# 3. Install dependencies
npm install
```

### Running the App

```bash
# Start the development server
npm start
```

Press `a` for Android emulator, `i` for iOS simulator, or scan the QR code with Expo Go.

---

## 📲 Download

Currently available for Samsung Galaxy devices.

<a href="https://galaxystore.samsung.com/detail/com.aman1298.habitx">
  <img src="https://img.shields.io/badge/Samsung_Galaxy_Store-Download-blue?style=for-the-badge&logo=samsung" alt="Download on Galaxy Store" />
</a>

---

## 📬 Support & Contact

Have feedback or found a bug? We'd love to hear from you.

- **Developer**: Aman
- **Email**: [amanraj89969@gmail.com](mailto:amanraj89969@gmail.com)
- **Website**: [aman1298.com](https://aman1298.com)

---

<div align="center">
  <p>
    © 2026 Habit X. Built with ❤️ for a better you.
  </p>
</div>
