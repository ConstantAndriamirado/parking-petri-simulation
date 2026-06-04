const SolutionPanel = ({ state, capacity }) => {
  const occupiedSpots = state.parkingSpots.filter((spot) => spot?.occupied).length
  const availableSpots = capacity - occupiedSpots
  const isFull = availableSpots === 0

  return (
    <div className="controls-section">
      <h3>Solution Intelligente</h3>
      <div className="solution-panel">
        <div className={`available-spots ${isFull ? "full" : "available"}`}>
          Places libres: {availableSpots}/{capacity}
        </div>
        <div className="queue-info">{isFull ? "Entrée bloquée - Parking complet" : "Entrée autorisée"}</div>
        {state.queue.length > 0 && <div className="queue-info">Véhicules en attente: {state.queue.length}</div>}
      </div>
    </div>
  )
}

export default SolutionPanel
