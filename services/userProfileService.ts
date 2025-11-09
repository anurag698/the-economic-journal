import type { UserProfile } from '../types';

const PROFILE_KEY = 'economicJournalUserProfile';

const LEVELS = [
  { xp: 0, title: 'Reader' },
  { xp: 100, title: 'Informed Citizen' },
  { xp: 300, title: 'Market Analyst' },
  { xp: 700, title: 'Economic Expert' },
  { xp: 1000, title: 'Master Economist' },
];

const getLevel = (xp: number): string => {
  return LEVELS.slice().reverse().find(level => xp >= level.xp)?.title || 'Reader';
};

const getDefaultProfile = (): UserProfile => {
  const defaultXP = 0;
  return {
    xp: defaultXP,
    level: getLevel(defaultXP),
    quizScores: [],
    interests: [],
    readingHistory: [],
  };
};

export const getProfile = (): UserProfile => {
  try {
    const storedProfile = localStorage.getItem(PROFILE_KEY);
    if (storedProfile) {
      const parsed = JSON.parse(storedProfile);
      // Recalculate level in case rules have changed
      parsed.level = getLevel(parsed.xp || 0);
      return { ...getDefaultProfile(), ...parsed };
    }
  } catch (error) {
    console.error('Error loading user profile:', error);
  }
  return getDefaultProfile();
};

const saveProfile = (profile: UserProfile) => {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error('Error saving user profile:', error);
  }
};

export const addXp = (amount: number): UserProfile => {
  const profile = getProfile();
  profile.xp += amount;
  profile.level = getLevel(profile.xp);
  saveProfile(profile);
  return profile;
};

export const addQuizScore = (score: number, totalQuestions: number): UserProfile => {
    const profile = getProfile();
    profile.quizScores.push(score/totalQuestions); // store as percentage
    saveProfile(profile);
    return profile;
}

export const addReadingHistory = (articleId: string): UserProfile => {
    const profile = getProfile();
    profile.readingHistory = [...new Set([articleId, ...profile.readingHistory])];
    saveProfile(profile);
    return profile;
};