import CountUp from 'react-countup';

const KPI_CHART_SRC = '/assets/newdesign/kpiChart.png';

/**
 * @param {'stacked' | 'inline'} variant — stacked: label/value/chart full-width (transaction page).
 *   inline: text left + sparkline right (report page reference).
 */
export default function LogisticsKpiCard({ title, amount, variant = 'stacked' }) {
    const numericAmount = parseFloat(amount) || 0;

    const valueBlock = (
        <p className="ltx-kpi-value">
            RM{' '}
            <CountUp
                start={0}
                end={numericAmount}
                duration={2}
                decimals={2}
                separator=","
                decimal="."
            />
        </p>
    );

    const spark = (
        <div className="ltx-kpi-spark-wrap" aria-hidden="true">
            <img
                src={KPI_CHART_SRC}
                alt=""
                className="ltx-kpi-spark-img"
                loading="lazy"
                decoding="async"
            />
        </div>
    );

    if (variant === 'inline') {
        return (
            <div className="ltx-kpi-card ltx-kpi-card--inline">
                <div className="ltx-kpi-main">
                    <p className="ltx-kpi-label">{title}</p>
                    {valueBlock}
                </div>
                {spark}
            </div>
        );
    }

    return (
        <div className="ltx-kpi-card">
            <p className="ltx-kpi-label">{title}</p>
            {valueBlock}
            {spark}
        </div>
    );
}
