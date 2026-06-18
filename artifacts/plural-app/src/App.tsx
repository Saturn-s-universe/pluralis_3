import { useEffect } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { initApiAuth } from "@/lib/api";
import { useGetMe } from "@workspace/api-client-react";

import NotFound from "@/pages/not-found";
import Layout from "@/components/layout";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Members from "@/pages/members";
import MemberDetail from "@/pages/member-detail";
import Journal from "@/pages/journal";
import Friends from "@/pages/friends";
import Folders from "@/pages/folders";
import CustomFields from "@/pages/custom-fields";
import Settings from "@/pages/settings";

initApiAuth();

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: any }) {
  const [location, setLocation] = useLocation();
  const { data: user, isLoading, error } = useGetMe({ query: { retry: false } });

  useEffect(() => {
    if (!isLoading && error) {
      setLocation("/login");
    }
  }, [isLoading, error, setLocation]);

  if (isLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center"></div>;
  }

  if (!user) {
    return null;
  }

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/membres">
        <ProtectedRoute component={Members} />
      </Route>
      <Route path="/membres/:id">
        <ProtectedRoute component={MemberDetail} />
      </Route>
      <Route path="/journal">
        <ProtectedRoute component={Journal} />
      </Route>
      <Route path="/amis">
        <ProtectedRoute component={Friends} />
      </Route>
      <Route path="/dossiers">
        <ProtectedRoute component={Folders} />
      </Route>
      <Route path="/champs">
        <ProtectedRoute component={CustomFields} />
      </Route>
      <Route path="/parametres">
        <ProtectedRoute component={Settings} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
