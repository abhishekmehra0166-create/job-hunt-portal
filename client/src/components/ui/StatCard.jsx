const colorMap = {
  brand: { bg: 'bg-brand-50 dark:bg-brand-900/30', text: 'text-brand-600' },
  success: { bg: 'bg-success-50 dark:bg-success-500/10', text: 'text-success-500' },
  warning: { bg: 'bg-warning-50 dark:bg-warning-500/10', text: 'text-warning-500' },
  danger: { bg: 'bg-danger-50 dark:bg-danger-500/10', text: 'text-danger-500' },
};

const StatCard = ({ label, value, icon: Icon, color = 'brand' }) => {
  const c = colorMap[color] || colorMap.brand;
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        {Icon && (
          <div className={`rounded-lg p-3 ${c.bg}`}>
            <Icon className={`h-5 w-5 ${c.text}`} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
