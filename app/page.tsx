"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Play, Pause, RotateCcw, Sun, Moon, StepForward, StepBack } from "lucide-react"
import { useTheme } from "next-themes"

interface PetriNetState {
  places: { [key: string]: number }
  isRunning: boolean
  step: number
  history: { places: { [key: string]: number } }[]
  animatingToken?: { from: string; to: string; id: string }
}

export default function PetriNetSimulation() {
  const { theme, setTheme } = useTheme()
  const [state, setState] = useState<PetriNetState>({
    places: { P1: 2, P2: 3, P3: 1, P4: 0, P5: 0 },
    isRunning: false,
    step: 0,
    history: [{ places: { P1: 2, P2: 3, P3: 1, P4: 0, P5: 0 } }],
  })

  const [config, setConfig] = useState({
    placesLibres: 3,
    voituresGarees: 1,
    fileAttente: 2,
    sortie: 0,
    compteurSorties: 0,
  })

  const cyRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const placeDescriptions = {
    P1: "File d'attente (véhicules à l'entrée)",
    P2: "Places libres (compteur de places disponibles)",
    P3: "Véhicules garés (occupent une place)",
    P4: "Zone de sortie (barrière/paiement)",
    P5: "Compteur sorties (statistiques)",
  }

  const transitionDescriptions = {
    T1: "Arrivée : un véhicule arrive",
    T2: "Admission : entrée dans le parking si file et place libre",
    T3: "Pré-sortie : le véhicule quitte sa place et va en zone de sortie",
    T4: "Sortie effective : passage de la barrière, libère une place",
  }

  useEffect(() => {
    if (!containerRef.current) return

    const initCytoscape = async () => {
      const cytoscape = (await import("cytoscape")).default

      const elements = [
        // Places (circles)
        { data: { id: "P1", label: "P1", type: "place" }, position: { x: 200, y: 150 } },
        { data: { id: "P2", label: "P2", type: "place" }, position: { x: 350, y: 200 } },
        { data: { id: "P3", label: "P3", type: "place" }, position: { x: 200, y: 250 } },
        { data: { id: "P4", label: "P4", type: "place" }, position: { x: 200, y: 350 } },
        { data: { id: "P5", label: "P5", type: "place" }, position: { x: 350, y: 350 } },

        // Transitions (rectangles)
        { data: { id: "T1", label: "T1", type: "transition" }, position: { x: 200, y: 80 } },
        { data: { id: "T2", label: "T2", type: "transition" }, position: { x: 120, y: 200 } },
        { data: { id: "T3", label: "T3", type: "transition" }, position: { x: 120, y: 300 } },
        { data: { id: "T4", label: "T4", type: "transition" }, position: { x: 280, y: 350 } },

        // Arcs (edges)
        { data: { source: "T1", target: "P1", id: "arc1" } },
        { data: { source: "P1", target: "T2", id: "arc2" } },
        { data: { source: "P2", target: "T2", id: "arc3" } },
        { data: { source: "T2", target: "P3", id: "arc4" } },
        { data: { source: "P3", target: "T3", id: "arc5" } },
        { data: { source: "T3", target: "P4", id: "arc6" } },
        { data: { source: "P4", target: "T4", id: "arc7" } },
        { data: { source: "T4", target: "P5", id: "arc8" } },
        { data: { source: "T4", target: "P2", id: "arc9" } },
      ]

      cyRef.current = cytoscape({
        container: containerRef.current,
        elements,
        style: [
          {
            selector: 'node[type="place"]',
            style: {
              "background-color": theme === "dark" ? "#1e40af" : "#dbeafe",
              "border-color": theme === "dark" ? "#60a5fa" : "#3b82f6",
              "border-width": 2,
              width: 60,
              height: 60,
              label: "data(label)",
              "text-valign": "bottom",
              "text-margin-y": 10,
              color: theme === "dark" ? "#f1f5f9" : "#1e293b",
              "font-size": 14,
              "font-weight": "bold",
              transition: "all 0.3s ease",
            },
          },
          {
            selector: 'node[type="transition"]',
            style: {
              "background-color": theme === "dark" ? "#15803d" : "#dcfce7",
              "border-color": theme === "dark" ? "#4ade80" : "#22c55e",
              "border-width": 2,
              width: 40,
              height: 20,
              shape: "rectangle",
              label: "data(label)",
              "text-valign": "bottom",
              "text-margin-y": 8,
              color: theme === "dark" ? "#f1f5f9" : "#1e293b",
              "font-size": 12,
              "font-weight": "bold",
              transition: "all 0.3s ease",
            },
          },
          {
            selector: "edge",
            style: {
              width: 3,
              "line-color": theme === "dark" ? "#94a3b8" : "#64748b",
              "target-arrow-color": theme === "dark" ? "#94a3b8" : "#64748b",
              "target-arrow-shape": "triangle",
              "curve-style": "bezier",
              "line-style": "solid",
              transition: "all 0.3s ease",
            },
          },
          {
            selector: "edge.animating",
            style: {
              "line-color": "#f59e0b",
              "target-arrow-color": "#f59e0b",
              width: 4,
              "line-style": "dashed",
              "line-dash-pattern": [6, 3],
              "line-dash-offset": 24,
            },
          },
        ],
        layout: {
          name: "preset",
        },
        userZoomingEnabled: true,
        userPanningEnabled: true,
        boxSelectionEnabled: false,
      })

      const style = document.createElement("style")
      style.textContent = `
        @keyframes dash {
          to {
            stroke-dashoffset: 0;
          }
        }
        .cy-edge.animating {
          animation: dash 1s linear infinite;
        }
      `
      document.head.appendChild(style)
    }

    initCytoscape()

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy()
      }
    }
  }, [theme])

  useEffect(() => {
    if (!cyRef.current) return

    Object.entries(state.places).forEach(([placeId, tokens]) => {
      const node = cyRef.current.$(`#${placeId}`)
      if (tokens > 0) {
        // Create animated tokens (black dots)
        const dots = Array.from({ length: Math.min(tokens, 4) }, (_, i) => {
          const angle = (i * 2 * Math.PI) / Math.min(tokens, 4)
          const radius = tokens > 1 ? 15 : 0
          const x = 30 + radius * Math.cos(angle)
          const y = 30 + radius * Math.sin(angle)
          return `<circle cx="${x}" cy="${y}" r="5" fill="#1f2937" stroke="#f59e0b" strokeWidth="1">
            <animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite"/>
          </circle>`
        }).join("")

        node.style({
          "background-image": `data:image/svg+xml;base64,${btoa(`
            <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
              ${dots}
              ${tokens > 4 ? `<text x="30" y="35" textAnchor="middle" fontSize="10" fill="#1f2937" fontWeight="bold">${tokens}</text>` : ""}
            </svg>
          `)}`,
        })
      } else {
        node.style({
          "background-image": "none",
        })
      }
    })
  }, [state.places])

  const canFireTransition = (transition: string): boolean => {
    switch (transition) {
      case "T1":
        return true // Arrivée can always happen
      case "T2":
        return state.places.P1 > 0 && state.places.P2 > 0 // Need vehicles in queue AND free places
      case "T3":
        return state.places.P3 > 0 // Need parked vehicles
      case "T4":
        return state.places.P4 > 0 // Need vehicles in exit zone
      default:
        return false
    }
  }

  const fireTransition = (transition: string) => {
    if (!canFireTransition(transition)) return

    // Animate the edge during transition
    const edgeMap: { [key: string]: string[] } = {
      T1: ["arc1"],
      T2: ["arc2", "arc3", "arc4"],
      T3: ["arc5", "arc6"],
      T4: ["arc7", "arc8", "arc9"],
    }

    if (cyRef.current && edgeMap[transition]) {
      edgeMap[transition].forEach((edgeId) => {
        const edge = cyRef.current.$(`#${edgeId}`)
        edge.addClass("animating")
        setTimeout(() => {
          edge.removeClass("animating")
        }, 1000)
      })
    }

    setState((prev) => {
      const newPlaces = { ...prev.places }

      switch (transition) {
        case "T1": // Arrivée : un véhicule arrive
          newPlaces.P1++ // Add vehicle to queue
          break
        case "T2": // Admission : entrée dans le parking si file et place libre
          newPlaces.P1-- // Remove from queue
          newPlaces.P2-- // Remove free place
          newPlaces.P3++ // Add parked vehicle
          break
        case "T3": // Pré-sortie : le véhicule quitte sa place et va en zone de sortie
          newPlaces.P3-- // Remove parked vehicle
          newPlaces.P4++ // Add to exit zone
          break
        case "T4": // Sortie effective : passage de la barrière, libère une place
          newPlaces.P4-- // Remove from exit zone
          newPlaces.P5++ // Add to exit counter
          newPlaces.P2++ // Free up a place
          break
      }

      const newHistory = [...prev.history, { places: newPlaces }]

      return {
        ...prev,
        places: newPlaces,
        step: prev.step + 1,
        history: newHistory,
      }
    })
  }

  const stepBackward = () => {
    if (state.history.length <= 1) return

    setState((prev) => {
      const newHistory = prev.history.slice(0, -1)
      const previousState = newHistory[newHistory.length - 1]

      return {
        ...prev,
        places: previousState.places,
        step: Math.max(0, prev.step - 1),
        history: newHistory,
      }
    })
  }

  const getEnabledTransitions = (): string[] => {
    return ["T1", "T2", "T3", "T4"].filter(canFireTransition)
  }

  const step = () => {
    const enabled = getEnabledTransitions()
    if (enabled.length > 0) {
      const randomTransition = enabled[Math.floor(Math.random() * enabled.length)]
      fireTransition(randomTransition)
    }
  }

  const reset = () => {
    const initialPlaces = {
      P1: config.fileAttente,
      P2: config.placesLibres,
      P3: config.voituresGarees,
      P4: config.sortie,
      P5: config.compteurSorties,
    }
    setState({
      places: initialPlaces,
      isRunning: false,
      step: 0,
      history: [{ places: initialPlaces }],
    })
  }

  const applyConfig = () => {
    const newPlaces = {
      P1: config.fileAttente,
      P2: config.placesLibres,
      P3: config.voituresGarees,
      P4: config.sortie,
      P5: config.compteurSorties,
    }
    setState((prev) => ({
      ...prev,
      places: newPlaces,
      step: 0,
      history: [{ places: newPlaces }],
    }))
  }

  const toggleSimulation = () => {
    setState((prev) => ({ ...prev, isRunning: !prev.isRunning }))
  }

  // Auto-step when running
  useEffect(() => {
    if (!state.isRunning) return

    const interval = setInterval(() => {
      step()
    }, 1500)

    return () => clearInterval(interval)
  }, [state.isRunning, state.places])

  return (
    <div className="h-screen overflow-auto bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Simulation Réseau de Pétri - Parking
          </h1>
          <Button variant="outline" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 h-[calc(100vh-8rem)]">
          <div className="xl:col-span-2">
            <Card className="bg-white/90 dark:bg-slate-800/90 backdrop-blur h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-slate-800 dark:text-slate-100 text-lg">
                  Réseau de Pétri - Système de Parking
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[calc(100%-4rem)]">
                <div ref={containerRef} className="w-full h-full border rounded-lg bg-white dark:bg-slate-700" />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-3 overflow-auto">
            <Card className="bg-white/90 dark:bg-slate-800/90 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-800 dark:text-slate-100 text-base">Légende</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div>
                  <h4 className="font-semibold text-blue-600 dark:text-blue-400 mb-1">Places (en bleu) :</h4>
                  <div className="space-y-1">
                    {Object.entries(placeDescriptions).map(([id, desc]) => (
                      <div key={id} className="flex flex-col">
                        <span className="font-medium">{id}:</span>
                        <span className="text-slate-600 dark:text-slate-300 text-xs">{desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-green-600 dark:text-green-400 mb-1">Transitions (en vert) :</h4>
                  <div className="space-y-1">
                    {Object.entries(transitionDescriptions).map(([id, desc]) => (
                      <div key={id} className="flex flex-col">
                        <span className="font-medium">{id}:</span>
                        <span className="text-slate-600 dark:text-slate-300 text-xs">{desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/90 dark:bg-slate-800/90 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-800 dark:text-slate-100 text-base">Contrôles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Button onClick={toggleSimulation} className="flex-1" size="sm">
                    {state.isRunning ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                    {state.isRunning ? "Pause" : "Démarrer"}
                  </Button>
                  <Button onClick={reset} variant="outline" size="sm">
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button onClick={step} disabled={state.isRunning} className="flex-1" size="sm">
                    <StepForward className="h-4 w-4 mr-2" />
                    Étape
                  </Button>
                  <Button
                    onClick={stepBackward}
                    disabled={state.isRunning || state.history.length <= 1}
                    variant="outline"
                    size="sm"
                  >
                    <StepBack className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/90 dark:bg-slate-800/90 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-800 dark:text-slate-100 text-base">État des Places</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {Object.entries(state.places).map(([place, tokens]) => (
                    <div key={place} className="flex justify-between items-center">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{place}:</span>
                      <span className="flex items-center gap-2">
                        {tokens > 0 && (
                          <div className="flex gap-1">
                            {Array.from({ length: Math.min(tokens, 3) }, (_, i) => (
                              <div key={i} className="w-2 h-2 bg-slate-800 dark:bg-slate-200 rounded-full" />
                            ))}
                            {tokens > 3 && <span className="text-xs">+{tokens - 3}</span>}
                          </div>
                        )}
                        <span className="font-bold">{tokens}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-3 overflow-auto">
            <Card className="bg-white/90 dark:bg-slate-800/90 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-800 dark:text-slate-100 text-base">Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div>
                    <Label htmlFor="fileAttente" className="text-xs font-medium">
                      File d'attente (P1)
                    </Label>
                    <Input
                      id="fileAttente"
                      type="number"
                      min="0"
                      value={config.fileAttente}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, fileAttente: Number.parseInt(e.target.value) || 0 }))
                      }
                      className="mt-1 h-8"
                      size="sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="placesLibres" className="text-xs font-medium">
                      Places libres (P2)
                    </Label>
                    <Input
                      id="placesLibres"
                      type="number"
                      min="0"
                      value={config.placesLibres}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, placesLibres: Number.parseInt(e.target.value) || 0 }))
                      }
                      className="mt-1 h-8"
                      size="sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="voituresGarees" className="text-xs font-medium">
                      Véhicules garés (P3)
                    </Label>
                    <Input
                      id="voituresGarees"
                      type="number"
                      min="0"
                      value={config.voituresGarees}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, voituresGarees: Number.parseInt(e.target.value) || 0 }))
                      }
                      className="mt-1 h-8"
                      size="sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="sortie" className="text-xs font-medium">
                      Zone de sortie (P4)
                    </Label>
                    <Input
                      id="sortie"
                      type="number"
                      min="0"
                      value={config.sortie}
                      onChange={(e) => setConfig((prev) => ({ ...prev, sortie: Number.parseInt(e.target.value) || 0 }))}
                      className="mt-1 h-8"
                      size="sm"
                    />
                  </div>
                  <div>
                    <Label htmlFor="compteurSorties" className="text-xs font-medium">
                      Compteur sorties (P5)
                    </Label>
                    <Input
                      id="compteurSorties"
                      type="number"
                      min="0"
                      value={config.compteurSorties}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, compteurSorties: Number.parseInt(e.target.value) || 0 }))
                      }
                      className="mt-1 h-8"
                      size="sm"
                    />
                  </div>
                </div>
                <Button onClick={applyConfig} className="w-full bg-transparent" variant="outline" size="sm">
                  Appliquer Configuration
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-white/90 dark:bg-slate-800/90 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-800 dark:text-slate-100 text-base">Statistiques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Étapes:</span>
                    <span className="font-bold">{state.step}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Transitions actives:</span>
                    <span className="font-bold text-green-600 dark:text-green-400 text-xs">
                      {getEnabledTransitions().join(", ") || "Aucune"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Total véhicules:</span>
                    <span className="font-bold">{Object.values(state.places).reduce((a, b) => a + b, 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Véhicules sortis:</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">{state.places.P5}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
