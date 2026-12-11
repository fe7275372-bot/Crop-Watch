import { useEffect, useRef } from 'react';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler,
  type ChartConfiguration,
} from 'chart.js';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler
);

interface ChartCanvasProps {
  type: 'line' | 'bar';
  labels: string[];
  datasets: ChartConfiguration<'line' | 'bar'>['data']['datasets'];
  height?: number;
  yPrefix?: string;
}

export function ChartCanvas({
  type,
  labels,
  datasets,
  height = 280,
  yPrefix = '₱',
}: ChartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(canvas, {
      type,
      data: {
        labels,
        datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              usePointStyle: true,
              color: '#3C3C3C',
              font: {
                family: 'Plus Jakarta Sans, sans-serif',
                size: 12,
              },
            },
          },
          tooltip: {
            backgroundColor: '#1B5E20',
            titleColor: '#FFFFFF',
            bodyColor: '#F5F7F2',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label(ctx) {
                const val = typeof ctx.parsed.y === 'number' ? ctx.parsed.y : 0;
                return `${ctx.dataset.label || 'Price'}: ${yPrefix}${val.toFixed(2)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            ticks: {
              color: '#525252',
              font: {
                family: 'Plus Jakarta Sans, sans-serif',
                size: 11,
              },
            },
          },
          y: {
            beginAtZero: false,
            grid: {
              color: 'rgba(60, 60, 60, 0.08)',
            },
            ticks: {
              color: '#525252',
              font: {
                family: 'JetBrains Mono, monospace',
                size: 11,
              },
              callback(value) {
                return `${yPrefix}${value}`;
              },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [type, labels, datasets, yPrefix]);

  return (
    <div style={{ height }} className="relative w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}
