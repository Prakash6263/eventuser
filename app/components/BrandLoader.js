"use client";

import { CirclesWithBar } from "react-loader-spinner";

export default function BrandLoader({ size = 60, label = "", minHeight = "260px", fullScreen = false }) {
  const loader = (
    <div
      className="d-flex flex-column align-items-center justify-content-center"
      style={{
        minHeight: fullScreen ? "100dvh" : minHeight,
        gap: "12px",
        padding: "24px",
      }}
    >
      <CirclesWithBar
        height={String(size)}
        width={String(size)}
        color="#3e56f0"
        outerCircleColor="#3e56f0"
        innerCircleColor="#3e56f0"
        barColor="#3e56f0"
        ariaLabel="circles-with-bar-loading"
        visible={true}
      />
      {label ? (
        <p className="text-muted small fw-medium mb-0">{label}</p>
      ) : null}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
        {loader}
      </div>
    );
  }

  return loader;
}

