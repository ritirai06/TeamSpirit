const STATUS_STYLES = {
  'Completed': 'bg-green-100 text-green-800',
  'In Progress': 'bg-blue-100 text-blue-800',
  'Pending': 'bg-yellow-100 text-yellow-800',
}

export default function TaskCard({ task, onStatusChange, isAdmin }) {
  const overdue = task.isOverdue
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString() : '—'

  return (
    <div className={`bg-white rounded-lg border p-4 shadow-sm hover:shadow-md transition-shadow ${overdue ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-gray-900 truncate">{task.title}</h3>
            {overdue && (
              <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium shrink-0">⚠ Overdue</span>
            )}
          </div>
          {task.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>}
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
            <span>📁 {task.projectName}</span>
            <span>👤 {task.assignedToName || 'Unassigned'}</span>
            <span className={overdue ? 'text-red-600 font-medium' : ''}>📅 {fmtDate(task.dueDate)}</span>
          </div>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full font-medium shrink-0 ${STATUS_STYLES[task.status] || 'bg-gray-100 text-gray-700'}`}>
          {task.status}
        </span>
      </div>
      {onStatusChange && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value)}
            className="text-xs border border-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </div>
      )}
    </div>
  )
}
