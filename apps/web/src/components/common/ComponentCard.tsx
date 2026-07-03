import React from "react";

interface ComponentCardProps {
  title: string;
  children: React.ReactNode;
  className?: string; // Additional custom classes for styling
  desc?: string; // Description text
}

const ComponentCard: React.FC<ComponentCardProps> = ({
  title,
  children,
  className = "",
  desc = "",
}) => {
  return (
    <div
      className={`divey-component-card ${className}`}
    >
      {/* Card Header */}
      <div className="divey-component-card-header px-6 py-5">
        <h3 className="divey-component-card-title text-base">
          {title}
        </h3>
        {desc && (
          <p className="mt-1 text-sm text-[var(--app-text-secondary)]">
            {desc}
          </p>
        )}
      </div>

      {/* Card Body */}
      <div className="divey-component-card-body p-4 sm:p-6">
        <div className="space-y-6">{children}</div>
      </div>
    </div>
  );
};

export default ComponentCard;
