import { AppLayout } from "@/components/layout/AppLayout";
import { useAnalytics } from "@/hooks/use-flags";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { Activity, Flag, ToggleRight, ToggleLeft, Loader2, Globe } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const PIE_COLORS = ['hsl(var(--primary))', 'hsl(var(--muted-foreground))'];
const BAR_COLORS = {
  prod: 'hsl(160, 84%, 39%)', // teal
  staging: 'hsl(36, 100%, 50%)', // amber
  dev: 'hsl(199, 89%, 48%)', // sky
};

export default function AnalyticsPage() {
  const { data, isLoading } = useAnalytics();

  if (isLoading || !data) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      </AppLayout>
    );
  }

  const pieData = [
    { name: 'Active', value: data.activeFlags },
    { name: 'Inactive', value: data.inactiveFlags },
  ];

  return (
    <AppLayout>
      <div className="flex flex-col gap-8 pb-10">
        <div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Analytics Overview</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Insights into your feature flag usage and activity.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Flags" value={data.totalFlags} icon={Flag} color="text-primary" bg="bg-primary/10" />
          <StatCard title="Active Flags" value={data.activeFlags} icon={ToggleRight} color="text-emerald-500" bg="bg-emerald-500/10" />
          <StatCard title="Inactive Flags" value={data.inactiveFlags} icon={ToggleLeft} color="text-muted-foreground" bg="bg-muted/50" />
          <StatCard title="Targeted Countries" value={data.byCountry.length} icon={Globe} color="text-sky-500" bg="bg-sky-500/10" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col">
            <h3 className="text-lg font-bold text-foreground mb-6">Flags by Environment</h3>
            <div className="flex-1 min-h-[300px] -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.byEnvironment} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="environment" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                  <RechartsTooltip 
                    cursor={{fill: 'hsl(var(--muted)/0.5)'}}
                    contentStyle={{borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                  />
                  <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                  <Bar dataKey="active" name="Active Flags" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  <Bar dataKey="count" name="Total Flags" fill="hsl(var(--muted-foreground)/0.3)" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side Column */}
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-foreground mb-4">Status Distribution</h3>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))'}}
                      itemStyle={{color: 'hsl(var(--foreground))'}}
                    />
                    <Legend iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-bold text-foreground">Recent Activity</h3>
              </div>
              <div className="space-y-4">
                {data.recentActivity.length > 0 ? data.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex gap-3 relative before:absolute before:left-[11px] before:top-6 before:bottom-[-16px] before:w-[2px] before:bg-border last:before:hidden">
                    <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 z-10 mt-0.5">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                    </div>
                    <div className="flex flex-col pb-2">
                      <span className="text-sm font-medium text-foreground">{activity.flagName}</span>
                      <span className="text-xs text-muted-foreground">{activity.action}</span>
                      <span className="text-[10px] text-muted-foreground/80 mt-1">{formatDistanceToNow(new Date(activity.timestamp))} ago</span>
                    </div>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No recent activity.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({ title, value, icon: Icon, color, bg }: { title: string, value: number, icon: any, color: string, bg: string }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{title}</p>
          <p className="text-3xl font-black text-foreground mt-2">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bg} ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
