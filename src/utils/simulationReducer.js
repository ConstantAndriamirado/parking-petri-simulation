// Initial state for the simulation
export const initialState = {
  parkingSpots: Array(10)
    .fill(null)
    .map(() => ({ occupied: false, vehicle: null })),
  queue: [],
  totalVehicles: 0,
  exitedVehicles: [],
  nextVehicleId: 1,
}

// Reducer for managing simulation state
export const simulationReducer = (state, action) => {
  switch (action.type) {
    case "SET_CAPACITY":
      return {
        ...state,
        parkingSpots: Array(action.capacity)
          .fill(null)
          .map((_, index) => state.parkingSpots[index] || { occupied: false, vehicle: null }),
      }

    case "ATTEMPT_ENTRY":
      return attemptEntry(state, action.mode, action.capacity)

    case "PROCESS_EXITS":
      return processExits(state)

    case "UPDATE_TIMERS":
      return updateTimers(state)

    case "RESTART":
      return {
        ...initialState,
        parkingSpots: Array(action.capacity)
          .fill(null)
          .map(() => ({ occupied: false, vehicle: null })),
      }

    default:
      return state
  }
}

// Helper function to attempt vehicle entry
const attemptEntry = (state, mode, capacity) => {
  const occupiedSpots = state.parkingSpots.filter((spot) => spot?.occupied).length
  const availableSpots = capacity - occupiedSpots

  // Solution mode: block entry if parking is full
  if (mode === "solution" && availableSpots === 0) {
    return state // Entry blocked by inhibitor arc
  }

  // Find first available spot
  const availableSpotIndex = state.parkingSpots.findIndex((spot) => !spot?.occupied)

  if (availableSpotIndex !== -1) {
    // Park directly in available spot
    const newVehicle = {
      id: state.nextVehicleId,
      timeRemaining: Math.floor(Math.random() * 300) + 60, // 1-5 minutes in seconds
      entryTime: Date.now(),
    }

    const newParkingSpots = [...state.parkingSpots]
    newParkingSpots[availableSpotIndex] = {
      occupied: true,
      vehicle: newVehicle,
    }

    return {
      ...state,
      parkingSpots: newParkingSpots,
      totalVehicles: state.totalVehicles + 1,
      nextVehicleId: state.nextVehicleId + 1,
    }
  } else if (mode === "problem" && state.queue.length < 3) {
    // Problem mode: add to queue if parking is full but queue has space
    const newVehicle = {
      id: state.nextVehicleId,
      entryTime: Date.now(),
    }

    return {
      ...state,
      queue: [...state.queue, newVehicle],
      totalVehicles: state.totalVehicles + 1,
      nextVehicleId: state.nextVehicleId + 1,
    }
  }

  return state // No entry possible
}

// Helper function to process vehicle exits
const processExits = (state) => {
  const newState = { ...state }
  let hasChanges = false

  // Process exits from parking spots
  const newParkingSpots = state.parkingSpots.map((spot) => {
    if (spot?.occupied && spot.vehicle.timeRemaining <= 0) {
      hasChanges = true

      // Add to exited vehicles for statistics
      const stayDuration = Date.now() - spot.vehicle.entryTime
      newState.exitedVehicles = [
        ...newState.exitedVehicles,
        {
          ...spot.vehicle,
          stayDuration,
        },
      ]

      return { occupied: false, vehicle: null }
    }
    return spot
  })

  if (hasChanges) {
    newState.parkingSpots = newParkingSpots

    // Move vehicles from queue to available spots
    if (newState.queue.length > 0) {
      const availableSpotIndex = newParkingSpots.findIndex((spot) => !spot?.occupied)

      if (availableSpotIndex !== -1) {
        const queuedVehicle = newState.queue[0]
        const newVehicle = {
          ...queuedVehicle,
          timeRemaining: Math.floor(Math.random() * 300) + 60,
        }

        newState.parkingSpots[availableSpotIndex] = {
          occupied: true,
          vehicle: newVehicle,
        }

        newState.queue = newState.queue.slice(1)
      }
    }
  }

  return newState
}

// Helper function to update vehicle timers
const updateTimers = (state) => {
  const newParkingSpots = state.parkingSpots.map((spot) => {
    if (spot?.occupied && spot.vehicle.timeRemaining > 0) {
      return {
        ...spot,
        vehicle: {
          ...spot.vehicle,
          timeRemaining: spot.vehicle.timeRemaining - 1,
        },
      }
    }
    return spot
  })

  return {
    ...state,
    parkingSpots: newParkingSpots,
  }
}
