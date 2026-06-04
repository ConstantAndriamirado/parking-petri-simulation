"use client"
import { FiPlay, FiPause, FiRotateCcw, FiSkipForward } from "react-icons/fi"

const SimulationControls = ({ isAutoMode, capacity, onStart, onPause, onRestart, onNext, onCapacityChange }) => {
  return (
    <div className="controls-section">
      <h3>Contrôles</h3>

      <div className="controls-buttons">
        {!isAutoMode ? (
          <button className="control-btn success" onClick={onStart}>
            <FiPlay />
            Démarrer Auto
          </button>
        ) : (
          <button className="control-btn" onClick={onPause}>
            <FiPause />
            Pause
          </button>
        )}

        <button className="control-btn" onClick={onNext} disabled={isAutoMode}>
          <FiSkipForward />
          Suivant
        </button>

        <button className="control-btn danger" onClick={onRestart}>
          <FiRotateCcw />
          Restart
        </button>
      </div>

      <div className="slider-container">
        <label htmlFor="capacity-slider">Capacité du parking: {capacity}</label>
        <input
          id="capacity-slider"
          type="range"
          min="5"
          max="20"
          value={capacity}
          onChange={(e) => onCapacityChange(Number.parseInt(e.target.value))}
          className="slider"
        />
      </div>
    </div>
  )
}

export default SimulationControls
