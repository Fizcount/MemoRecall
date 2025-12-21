import { useAuth } from "../context/useAuth";
import { logout } from "../services/auth";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="max-w-xl mx-auto bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow">
      <h2 className="text-2xl font-semibold mb-4">Profile</h2>

      <div className="flex items-center gap-4">
        <img
          src={user?.photoURL}
          alt="avatar"
          className="w-16 h-16 rounded-full object-cover"
        />

        <div>
          <div className="font-medium text-gray-900">
            {user?.displayName || "User"}
          </div>
          <div className="text-sm text-gray-600">{user?.email}</div>
        </div>
      </div>

      <button
        onClick={logout}
        className="
          mt-6 w-full px-4 py-2
          rounded-lg bg-red-600 text-white
          hover:bg-red-700 transition
        "
      >
        Logout
      </button>
    </div>
  );
}
