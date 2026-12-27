import React from "react";

const SummarySection = ({ getCategorySummary }) => {
    const summary = getCategorySummary ? getCategorySummary() : {};
    const entries = Object.entries(summary).sort((a, b) => Number(b[1]) - Number(a[1]));
    const total = entries.reduce((sum, [, amount]) => sum + (Number(amount) || 0), 0);

    return (
        <section className="h-full rounded-xl border border-[#deded7] bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#151a17] sm:p-6">
            <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                    <h3 className="text-base font-semibold text-[#1e2823] dark:text-white">Spending by category</h3>
                    <p className="mt-1 text-xs text-[#737b75] dark:text-[#a1aaa4]">A simple breakdown of your expenses</p>
                </div>
                {entries.length > 0 && <span className="text-xs text-[#737b75] dark:text-[#a1aaa4]">{entries.length} {entries.length === 1 ? "category" : "categories"}</span>}
            </div>

            {entries.length ? (
                <div className="space-y-4">
                    {entries.map(([category, amount]) => {
                        const numericAmount = Number(amount) || 0;
                        const percent = total ? Math.round((numericAmount / total) * 100) : 0;
                        return (
                            <div key={category}>
                                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                                    <span className="truncate text-[#38433c] dark:text-[#d7ddd8]">{category}</span>
                                    <span className="shrink-0 font-medium text-[#1e2823] dark:text-white">₹{numericAmount.toLocaleString()} <span className="ml-1 text-xs font-normal text-[#87918a]">{percent}%</span></span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-[#e9ebe5] dark:bg-white/10">
                                    <div className="h-full rounded-full bg-[#81964d]" style={{ width: `${percent}%` }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="rounded-lg border border-dashed border-[#d9ddd7] px-4 py-8 text-center dark:border-white/15">
                    <p className="text-sm font-medium text-[#4a554e] dark:text-[#d7ddd8]">No spending to break down yet</p>
                    <p className="mt-1 text-xs text-[#87918a]">Add an expense and its category will appear here.</p>
                </div>
            )}
        </section>
    );
};

export default SummarySection;
