import Header from "@/components/common/Header";
import ClientDashboard from "@/components/dashboard/ClientDashboard";
import AuthGuard from "@/components/auth/AuthGuard";

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}

function DashboardContent() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            안녕하세요! 👋
          </h1>
          <p className="text-gray-600 mt-2">
            오늘도 작은 변화를 만들어보세요
          </p>
        </div>

        <ClientDashboard />
      </main>
    </div>
  );
}