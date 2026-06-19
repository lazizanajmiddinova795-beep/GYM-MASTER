const API_BASE = 'http://localhost:8000/api';

async function request(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('gym_token');
  
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error: any) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  // Authentication
  auth: {
    login: (body: any) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    register: (body: any) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    logout: () => {
      localStorage.removeItem('gym_token');
      localStorage.removeItem('gym_user');
      return request('/auth/logout', { method: 'POST' });
    },
  },

  // Admin capabilities
  admin: {
    getUsers: () => request('/admin/users'),
    createUser: (body: any) => request('/admin/users', { method: 'POST', body: JSON.stringify(body) }),
    updateUser: (id: string, body: any) => request(`/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    deleteUser: (id: string) => request(`/admin/users/${id}`, { method: 'DELETE' }),
    getUserActivity: (id: string) => request(`/admin/users/${id}/activity`),
    
    getTrainers: () => request('/admin/trainers'),
    createTrainer: (body: any) => request('/admin/trainers', { method: 'POST', body: JSON.stringify(body) }),
    updateTrainer: (id: string, body: any) => request(`/admin/trainers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    
    getMemberships: () => request('/admin/memberships'),
    createMembership: (body: any) => request('/admin/memberships', { method: 'POST', body: JSON.stringify(body) }),
    updateMembership: (id: string, body: any) => request(`/admin/memberships/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    
    getPayments: () => request('/admin/payments'),
    getPaymentStats: () => request('/admin/payments/stats'),
    getDashboardStats: () => request('/admin/dashboard/stats'),
    
    getReports: () => request('/admin/reports'),
    generateReport: (type: string) => request('/admin/reports/generate', { method: 'POST', body: JSON.stringify({ type }) }),
    getGroups: () => request('/admin/groups'),
    createGroup: (body: any) => request('/admin/groups', { method: 'POST', body: JSON.stringify(body) }),
    updateGroup: (id: string, body: any) => request(`/admin/groups/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    deleteGroup: (id: string) => request(`/admin/groups/${id}`, { method: 'DELETE' }),
    getExpenses: () => request('/admin/expenses'),
    createExpense: (body: any) => request('/admin/expenses', { method: 'POST', body: JSON.stringify(body) }),
    deleteExpense: (id: string) => request(`/admin/expenses/${id}`, { method: 'DELETE' }),
    getTrainerFinanceStats: () => request('/admin/finance/trainer-stats'),
    getClientById: (id: string) => request(`/admin/clients/${id}`),
    updateClient: (id: string, body: any) => request(`/admin/clients/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    getTrainerById: (id: string) => request(`/admin/trainers/${id}`),
    
    getSuppliers: () => request('/admin/suppliers'),
    createSupplier: (body: any) => request('/admin/suppliers', { method: 'POST', body: JSON.stringify(body) }),
    updateSupplier: (id: string, body: any) => request(`/admin/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    deleteSupplier: (id: string) => request(`/admin/suppliers/${id}`, { method: 'DELETE' }),
    
    getContracts: () => request('/admin/contracts'),
    createContract: (body: any) => request('/admin/contracts', { method: 'POST', body: JSON.stringify(body) }),
    updateContract: (id: string, body: any) => request(`/admin/contracts/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    deleteContract: (id: string) => request(`/admin/contracts/${id}`, { method: 'DELETE' }),
  },

  // Trainer capabilities
  trainer: {
    getClients: () => request('/trainer/clients'),
    getClientById: (id: string) => request(`/trainer/clients/${id}`),
    createWorkout: (body: any) => request('/trainer/workouts', { method: 'POST', body: JSON.stringify(body) }),
    updateWorkout: (id: string, body: any) => request(`/trainer/workouts/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    getClientWorkouts: (id: string) => request(`/trainer/workouts/client/${id}`),
    createRecommendation: (body: any) => request('/trainer/recommendations', { method: 'POST', body: JSON.stringify(body) }),
    getClientsProgress: () => request('/trainer/clients/progress'),
    getGroups: () => request('/trainer/groups'),
  },

  // Client capabilities
  client: {
    getProfile: () => request('/client/profile'),
    updateProfile: (body: any) => request('/client/profile', { method: 'PUT', body: JSON.stringify(body) }),
    getMembership: () => request('/client/membership'),
    getWorkouts: () => request('/client/workouts'),
    logFood: (body: any) => request('/client/food-tracker', { method: 'POST', body: JSON.stringify(body) }),
    getFoodLogs: () => request('/client/food-tracker'),
    logCalories: (body: any) => request('/client/calories', { method: 'POST', body: JSON.stringify(body) }),
    getDailyCalories: () => request('/client/calories/daily'),
    getWeeklyCalories: () => request('/client/calories/weekly'),
    updateWeight: (weight: number) => request('/client/weight', { method: 'PUT', body: JSON.stringify({ weight }) }),
    getBMI: () => request('/client/bmi'),
    getStatistics: () => request('/client/statistics'),
    completeWorkout: (id: string) => request(`/client/workouts/${id}/complete`, { method: 'PUT' }),
  },

  // CRM & Notifications
  crm: {
    getLeads: () => request('/crm/leads'),
    createLead: (body: any) => request('/crm/leads', { method: 'POST', body: JSON.stringify(body) }),
    updateLead: (id: string, body: any) => request(`/crm/leads/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    deleteLead: (id: string) => request(`/crm/leads/${id}`, { method: 'DELETE' }),
    getNotifications: () => request('/crm/notifications'),
    markNotificationRead: (id: string) => request(`/crm/notifications/${id}/read`, { method: 'PUT' }),
    sendBroadcast: (body: any) => request('/crm/notifications/broadcast', { method: 'POST', body: JSON.stringify(body) }),
    createFeedback: (body: any) => request('/crm/feedback', { method: 'POST', body: JSON.stringify(body) }),
    getFeedbacks: () => request('/crm/feedback'),
    createClientContract: (body: any) => request('/admin/clients/contracts', { method: 'POST', body: JSON.stringify(body) }),
    deleteClientContract: (id: string) => request(`/admin/clients/contracts/${id}`, { method: 'DELETE' }),
    generateAiMessage: (body: any) => request('/admin/crm/ai-generate', { method: 'POST', body: JSON.stringify(body) }),
    sendSocialMessage: (body: any) => request('/admin/crm/social-send', { method: 'POST', body: JSON.stringify(body) }),
    getCrmStats: () => request('/admin/crm/stats'),
    getGamificationLeaderboard: () => request('/admin/gamification/leaderboard'),
    awardGamificationAchievement: (body: any) => request('/admin/gamification/award', { method: 'POST', body: JSON.stringify(body) }),
  },
};
