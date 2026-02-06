function App() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-text-primary">
          Virtual Office
        </h1>
        <p className="text-lg text-text-secondary">
          AIOS Agent Visualization - Coming Soon
        </p>
        <div className="flex gap-4 justify-center">
          <div className="w-12 h-12 rounded-full bg-agent-dev animate-pulse" />
          <div className="w-12 h-12 rounded-full bg-agent-qa animate-pulse delay-100" />
          <div className="w-12 h-12 rounded-full bg-agent-pm animate-pulse delay-200" />
        </div>
      </div>
    </div>
  );
}

export default App;
