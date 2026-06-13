import React from "react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 max-w-md mx-auto">
      <div className="w-full">
        <div className="text-center mb-8">
          {/* App branding */}
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-3xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #4DB6AC, #26A69A)' }}>
              <span className="text-3xl">💸</span>
            </div>
          </div>
          <p className="text-xs font-medium text-primary uppercase tracking-widest mb-3">CalmSpend AI</p>
          <h1 className="text-2xl font-heading font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-1.5 text-sm">{subtitle}</p>}
        </div>
        <div className="bg-card rounded-3xl shadow-sm border border-border p-6">
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm text-muted-foreground mt-5">{footer}</p>
        )}
      </div>
    </div>
  );
}