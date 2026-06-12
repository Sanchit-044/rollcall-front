import { Activity, CheckCircle2, XCircle } from 'lucide-react';
import StatCard from './StatCard.jsx';

export default function ReportSummary({ data }) {
  if (!data) return <p className="empty">Run a report to see results.</p>;
  const present = data.totalPresentDays ?? data.present ?? data.presentCount ?? 0;
  const absent = data.totalAbsentDays ?? data.absent ?? data.absentCount ?? 0;
  const percentage = data.attendancePercentage ?? data.percentage ?? 0;
  const records = data.records || data.students || [];
  return (
    <div className="report-summary">
      <div className="mini-stats">
        <StatCard icon={CheckCircle2} label="Present" value={present} accent="green" />
        <StatCard icon={XCircle} label="Absent" value={absent} accent="red" />
        <StatCard icon={Activity} label="Attendance %" value={`${percentage}%`} accent="gold" />
      </div>
      {!!records.length && (
        <div className="table-wrap small">
          <table>
            <tbody>
              {records.map((record, index) => (
                <tr key={record._id || index}>
                  <td>{record.student?.name || record.name || record.date || `Record ${index + 1}`}</td>
                  <td>{record.status || `${record.present ?? 0} present / ${record.absent ?? 0} absent`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
