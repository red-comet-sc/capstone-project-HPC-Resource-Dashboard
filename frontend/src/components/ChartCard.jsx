import React, { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { TrendingUp, TrendingDown, AlertCircle, Info } from 'lucide-react';

/**
* ChartCard Component
* A reusable chart card component used to display resource usage such as CPU and memory.
*
* @param {Object} props
* @param {string} props.title - Card title
* @param {string} props.subtitle - Subtitle/status description
* @param {string} props.statusType - Status type: 'success', 'warning', 'danger', 'info'
* @param {Array} props.data - Chart data array
* @param {string} props.chartType - Chart type: 'bar', 'line', 'area'
* @param {Object} props.footer - Footer information
* @param {string} props.footer.label - Footer label
* @param {string} props.footer.value - Footer value
* @param {string} props.footer.description - Footer description
* @param {Function} props.onViewDetails - View details callback
* @param {string} props.detailsLink - details page route (used when onViewDetails is not provided)
* @param {string} props.className - Additional CSS class name
*/
const ChartCard = ({
  title = '',
  subtitle = '',
  statusType = 'info',
  data = [],
  chartType = 'bar',
  footer = null,
  onViewDetails = null,
  detailsLink = null,
  className = ''
}) => {
  const canvasRef = useRef(null);

  //Style configuration corresponding to the state type
  const statusStyles = {
    success: {
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      chartColor: '#10b981'
    },
    warning: {
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      chartColor: '#f59e0b'
    },
    danger: {
      textColor: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      chartColor: '#ef4444'
    },
    info: {
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      chartColor: '#3b82f6'
    }
  };

  const currentStyle = statusStyles[statusType] || statusStyles.info;

  // Draw the chart
  useEffect(() => {
    if (!canvasRef.current || !data || data.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear the canvas
    ctx.clearRect(0, 0, width, height);

    // Calculate the maximum value of the data
    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);
    const range = maxValue - minValue || 1;

    // Draw a histogram
    if (chartType === 'bar') {
      const barWidth = width / data.length;
      
      data.forEach((value, index) => {
        const barHeight = ((value - minValue) / range) * height * 0.8;
        const x = index * barWidth;
        const y = height - barHeight;

        // Draw the background column
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(x + barWidth * 0.1, 0, barWidth * 0.8, height);

        // Draw data columns
        ctx.fillStyle = currentStyle.chartColor;
        ctx.fillRect(x + barWidth * 0.1, y, barWidth * 0.8, barHeight);
      });
    }

    // Draw a line chart
    if (chartType === 'line' || chartType === 'area') {
      const pointSpacing = width / (data.length - 1 || 1);
      
      ctx.beginPath();
      
      data.forEach((value, index) => {
        const x = index * pointSpacing;
        const y = height - ((value - minValue) / range) * height * 0.8;
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      // Draw area fill
      if (chartType === 'area') {
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = currentStyle.chartColor + '40'; // Add transparency
        ctx.fill();
      }

      // Draw the line
      ctx.strokeStyle = currentStyle.chartColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw data points
      data.forEach((value, index) => {
        const x = index * pointSpacing;
        const y = height - ((value - minValue) / range) * height * 0.8;
        
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, 2 * Math.PI);
        ctx.fillStyle = currentStyle.chartColor;
        ctx.fill();
      });
    }
  }, [data, chartType, currentStyle.chartColor]);

  return (
    <div className={`chart-card ${className}`}>
      {/* Card header */}
      <div className="chart-card-header">
        <div className="chart-card-header-content">
          <h3 className="chart-card-title">{title}</h3>
          {subtitle && (
            <p className={`chart-card-subtitle ${currentStyle.textColor}`}>
              {subtitle}
            </p>
          )}
        </div>
        
        {/* Status indicator */}
        {statusType !== 'info' && (
          <div className={`chart-card-status-badge ${currentStyle.bgColor} ${currentStyle.textColor}`}>
            {statusType === 'success' && <TrendingUp size={16} />}
            {statusType === 'warning' && <AlertCircle size={16} />}
            {statusType === 'danger' && <TrendingDown size={16} />}
          </div>
        )}
      </div>

      {/* Chart area */}
      <div className="chart-card-body">
        {data && data.length > 0 ? (
          <canvas
            ref={canvasRef}
            width={600}
            height={200}
            className="chart-card-canvas"
          />
        ) : (
          <div className="chart-card-empty">
            <Info size={24} className="text-gray-400" />
            <p className="text-gray-500 text-sm mt-2">No data available</p>
          </div>
        )}
      </div>

      {/* Bottom information */}
      {footer && (
        <div className="chart-card-footer">
          <div className="chart-card-footer-content">
            <div className="chart-card-footer-stat">
              <span className="chart-card-footer-label">{footer.label}</span>
              <span className="chart-card-footer-value">{footer.value}</span>
            </div>
            {footer.description && (
              <p className="chart-card-footer-description">
                {footer.description}
              </p>
            )}
          </div>
          
          {onViewDetails && (
            <button
              onClick={onViewDetails}
              className="chart-card-details-btn"
            >
              View Details
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// Preset chart card variants
export const CPUChartCard = ({ cpuData, efficiency, description, onViewDetails }) => {
  const statusType = efficiency < 30 ? 'danger' : efficiency < 60 ? 'warning' : 'success';
  
  return (
    <ChartCard
      title="CPU Usage OverTime"
      subtitle={
        efficiency < 30 
          ? 'Severely Under-utilized' 
          : efficiency < 60 
            ? 'Under-utilized' 
            : 'Well Optimized'
      }
      statusType={statusType}
      data={cpuData}
      chartType="bar"
      footer={{
        label: 'CPU Efficiency',
        value: `${efficiency}%`,
        description: description || `${Math.round(100 - efficiency)}% cores were idle throughout execution`
      }}
      onViewDetails={onViewDetails}
    />
  );
};

export const MemoryChartCard = ({ memoryData, efficiency, description, onViewDetails }) => {
  const statusType = efficiency < 30 ? 'danger' : efficiency < 60 ? 'warning' : 'success';
  
  return (
    <ChartCard
      title="Memory Usage OverTime"
      subtitle={
        efficiency < 30 
          ? 'Major Over-Allocation' 
          : efficiency < 60 
            ? 'Over-Allocated' 
            : 'Well Optimized'
      }
      statusType={statusType}
      data={memoryData}
      chartType="area"
      footer={{
        label: 'Memory Efficiency',
        value: `${efficiency}%`,
        description: description || `Requested ${Math.round(100 / efficiency)}x more memory than actually used`
      }}
      onViewDetails={onViewDetails}
    />
  );
};

export default ChartCard;