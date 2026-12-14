export const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-card border border-slate-100 ${className}`}>
    {children}
  </div>
);

export const CardHeader = ({ title, action }) => (
  <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
    <h3 className="font-semibold text-slate-800">{title}</h3>
    {action && <div>{action}</div>}
  </div>
);

export const CardContent = ({ children, className = '' }) => (
  <div className={`px-6 py-4 ${className}`}>
    {children}
  </div>
);
