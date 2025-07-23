
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement);

export default function PnLChart({ pnlData }) {
  const data = {
    labels: pnlData.map(entry => entry.event_name),
    datasets: [
      {
        label: 'Revenue',
        data: pnlData.map(e => e.revenue),
        borderColor: '#10B981',
        tension: 0.4
      },
      {
        label: 'Expenses',
        data: pnlData.map(e => e.expenses),
        borderColor: '#EF4444',
        tension: 0.4
      }
    ]
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-2">P&L Trends</h3>
      <Line data={data} />
    </div>
  );
}
