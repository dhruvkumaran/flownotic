import { create } from 'zustand';
import api from '../api/axios';

const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isOnboarded: false,
  workspaces: [],
  activeWorkspace: null,
  showAds: true,

  setAuthData: (user, workspaces) => set({
    user,
    isAuthenticated: !!user,
    isOnboarded: user?.is_onboarded || false,
    workspaces: workspaces || [],
    activeWorkspace: workspaces && workspaces.length > 0 ? workspaces[0] : null,
    showAds: !user?.plan_tier || user.plan_tier === 'free'
  }),

  setActiveWorkspace: (workspaceId) => {
    const { workspaces } = get();
    const ws = workspaces.find(w => w.id === workspaceId);
    if (ws) {
      set({ activeWorkspace: ws });
    }
  },

  updateActiveWorkspaceSettings: (newSettings) => {
    set((state) => {
      if (!state.activeWorkspace) return state;
      const updatedWorkspace = { ...state.activeWorkspace, ...newSettings };
      const updatedWorkspaces = state.workspaces.map(w => 
        w.id === updatedWorkspace.id ? updatedWorkspace : w
      );
      return {
        activeWorkspace: updatedWorkspace,
        workspaces: updatedWorkspaces
      };
    });
  },

  completeOnboarding: async (payload) => {
    try {
      const { data } = await api.post('/api/users/onboarding-setup', payload);
      set({
        user: data.user,
        isOnboarded: true,
        workspaces: [data.workspace],
        activeWorkspace: data.workspace,
        showAds: !data.user?.plan_tier || data.user.plan_tier === 'free'
      });
      return { success: true };
    } catch (error) {
      console.error('Onboarding error:', error);
      return { success: false, error: error.response?.data?.detail || 'Failed to complete onboarding' };
    }
  },
  
  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      isOnboarded: false,
      workspaces: [],
      activeWorkspace: null,
      showAds: true
    });
  },

  updateUserTier: (tier) => set((state) => ({
    user: state.user ? { ...state.user, plan_tier: tier } : null,
    showAds: tier === 'free' || !tier
  })),

  createNewAdminAssociate: async (payload) => {
    try {
      const res = await api.post('/api/admin/users', payload);
      return { success: true, user: res.data };
    } catch (err) {
      console.error('Failed to create admin:', err);
      return { success: false, error: err.response?.data?.detail };
    }
  }
}));

export default useAuthStore;
