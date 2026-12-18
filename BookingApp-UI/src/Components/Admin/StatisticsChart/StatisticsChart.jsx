import MonthlyOrderStatistic from "../Charts/MonthlyOrderServiceChart/MonthlyOrderStatistic";
import OrderChart from "../Charts/OrderChart/OrderChart";
import RevenueChart from "../Charts/RevenueChart/RevenueChart";


export default function StatisticsChart() {
    return (
        <div className="bg-white shadow rounded-xl p-6">
            <RevenueChart />
            <OrderChart/>
            <MonthlyOrderStatistic/>
        </div>
    );
}
