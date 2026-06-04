"use client"

import { useEffect, useRef } from "react"
import cytoscape from "cytoscape"

const PetriGraph = ({ state, mode, capacity }) => {
  const cyRef = useRef(null)
  const cyInstance = useRef(null)

  useEffect(() => {
    if (!cyRef.current) return

    // Initialize Cytoscape
    cyInstance.current = cytoscape({
      container: cyRef.current,
      elements: generateElements(state, mode, capacity),
      style: getCytoscapeStyle(mode),
      layout: {
        name: "preset",
        positions: generatePositions(capacity),
      },
      userZoomingEnabled: true,
      userPanningEnabled: true,
      boxSelectionEnabled: false,
      autoungrabify: true,
      minZoom: 0.5,
      maxZoom: 2,
    })

    return () => {
      if (cyInstance.current) {
        cyInstance.current.destroy()
      }
    }
  }, [])

  // Update graph when state changes
  useEffect(() => {
    if (cyInstance.current) {
      const elements = generateElements(state, mode, capacity)
      cyInstance.current.elements().remove()
      cyInstance.current.add(elements)
      cyInstance.current
        .layout({
          name: "preset",
          positions: generatePositions(capacity),
        })
        .run()
    }
  }, [state, mode, capacity])

  return <div ref={cyRef} style={{ width: "100%", height: "100%" }} />
}

const generateElements = (state, mode, capacity) => {
  const elements = []

  // Add parking spots
  for (let i = 0; i < capacity; i++) {
    const isOccupied = state.parkingSpots[i]?.occupied || false
    const vehicle = state.parkingSpots[i]?.vehicle

    elements.push({
      data: {
        id: `spot-${i}`,
        label: `P${i + 1}`,
        type: "place",
        occupied: isOccupied,
        timeRemaining: vehicle?.timeRemaining || 0,
      },
      classes: isOccupied ? "occupied-spot" : "empty-spot",
    })
  }

  // Add queue place
  elements.push({
    data: {
      id: "queue",
      label: `File\n${state.queue.length}/3`,
      type: "place",
    },
    classes: state.queue.length > 0 ? "queue-occupied" : "queue-empty",
  })

  // Add entry transition
  elements.push({
    data: {
      id: "entry",
      label: "Entrée",
      type: "transition",
    },
    classes: "transition",
  })

  // Add exit transition
  elements.push({
    data: {
      id: "exit",
      label: "Sortie",
      type: "transition",
    },
    classes: "transition",
  })

  // Add "full" place for solution mode
  if (mode === "solution") {
    const isFull = state.parkingSpots.filter((spot) => spot?.occupied).length >= capacity
    elements.push({
      data: {
        id: "full",
        label: isFull ? "Complet" : "Libre",
        type: "place",
      },
      classes: isFull ? "full-place" : "available-place",
    })

    // Add inhibitor arc from full to entry
    elements.push({
      data: {
        id: "inhibitor-arc",
        source: "full",
        target: "entry",
        type: "inhibitor",
      },
      classes: "inhibitor-arc",
    })
  }

  // Add arcs from entry to spots
  for (let i = 0; i < capacity; i++) {
    if (!state.parkingSpots[i]?.occupied) {
      elements.push({
        data: {
          id: `entry-to-spot-${i}`,
          source: "entry",
          target: `spot-${i}`,
        },
        classes: "normal-arc",
      })
    }
  }

  // Add arcs from spots to exit
  for (let i = 0; i < capacity; i++) {
    if (state.parkingSpots[i]?.occupied) {
      elements.push({
        data: {
          id: `spot-${i}-to-exit`,
          source: `spot-${i}`,
          target: "exit",
        },
        classes: "normal-arc",
      })
    }
  }

  // Add arc from entry to queue (problem mode)
  if (mode === "problem" && state.queue.length < 3) {
    elements.push({
      data: {
        id: "entry-to-queue",
        source: "entry",
        target: "queue",
      },
      classes: "normal-arc",
    })
  }

  return elements
}

const generatePositions = (capacity) => {
  const positions = {}
  const centerX = 400
  const centerY = 300
  const radius = 150

  // Position parking spots in a circle
  for (let i = 0; i < capacity; i++) {
    const angle = (i / capacity) * 2 * Math.PI
    positions[`spot-${i}`] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    }
  }

  // Position other elements
  positions.entry = { x: centerX - 200, y: centerY }
  positions.exit = { x: centerX + 200, y: centerY }
  positions.queue = { x: centerX - 200, y: centerY + 100 }
  positions.full = { x: centerX, y: centerY - 200 }

  return positions
}

const getCytoscapeStyle = (mode) => [
  {
    selector: 'node[type="place"]',
    style: {
      "background-color": "#e2e8f0",
      "border-width": 2,
      "border-color": "#64748b",
      width: 60,
      height: 60,
      label: "data(label)",
      "text-valign": "center",
      "text-halign": "center",
      "font-size": "12px",
      color: "#1e293b",
    },
  },
  {
    selector: ".occupied-spot",
    style: {
      "background-color": "#ef4444",
      "border-color": "#dc2626",
    },
  },
  {
    selector: ".empty-spot",
    style: {
      "background-color": "#10b981",
      "border-color": "#059669",
    },
  },
  {
    selector: ".queue-occupied",
    style: {
      "background-color": "#f59e0b",
      "border-color": "#d97706",
    },
  },
  {
    selector: ".queue-empty",
    style: {
      "background-color": "#e2e8f0",
      "border-color": "#64748b",
    },
  },
  {
    selector: ".full-place",
    style: {
      "background-color": "#ef4444",
      "border-color": "#dc2626",
    },
  },
  {
    selector: ".available-place",
    style: {
      "background-color": "#10b981",
      "border-color": "#059669",
    },
  },
  {
    selector: 'node[type="transition"]',
    style: {
      shape: "rectangle",
      "background-color": "#3b82f6",
      "border-width": 2,
      "border-color": "#2563eb",
      width: 80,
      height: 40,
      label: "data(label)",
      "text-valign": "center",
      "text-halign": "center",
      "font-size": "12px",
      color: "white",
    },
  },
  {
    selector: "edge",
    style: {
      width: 2,
      "line-color": "#64748b",
      "target-arrow-color": "#64748b",
      "target-arrow-shape": "triangle",
      "curve-style": "bezier",
    },
  },
  {
    selector: ".inhibitor-arc",
    style: {
      "line-color": "#ef4444",
      "target-arrow-color": "#ef4444",
      "target-arrow-shape": "circle",
      "line-style": "dashed",
    },
  },
]

export default PetriGraph
