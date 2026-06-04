const StatsPanel = ({ state, capacity }) => {
  const occupiedSpots = state.parkingSpots.filter((spot) => spot?.occupied).length
  const saturationRate = Math.round((occupiedSpots / capacity) * 100)

  const averageStayTime =
    state.exitedVehicles.length > 0
      ? Math.round(
          state.exitedVehicles.reduce((sum, vehicle) => sum + vehicle.stayDuration, 0) /
            state.exitedVehicles.length /
            60,
        )
      : 0

  return (
    <div className="controls-section">
      <h3>Statistiques</h3>
      <div className="stats-panel">
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-value">{saturationRate}%</div>
            <div className="stat-label">Saturation</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{averageStayTime}min</div>
            <div className="stat-label">Temps moyen</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{state.queue.length}/3</div>
            <div className="stat-label">File d'attente</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{state.totalVehicles}</div>
            <div className="stat-label">Total véhicules</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StatsPanel
