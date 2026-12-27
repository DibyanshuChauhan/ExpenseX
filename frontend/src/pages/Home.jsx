/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import BudgetInput from "../components/home/BudgetInput";
import ExpenseForm from "../components/home/ExpenseForm";
import ExpenseList from "../components/home/ExpenseList";
import ChartSection from "../components/home/ChartSection";
import SummarySection from "../components/home/SummarySection";
import ReportDownload from "../components/home/ReportDownload";
import Footer from "../components/shared/Footer";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { 
    FaWallet, 
    FaArrowTrendDown, 
    FaArrowTrendUp, 
    FaRotateLeft, 
    FaShieldHeart, 
    FaCircleExclamation 
} from "react-icons/fa6";
import { FiTrendingUp } from "react-icons/fi";
import { api } from "../services/api";

const Home = ({ currentUser }) => {
    const username = currentUser?.username || "default_user";

    const [expenses, setExpenses] = useState([]);
    const [budget, setBudget] = useState("");
    const [viewType, setViewType] = useState("monthly");

    useEffect(() => {
        if (currentUser?.username) {
            api.expenses
                .getByUser(currentUser.username)
                .then((res) => {
                    if (res.success && Array.isArray(res.expenses)) {
                        setExpenses(res.expenses);
                    }
                })
                .catch((err) => console.error("Error loading expenses:", err));

            api.expenses
                .getBudget(currentUser.username)
                .then((res) => {
                    if (res.success && res.budget !== undefined) {
                        setBudget(res.budget);
                    }
                })
                .catch((err) => console.error("Error loading budget:", err));
        } else {
            setExpenses([]);
            setBudget("");
        }
    }, [currentUser]);

    const addExpense = async (expense) => {
        if (!currentUser) {
            toast.error("Please log in to add an expense!", { ...toastOptions });
            return;
        }

        if (!expense.amount || !expense.category || !expense.date || !expense.description) {
            toast.error("Please fill all fields before adding an expense!", { ...toastOptions });
            return;
        }

        try {
            const formattedDate = expense.date instanceof Date ? expense.date.toISOString() : new Date(expense.date).toISOString();
            const res = await api.expenses.add({
                ...expense,
                date: formattedDate,
                username: currentUser.username,
            });

            if (res.success && res.expense) {
                const updatedExpenses = [...expenses, res.expense];
                setExpenses(updatedExpenses);

                const totalSpent = updatedExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
                const currentBudget = budget !== "" ? parseFloat(budget) : 0;
                if (currentBudget > 0 && totalSpent > currentBudget) {
                    toast.warning("Warning: You are exceeding your budget!", { ...toastOptions });
                }

                toast.success(res.message || "Expense added successfully!", { ...toastOptions });
            }
        } catch (err) {
            toast.error(err.message || "Failed to add expense!", { ...toastOptions });
        }
    };

    const resetExpenses = () => {
        if (!currentUser) {
            toast.error("Please log in to reset expenses!", { ...toastOptions });
            return;
        }

        toast.warn(
            <div>
                <p className="font-semibold text-white mb-1">Confirm Reset All Expenses</p>
                <p className="text-xs text-slate-300">Are you sure you want to permanently clear all your recorded expenses? This cannot be undone.</p>
                <div className="mt-3 flex justify-end space-x-2">
                    <button
                        onClick={async () => {
                            toast.dismiss();
                            try {
                                const res = await api.expenses.reset(currentUser.username);
                                if (res.success) {
                                    setExpenses([]);
                                    toast.success(res.message || "All expenses reset successfully!", { ...toastOptions });
                                }
                            } catch (err) {
                                toast.error(err.message || "Failed to reset expenses!", { ...toastOptions });
                            }
                        }}
                        className="bg-rose-600 hover:bg-rose-700 text-white text-xs px-3 py-1.5 rounded-lg font-semibold transition-all shadow-md"
                    >
                        Yes, Reset
                    </button>
                    <button
                        onClick={() => toast.dismiss()}
                        className="bg-slate-700 hover:bg-slate-600 text-white text-xs px-3 py-1.5 rounded-lg font-semibold transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </div>,
            {
                position: "top-right",
                autoClose: false,
                closeOnClick: false,
                draggable: false,
                theme: "dark",
                className: "navbar-poppins",
            }
        );
    };

    const getChartData = () => {
        const data = {};
        const currentBudget = budget !== "" ? parseFloat(budget) : 0;
        const totalSpent = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
        const remainingBudget = currentBudget - totalSpent;

        expenses.forEach((exp) => {
            const date = new Date(exp.date);
            const key = viewType === "monthly"
                ? date.toLocaleString("default", { month: "short" })
                : `W${Math.ceil((date.getDate()) / 7)}`;
            data[key] = (data[key] || 0) + parseFloat(exp.amount);
        });

        return {
            labels: Object.keys(data).length > 0 ? Object.keys(data) : ["No Data"],
            datasets: [
                {
                    label: "Expenses (â‚¹)",
                    data: Object.values(data).length > 0 ? Object.values(data) : [0],
                },
                {
                    label: "Budget (â‚¹)",
                    data: Object.keys(data).map(() => currentBudget),
                },
                {
                    label: "Remaining (â‚¹)",
                    data: Object.keys(data).map(() => (remainingBudget > 0 ? remainingBudget : 0)),
                },
            ],
        };
    };

    const getCategorySummary = () => {
        const summary = {};
        expenses.forEach((exp) => {
            summary[exp.category] = (summary[exp.category] || 0) + parseFloat(exp.amount);
        });
        return summary;
    };

    const handleBudgetChange = async (e) => {
        if (!currentUser) {
            toast.error("Please log in to set a budget!", { ...toastOptions });
            return;
        }
        const value = e.target.value;
        let targetBudget = "";
        if (value === "") {
            targetBudget = "";
            setBudget("");
        } else {
            const numValue = parseFloat(value) || 0;
            if (numValue < 0) {
                toast.error("Budget cannot be negative! Setting to 0.", { ...toastOptions });
                targetBudget = 0;
                setBudget(0);
            } else {
                targetBudget = numValue;
                setBudget(numValue);
            }
        }

        try {
            await api.expenses.setBudget(currentUser.username, targetBudget);
        } catch (err) {
            console.error("Failed to update budget on server:", err);
        }
    };

    const totalSpent = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const currentBudget = budget !== "" ? parseFloat(budget) : 0;
    const remainingBudget = currentBudget - totalSpent;
    const isOverBudget = currentBudget > 0 && totalSpent > currentBudget;
    const spentPercent = currentBudget > 0 ? Math.round((totalSpent / currentBudget) * 100) : 0;

    const downloadReport = () => {
        if (!currentUser) {
            toast.error("Please log in to download a report!", { ...toastOptions });
            return;
        }
        const currentDate = new Date().toLocaleDateString();
        const header = ["Date,Description,Category,Amount (â‚¹),Budget Set (â‚¹),Total Spent (â‚¹),Remaining Budget (â‚¹)"];
        const categorySummary = getCategorySummary();
        const summaryRows = Object.entries(categorySummary).map(([category, amount]) =>
            `,,${category},${amount},,,`
        );
        const dataRows = expenses.map((exp) =>
            `${new Date(exp.date).toLocaleDateString()},${exp.description},${exp.category},${exp.amount},${currentBudget},${totalSpent},${remainingBudget > 0 ? remainingBudget : 0}`
        );
        const csvContent = [
            ...header,
            ...dataRows,
            ...summaryRows,
            `,,Total Budget,${currentBudget},,,`,
            `,,Total Spent,${totalSpent},,,`,
            `,,Remaining Budget,${remainingBudget > 0 ? remainingBudget : 0},,,`
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `Expense_Report_${viewType}_${username}_${currentDate}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);

        toast.success(`Downloaded ${viewType} expense report for ${username}!`, { ...toastOptions });
    };

    const toastOptions = {
        position: "top-right",
        autoClose: 3000,
        theme: "dark",
        className: "navbar-poppins",
    };

    return (
        <div className="flex-1 flex flex-col min-h-screen bg-[#f4f3ee] text-[#202a24] transition-colors duration-300 dark:bg-[#101512] dark:text-slate-100">
            <main className="container mx-auto w-full px-4 py-8 flex-1 max-w-7xl sm:px-6 lg:px-8 lg:py-10">
                {/* Dashboard Hero Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6f7d73] dark:text-[#a1aaa4]">Expense overview</span>
                        </div>
                        <h1 className="mt-2 font-serif text-3xl tracking-tight text-[#1e2823] dark:text-[#f3f4ef] sm:text-4xl">
                            Your money, at a glance<span className="text-[#879d4e]">.</span>
                        </h1>
                        <p className="mt-2 text-sm text-[#737b75] dark:text-[#a1aaa4]">
                            Welcome back, {currentUser?.username || "Guest"}. Hereâ€™s where things stand.
                        </p>
                    </div>

                    {/* Quick Reset Action */}
                    {currentUser && expenses.length > 0 && (
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={resetExpenses}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-xs font-bold shadow-sm transition-all self-start md:self-auto cursor-pointer"
                        >
                            <FaRotateLeft size={13} />
                            <span>Reset All Expenses</span>
                        </motion.button>
                    )}
                </div>

                <div className="mb-8 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#deded7] bg-[#deded7] sm:grid-cols-3 dark:border-white/10 dark:bg-white/10">
                    <div className="bg-white p-5 dark:bg-[#151a17]">
                        <p className="text-xs text-[#737b75] dark:text-[#a1aaa4]">Monthly budget</p>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-[#1e2823] dark:text-white">₹{currentBudget.toLocaleString()}</p>
                        <p className="mt-1 text-xs text-[#87918a]">{currentBudget > 0 ? "Your spending limit" : "Set a limit to track your pace"}</p>
                    </div>
                    <div className="bg-white p-5 dark:bg-[#151a17]">
                        <p className="text-xs text-[#737b75] dark:text-[#a1aaa4]">Spent so far</p>
                        <p className="mt-2 text-2xl font-semibold tracking-tight text-[#1e2823] dark:text-white">₹{totalSpent.toLocaleString()}</p>
                        <p className="mt-1 text-xs text-[#87918a]">{expenses.length} {expenses.length === 1 ? "expense recorded" : "expenses recorded"}</p>
                    </div>
                    <div className="bg-white p-5 dark:bg-[#151a17]">
                        <p className="text-xs text-[#737b75] dark:text-[#a1aaa4]">Still available</p>
                        <p className={`mt-2 text-2xl font-semibold tracking-tight ${isOverBudget ? "text-[#a44848] dark:text-rose-300" : "text-[#315c45] dark:text-[#c9dc8b]"}`}>₹{(remainingBudget > 0 ? remainingBudget : 0).toLocaleString()}</p>
                        <p className="mt-1 text-xs text-[#87918a]">{isOverBudget ? `Over budget by ₹${(totalSpent - currentBudget).toLocaleString()}` : currentBudget > 0 ? `${Math.max(0, 100 - spentPercent)}% of your budget remains` : "Add a budget to see what remains"}</p>
                    </div>
                </div>
                {/* Primary Bento Layout */}
                <div className="space-y-6">
                    {/* Row 1: Add Expense Form & Budget Controls */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Transaction Composer Form */}
                        <div className="lg:col-span-7">
                            <ExpenseForm addExpense={addExpense} disabled={!currentUser} />
                        </div>

                        {/* Budget Configuration & Export Toolbar */}
                        <div className="lg:col-span-5 space-y-6">
                            <BudgetInput
                                budget={budget}
                                handleBudgetChange={handleBudgetChange}
                                currentBudget={currentBudget}
                                totalSpent={totalSpent}
                                remainingBudget={remainingBudget}
                                disabled={!currentUser}
                            />
                            <ReportDownload
                                viewType={viewType}
                                setViewType={setViewType}
                                downloadReport={downloadReport}
                                disabled={!currentUser}
                            />
                        </div>
                    </div>

                    {/* Row 2: Analytics & Category Allocation */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Interactive Trends Chart */}
                        <div className="lg:col-span-7">
                            <ChartSection viewType={viewType} getChartData={getChartData} />
                        </div>

                        {/* Category Summary Allocation */}
                        <div className="lg:col-span-5">
                            <SummarySection getCategorySummary={getCategorySummary} />
                        </div>
                    </div>

                    {/* Row 3: Full-width Transaction History with Search */}
                    <div>
                        <ExpenseList expenses={expenses} />
                    </div>
                </div>
            </main>

            {/* Premium Footer with 12hr AM/PM labeled time */}
            <Footer currentUser={currentUser} />
        </div>
    );
};

export default Home;

