import { useAppDispatch, useAppSelector } from "../hooks";
import { loginUser, logout, checkAuth, clearError } from "../slices/authSlice";

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, isLoading, error } = useAppSelector(
    (state) => state.auth
  );

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login: (name: string, password: string) =>
      dispatch(loginUser({ name, password })),
    logout: () => dispatch(logout()),
    checkAuth: () => dispatch(checkAuth()),
    clearError: () => dispatch(clearError()),
  };
}

