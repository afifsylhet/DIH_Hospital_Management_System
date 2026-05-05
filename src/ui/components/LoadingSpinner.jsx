import React from "react";

const sizeMap = {
    sm: "h-4 w-4 border-2",
    md: "h-6 w-6 border-4",
    lg: "h-10 w-10 border-4",
};

const LoadingSpinner = ({ size = "md" }) => (
    <span
        className={`inline-block animate-spin rounded-full border-t-lightblue border-lightblue-dark ${sizeMap[size] || sizeMap.md}`}
        role="status"
    />
);

export default LoadingSpinner;
