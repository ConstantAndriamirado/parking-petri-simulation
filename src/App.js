"use client"

import { useState, useEffect, useReducer, useCallback } from "react"
import { FiSun, FiMoon } from "react-icons/fi"
import PetriGraph from "./components/PetriGraph"
import SimulationControls from "./components/SimulationControls"
import StatsPanel from "./components/StatsPanel"
import SolutionPanel from "./components/SolutionPanel"
import { simulationReducer, initialState } from "./utils/simulationReducer"
import "./index.css"

function App() {
  const [theme, setTheme] = useState("light")
  const [activeTab, setActiveTab] = useState("problem")
  const [state, dispatch] = useReducer(simulationReducer, initialState)
  const [isAutoMode, setIsAutoMode] = useState(false)
  const [capacity, setCapacity] = useState(10)

  // Theme management
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"))
  }

  // Auto mode simulation
  useEffect(() => {
    if (!isAutoMode) return

    const interval = setInterval(() => {
      // Random entry attempt (every 10-30 seconds)
      if (Math.random() < 0.3) {
        dispatch({ type: "ATTEMPT_ENTRY", mode: activeTab, capacity })
      }

      // Random exit (vehicles leave after 1-5 minutes)
      dispatch({ type: "PROCESS_EXITS" })
    }, 1000)

    return () => clearInterval(interval)
  }, [isAutoMode, activeTab, capacity])

  // Vehicle timers
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: "UPDATE_TIMERS" })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const handleStart = useCallback(() => {
    setIsAutoMode(true)
  }, [])

  const handlePause = useCallback(() => {
    setIsAutoMode(false)
  }, [])

  const handleRestart = useCallback(() => {
    setIsAutoMode(false)
    dispatch({ type: "RESTART", capacity })
  }, [capacity])

  const handleNext = useCallback(() => {
    dispatch({ type: "ATTEMPT_ENTRY", mode: activeTab, capacity })
    dispatch({ type: "PROCESS_EXITS" })
  }, [activeTab, capacity])

  const handleCapacityChange = useCallback((newCapacity) => {
    setCapacity(newCapacity)
    dispatch({ type: "SET_CAPACITY", capacity: newCapacity })
  }, [])

  return (
    <div className="app">
      <header className="header">
        <h1>Simulation de Parking - Réseau de Pétri</h1>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === "light" ? <FiMoon /> : <FiSun />}
          {theme === "light" ? "Mode Sombre" : "Mode Clair"}
        </button>
      </header>

      <main className="main-content">
        <div className="tabs">
          <button className={`tab ${activeTab === "problem" ? "active" : ""}`} onClick={() => setActiveTab("problem")}>
            Simulation du Problème
          </button>
          <button
            className={`tab ${activeTab === "solution" ? "active" : ""}`}
            onClick={() => setActiveTab("solution")}
          >
            Simulation de la Solution
          </button>
        </div>

        <div className="simulation-container">
          <div className="graph-container">
            <PetriGraph state={state} mode={activeTab} capacity={capacity} />
          </div>

          <div className="controls-panel">
            <SimulationControls
              isAutoMode={isAutoMode}
              capacity={capacity}
              onStart={handleStart}
              onPause={handlePause}
              onRestart={handleRestart}
              onNext={handleNext}
              onCapacityChange={handleCapacityChange}
            />

            <StatsPanel state={state} capacity={capacity} />

            {activeTab === "solution" && <SolutionPanel state={state} capacity={capacity} />}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
