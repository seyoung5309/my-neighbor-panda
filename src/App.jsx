import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PATHS } from "./routes/paths";
import SplashPage from "./pages/SplashPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AuthProvider from "./context/AuthProvider.jsx";
import SignupProvider from "./context/SignupProvider.jsx";
import { GuestOnly, RequireAuth } from "./routes/RequireAuth.jsx";
import SignupAccountPage from "./pages/signup/SignupAccountPage.jsx";
import SignupNicknamePage from "./pages/signup/SignupNicknamePage.jsx";
import SignupLocationPage from "./pages/signup/SignupLocationPage.jsx";
import SignupCharacterPage from "./pages/signup/SignupCharacterPage.jsx";
import SignupWelcomePage from "./pages/signup/SignupWelcomePage.jsx";
import TabLayout from "./layouts/TabLayout.jsx";
import MyShopPage from "./pages/shop/MyShopPage.jsx";
import ShopDisplayPage from "./pages/shop/ShopDisplayPage.jsx";
import ShopGrowthPage from "./pages/shop/ShopGrowthPage.jsx";
import StoragePage from "./pages/storage/StoragePage.jsx";
import StorageNewPage from "./pages/storage/StorageNewPage.jsx";
import StorageEditPage from "./pages/storage/StorageEditPage.jsx";
import VillagePage from "./pages/village/VillagePage.jsx";
import VillageShopsPage from "./pages/village/VillageShopsPage.jsx";
import NeighborShopPage from "./pages/village/NeighborShopPage.jsx";
import ChatListPage from "./pages/chat/ChatListPage.jsx";
import ChatRoomPage from "./pages/chat/ChatRoomPage.jsx";
import NotificationsPage from "./pages/notifications/NotificationsPage.jsx";
import MyPage from "./pages/mypage/MyPage.jsx";
import CharacterEditPage from "./pages/mypage/CharacterEditPage.jsx";
import TradesPage from "./pages/mypage/TradesPage.jsx";
import SettingsPage from "./pages/mypage/SettingsPage.jsx";
import NotificationSettingsPage from "./pages/mypage/NotificationSettingsPage.jsx";
import VillageChangePage from "./pages/mypage/VillageChangePage.jsx";
import WithdrawPage from "./pages/mypage/WithdrawPage.jsx";
import CollectionPage from "./pages/collection/CollectionPage.jsx";
import AchievementsPage from "./pages/collection/AchievementsPage.jsx";
import ComponentsPreview from "./pages/placeholder/ComponentsPreview.jsx";

// 새 화면을 만들면 여기에 Route를 추가해요 (만들기 전 자리표시는 pages/placeholder/PlaceholderPage).
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 인증: 이미 로그인했으면 내 상점으로 */}
          <Route element={<GuestOnly />}>
            <Route path={PATHS.splash} element={<SplashPage />} />
            <Route path={PATHS.login} element={<LoginPage />} />
          </Route>

          {/* 회원가입 1~4단계: SignupProvider가 감싸서 단계 사이 입력값을 유지해요 */}
          <Route element={<SignupProvider />}>
            <Route path="/signup" element={<Navigate to={PATHS.signup.account} replace />} />
            <Route path={PATHS.signup.account} element={<SignupAccountPage />} />
            <Route path={PATHS.signup.nickname} element={<SignupNicknamePage />} />
            <Route path={PATHS.signup.location} element={<SignupLocationPage />} />
            <Route path={PATHS.signup.character} element={<SignupCharacterPage />} />
            <Route path={PATHS.signup.welcome} element={<SignupWelcomePage />} />
          </Route>

          {/* 여기부터는 로그인해야 볼 수 있어요 */}
          <Route element={<RequireAuth />}>
            {/* 하단 탭 화면: TabLayout이 아래에 탭바를 붙여요 */}
            <Route element={<TabLayout />}>
              <Route path={PATHS.home} element={<MyShopPage />} />
              <Route path={PATHS.storage} element={<StoragePage />} />
              <Route path={PATHS.village} element={<VillagePage />} />
              {/* V-02 이웃 상점은 피그마에서 탭바가 보여서 탭 화면 안에 둬요 (마을 탭이 켜져요) */}
              <Route path={PATHS.villageShop} element={<NeighborShopPage />} />
              <Route path={PATHS.chat} element={<ChatListPage />} />
              <Route path={PATHS.mypage} element={<MyPage />} />
            </Route>

            {/* 탭 화면에서 이동하는 화면 (탭바 없음) */}
            <Route path={PATHS.shop.display} element={<ShopDisplayPage />} />
            <Route path={PATHS.shop.growth} element={<ShopGrowthPage />} />
            <Route path={PATHS.storageNew} element={<StorageNewPage />} />
            <Route path={PATHS.storageEdit} element={<StorageEditPage />} />
            <Route path={PATHS.villageShops} element={<VillageShopsPage />} />
            <Route path={PATHS.chatRoom} element={<ChatRoomPage />} />
            <Route path={PATHS.mypageCharacter} element={<CharacterEditPage />} />
            <Route path={PATHS.trades} element={<TradesPage />} />
            <Route path={PATHS.settings} element={<SettingsPage />} />
            <Route path={PATHS.settingsNotifications} element={<NotificationSettingsPage />} />
            <Route path={PATHS.settingsVillage} element={<VillageChangePage />} />
            <Route path={PATHS.withdraw} element={<WithdrawPage />} />
            <Route path={PATHS.notifications} element={<NotificationsPage />} />
            <Route path={PATHS.collection} element={<CollectionPage />} />
            <Route path={PATHS.achievements} element={<AchievementsPage />} />
          </Route>

          {/* 개발용: 공통 컴포넌트 미리보기 */}
          <Route path="/dev/components" element={<ComponentsPreview />} />

          <Route path="*" element={<Navigate to={PATHS.splash} replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
