const DashboardPage = () => {
    // In a real app, you'd fetch stats here
    const stats = [
        { title: "Total Revenue", value: "$45,231.89", change: "+20.1% from last month" },
        { title: "Subscriptions", value: "+2350", change: "+180.1% from last month" },
        { title: "Sales", value: "+12,234", change: "+19% from last month" },
        { title: "Active Now", value: "+573", change: "+201 since last hour" },
    ];

    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mt-6">
                {stats.map((stat, index) => (
                    <div key={index} className="rounded-xl border bg-gray-900/50 border-gray-800 text-white shadow">
                        <div className="p-6">
                            <h3 className="tracking-tight text-sm font-medium text-gray-400">{stat.title}</h3>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <p className="text-xs text-gray-500">{stat.change}</p>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-8">
                <h2 className="text-2xl font-bold">Recent Activity</h2>
                <p className="text-gray-400 mt-2">Activity feed coming soon...</p>
            </div>
        </div>
    );
};

export default DashboardPage;