import { useCallback, useMemo } from "react";
import { useAuth as useOidcAuth } from "react-oidc-context";

export function useAuth() {
  const { isAuthenticated, isLoading, error, signinRedirect, signoutRedirect } = useOidcAuth();
  const signin = useCallback(() => signinRedirect(), [signinRedirect]);
  const signout = useCallback(() => signoutRedirect(), [signoutRedirect]);
  return useMemo(
    () => ({ isAuthenticated, isLoading, error, signin, signout }),
    [isAuthenticated, isLoading, error, signin, signout],
  );
}

export function useUser() {
  return useOidcAuth().user?.profile ?? null;
}

export function useConvexOidcAuth() {
  const { user, isLoading, isAuthenticated, signinSilent } = useOidcAuth();
  const fetchAccessToken = useCallback(
    async ({ forceRefreshToken }: { forceRefreshToken: boolean }) => {
      let current = user;
      if (forceRefreshToken) {
        try {
          current = await signinSilent();
        } catch {
          return null;
        }
      }
      return current?.id_token ?? null;
    },
    [user, signinSilent],
  );
  const idToken = user?.id_token;
  return useMemo(
    () => ({
      isLoading,
      isAuthenticated: Boolean(isAuthenticated && idToken),
      fetchAccessToken,
    }),
    [isLoading, isAuthenticated, idToken, fetchAccessToken],
  );
}
