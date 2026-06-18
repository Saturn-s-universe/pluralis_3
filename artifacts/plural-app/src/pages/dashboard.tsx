import { useGetDashboardStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Book, UserPlus, FolderOpen, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="bg-card border-card-border">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-12" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Vue d'ensemble</h1>
        <p className="text-muted-foreground mt-1">Un aperçu de votre espace intérieur aujourd'hui.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
          title="Membres" 
          value={stats?.alterCount || 0} 
          icon={Users} 
          href="/membres"
          color="text-blue-400"
        />
        <StatsCard 
          title="Entrées journal" 
          value={stats?.journalCount || 0} 
          icon={Book} 
          href="/journal"
          color="text-indigo-400"
        />
        <StatsCard 
          title="Amis" 
          value={stats?.friendCount || 0} 
          icon={UserPlus} 
          href="/amis"
          color="text-purple-400"
        />
        <StatsCard 
          title="Dossiers" 
          value={stats?.folderCount || 0} 
          icon={FolderOpen} 
          href="/dossiers"
          color="text-pink-400"
        />
      </div>

      {stats?.recentAlters && stats.recentAlters.length > 0 && (
        <div className="mt-12 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Ajouts récents</h2>
            <Link href="/membres">
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                Voir tout <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {stats.recentAlters.map((alter) => (
              <Link key={alter.id} href={`/membres/${alter.id}`}>
                <Card className="bg-card border-card-border hover:border-primary/50 transition-all cursor-pointer hover:shadow-md hover:shadow-primary/5 group h-full">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-medium"
                      style={{ 
                        backgroundColor: alter.color ? `${alter.color}20` : 'var(--primary-20)',
                        color: alter.color || 'var(--primary)',
                        border: `1px solid ${alter.color ? `${alter.color}40` : 'var(--primary-40)'}`
                      }}
                    >
                      {alter.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground font-medium truncate group-hover:text-primary transition-colors">
                        {alter.name}
                      </p>
                      {alter.role && (
                        <p className="text-sm text-muted-foreground truncate">{alter.role}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, href, color }: { title: string, value: number, icon: any, href: string, color: string }) {
  return (
    <Link href={href}>
      <Card className="bg-card border-card-border hover:border-primary/50 transition-all cursor-pointer hover:shadow-md hover:shadow-primary/5 h-full">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <Icon className={`w-4 h-4 ${color}`} />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{value}</div>
        </CardContent>
      </Card>
    </Link>
  );
}
