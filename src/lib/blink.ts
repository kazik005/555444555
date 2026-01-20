// Mocking Blink SDK to prevent initialization hang in Replit environment
export const blink = {
  auth: {
    onAuthStateChanged: (cb: any) => {
      // Simulate no user logged in, not loading
      setTimeout(() => cb({ user: null, isLoading: false }), 0);
      return () => {};
    },
    signInWithEmail: async () => {},
    signUp: async () => {},
    signOut: async () => {},
    sendPasswordResetEmail: async () => {},
  },
  db: {
    collection: () => ({
      select: () => ({
        get: async () => ({ data: [] }),
        subscribe: (cb: any) => {
          setTimeout(() => cb({ data: [] }), 0);
          return () => {};
        }
      }),
      insert: async () => ({}),
      update: async () => ({}),
      delete: async () => ({}),
    })
  }
} as any;
