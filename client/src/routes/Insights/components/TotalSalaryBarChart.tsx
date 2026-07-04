import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { enumLabel, type Group } from '../../../api/employees';
import { compactCurrency, currency } from '../format';

/** Total salary per group (bar chart). */
export function TotalSalaryBarChart({ groups }: { groups: Group[] }) {
  const data = groups.map((g) => ({ label: enumLabel(g.group), total: g.totalSalary }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} width={70} tickFormatter={compactCurrency} />
        <Tooltip formatter={(value) => currency(Number(value))} />
        <Bar name="Total salary" dataKey="total" fill="#3366ff" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
