import net from "net"

// Map of projectId -> allocated port number
const projectPortMap = new Map()

// Port range reserved for project dev servers (e.g. Vite, Next, CRA)
const PORT_RANGE_START = 5100
const PORT_RANGE_END = 5900

/**
 * Checks whether a given TCP port is available on 127.0.0.1.
 */
export const isPortFree = (port) => {
  return new Promise((resolve) => {
    const server = net.createServer()
    server.once("error", () => resolve(false))
    server.once("listening", () => {
      server.close(() => resolve(true))
    })
    server.listen(port, "127.0.0.1")
  })
}

/**
 * Tests whether a TCP port is currently active and accepting connections.
 */
export const isServerReady = (port, host = "127.0.0.1", timeoutMs = 800) => {
  return new Promise((resolve) => {
    const socket = new net.Socket()
    let resolved = false

    socket.setTimeout(timeoutMs)

    socket.once("connect", () => {
      resolved = true
      socket.destroy()
      resolve(true)
    })

    socket.once("timeout", () => {
      if (!resolved) {
        resolved = true
        socket.destroy()
        resolve(false)
      }
    })

    socket.once("error", () => {
      if (!resolved) {
        resolved = true
        socket.destroy()
        resolve(false)
      }
    })

    socket.connect(port, host)
  })
}

/**
 * Allocates a dedicated free TCP port for a project from the 5100-5900 range.
 */
export const allocateProjectPort = async (projectId) => {
  if (!projectId) throw new Error("projectId is required for port allocation.")

  const cleanId = String(projectId).trim()

  // If already allocated and free, re-use
  if (projectPortMap.has(cleanId)) {
    const existingPort = projectPortMap.get(cleanId)
    return existingPort
  }

  // Generate starting offset based on project ID hash for consistent port assignment
  let hash = 0
  for (let i = 0; i < cleanId.length; i++) {
    hash = (hash * 31 + cleanId.charCodeAt(i)) % (PORT_RANGE_END - PORT_RANGE_START)
  }
  const preferredPort = PORT_RANGE_START + Math.abs(hash)

  // Try preferred port first
  if (await isPortFree(preferredPort)) {
    projectPortMap.set(cleanId, preferredPort)
    return preferredPort
  }

  // Scan for any free port in range
  for (let port = PORT_RANGE_START; port <= PORT_RANGE_END; port++) {
    if (await isPortFree(port)) {
      projectPortMap.set(cleanId, port)
      return port
    }
  }

  // Fallback to default Vite 5173
  projectPortMap.set(cleanId, 5173)
  return 5173
}

/**
 * Gets the allocated port for a project.
 */
export const getProjectPort = (projectId) => {
  return projectPortMap.get(String(projectId).trim()) || null
}

/**
 * Releases port allocation when project session ends.
 */
export const releaseProjectPort = (projectId) => {
  projectPortMap.delete(String(projectId).trim())
}

/**
 * Checks the running dev server status for a project.
 * Checks allocated port, then common dev ports (5173, 3000).
 */
export const getProjectDevServerStatus = async (projectId) => {
  const cleanId = String(projectId).trim()
  const allocated = projectPortMap.get(cleanId)

  const candidatePorts = []
  if (allocated) candidatePorts.push(allocated)
  if (!candidatePorts.includes(5173)) candidatePorts.push(5173)
  if (!candidatePorts.includes(3000)) candidatePorts.push(3000)

  for (const port of candidatePorts) {
    const ready = await isServerReady(port)
    if (ready) {
      // Remember this port if it wasn't the active one
      projectPortMap.set(cleanId, port)
      return {
        running: true,
        port,
        url: `/preview/${cleanId}/`
      }
    }
  }

  return {
    running: false,
    port: allocated || 5173,
    url: null,
    message: "Development server is not running. Run 'npm run dev' in the terminal to start the live preview."
  }
}
