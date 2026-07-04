import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { enumLabel, type Group } from '../../../api/employees';
import { compactCurrency, currency } from '../format';

/** Min / average / max salary per group (line chart, one series each). */
export function SalaryStatsLineChart({ groups }: { groups: Group[] }) {
  const data = groups.map((g) => ({
    label: enumLabel(g.group),
    min: g.minSalary,
    avg: g.avgSalary,
    max: g.maxSalary,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} width={70} tickFormatter={compactCurrency} />
        <Tooltip formatter={(value) => currency(Number(value))} />
        <Legend />
        <Line name="Min" dataKey="min" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} />
        <Line name="Avg" dataKey="avg" stroke="#3366ff" strokeWidth={2} dot={{ r: 3 }} />
        <Line name="Max" dataKey="max" stroke="#f97316" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
