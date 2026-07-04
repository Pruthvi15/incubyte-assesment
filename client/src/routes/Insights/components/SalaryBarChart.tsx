import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

// Placeholder data — replace with API-driven aggregates later.
const data = [
  { department: 'Engineering', avg: 128000 },
  { department: 'Sales', avg: 96000 },
  { department: 'Marketing', avg: 88000 },
  { department: 'Support', avg: 72000 },
  { department: 'HR', avg: 81000 },
];

/** Average salary by department (Recharts). */
export function SalaryBarChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="department" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} width={70} />
        <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
        <Legend />
        <Bar name="Avg salary" dataKey="avg" fill="#3366ff" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
