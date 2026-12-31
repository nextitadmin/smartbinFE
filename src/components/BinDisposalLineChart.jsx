// components/BinDisposalLineChart.jsx

import {
    Chart as ChartJS,
    LineElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    LineElement,
    CategoryScale,
    LinearScale,
    PointElement,
    Tooltip,
    Legend,
    Filler
);

const DEFAULT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getNiceMax = (maxCount) => {
    if (maxCount <= 0) return 5;
    const padded = Math.ceil(maxCount * 1.25);
    if (padded <= 5) return 5;
    if (padded <= 10) return 10;
    const step = padded <= 50 ? 10 : padded <= 100 ? 20 : 10 ** Math.floor(Math.log10(padded));
    return Math.ceil(padded / step) * step;
};

const BinDisposalLineChart = ({ data = [], year, totalDisposals }) => {
    const points = Array.isArray(data) && data.length > 0
        ? data
        : DEFAULT_MONTHS.map((month) => ({ month, count: 0, wasteCount: 0, totalWeight: 0 }));

    const labels = points.map((item) => item.month);
    const counts = points.map((item) => Number(item.wasteCount ?? item.count ?? 0));
    const weights = points.map((item) => Number(item.totalWeight ?? 0));
    const maxCount = Math.max(0, ...counts);
    const yMax = getNiceMax(maxCount);
    const disposalTotal = totalDisposals ?? counts.reduce((sum, value) => sum + value, 0);

    const chartData = {
        labels,
        datasets: [
            {
                label: 'Bin Disposals',
                data: counts,
                fill: true,
                tension: 0.35,
                borderColor: '#ff8e1e',
                backgroundColor: 'rgba(255, 142, 30, 0.12)',
                pointBackgroundColor: '#ff8e1e',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                align: 'end',
                labels: {
                    color: '#333',
                    font: { size: 12 },
                    boxWidth: 12,
                },
            },
            tooltip: {
                callbacks: {
                    afterLabel: (context) => {
                        const weight = weights[context.dataIndex];
                        return `Weight: ${weight}`;
                    },
                },
            },
        },
        scales: {
            x: {
                ticks: { color: '#555' },
                grid: { display: false },
            },
            y: {
                min: 0,
                max: yMax,
                ticks: {
                    stepSize: yMax / 5,
                    color: '#555',
                    precision: 0,
                },
                grid: { color: '#e4e4e7' },
                beginAtZero: true,
            },
        },
    };

    return (
        <div className="w-full">
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-zinc-700">Bin Disposals Over Time</h2>
                <p className="text-sm text-zinc-500 mt-1">
                    {year ? `${year} · ` : ''}
                    {`${disposalTotal} ${disposalTotal === 1 ? 'disposal' : 'disposals'}`}
                </p>
            </div>
            <div className="relative w-full h-64 sm:h-72 lg:h-80">
                <Line data={chartData} options={options} />
            </div>
        </div>
    );
};

export default BinDisposalLineChart;
