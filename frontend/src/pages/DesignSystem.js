import React from 'react';

const ColorSwatch = ({ name, colorClass, variable }) => (
  <div className="flex flex-col space-y-2">
    <div className={`h-24 w-full rounded-lg shadow-sm border border-border ${colorClass}`}></div>
    <div className="space-y-1">
      <p className="font-semibold text-sm">{name}</p>
      <p className="text-xs text-muted-foreground font-mono">{variable}</p>
    </div>
  </div>
);

const DesignSystem = () => {
  return (
    <div className="min-h-screen bg-background p-8 font-sans text-foreground">
      <header className="mb-12 border-b border-border pb-6">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Design System</h1>
        <p className="text-muted-foreground text-lg">
          Tailwind CSS v4-ready tokens • OKLCH-inspired HSL • Sports Semantics
        </p>
      </header>

      {/* 1. Color Palettes */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="h-6 w-1 bg-primary rounded-full"></span>
          Brand Colors
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-8">
          <ColorSwatch name="Primary" colorClass="bg-primary" variable="--primary" />
          <ColorSwatch name="Secondary" colorClass="bg-secondary" variable="--secondary" />
          <ColorSwatch name="Accent" colorClass="bg-accent" variable="--accent" />
          <ColorSwatch name="Destructive" colorClass="bg-destructive" variable="--destructive" />
          <ColorSwatch name="Muted" colorClass="bg-muted" variable="--muted" />
          <ColorSwatch name="Border" colorClass="bg-border" variable="--border" />
        </div>

        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="h-6 w-1 bg-sport-pitch rounded-full"></span>
          Sports Semantics
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-8">
          <ColorSwatch name="Pitch Green" colorClass="bg-sport-pitch" variable="--sport-pitch" />
          <ColorSwatch name="Win" colorClass="bg-sport-win" variable="--sport-win" />
          <ColorSwatch name="Draw" colorClass="bg-sport-draw" variable="--sport-draw" />
          <ColorSwatch name="Loss" colorClass="bg-sport-loss" variable="--sport-loss" />
          <ColorSwatch name="Yellow Card" colorClass="bg-sport-yellow" variable="--sport-yellow" />
          <ColorSwatch name="Red Card" colorClass="bg-sport-red" variable="--sport-red" />
        </div>

        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="h-6 w-1 bg-chart-1 rounded-full"></span>
          Data Visualization
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <ColorSwatch name="Chart 1" colorClass="bg-chart-1" variable="--chart-1" />
          <ColorSwatch name="Chart 2" colorClass="bg-chart-2" variable="--chart-2" />
          <ColorSwatch name="Chart 3" colorClass="bg-chart-3" variable="--chart-3" />
          <ColorSwatch name="Chart 4" colorClass="bg-chart-4" variable="--chart-4" />
          <ColorSwatch name="Chart 5" colorClass="bg-chart-5" variable="--chart-5" />
        </div>
      </section>

      {/* 2. Typography */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="h-6 w-1 bg-foreground rounded-full"></span>
          Typography
        </h2>
        <div className="space-y-6 border border-border rounded-xl p-8 bg-card shadow-sm">
          <div className="border-b border-border pb-4">
            <h1 className="text-5xl font-bold tracking-tight mb-2">Heading 1</h1>
            <p className="text-muted-foreground font-mono text-sm">text-5xl font-bold tracking-tight</p>
          </div>
          <div className="border-b border-border pb-4">
            <h2 className="text-4xl font-bold tracking-tight mb-2">Heading 2</h2>
            <p className="text-muted-foreground font-mono text-sm">text-4xl font-bold tracking-tight</p>
          </div>
          <div className="border-b border-border pb-4">
            <h3 className="text-3xl font-bold tracking-tight mb-2">Heading 3</h3>
            <p className="text-muted-foreground font-mono text-sm">text-3xl font-bold tracking-tight</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            <div>
              <p className="text-lg leading-7 mb-2">
                This is lead paragraph text. It stands out and is typically used for introductions.
                The font is Inter, providing excellent readability at all sizes.
              </p>
              <p className="text-muted-foreground font-mono text-sm">text-lg leading-7</p>
            </div>
            <div>
              <p className="leading-7 mb-2">
                This is standard body text. Used for main content areas. Colors use the <code>foreground</code> variable
                for optimal contrast in both light and dark modes.
              </p>
              <p className="text-muted-foreground font-mono text-sm">text-base leading-7</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Components */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="h-6 w-1 bg-secondary rounded-full"></span>
          Components
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Cards */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Cards</h3>
            
            {/* Standard Card */}
            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
              <div className="p-6">
                <h3 className="font-semibold leading-none tracking-tight mb-2">Team Registration</h3>
                <p className="text-sm text-muted-foreground mb-4">Manage new team applications for the season.</p>
                <div className="flex gap-2">
                  <span className="inline-flex items-center rounded-full border border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                    New
                  </span>
                  <span className="inline-flex items-center rounded-full border border-border text-foreground px-2.5 py-0.5 text-xs font-semibold transition-colors">
                    Pending
                  </span>
                </div>
              </div>
            </div>

            {/* Metric Card */}
            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary"></div>
              <div className="p-6">
                <p className="text-sm font-medium text-muted-foreground">TOTAL REVENUE</p>
                <div className="flex items-baseline gap-2 mt-2">
                  <h3 className="text-3xl font-bold tracking-tight">ZK 45,231</h3>
                  <span className="text-xs font-medium text-sport-win bg-sport-win/10 px-2 py-0.5 rounded-full">
                    +20.1%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Buttons & Inputs */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Interactive</h3>
            
            <div className="flex flex-wrap gap-4 p-6 border border-border rounded-xl bg-card">
              <button className="inline-flex items-center justify-center rounded-md text-sm font-medium whitespace-nowrap ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
                Primary Button
              </button>
              <button className="inline-flex items-center justify-center rounded-md text-sm font-medium whitespace-nowrap ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-secondary/80 h-10 px-4 py-2">
                Secondary
              </button>
              <button className="inline-flex items-center justify-center rounded-md text-sm font-medium whitespace-nowrap ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
                Outline
              </button>
              <button className="inline-flex items-center justify-center rounded-md text-sm font-medium whitespace-nowrap ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-destructive text-destructive-foreground hover:bg-destructive/90 h-10 px-4 py-2">
                Destructive
              </button>
            </div>

            <div className="space-y-4 p-6 border border-border rounded-xl bg-card">
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Email
                </label>
                <input 
                  type="email" 
                  placeholder="admin@league.com"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};

export default DesignSystem;
