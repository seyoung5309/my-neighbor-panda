import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { PATHS } from "./paths";

/**
 * 로그인해야 볼 수 있는 화면들을 감싸요 (App.jsx의 layout route).
 * 로그인 안 했으면 로그인 화면으로 보내고, 로그인하면 원래 가려던 곳으로 돌아와요.
 */
export function RequireAuth() {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to={PATHS.login} replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/**
 * 이미 로그인했으면 스플래시·로그인 화면 대신 내 상점으로 보내요.
 * (회원가입은 가입 직후 마을 입주 화면이 있어서 감싸지 않아요)
 */
export function GuestOnly() {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  // 로그인하자마자 여기서도 다시 그려지기 때문에, LoginPage와 같은 곳(원래 가려던 화면)으로 보내요
  if (isLoggedIn) return <Navigate to={location.state?.from ?? PATHS.home} replace />;
  return <Outlet />;
}
