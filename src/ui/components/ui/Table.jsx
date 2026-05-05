import React from "react";

const Table = ({ columns = [], data = [], renderActions, striped = true }) => (
    <div className="overflow-x-auto">
        <table className="min-w-full">
            <thead>
                <tr className="bg-gray-light text-navy">
                    {columns.map((col) => (
                        <th key={col.key} className="py-3 px-4 text-left font-semibold">{col.label}</th>
                    ))}
                    {renderActions && <th className="py-3 px-4 text-center">Actions</th>}
                </tr>
            </thead>
            <tbody>
                {data.length === 0 ? (
                    <tr>
                        <td colSpan={columns.length + (renderActions ? 1 : 0)} className="text-center py-8 text-gray-dark">No data available.</td>
                    </tr>
                ) : (
                    data.map((row, idx) => (
                        <tr
                            key={row._id || idx}
                            className={`border-b border-gray last:border-0 ${striped && idx % 2 === 1 ? "bg-gray-light" : ""} hover:bg-gray/30 transition`}
                        >
                            {columns.map((col) => (
                                <td key={col.key} className="py-3 px-4">{row[col.key]}</td>
                            ))}
                            {renderActions && (
                                <td className="py-3 px-4 flex gap-2 justify-center">{renderActions(row)}</td>
                            )}
                        </tr>
                    ))
                )}
            </tbody>
        </table>
    </div>
);

export default Table;
