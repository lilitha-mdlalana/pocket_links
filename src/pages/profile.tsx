import ProfilePage from "@/containers/Profile/Profile";
import DashboardLayout from "@/layouts/DashboardLayout";

function Profile() {
  return <ProfilePage />;
}

Profile.Layout = DashboardLayout;

export default Profile;