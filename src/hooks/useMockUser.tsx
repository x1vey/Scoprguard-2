// TEMPORARY: Mock user hook for testing without Clerk authentication
// To disable: Set TEST_MODE to false in this file

export const TEST_MODE = true;

export const TEST_USER = {
    id: "test-user-123",
    firstName: "Test",
    lastName: "User",
    fullName: "Test User",
    primaryEmailAddress: {
        emailAddress: "test@scopeguard.com"
    }
};

// Hook that returns mock user when TEST_MODE is true, otherwise uses real Clerk
export const useMockUser = () => {
    if (TEST_MODE) {
        return {
            user: TEST_USER,
            isLoaded: true,
            isSignedIn: true,
        };
    }
    // When not in test mode, this won't be called
    return { user: null, isLoaded: true, isSignedIn: false };
};
